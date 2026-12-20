(function (root) {
  "use strict";

  const SEARCH_ENDPOINT = "https://api.tvmaze.com/search/shows";
  const SHOW_ENDPOINT = "https://api.tvmaze.com/shows";
  const CACHE_TTL_MS = 1000 * 60 * 30;
  const searchCache = new Map();
  const episodesCache = new Map();

  const ARCHIVAL_TINTS = ["#6D6234", "#4E5B52", "#3C575C", "#5C4962", "#7A5230", "#4D5A66"];

  function pickTint(id) {
    return ARCHIVAL_TINTS[Math.abs(Number(id) || 0) % ARCHIVAL_TINTS.length];
  }

  function stripHtml(html) {
    if (!html) return "";
    return String(html)
      .replace(/<[^>]*>/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function mapTvMazeShow(entry) {
    const show = entry && entry.show ? entry.show : entry;
    const year = show.premiered ? parseInt(show.premiered.slice(0, 4), 10) : 2020;
    const avgMin = Number(show.averageRuntime || show.runtime) || 45;
    const network = (show.network && show.network.name) || (show.webChannel && show.webChannel.name) || "TV Series";
    const posterUrl = (show.image && (show.image.medium || show.image.original)) || "";
    const rating = show.rating && show.rating.average ? Number(show.rating.average) : 7.5;
    const genres = Array.isArray(show.genres) && show.genres.length > 0 ? show.genres.slice(0, 3) : ["Series"];
    const synopsis = stripHtml(show.summary);
    const isAnimeLike =
      genres.some((g) => String(g).toLowerCase() === "anime") ||
      (show.type === "Animation" && String(show.language || "").toLowerCase() === "japanese");

    return {
      id: "tvmaze-series-" + show.id,
      tvMazeId: show.id,
      medium: isAnimeLike ? "anime" : "series",
      isAnimeLike,
      title: show.name || "Untitled Series",
      year: Number.isFinite(year) ? year : 2020,
      subtitle: `${network} • Live TVMaze`,
      posterUrl,
      ambientHex: pickTint(show.id),
      rating,
      genres,
      synopsis,
      totalEpisodes: 10, // Updated accurately via enrichTvMazeShow on inspect
      avgEpisodeMin: avgMin,
      introOutroMin: isAnimeLike ? 3 : 2.5,
      numberingMode: "seasonal",
      seasons: [{ season: 1, episodes: 10 }],
      arcs: [],
      cliffhangers: [],
      source: "tvmaze",
      needsEpisodeEnrichment: true
    };
  }

  async function searchSeries(query, options) {
    const clean = (query || "").trim();
    if (clean.length < 2) return { items: [], fromLive: false };

    const key = clean.toLowerCase();
    const cached = searchCache.get(key);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return { items: cached.items, fromLive: true };
    }

    const timeoutController = typeof AbortController !== "undefined" ? new AbortController() : null;
    const extSignal = options && options.signal;
    const onExtAbort = () => {
      if (timeoutController) timeoutController.abort();
    };
    if (extSignal && timeoutController) {
      if (extSignal.aborted) return { items: [], aborted: true };
      extSignal.addEventListener("abort", onExtAbort, { once: true });
    }
    const timer = timeoutController ? setTimeout(() => timeoutController.abort(), 5000) : null;

    try {
      const res = await fetch(`${SEARCH_ENDPOINT}?q=${encodeURIComponent(clean)}`, {
        signal: timeoutController ? timeoutController.signal : extSignal,
        headers: { Accept: "application/json" }
      });
      if (!res.ok) return { items: [], fromLive: false, error: "TVMaze HTTP " + res.status };
      const data = await res.json();
      const list = Array.isArray(data) ? data.slice(0, 8) : [];
      const items = list.map(mapTvMazeShow);
      searchCache.set(key, { ts: Date.now(), items });
      return { items, fromLive: true };
    } catch (err) {
      if (extSignal && extSignal.aborted) return { items: [], aborted: true };
      return { items: [], fromLive: false, error: "TVMaze unreachable" };
    } finally {
      if (timer) clearTimeout(timer);
      if (extSignal) extSignal.removeEventListener("abort", onExtAbort);
    }
  }

  /**
   * Lazily fetch exact season breakdown & episode count when inspecting a live TVMaze show.
   */
  async function enrichSeriesEpisodes(item) {
    if (!item || !item.tvMazeId || !item.needsEpisodeEnrichment) return false;
    if (episodesCache.has(item.tvMazeId)) {
      Object.assign(item, episodesCache.get(item.tvMazeId), { needsEpisodeEnrichment: false });
      return true;
    }

    try {
      const res = await fetch(`${SHOW_ENDPOINT}/${item.tvMazeId}/episodes`, {
        headers: { Accept: "application/json" }
      });
      if (!res.ok) return false;
      const eps = await res.json();
      if (!Array.isArray(eps) || eps.length === 0) return false;

      const regularEps = eps.filter((ep) => ep.season && ep.number);
      const sourceEps = regularEps.length > 0 ? regularEps : eps;
      const seasonMap = new Map();
      let runtimeSum = 0;
      let runtimeCount = 0;

      sourceEps.forEach((ep) => {
        const sNum = Number(ep.season) || 1;
        seasonMap.set(sNum, (seasonMap.get(sNum) || 0) + 1);
        if (ep.runtime) {
          runtimeSum += Number(ep.runtime);
          runtimeCount += 1;
        }
      });

      const seasons = Array.from(seasonMap.entries())
        .sort((a, b) => a[0] - b[0])
        .map(([season, episodes]) => ({ season, episodes }));

      // Genuine multi-season only when > 1 season and all season numbers are sequential integers (< 100)
      const hasValidMultiSeason =
        seasons.length > 1 &&
        seasons.every((s) => Number(s.season) >= 1 && Number(s.season) < 100);
      const forceAbsolute = !hasValidMultiSeason;

      const totalEpisodes = sourceEps.length;
      const avgEpisodeMin = runtimeCount > 0 ? Math.round(runtimeSum / runtimeCount) : item.avgEpisodeMin;
      const network = item.subtitle.split(" • ")[0];
      const patch = {
        totalEpisodes,
        avgEpisodeMin,
        numberingMode: forceAbsolute ? "absolute" : "seasonal",
        seasons: forceAbsolute ? [] : seasons,
        subtitle: forceAbsolute
          ? `${network} • ${totalEpisodes} Episodes`
          : `${network} • ${seasons.length} Seasons • ${totalEpisodes} Episodes`
      };

      episodesCache.set(item.tvMazeId, patch);
      Object.assign(item, patch, { needsEpisodeEnrichment: false });
      return true;
    } catch (_) {
      return false;
    }
  }

  root.WMT = root.WMT || {};
  root.WMT.TvMazeClient = {
    searchSeries,
    enrichSeriesEpisodes,
    mapTvMazeShow
  };
})(typeof window !== "undefined" ? window : globalThis);
