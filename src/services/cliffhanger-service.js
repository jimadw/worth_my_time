(function (root) {
  "use strict";

  const CACHE_KEY = "wmt_cliffhanger_cache_v1";

  function loadCache() {
    try {
      const raw = root.localStorage ? root.localStorage.getItem(CACHE_KEY) : null;
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function saveCache(cache) {
    try {
      if (root.localStorage) {
        root.localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
      }
    } catch (_) {
      // Ignore storage restrictions
    }
  }

  /**
   * Hybrid Cliffhanger Resolver:
   * 1. Returns curated local cliffhangers immediately.
   * 2. Checks localStorage cache for live-fetched titles.
   * 3. Optionally queries stateless `/api/cliffhanger-check` when hosted on HTTP with serverless support.
   *    Never blocks or errors in pure static / file:// mode.
   */
  async function resolveCliffhangers(item) {
    if (!item) return [];
    if (Array.isArray(item.cliffhangers) && item.cliffhangers.length > 0) {
      return item.cliffhangers;
    }

    const cache = loadCache();
    if (Array.isArray(cache[item.id])) {
      return cache[item.id];
    }

    // Only attempt optional serverless check over http/https (never file://)
    const isHttp = typeof location !== "undefined" && (location.protocol === "http:" || location.protocol === "https:");
    if (!isHttp || (item.medium !== "anime" && item.medium !== "series")) {
      return [];
    }

    try {
      const url = `/api/cliffhanger-check?title=${encodeURIComponent(item.title)}&medium=${encodeURIComponent(item.medium)}`;
      const res = await fetch(url, { headers: { Accept: "application/json" } });
      if (!res.ok) return [];
      const data = await res.json();
      if (data && Array.isArray(data.markers)) {
        cache[item.id] = data.markers;
        saveCache(cache);
        return data.markers;
      }
    } catch (_) {
      // Pure static host without serverless route: graceful fallback to whole-episode pacing
    }
    return [];
  }

  root.WMT = root.WMT || {};
  root.WMT.CliffhangerService = { resolveCliffhangers };
})(typeof window !== "undefined" ? window : globalThis);
