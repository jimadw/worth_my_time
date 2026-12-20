(function (root) {
  "use strict";

  /**
   * Case 4: Reverse Time Budget Engine ("I have X hours — what fits cleanly?").
   * Returns complete experiences whose total remaining minutes fit <= windowHours * 60,
   * sorted descending by budget utilization (best fit first).
   */
  function findFittingExperiences(catalog, windowHours, options) {
    const opts = options || {};
    const category = opts.category || "all";
    const adjustmentsById = opts.adjustmentsById || {};
    const windowMin = Math.max(0, (Number(windowHours) || 0) * 60);

    const calc = root.WMT && root.WMT.TimeCalculator
      ? root.WMT.TimeCalculator
      : require("./time-calculator.js");

    if (windowMin <= 0 || !Array.isArray(catalog)) {
      return [];
    }

    const matches = [];

    for (let i = 0; i < catalog.length; i += 1) {
      const item = catalog[i];
      if (category !== "all" && item.medium !== category) continue;

      const adj = adjustmentsById[item.id] || {};
      const res = calc.calculateRemainingCommitment(item, { mode: "flat", dailyHours: windowHours }, adj);

      if (res.remainingMinutes > 0 && res.remainingMinutes <= windowMin) {
        const fitPercent = Math.min(100, Math.round((res.remainingMinutes / windowMin) * 100));
        const spareMinutes = Math.round(windowMin - res.remainingMinutes);
        matches.push({
          item,
          commitment: res,
          fitPercent,
          spareMinutes
        });
      }
    }

    matches.sort((a, b) => {
      if (b.fitPercent !== a.fitPercent) return b.fitPercent - a.fitPercent;
      return (b.item.rating || 0) - (a.item.rating || 0);
    });

    return matches;
  }

  const api = { findFittingExperiences };

  root.WMT = root.WMT || {};
  root.WMT.ReverseBudget = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
