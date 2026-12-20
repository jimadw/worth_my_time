(function (root) {
  "use strict";

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/['’`]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function normalizeDedupeKey(item) {
    return (item.medium || "") + "::" + normalizeText(item.title);
  }

  function hasValidRuntime(item) {
    if (!item || !item.title || !String(item.title).trim()) return false;
    if (item.medium === "anime" || item.medium === "series") {
      return (Number(item.totalEpisodes) || 0) > 0 && (Number(item.avgEpisodeMin) || 0) > 0;
    }
    if (item.medium === "movie") {
      return Array.isArray(item.films) && item.films.length > 0 && (Number(item.films[0].theatricalMin) || 0) > 0;
    }
    if (item.medium === "game") {
      return Boolean(item.playtimes && (Number(item.playtimes.mainHours) || 0) > 0);
    }
    return true;
  }

  /**
   * Score an item against query `q`:
   * - Exact title match: +1000
   * - Starts with query: +500
   * - Whole-word match: +250
   * - Partial substring in title: +50
   * - Subtitle/genre substring: +25
   * - Curated pacing/filler boost: up to +30
   * - Light popularity/rating tiebreaker: up to +20
   */
  function scoreSearchResult(item, query) {
    if (!hasValidRuntime(item)) return -1;

    const normQ = normalizeText(query);
    if (!normQ) return 100;

    const normTitle = normalizeText(item.title);
    if (!normTitle) return -1;

    let score = 0;
    if (normTitle === normQ) {
      score += 1000;
    } else if (normTitle.startsWith(normQ)) {
      score += 500;
    } else {
      const wordRegex = new RegExp("(?:^|\\s)" + escapeRegex(normQ) + "(?:$|\\s)");
      if (wordRegex.test(normTitle)) {
        score += 250;
      } else if (normTitle.includes(normQ)) {
        score += 50;
      } else {
        // Multi-word partial token check (e.g. "dark souls" vs "Dark Souls III")
        const tokens = normQ.split(" ").filter(Boolean);
        const allTokensInTitle = tokens.length > 1 && tokens.every((t) => normTitle.includes(t));
        if (allTokensInTitle) {
          score += 150;
        } else {
          const hay = normalizeText([item.subtitle, ...(item.genres || [])].join(" "));
          if (hay.includes(normQ) || (tokens.length > 1 && tokens.every((t) => hay.includes(t)))) {
            score += 25;
          }
        }
      }
    }

    if (score <= 0) return 0;

    const isCurated = !item.source || item.source === "curated";
    if (isCurated) score += 15;
    if ((item.fillerRanges && item.fillerRanges.length > 0) || (item.cliffhangers && item.cliffhangers.length > 0)) {
      score += 15;
    }

    const ratingBoost = Math.min(20, Math.max(0, (Number(item.rating) || 0) * 2));
    score += ratingBoost;

    return score;
  }

  function hasValidSequentialSeasons(item) {
    if (!item || item.numberingMode === "absolute" || item.numberingMode !== "seasonal") return false;
    if (!Array.isArray(item.seasons) || item.seasons.length <= 1) return false;
    return item.seasons.every((s) => Number(s.season) >= 1 && Number(s.season) < 100);
  }

  /**
   * Merge local and live items, deduplicate, filter out noise, and sort descending by relevance.
   * - Strong local matches (exact or starts-with >= 500) stay pinned ahead of weaker live results.
   * - For anime duplicates between Jikan and TVMaze:
   *   - If TVMaze has valid sequential multi-season data (e.g. JoJo S1..S5), preserve that seasonal breakdown.
   *   - Otherwise (year-based seasons >= 1950 or single-cour/continuous), prefer Jikan's flat episode count.
   */
  function rankAndMergeResults(localItems, incomingItems, query) {
    const q = String(query || "").trim();
    const seenIds = new Set();
    const seenKeys = new Set();
    const preferredAnimeTitles = new Set();
    const seasonalTvMazeByTitle = new Map();
    const scored = [];

    // Index valid multi-season TVMaze matches so their seasonal structure can be preserved
    (incomingItems || []).forEach((it) => {
      if (it && it.source === "tvmaze" && hasValidSequentialSeasons(it)) {
        const nt = normalizeText(it.title);
        if (nt && !seasonalTvMazeByTitle.has(nt)) {
          seasonalTvMazeByTitle.set(nt, it);
        }
      }
    });

    // Register curated and Jikan anime titles
    []
      .concat(localItems || [])
      .concat(incomingItems || [])
      .forEach((it) => {
        if (it && it.medium === "anime" && it.source !== "tvmaze") {
          const nt = normalizeText(it.title);
          if (nt) preferredAnimeTitles.add(nt);
        }
      });

    function consider(item, isLocalPool) {
      if (!item || !item.id) return;
      const normTitle = normalizeText(item.title);

      if (item.source === "tvmaze" && preferredAnimeTitles.has(normTitle)) {
        // Drop TVMaze duplicate when Jikan/curated exists (valid seasonal data is merged onto Jikan below)
        return;
      }

      let candidate = item;
      // If a live Jikan anime matches a TVMaze show with valid sequential multi-season breakdown, preserve it
      if (item.source === "jikan" && item.medium === "anime") {
        const tvSeasonal = seasonalTvMazeByTitle.get(normTitle);
        if (tvSeasonal) {
          candidate = Object.assign({}, item, {
            numberingMode: "seasonal",
            seasons: tvSeasonal.seasons,
            totalEpisodes: tvSeasonal.totalEpisodes,
            avgEpisodeMin: tvSeasonal.avgEpisodeMin || item.avgEpisodeMin,
            subtitle: `${item.subtitle.split(" • ")[0]} • ${tvSeasonal.seasons.length} Seasons • ${tvSeasonal.totalEpisodes} Episodes`
          });
        }
      }

      const key = normalizeDedupeKey(candidate);
      if (seenIds.has(candidate.id) || seenKeys.has(key)) return;

      const score = scoreSearchResult(candidate, q);
      if (q && score <= 0) return;
      if (score < 0) return;

      seenIds.add(candidate.id);
      seenKeys.add(key);

      const isStrongPinned = Boolean(isLocalPool && score >= 500);
      scored.push({
        item: candidate,
        score,
        isPinned: isStrongPinned,
        isCurated: !candidate.source || candidate.source === "curated",
        rating: Number(candidate.rating) || 0
      });
    }

    (localItems || []).forEach((it) => consider(it, true));
    // Process Jikan / iTunes before TVMaze so anime deduplication always prefers Jikan
    const orderedIncoming = (incomingItems || []).slice().sort((a, b) => {
      const aTv = a && a.source === "tvmaze" ? 1 : 0;
      const bTv = b && b.source === "tvmaze" ? 1 : 0;
      return aTv - bTv;
    });
    orderedIncoming.forEach((it) => consider(it, false));

    if (!q) {
      return scored.map((s) => s.item);
    }

    scored.sort((a, b) => {
      if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
      if (Math.abs(b.score - a.score) > 0.001) return b.score - a.score;
      if (a.isCurated !== b.isCurated) return a.isCurated ? -1 : 1;
      return b.rating - a.rating;
    });

    return scored.map((s) => s.item);
  }

  const api = {
    normalizeText,
    scoreSearchResult,
    rankAndMergeResults
  };

  root.WMT = root.WMT || {};
  root.WMT.SearchRanker = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
