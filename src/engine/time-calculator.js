(function (root) {
  "use strict";

  const TIERS = [
    { maxHours: 3, label: "Single Sitting", code: "SITTING" },
    { maxHours: 12, label: "Weekend Sprint", code: "WEEKEND" },
    { maxHours: 35, label: "2-Week Journey", code: "JOURNEY" },
    { maxHours: 80, label: "Month-Long Arc", code: "MONTH" },
    { maxHours: Infinity, label: "Major Commitment", code: "EPIC" }
  ];

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  /**
   * Build default RealityAdjustments for a MediaItem.
   * @param {Object} item
   */
  function getDefaultAdjustments(item) {
    return {
      currentSeason: 1,
      currentEpisode: 1, // 1-based "next episode to watch" (1 = haven't started)
      completedFilms: 0,
      playedHours: 0,
      skipFillers: false,
      skipIntro: false,
      playstyle: "main", // "main" | "mainExtras" | "completionist"
      movieCut: "theatrical", // "theatrical" | "extended"
      allowSplitLongMovies: false
    };
  }

  /**
   * Classify total remaining hours into a Commitment Tier.
   * @param {number} hours
   */
  function classifyCommitmentTier(hours) {
    if (hours <= 0) {
      return { label: "Completed", code: "DONE" };
    }
    for (let i = 0; i < TIERS.length; i += 1) {
      if (hours <= TIERS[i].maxHours) {
        return { label: TIERS[i].label, code: TIERS[i].code };
      }
    }
    return TIERS[TIERS.length - 1];
  }

  /**
   * Check whether an absolute episode number falls inside any inclusive filler range.
   * @param {number} absEp
   * @param {Array<[number, number]>} fillerRanges
   */
  function isFillerEpisode(absEp, fillerRanges) {
    if (!Array.isArray(fillerRanges) || fillerRanges.length === 0) return false;
    for (let i = 0; i < fillerRanges.length; i += 1) {
      const range = fillerRanges[i];
      if (absEp >= range[0] && absEp <= range[1]) {
        return true;
      }
    }
    return false;
  }

  /**
   * Determine whether an item has genuine multi-season structure:
   * - Must not be explicitly "absolute"
   * - Must have > 1 season with standard sequential integers (1 <= season < 100)
   * - Rejects broadcast-year pseudo-seasons (>= 1950) and single-season shows
   */
  function shouldUseSeasonalMode(item) {
    if (!item || item.numberingMode === "absolute" || item.numberingMode !== "seasonal") return false;
    if (!Array.isArray(item.seasons) || item.seasons.length <= 1) return false;
    if (item.seasons.some((s) => Number(s.season) < 1 || Number(s.season) >= 100)) return false;
    return true;
  }

  /**
   * Convert (season, episodeInSeason) to 0-based count of completed episodes.
   * Note: currentEpisode = 1 in Season 1 means 0 episodes completed so far.
   */
  function resolveCompletedEpisodes(item, adj) {
    const total = Math.max(0, item.totalEpisodes || 0);
    if (total === 0) return 0;

    if (shouldUseSeasonalMode(item)) {
      const targetSeason = clamp(Number(adj.currentSeason) || 1, 1, item.seasons.length);
      let completedPriorSeasons = 0;
      let currentSeasonEpCount = 1;
      for (let i = 0; i < item.seasons.length; i += 1) {
        const s = item.seasons[i];
        if (s.season < targetSeason) {
          completedPriorSeasons += s.episodes;
        } else if (s.season === targetSeason) {
          currentSeasonEpCount = s.episodes;
        }
      }
      const epInSeason = clamp(Number(adj.currentEpisode) || 1, 1, currentSeasonEpCount + 1);
      return clamp(completedPriorSeasons + (epInSeason - 1), 0, total);
    }

    const absNext = clamp(Number(adj.currentEpisode) || 1, 1, total + 1);
    return clamp(absNext - 1, 0, total);
  }

  /**
   * Map an absolute 1-based episode index back to { season, episodeInSeason } if seasonal.
   */
  function getSeasonEpisodeLabel(item, absEp) {
    if (shouldUseSeasonalMode(item)) {
      let running = 0;
      for (let i = 0; i < item.seasons.length; i += 1) {
        const s = item.seasons[i];
        if (absEp <= running + s.episodes) {
          const epInSeason = absEp - running;
          return "S" + String(s.season).padStart(2, "0") + "E" + String(epInSeason).padStart(2, "0");
        }
        running += s.episodes;
      }
    }
    return "EP " + String(absEp).padStart(2, "0");
  }

  /**
   * Estimate days & calendar finish date from remaining minutes + budget config.
   * Supports flat daily hours or Weekday (Mon-Fri) / Weekend (Sat-Sun) split.
   */
  function estimateScheduleSpan(remainingMinutes, budget, startDate) {
    const start = startDate ? new Date(startDate.getTime()) : new Date();
    start.setHours(0, 0, 0, 0);

    if (remainingMinutes <= 0) {
      return { estimatedDays: 0, finishDate: start, unschedulable: false };
    }

    const mode = budget && budget.mode === "split" ? "split" : "flat";
    const dailyHoursVal = budget && budget.dailyHours != null ? Number(budget.dailyHours) : 1.5;
    const weekdayHoursVal = budget && budget.weekdayHours != null ? Number(budget.weekdayHours) : 1;
    const weekendHoursVal = budget && budget.weekendHours != null ? Number(budget.weekendHours) : 3.5;

    const dailyMin = Math.max(0, (Number.isFinite(dailyHoursVal) ? dailyHoursVal : 1.5) * 60);
    const weekdayMin = Math.max(0, (Number.isFinite(weekdayHoursVal) ? weekdayHoursVal : 1) * 60);
    const weekendMin = Math.max(0, (Number.isFinite(weekendHoursVal) ? weekendHoursVal : 3.5) * 60);

    if (mode === "flat" && dailyMin <= 0) {
      return { estimatedDays: Infinity, finishDate: null, unschedulable: true };
    }
    if (mode === "split" && weekdayMin <= 0 && weekendMin <= 0) {
      return { estimatedDays: Infinity, finishDate: null, unschedulable: true };
    }

    if (mode === "flat") {
      const days = Math.max(1, Math.ceil(remainingMinutes / dailyMin));
      const finish = new Date(start.getTime());
      finish.setDate(finish.getDate() + (days - 1));
      return { estimatedDays: days, finishDate: finish, unschedulable: false };
    }

    let rem = remainingMinutes;
    let cursor = new Date(start.getTime());
    let calendarDays = 0;
    const maxDays = 365 * 20;

    while (rem > 0 && calendarDays < maxDays) {
      const dayOfWeek = cursor.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
      const cap = isWeekend ? weekendMin : weekdayMin;
      if (cap > 0) {
        rem -= cap;
      }
      calendarDays += 1;
      if (rem > 0) {
        cursor.setDate(cursor.getDate() + 1);
      }
    }

    return {
      estimatedDays: calendarDays,
      finishDate: cursor,
      unschedulable: false
    };
  }

  /**
   * Primary commitment calculation for Cases 1, 2, 3, and 4.
   * @param {Object} item
   * @param {Object} budget
   * @param {Object} [adjustments]
   * @param {Date} [startDate]
   */
  function calculateRemainingCommitment(item, budget, adjustments, startDate) {
    const adj = Object.assign(getDefaultAdjustments(item), adjustments || {});
    let totalMinutesBase = 0;
    let remainingMinutes = 0;
    let remainingUnitsCount = 0;
    let skippedFillerCount = 0;
    let remainingEpisodes = [];
    let remainingFilms = [];
    let hasExtendedCut = false;

    if (item.medium === "anime" || item.medium === "series") {
      const totalEps = Math.max(0, item.totalEpisodes || 0);
      const avgMin = Math.max(1, item.avgEpisodeMin || 24);
      const introMin = item.introOutroMin != null ? item.introOutroMin : (item.medium === "anime" ? 3 : 2.5);
      const effectiveEpMin = adj.skipIntro ? Math.max(5, avgMin - introMin) : avgMin;

      totalMinutesBase = totalEps * avgMin;
      const completedEps = resolveCompletedEpisodes(item, adj);

      for (let absEp = completedEps + 1; absEp <= totalEps; absEp += 1) {
        if (item.medium === "anime" && adj.skipFillers && isFillerEpisode(absEp, item.fillerRanges)) {
          skippedFillerCount += 1;
          continue;
        }
        remainingEpisodes.push({
          absEp,
          label: getSeasonEpisodeLabel(item, absEp),
          durationMin: effectiveEpMin
        });
      }

      remainingUnitsCount = remainingEpisodes.length;
      remainingMinutes = remainingUnitsCount * effectiveEpMin;
    } else if (item.medium === "movie") {
      const films = Array.isArray(item.films) ? item.films : [];
      hasExtendedCut = films.some((f) => Boolean(f.extendedMin));
      const useExtended = adj.movieCut === "extended" && hasExtendedCut;

      totalMinutesBase = films.reduce((sum, f) => sum + ((useExtended && f.extendedMin) ? f.extendedMin : f.theatricalMin), 0);
      const doneFilms = clamp(Number(adj.completedFilms) || 0, 0, films.length);
      remainingFilms = films.slice(doneFilms).map((f, idx) => ({
        id: f.id,
        index: doneFilms + idx + 1,
        title: f.title,
        durationMin: (useExtended && f.extendedMin) ? f.extendedMin : f.theatricalMin,
        isMajorCliffhanger: Boolean(f.isMajorCliffhanger)
      }));

      remainingUnitsCount = remainingFilms.length;
      remainingMinutes = remainingFilms.reduce((sum, f) => sum + f.durationMin, 0);
    } else if (item.medium === "game") {
      const pt = item.playtimes || { mainHours: 10, mainExtrasHours: 15, completionistHours: 25 };
      let targetHours = pt.mainHours;
      if (adj.playstyle === "mainExtras") targetHours = pt.mainExtrasHours;
      else if (adj.playstyle === "completionist") targetHours = pt.completionistHours;

      totalMinutesBase = Math.round(targetHours * 60);
      const playedMin = Math.max(0, (Number(adj.playedHours) || 0) * 60);
      remainingMinutes = Math.max(0, totalMinutesBase - playedMin);
      remainingUnitsCount = remainingMinutes > 0 ? Math.ceil(remainingMinutes / 60) : 0;
    }

    const totalHours = Number((totalMinutesBase / 60).toFixed(1));
    const remainingHours = Number((remainingMinutes / 60).toFixed(1));
    const span = estimateScheduleSpan(remainingMinutes, budget, startDate);
    const tier = classifyCommitmentTier(remainingHours);

    return {
      totalMinutesBase,
      totalHours,
      remainingMinutes: Math.round(remainingMinutes),
      remainingHours,
      remainingUnitsCount,
      skippedFillerCount,
      remainingEpisodes,
      remainingFilms,
      hasExtendedCut,
      estimatedDays: span.estimatedDays,
      finishDate: span.finishDate,
      unschedulable: span.unschedulable,
      tier
    };
  }

  function formatHours(hours) {
    if (!Number.isFinite(hours)) return "—";
    if (hours === 0) return "0.0h";
    if (hours < 10) return hours.toFixed(1) + "h";
    return Math.round(hours * 10) / 10 + "h";
  }

  function formatFinishDate(date) {
    if (!date) return "N/A";
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[date.getMonth()] + " " + String(date.getDate()).padStart(2, "0") + ", " + date.getFullYear();
  }

  const api = {
    getDefaultAdjustments,
    classifyCommitmentTier,
    isFillerEpisode,
    shouldUseSeasonalMode,
    resolveCompletedEpisodes,
    getSeasonEpisodeLabel,
    estimateScheduleSpan,
    calculateRemainingCommitment,
    formatHours,
    formatFinishDate
  };

  root.WMT = root.WMT || {};
  root.WMT.TimeCalculator = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
