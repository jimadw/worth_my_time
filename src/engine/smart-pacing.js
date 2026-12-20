(function (root) {
  "use strict";

  const DAYS_SHORT = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];
  const MONTHS_SHORT = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  function formatSessionDate(date) {
    return DAYS_SHORT[date.getDay()] + " " + MONTHS_SHORT[date.getMonth()] + " " + String(date.getDate()).padStart(2, "0");
  }

  function formatDurationLabel(minutes) {
    const m = Math.round(minutes);
    if (m < 60) return m + "m";
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return rem === 0 ? h + "h" : h + "h " + rem + "m";
  }

  function getDayBudgetMinutes(date, budget) {
    const mode = budget && budget.mode === "split" ? "split" : "flat";
    if (mode === "flat") {
      const dh = budget && budget.dailyHours != null ? Number(budget.dailyHours) : 1.5;
      return Math.max(0, (Number.isFinite(dh) ? dh : 1.5) * 60);
    }
    const day = date.getDay();
    const isWeekend = day === 0 || day === 6;
    const wkday = budget && budget.weekdayHours != null ? Number(budget.weekdayHours) : 1;
    const wkend = budget && budget.weekendHours != null ? Number(budget.weekendHours) : 3.5;
    return Math.max(0, (isWeekend ? wkend : wkday) * 60);
  }

  /**
   * Build cliffhanger lookup map from curated markers + optional hydrated markers.
   */
  function buildCliffhangerMap(item, extraMarkers) {
    const map = new Map();
    const list = []
      .concat(Array.isArray(item.cliffhangers) ? item.cliffhangers : [])
      .concat(Array.isArray(extraMarkers) ? extraMarkers : []);

    list.forEach((marker) => {
      if (marker && marker.episode != null) {
        map.set(Number(marker.episode), marker);
      }
    });
    return map;
  }

  function findArcEndingAt(item, absEp) {
    if (!Array.isArray(item.arcs)) return null;
    for (let i = 0; i < item.arcs.length; i += 1) {
      if (item.arcs[i].endEp === absEp) return item.arcs[i];
    }
    return null;
  }

  function formatEpisodeSpan(batch) {
    if (batch.length === 1) return batch[0].label;
    return batch[0].label + " – " + batch[batch.length - 1].label;
  }

  /**
   * Generate a cliffhanger-aware, day-by-day Smart Pacing session schedule.
   * Pure & deterministic for unit testing and real-time UI updates.
   */
  function generatePacingPlan(item, budget, adjustments, options) {
    const opts = options || {};
    const calc = root.WMT && root.WMT.TimeCalculator
      ? root.WMT.TimeCalculator
      : require("./time-calculator.js");

    const adj = Object.assign(calc.getDefaultAdjustments(item), adjustments || {});
    const commitment = calc.calculateRemainingCommitment(item, budget, adj, opts.startDate);
    const start = opts.startDate ? new Date(opts.startDate.getTime()) : new Date();
    start.setHours(0, 0, 0, 0);

    if (commitment.remainingMinutes <= 0) {
      return {
        sessions: [],
        commitment,
        nextSafeStop: "Completed",
        cliffhangersAvoided: 0,
        unschedulable: false
      };
    }

    if (commitment.unschedulable) {
      return {
        sessions: [],
        commitment,
        nextSafeStop: "Set >0h budget",
        cliffhangersAvoided: 0,
        unschedulable: true
      };
    }

    const sessions = [];
    let cliffhangersAvoided = 0;
    const cursor = new Date(start.getTime());
    const maxCalendarIterations = 365 * 8;
    let iter = 0;

    // -------------------------------------------------------------------------
    // EPISODIC MEDIA (ANIME & TV SERIES)
    // -------------------------------------------------------------------------
    if (item.medium === "anime" || item.medium === "series") {
      const eps = commitment.remainingEpisodes;
      const chMap = buildCliffhangerMap(item, opts.extraCliffhangers);
      let idx = 0;
      let dayNumber = 1;

      while (idx < eps.length && iter < maxCalendarIterations) {
        iter += 1;
        const dayBudgetMin = getDayBudgetMinutes(cursor, budget);

        // Skip 0-budget rest days cleanly
        if (dayBudgetMin <= 0) {
          cursor.setDate(cursor.getDate() + 1);
          continue;
        }

        const firstEp = eps[idx];
        // If weekday budget is very tiny (< 50% of 1 ep) and split mode has weekend hours, wait for higher-budget day
        if (
          dayBudgetMin < firstEp.durationMin * 0.5 &&
          budget &&
          budget.mode === "split" &&
          Math.max(Number(budget.weekdayHours) || 0, Number(budget.weekendHours) || 0) * 60 >= firstEp.durationMin * 0.5
        ) {
          cursor.setDate(cursor.getDate() + 1);
          continue;
        }

        // Greedy fit for today's budget
        let count = 0;
        let usedMin = 0;
        while (idx + count < eps.length) {
          const nextMin = eps[idx + count].durationMin;
          if (count === 0) {
            // Always allow at least 1 whole episode on an active watch day
            count = 1;
            usedMin = nextMin;
          } else if (usedMin + nextMin <= dayBudgetMin) {
            count += 1;
            usedMin += nextMin;
          } else {
            break;
          }
        }

        let batch = eps.slice(idx, idx + count);
        let lastEp = batch[batch.length - 1];
        let tag = "SAFE STOP";
        let tagTone = "gold";
        let note = null;

        const marker = chMap.get(lastEp.absEp);
        if (marker && marker.risk === "high" && idx + batch.length < eps.length) {
          // Case A: Backtrack when batch > 1 to land safely before the cliffhanger
          if (batch.length > 1) {
            let safeLen = batch.length - 1;
            while (safeLen > 1) {
              const candidateMarker = chMap.get(batch[safeLen - 1].absEp);
              if (!candidateMarker || candidateMarker.risk !== "high") break;
              safeLen -= 1;
            }
            const avoidedEp = lastEp;
            batch = batch.slice(0, safeLen);
            usedMin = batch.reduce((s, e) => s + e.durationMin, 0);
            lastEp = batch[batch.length - 1];
            cliffhangersAvoided += 1;
            tag = "SAFE STOP";
            tagTone = "coral";
            note = `Paused before ${avoidedEp.label} to avoid a major cliffhanger; paired into next session.`;
          } else {
            // Case B: Single-episode batch -> try +35% lookahead stretch to resolveBy
            const resolveTarget = marker.resolveBy || (lastEp.absEp + 1);
            let lookCount = batch.length;
            let lookMin = usedMin;
            while (idx + lookCount < eps.length && eps[idx + lookCount].absEp <= resolveTarget) {
              lookMin += eps[idx + lookCount].durationMin;
              lookCount += 1;
            }
            if (lookCount > batch.length && lookMin <= dayBudgetMin * 1.35) {
              const stretchExtra = Math.round(lookMin - usedMin);
              batch = eps.slice(idx, idx + lookCount);
              usedMin = lookMin;
              lastEp = batch[batch.length - 1];
              cliffhangersAvoided += 1;
              tag = "ARC RESOLUTION";
              tagTone = "coral";
              note = `+${stretchExtra}m stretch to resolve ${marker.note ? "a major turn cleanly" : "cliffhanger cleanly"}.`;
            } else {
              tag = "CLIFFHANGER AHEAD";
              tagTone = "coral";
              note = marker.note || `${lastEp.label} ends on a high-tension cliffhanger.`;
            }
          }
        }

        const arcEnd = findArcEndingAt(item, lastEp.absEp);
        if (arcEnd && tag === "SAFE STOP") {
          tag = "ARC END // " + arcEnd.name.toUpperCase();
          tagTone = "gold";
        } else if (idx + batch.length >= eps.length) {
          tag = "FINALE COMPLETE";
          tagTone = "gold";
        }

        sessions.push({
          dayIndex: dayNumber,
          date: new Date(cursor.getTime()),
          dateLabel: formatSessionDate(cursor),
          unitLabel: formatEpisodeSpan(batch),
          unitCount: batch.length,
          durationMin: Math.round(usedMin),
          durationLabel: formatDurationLabel(usedMin),
          tag,
          tagTone,
          note,
          endAbsEp: lastEp.absEp
        });

        idx += batch.length;
        dayNumber += 1;
        cursor.setDate(cursor.getDate() + 1);
      }

      const firstSession = sessions[0];
      return {
        sessions,
        commitment: Object.assign({}, commitment, {
          estimatedDays: sessions.length > 0
            ? Math.max(1, Math.round((sessions[sessions.length - 1].date - start) / 86400000) + 1)
            : 0,
          finishDate: sessions.length > 0 ? sessions[sessions.length - 1].date : commitment.finishDate
        }),
        nextSafeStop: firstSession ? firstSession.unitLabel : "—",
        cliffhangersAvoided,
        unschedulable: false
      };
    }

    // -------------------------------------------------------------------------
    // MOVIES & FRANCHISES (Never split mid-film unless explicitly enabled)
    // -------------------------------------------------------------------------
    if (item.medium === "movie") {
      const films = commitment.remainingFilms;
      let idx = 0;
      let dayNumber = 1;
      const allowSplit = Boolean(adj.allowSplitLongMovies);

      // Build queue (either whole films or intermission-split halves when allowed for >150m films)
      const queue = [];
      films.forEach((film) => {
        if (allowSplit && film.durationMin > 150) {
          const part1 = Math.ceil(film.durationMin / 2);
          const part2 = film.durationMin - part1;
          queue.push({ title: film.title + " (Part I)", durationMin: part1, isSplit: true, isMajorCliffhanger: false });
          queue.push({ title: film.title + " (Part II)", durationMin: part2, isSplit: true, isMajorCliffhanger: film.isMajorCliffhanger });
        } else {
          queue.push({ title: film.title, durationMin: film.durationMin, isSplit: false, isMajorCliffhanger: film.isMajorCliffhanger });
        }
      });

      while (idx < queue.length && iter < maxCalendarIterations) {
        iter += 1;
        const dayBudgetMin = getDayBudgetMinutes(cursor, budget);
        if (dayBudgetMin <= 0) {
          cursor.setDate(cursor.getDate() + 1);
          continue;
        }

        const currentFilm = queue[idx];
        // In split budget mode, if today's weekday budget can't fit a full film and weekend budget can, wait for weekend
        if (
          budget &&
          budget.mode === "split" &&
          currentFilm.durationMin > dayBudgetMin &&
          (Number(budget.weekendHours) || 0) * 60 >= currentFilm.durationMin &&
          cursor.getDay() !== 0 &&
          cursor.getDay() !== 6
        ) {
          cursor.setDate(cursor.getDate() + 1);
          continue;
        }

        // Fit 1+ films if budget allows (but avoid pairing a cliffhanger film as an unfinished double-feature end if unnecessary)
        let batch = [currentFilm];
        let usedMin = currentFilm.durationMin;
        while (idx + batch.length < queue.length) {
          const nextFilm = queue[idx + batch.length];
          if (usedMin + nextFilm.durationMin <= dayBudgetMin) {
            batch.push(nextFilm);
            usedMin += nextFilm.durationMin;
          } else {
            break;
          }
        }

        const lastFilm = batch[batch.length - 1];
        const overrun = Math.round(usedMin - dayBudgetMin);
        let tag = lastFilm.isSplit ? "INTERMISSION STOP" : "FEATURE COMPLETE";
        let tagTone = "gold";
        let note = overrun > 15 && batch.length === 1
          ? `+${overrun}m over daily budget to keep feature unbroken.`
          : null;

        if (lastFilm.isMajorCliffhanger && idx + batch.length < queue.length) {
          tag = "PART I CLIFFHANGER";
          tagTone = "coral";
          note = note || "Ends on a major franchise cliffhanger; sequel queued next.";
        }

        sessions.push({
          dayIndex: dayNumber,
          date: new Date(cursor.getTime()),
          dateLabel: formatSessionDate(cursor),
          unitLabel: batch.map((f) => f.title).join(" + "),
          unitCount: batch.length,
          durationMin: Math.round(usedMin),
          durationLabel: formatDurationLabel(usedMin),
          tag,
          tagTone,
          note
        });

        idx += batch.length;
        dayNumber += 1;
        cursor.setDate(cursor.getDate() + 1);
      }

      return {
        sessions,
        commitment: Object.assign({}, commitment, {
          estimatedDays: sessions.length > 0
            ? Math.max(1, Math.round((sessions[sessions.length - 1].date - start) / 86400000) + 1)
            : 0,
          finishDate: sessions.length > 0 ? sessions[sessions.length - 1].date : commitment.finishDate
        }),
        nextSafeStop: sessions[0] ? sessions[0].unitLabel : "—",
        cliffhangersAvoided: 0,
        unschedulable: false
      };
    }

    // -------------------------------------------------------------------------
    // VIDEO GAMES (Session Blocks + Milestone Callouts)
    // -------------------------------------------------------------------------
    let remMin = commitment.remainingMinutes;
    let cumulativePlayedHours = Number(adj.playedHours) || 0;
    const milestones = Array.isArray(item.milestones) ? item.milestones : [];
    const seenMilestones = new Set();
    milestones.forEach((m) => {
      if (m.atHours <= cumulativePlayedHours) seenMilestones.add(m.label);
    });

    let dayNumber = 1;
    while (remMin > 0 && iter < maxCalendarIterations) {
      iter += 1;
      const dayBudgetMin = getDayBudgetMinutes(cursor, budget);
      if (dayBudgetMin <= 0) {
        cursor.setDate(cursor.getDate() + 1);
        continue;
      }

      const sessionMin = Math.min(remMin, dayBudgetMin);
      remMin -= sessionMin;
      cumulativePlayedHours += sessionMin / 60;

      let reachedMilestone = null;
      for (let m = 0; m < milestones.length; m += 1) {
        const ms = milestones[m];
        if (!seenMilestones.has(ms.label) && cumulativePlayedHours >= ms.atHours) {
          seenMilestones.add(ms.label);
          reachedMilestone = ms.label;
        }
      }

      sessions.push({
        dayIndex: dayNumber,
        date: new Date(cursor.getTime()),
        dateLabel: formatSessionDate(cursor),
        unitLabel: `Session ${String(dayNumber).padStart(2, "0")} (${cumulativePlayedHours.toFixed(1)}h total)`,
        unitCount: 1,
        durationMin: Math.round(sessionMin),
        durationLabel: formatDurationLabel(sessionMin),
        tag: remMin <= 0 ? "PLAYTHROUGH COMPLETE" : (reachedMilestone ? "MILESTONE // " + reachedMilestone.toUpperCase() : "SESSION LOGGED"),
        tagTone: reachedMilestone || remMin <= 0 ? "gold" : "muted",
        note: reachedMilestone ? `Expected pace reaches ${reachedMilestone}.` : null
      });

      dayNumber += 1;
      cursor.setDate(cursor.getDate() + 1);
    }

    return {
      sessions,
      commitment: Object.assign({}, commitment, {
        estimatedDays: sessions.length > 0
          ? Math.max(1, Math.round((sessions[sessions.length - 1].date - start) / 86400000) + 1)
          : 0,
        finishDate: sessions.length > 0 ? sessions[sessions.length - 1].date : commitment.finishDate
      }),
      nextSafeStop: sessions[0] ? sessions[0].durationLabel + " Session" : "—",
      cliffhangersAvoided: 0,
      unschedulable: false
    };
  }

  const api = {
    generatePacingPlan,
    formatSessionDate,
    formatDurationLabel
  };

  root.WMT = root.WMT || {};
  root.WMT.SmartPacing = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
