(function (root) {
  "use strict";

  const CUSTOM_STORAGE_KEY = "wmt_custom_items_v1";
  const SEARCH_CACHE_KEY = "wmt_search_cache_v1";
  const SEARCH_CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours
  const MAX_CACHE_ENTRIES = 40;

  function loadCustomItems() {
    try {
      const raw = root.localStorage ? root.localStorage.getItem(CUSTOM_STORAGE_KEY) : null;
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveCustomItems(items) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(CUSTOM_STORAGE_KEY, JSON.stringify(items));
      }
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function loadSearchCache() {
    try {
      const raw = root.localStorage ? root.localStorage.getItem(SEARCH_CACHE_KEY) : null;
      const parsed = raw ? JSON.parse(raw) : {};
      return parsed && typeof parsed === "object" ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function saveSearchCache(cacheObj) {
    try {
      if (!root.localStorage) return;
      const entries = Object.entries(cacheObj);
      if (entries.length > MAX_CACHE_ENTRIES) {
        entries.sort((a, b) => (b[1].ts || 0) - (a[1].ts || 0));
        cacheObj = Object.fromEntries(entries.slice(0, MAX_CACHE_ENTRIES));
      }
      root.localStorage.setItem(SEARCH_CACHE_KEY, JSON.stringify(cacheObj));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  /**
   * Create a validated custom MediaItem from user input when search yields no match.
   */
  function createCustomMediaItem(input) {
    const title = (input.title || "Untitled Entry").trim();
    const medium = ["anime", "series", "movie", "game"].includes(input.medium) ? input.medium : "series";
    const id = "custom-" + medium + "-" + Date.now();
    const year = Number(input.year) || new Date().getFullYear();

    if (medium === "game") {
      const hours = Math.max(0.5, Number(input.hours) || 15);
      return {
        id,
        medium: "game",
        title,
        year,
        subtitle: "Custom Entry • Video Game",
        posterUrl: "",
        ambientHex: "#6E5536",
        rating: 0,
        genres: ["Custom"],
        playtimes: {
          mainHours: hours,
          mainExtrasHours: Math.round(hours * 1.4),
          completionistHours: Math.round(hours * 1.9)
        },
        milestones: [],
        isCustom: true
      };
    }

    if (medium === "movie") {
      const totalMin = Math.max(20, Math.round((Number(input.hours) || 2) * 60));
      return {
        id,
        medium: "movie",
        title,
        year,
        subtitle: "Custom Entry • Feature Film",
        posterUrl: "",
        ambientHex: "#7A3B2E",
        rating: 0,
        genres: ["Custom"],
        isFranchise: false,
        films: [{ id: id + "-f1", title, theatricalMin: totalMin }],
        isCustom: true
      };
    }

    const totalEpisodes = Math.max(1, Math.round(Number(input.episodes) || 12));
    const avgEpisodeMin = Math.max(5, Math.round(Number(input.avgMinutes) || (medium === "anime" ? 24 : 45)));

    return {
      id,
      medium,
      title,
      year,
      subtitle: "Custom Entry • " + totalEpisodes + " Episodes",
      posterUrl: "",
      ambientHex: "#4E6354",
      rating: 0,
      genres: ["Custom"],
      totalEpisodes,
      avgEpisodeMin,
      introOutroMin: medium === "anime" ? 3 : 2.5,
      numberingMode: "absolute",
      fillerRanges: [],
      arcs: [],
      cliffhangers: [],
      isCustom: true
    };
  }

  function createMediaAdapter(catalog, presetIds) {
    let customItems = loadCustomItems();
    const liveItemsMap = new Map();
    const memoryQueryCache = new Map();
    const persistedQueryCache = loadSearchCache();

    const curatedByMalId = new Map();
    catalog.forEach((item) => {
      if (item.malId) curatedByMalId.set(item.malId, item);
    });

    function getRanker() {
      return root.WMT && root.WMT.SearchRanker ? root.WMT.SearchRanker : null;
    }

    function getAllLocalItems() {
      return customItems.concat(catalog);
    }

    function getById(id) {
      return (
        customItems.find((x) => x.id === id) ||
        catalog.find((x) => x.id === id) ||
        liveItemsMap.get(id) ||
        null
      );
    }

    function addCustomItem(input) {
      const created = createCustomMediaItem(input);
      customItems = [created].concat(customItems);
      saveCustomItems(customItems);
      return created;
    }

    function removeCustomItem(id) {
      const idx = customItems.findIndex((x) => x.id === id);
      if (idx < 0) return null;
      const removed = customItems[idx];
      customItems = customItems.slice(0, idx).concat(customItems.slice(idx + 1));
      saveCustomItems(customItems);
      return removed;
    }

    function getInitialDisplayItems(category) {
      const all = getAllLocalItems();
      if (!category || category === "all") {
        const presetSet = new Set(presetIds || []);
        const presets = (presetIds || [])
          .map((pid) => all.find((x) => x.id === pid))
          .filter(Boolean);
        const rest = all.filter((x) => !presetSet.has(x.id));
        return presets.concat(rest);
      }
      return all.filter((x) => x.medium === category);
    }

    function searchLocal(query, category) {
      const q = (query || "").trim();
      const pool = getInitialDisplayItems(category);
      if (!q) return pool;

      const ranker = getRanker();
      if (ranker) {
        return ranker.rankAndMergeResults(pool, [], q);
      }

      const lower = q.toLowerCase();
      return pool.filter((item) => {
        const hay = [item.title, item.subtitle, item.medium, ...(item.genres || [])].join(" ").toLowerCase();
        return hay.includes(lower);
      });
    }

    function readCachedLiveItems(category, normQ) {
      const key = category + "::" + normQ;
      const now = Date.now();

      const memHit = memoryQueryCache.get(key);
      if (memHit && now - memHit.ts < SEARCH_CACHE_TTL_MS) {
        return memHit.items;
      }

      const diskHit = persistedQueryCache[key];
      if (diskHit && now - diskHit.ts < SEARCH_CACHE_TTL_MS && Array.isArray(diskHit.items)) {
        memoryQueryCache.set(key, diskHit);
        return diskHit.items;
      }

      // Cross-tab optimization: if "all::<query>" is freshly cached, filter it instantaneously for sub-tabs
      if (category !== "all") {
        const allKey = "all::" + normQ;
        const allMem = memoryQueryCache.get(allKey);
        const allDisk = persistedQueryCache[allKey];
        const allHit = (allMem && now - allMem.ts < SEARCH_CACHE_TTL_MS)
          ? allMem
          : (allDisk && now - allDisk.ts < SEARCH_CACHE_TTL_MS ? allDisk : null);
        if (allHit && Array.isArray(allHit.items)) {
          return allHit.items.filter((it) => it.medium === category);
        }
      }
      return null;
    }

    function writeCachedLiveItems(category, normQ, liveItems) {
      const key = category + "::" + normQ;
      const record = { ts: Date.now(), items: liveItems };
      memoryQueryCache.set(key, record);
      persistedQueryCache[key] = record;
      saveSearchCache(persistedQueryCache);
    }

    /**
     * Progressive Parallel Live Search with 24h Cache + Relevance-First Ranking.
     */
    async function searchUnifiedProgressive(query, category, options) {
      const opts = options || {};
      const q = (query || "").trim();
      const localMatches = searchLocal(q, category);
      if (q.length < 2 || category === "game") {
        return { items: localMatches, fromLive: false, fromCache: false };
      }

      const ranker = getRanker();
      const normQ = ranker ? ranker.normalizeText(q) : q.toLowerCase();
      if (!normQ) {
        return { items: localMatches, fromLive: false, fromCache: false };
      }

      // 1. Check 24h Cache for instantaneous 0ms render
      const cachedLive = readCachedLiveItems(category, normQ);
      if (cachedLive) {
        cachedLive.forEach((it) => liveItemsMap.set(it.id, it));
        const ranked = ranker
          ? ranker.rankAndMergeResults(localMatches, cachedLive, q)
          : localMatches.concat(cachedLive);
        return { items: ranked, fromLive: cachedLive.length > 0, fromCache: true };
      }

      // 2. Fire relevant keyless APIs in parallel and stream each batch on resolution
      const sig = opts.signal;
      const accumulatedLive = [];
      let anyLive = false;
      const errors = [];
      const tasks = [];

      const handleProviderResult = (res) => {
        if (!res || res.aborted) return;
        if (res.fromLive) anyLive = true;
        if (res.error) errors.push(res.error);

        const batchItems = Array.isArray(res.items) ? res.items : [];
        if (batchItems.length > 0) {
          batchItems.forEach((item) => {
            if (category === "all" || item.medium === category) {
              liveItemsMap.set(item.id, item);
              accumulatedLive.push(item);
            }
          });
        }

        if (opts.onBatch && !(sig && sig.aborted)) {
          const rankedNow = ranker
            ? ranker.rankAndMergeResults(localMatches, accumulatedLive, q)
            : localMatches.concat(accumulatedLive);
          opts.onBatch({ items: rankedNow, fromLive: anyLive });
        }
      };

      if ((category === "all" || category === "anime") && root.WMT && root.WMT.JikanClient) {
        tasks.push(root.WMT.JikanClient.searchAnime(q, { signal: sig, curatedByMalId }).then(handleProviderResult));
      }
      if ((category === "all" || category === "series" || category === "anime") && root.WMT && root.WMT.TvMazeClient) {
        tasks.push(root.WMT.TvMazeClient.searchSeries(q, { signal: sig }).then(handleProviderResult));
      }
      if ((category === "all" || category === "movie") && root.WMT && root.WMT.ItunesClient) {
        tasks.push(root.WMT.ItunesClient.searchMovies(q, { signal: sig }).then(handleProviderResult));
      }

      if (tasks.length === 0) {
        return { items: localMatches, fromLive: false };
      }

      await Promise.all(tasks);
      if (sig && sig.aborted) {
        return { items: localMatches, aborted: true };
      }

      // If both Jikan anime and TVMaze anime-like results arrived for the same title,
      // check TVMaze's real season structure so genuine multi-season anime (e.g. JoJo) keep seasons
      // while year-based continuous anime (e.g. Bleach) stay flattened to Jikan's absolute count.
      if (root.WMT && root.WMT.TvMazeClient && ranker) {
        const jikanAnimeTitles = new Set(
          accumulatedLive
            .filter((it) => it.source === "jikan" && it.medium === "anime")
            .map((it) => ranker.normalizeText(it.title))
        );
        const collidingTvShows = accumulatedLive.filter(
          (it) =>
            it.source === "tvmaze" &&
            it.needsEpisodeEnrichment &&
            jikanAnimeTitles.has(ranker.normalizeText(it.title))
        );
        if (collidingTvShows.length > 0) {
          await Promise.all(
            collidingTvShows.slice(0, 2).map((tvItem) => root.WMT.TvMazeClient.enrichSeriesEpisodes(tvItem))
          );
          if (sig && sig.aborted) {
            return { items: localMatches, aborted: true };
          }
        }
      }

      if (anyLive) {
        writeCachedLiveItems(category, normQ, accumulatedLive);
      }

      const finalRanked = ranker
        ? ranker.rankAndMergeResults(localMatches, accumulatedLive, q)
        : localMatches.concat(accumulatedLive);

      finalRanked.forEach((it) => {
        if (it && it.source) liveItemsMap.set(it.id, it);
      });

      return {
        items: finalRanked,
        fromLive: anyLive,
        fromCache: false,
        liveError: !anyLive && errors.length > 0 ? errors.join("; ") : null
      };
    }

    // Backwards-compatible alias
    function searchUnified(query, category, options) {
      return searchUnifiedProgressive(query, category, options);
    }

    return {
      getAllLocalItems,
      getById,
      addCustomItem,
      removeCustomItem,
      searchLocal,
      searchUnified,
      searchUnifiedProgressive
    };
  }

  root.WMT = root.WMT || {};
  root.WMT.MediaAdapter = {
    createMediaAdapter,
    createCustomMediaItem
  };
})(typeof window !== "undefined" ? window : globalThis);
