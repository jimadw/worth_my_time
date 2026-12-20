(function (root) {
  "use strict";

  // Medium baseline means for soft cross-media normalization
  const MEDIUM_BASELINE = {
    anime: { noun: "Anime", mean: 8.6 },
    series: { noun: "Series", mean: 8.8 },
    movie: { noun: "Cinema", mean: 8.3 },
    game: { noun: "Game", mean: 9.0 }
  };

  function formatShortDate(date) {
    if (!date) return "N/A";
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return months[date.getMonth()] + " " + String(date.getDate()).padStart(2, "0");
  }

  function formatAvgSession(totalMinutes, sessionCount) {
    if (!sessionCount || totalMinutes <= 0) return "—";
    const avg = Math.round(totalMinutes / sessionCount);
    if (avg < 60) return avg + "m";
    const h = Math.floor(avg / 60);
    const m = avg % 60;
    return m === 0 ? h + "h" : h + "h " + m + "m";
  }

  function getRatingContextLabel(item) {
    const r = Number(item.rating) || 0;
    if (r <= 0) return "Unrated";
    const meta = MEDIUM_BASELINE[item.medium] || { noun: "Title", mean: 8.5 };
    let tierWord = "Notable";
    if (r >= 9.3) {
      tierWord = item.medium === "game" ? "Landmark" : "Top-tier";
    } else if (r >= 8.9) {
      tierWord = item.medium === "movie" ? "Classic" : "Top-tier";
    } else if (r >= 8.4) {
      tierWord = "Acclaimed";
    } else if (r >= 7.8) {
      tierWord = "Well-received";
    }
    return `${r.toFixed(1)} / 10 • ${tierWord} ${meta.noun}`;
  }

  function computeValueScore(item, remainingHours) {
    const r = Number(item.rating) || 0;
    if (r <= 0 || remainingHours <= 0) return 0;
    const base = MEDIUM_BASELINE[item.medium] || { mean: 8.5 };
    // Soft medium-relative acclaim factor centered around 1.0
    const normQuality = Math.max(0.5, 1 + (r - base.mean) * 0.28);
    // Diminishing time penalty so medium-length masterpieces compete fairly with short films
    const timeWeight = Math.pow(Math.max(1.2, remainingHours), 0.34);
    return normQuality / timeWeight;
  }

  function getPacingFeaturesLabel(item) {
    const features = [];
    if (item.cliffhangers && item.cliffhangers.length > 0) features.push("Safe Stops");
    if (item.fillerRanges && item.fillerRanges.length > 0) features.push("Filler Map");
    if (item.medium === "movie" && (item.films || []).some((f) => f.extendedMin)) features.push("Extended Cut");
    if (item.medium === "game" && item.milestones && item.milestones.length > 0) features.push("Milestones");
    if (features.length === 0) {
      features.push(item.medium === "movie" ? "Unbroken Film" : item.medium === "game" ? "Session Blocks" : "Whole Episodes");
    }
    return features.join(" · ");
  }

  /**
   * Compute full editorial comparison insights for 2-3 items.
   */
  function buildCompareAnalysis(items, budget, adjustmentsById, startDate) {
    const calc = root.WMT && root.WMT.TimeCalculator
      ? root.WMT.TimeCalculator
      : require("./time-calculator.js");
    const pacing = root.WMT && root.WMT.SmartPacing
      ? root.WMT.SmartPacing
      : require("./smart-pacing.js");

    const start = startDate ? new Date(startDate.getTime()) : new Date();
    start.setHours(0, 0, 0, 0);

    const entries = items.map((item) => {
      const adj = (adjustmentsById && adjustmentsById[item.id]) || {};
      const plan = pacing.generatePacingPlan(item, budget, adj, { startDate: start });
      const c = plan.commitment;
      const sessionsCount = plan.sessions.length;
      const valueScore = computeValueScore(item, c.remainingHours);
      return {
        item,
        plan,
        commitment: c,
        remainingMinutes: c.remainingMinutes,
        remainingHours: c.remainingHours,
        estimatedDays: c.estimatedDays,
        avgSessionLabel: formatAvgSession(c.remainingMinutes, sessionsCount),
        sessionsCount,
        ratingContextLabel: getRatingContextLabel(item),
        pacingFeaturesLabel: getPacingFeaturesLabel(item),
        valueScore,
        isFastest: false,
        isHighestRated: false,
        isBestValue: false
      };
    });

    if (entries.length === 0) {
      return null;
    }

    // Winner detection: Fastest Finish
    const positiveEntries = entries.filter((e) => e.remainingMinutes > 0);
    if (positiveEntries.length >= 2) {
      const minMin = Math.min(...positiveEntries.map((e) => e.remainingMinutes));
      const maxMin = Math.max(...positiveEntries.map((e) => e.remainingMinutes));
      if (maxMin > minMin) {
        positiveEntries.forEach((e) => {
          if (e.remainingMinutes === minMin) e.isFastest = true;
        });
      }
    }

    // Winner detection: Highest Rated (only within comparable/differing scores)
    const rated = entries.filter((e) => Number(e.item.rating) > 0);
    if (rated.length >= 2) {
      const maxRating = Math.max(...rated.map((e) => Number(e.item.rating)));
      const minRating = Math.min(...rated.map((e) => Number(e.item.rating)));
      if (maxRating > minRating) {
        rated.forEach((e) => {
          if (Number(e.item.rating) === maxRating) e.isHighestRated = true;
        });
      }
    }

    // Winner detection: Best Acclaim-to-Time Value
    const scored = entries.filter((e) => e.valueScore > 0);
    let valueBalanceText = "";
    if (scored.length >= 2) {
      const byValue = scored.slice().sort((a, b) => b.valueScore - a.valueScore);
      const best = byValue[0];
      const runnerUp = byValue[1];
      best.isBestValue = true;

      const bestStats = `${best.item.title} (${best.item.rating.toFixed(1)}/10 in ${calc.formatHours(best.remainingHours)})`;
      const closeRunner = runnerUp && (best.valueScore - runnerUp.valueScore) / best.valueScore < 0.25
        ? ` or ${runnerUp.item.title} (${runnerUp.item.rating.toFixed(1)}/10 in ${calc.formatHours(runnerUp.remainingHours)})`
        : "";
      valueBalanceText = `Best Acclaim-to-Time Balance: ${bestStats}${closeRunner}.`;
    }

    const byShortest = entries.slice().sort((a, b) => a.remainingMinutes - b.remainingMinutes);
    const fastest = byShortest[0];
    const longest = byShortest[byShortest.length - 1];

    // A. Editorial Verdict & Opportunity Cost
    const fastestDaysText = fastest.commitment.unschedulable
      ? calc.formatHours(fastest.remainingHours)
      : `${fastest.estimatedDays} ${fastest.estimatedDays === 1 ? "day" : "days"}`;

    let opportunityText = "";
    if (entries.length >= 2) {
      if (longest.remainingMinutes === fastest.remainingMinutes) {
        opportunityText = `All ${entries.length} titles require an equal ${calc.formatHours(longest.remainingHours)} commitment.`;
      } else {
        const others = byShortest.slice(0, -1);
        const othersMin = others.reduce((sum, e) => sum + e.remainingMinutes, 0);

        if (others.length >= 2 && longest.remainingMinutes > othersMin) {
          const spareHrs = (longest.remainingMinutes - othersMin) / 60;
          const otherNames = others.map((e) => e.item.title).join(" + ");
          opportunityText = `In the time it takes to finish ${longest.item.title} (${calc.formatHours(longest.remainingHours)}), you could finish ${otherNames} and still have ${calc.formatHours(spareHrs)} left over.`;
        } else {
          const spareHrs = (longest.remainingMinutes - fastest.remainingMinutes) / 60;
          opportunityText = `In the time it takes to finish ${longest.item.title} (${calc.formatHours(longest.remainingHours)}), you could finish ${fastest.item.title} and still have ${calc.formatHours(spareHrs)} left over.`;
        }
      }
    }

    // B. Proportional Time Scale Bars (Longest = 100%)
    const maxMinutes = Math.max(1, longest.remainingMinutes);
    const scaleBars = entries.map((e, idx) => {
      const pct = e.remainingMinutes <= 0
        ? 0
        : Math.max(3, Math.round((e.remainingMinutes / maxMinutes) * 100));
      let tone = "cream";
      if (e.remainingMinutes === longest.remainingMinutes && longest.remainingMinutes > fastest.remainingMinutes) {
        tone = "coral";
      } else if (e.isFastest) {
        tone = "gold";
      } else if (idx === 0) {
        tone = "coral";
      }

      return {
        id: e.item.id,
        title: e.item.title,
        hoursLabel: calc.formatHours(e.remainingHours),
        percentWidth: pct,
        tone
      };
    });

    // D. Back-to-Back Combined Backlog (shortest-first sequential milestones)
    const combinedMinutes = entries.reduce((sum, e) => sum + e.remainingMinutes, 0);
    const combinedHours = Number((combinedMinutes / 60).toFixed(1));
    const combinedSpan = calc.estimateScheduleSpan(combinedMinutes, budget, start);

    let cumulativeMin = 0;
    const milestones = byShortest.map((e) => {
      cumulativeMin += e.remainingMinutes;
      const spanAtPoint = calc.estimateScheduleSpan(cumulativeMin, budget, start);
      return {
        id: e.item.id,
        title: e.item.title,
        dateShort: formatShortDate(spanAtPoint.finishDate),
        finishDateFull: calc.formatFinishDate(spanAtPoint.finishDate)
      };
    });

    return {
      entries,
      fastest,
      longest,
      verdict: {
        fastestTitle: fastest.item.title,
        fastestDaysText,
        opportunityText,
        valueBalanceText,
        nuanceNote: "Note: ratings reflect reception within each medium rather than a strict 1:1 cross-media scale."
      },
      scaleBars,
      combined: {
        totalHours: combinedHours,
        totalHoursLabel: calc.formatHours(combinedHours),
        totalDays: combinedSpan.estimatedDays,
        unschedulable: combinedSpan.unschedulable,
        finalFinishDateLabel: calc.formatFinishDate(combinedSpan.finishDate),
        milestones
      }
    };
  }

  const api = {
    buildCompareAnalysis,
    getRatingContextLabel,
    computeValueScore,
    formatAvgSession,
    formatShortDate
  };

  root.WMT = root.WMT || {};
  root.WMT.CompareInsights = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
