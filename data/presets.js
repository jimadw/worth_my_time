(function (root) {
  "use strict";

  /**
   * Quick Presets for Case 1 empty state & Reverse Budget chips.
   */
  const QUICK_PRESET_IDS = [
    "anime-evangelion",
    "anime-one-piece",
    "series-breaking-bad",
    "game-elden-ring",
    "movie-lotr-trilogy",
    "anime-edgerunners",
    "series-chernobyl",
    "game-portal-2",
    "movie-parasite"
  ];

  const REVERSE_BUDGET_PRESETS = [
    { label: "2h Tonight", hours: 2 },
    { label: "3h Evening", hours: 3 },
    { label: "6h Sunday", hours: 6 },
    { label: "12h Weekend", hours: 12 },
    { label: "24h Staycation", hours: 24 }
  ];

  root.WMT = root.WMT || {};
  root.WMT.QUICK_PRESET_IDS = QUICK_PRESET_IDS;
  root.WMT.REVERSE_BUDGET_PRESETS = REVERSE_BUDGET_PRESETS;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { QUICK_PRESET_IDS, REVERSE_BUDGET_PRESETS };
  }
})(typeof window !== "undefined" ? window : globalThis);
