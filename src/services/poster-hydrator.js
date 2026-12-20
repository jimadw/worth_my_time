(function (root) {
  "use strict";

  const POSTER_CACHE_KEY = "wmt_poster_cache_v1";

  function loadCache() {
    try {
      const raw = root.localStorage ? root.localStorage.getItem(POSTER_CACHE_KEY) : null;
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveCache(cache) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(POSTER_CACHE_KEY, JSON.stringify(cache));
      }
    } catch (_) {
      // Ignore storage limits
    }
  }

  function createPosterHydrator(onPosterResolved) {
    const cache = loadCache();
    const inFlight = new Set();

    // Apply cached poster URLs synchronously to catalog items on startup
    function applyCachedPosters(items) {
      if (!Array.isArray(items)) return;
      items.forEach((item) => {
        if (!item.posterUrl && cache[item.id]) {
          item.posterUrl = cache[item.id];
        }
      });
    }

    async function fetchTvMazePoster(query) {
      const url = "https://api.tvmaze.com/singlesearch/shows?q=" + encodeURIComponent(query);
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) return null;
      const data = await res.json();
      return (data && data.image && (data.image.medium || data.image.original)) || null;
    }

    async function fetchWikipediaPoster(wikiTitle) {
      const url = "https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(wikiTitle);
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) return null;
      const data = await res.json();
      return (
        (data && data.thumbnail && data.thumbnail.source) ||
        (data && data.originalimage && data.originalimage.source) ||
        null
      );
    }

    async function hydrateItem(item) {
      if (!item || item.posterUrl || inFlight.has(item.id)) return;
      if (cache[item.id]) {
        item.posterUrl = cache[item.id];
        if (onPosterResolved) onPosterResolved(item.id, item.posterUrl);
        return;
      }

      if (!item.tvMazeQuery && !item.wikiTitle) return;
      inFlight.add(item.id);

      try {
        let resolvedUrl = null;
        if (item.medium === "series" && item.tvMazeQuery) {
          resolvedUrl = await fetchTvMazePoster(item.tvMazeQuery);
        } else if (item.medium === "movie" && item.wikiTitle) {
          resolvedUrl = await fetchWikipediaPoster(item.wikiTitle);
        }

        if (resolvedUrl) {
          cache[item.id] = resolvedUrl;
          saveCache(cache);
          item.posterUrl = resolvedUrl;
          if (onPosterResolved) onPosterResolved(item.id, resolvedUrl);
        }
      } catch (_) {
        // Offline or network blocked: silent fallback to Archival SVG poster
      } finally {
        inFlight.delete(item.id);
      }
    }

    async function hydrateCatalog(items) {
      applyCachedPosters(items);
      const pending = (items || []).filter((it) => !it.posterUrl && (it.tvMazeQuery || it.wikiTitle));
      // Hydrate in polite small batches so UI stays responsive
      const BATCH_SIZE = 4;
      for (let i = 0; i < pending.length; i += BATCH_SIZE) {
        const slice = pending.slice(i, i + BATCH_SIZE);
        await Promise.all(slice.map((item) => hydrateItem(item)));
      }
    }

    return {
      applyCachedPosters,
      hydrateCatalog,
      hydrateItem
    };
  }

  root.WMT = root.WMT || {};
  root.WMT.PosterHydrator = { createPosterHydrator };
})(typeof window !== "undefined" ? window : globalThis);
