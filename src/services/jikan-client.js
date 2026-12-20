(function (root) {
  "use strict";

  const JIKAN_ENDPOINT = "https://api.jikan.moe/v4/anime";
  const CACHE_TTL_MS = 1000 * 60 * 30;
  const memoryCache = new Map();

  const ARCHIVAL_TINTS = [
    "#7A3B2E",
    "#6E5536",
    "#4E6354",
    "#5B5343",
    "#5C4962",
    "#694A39",
    "#4D5A66"
  ];

  function parseJikanDurationMin(durationStr) {
    if (!durationStr || typeof durationStr !== "string") return 24;
    const hrMatch = durationStr.match(/(\d+)\s*hr/i);
    const minMatch = durationStr.match(/(\d+)\s*min/i);
    const hrs = hrMatch ? parseInt(hrMatch[1], 10) : 0;
    const mins = minMatch ? parseInt(minMatch[1], 10) : 0;
    const total = hrs * 60 + mins;
    return total > 0 ? total : 24;
  }

  function pickTintForId(malId) {
    const idx = Math.abs(Number(malId) || 0) % ARCHIVAL_TINTS.length;
    return ARCHIVAL_TINTS[idx];
  }

  /**
   * Map a raw Jikan v4 anime record into a unified MediaItem.
   * If a matching malId exists in the curated catalog, merge its filler/cliffhanger metadata.
   */
  function mapJikanAnime(raw, curatedByMalId) {
    const existing = curatedByMalId && curatedByMalId.get(raw.mal_id);
    if (existing) {
      return existing;
    }

    const isMovie = raw.type === "Movie";
    const avgMin = parseJikanDurationMin(raw.duration);
    const title = raw.title_english || raw.title || "Untitled Anime";
    const studio = Array.isArray(raw.studios) && raw.studios.length > 0 ? raw.studios[0].name : "Anime";
    const episodes = Number(raw.episodes) || (isMovie ? 1 : 12);
    const year = raw.year || (raw.aired && raw.aired.prop && raw.aired.prop.from && raw.aired.prop.from.year) || 2020;
    const posterUrl =
      (raw.images && raw.images.jpg && (raw.images.jpg.large_image_url || raw.images.jpg.image_url)) || "";
    const genres = Array.isArray(raw.genres) ? raw.genres.slice(0, 3).map((g) => g.name) : ["Anime"];
    const synopsis = raw.synopsis
      ? String(raw.synopsis).replace(/\[Written by MAL Rewrite\]/gi, "").replace(/\s+/g, " ").trim()
      : "";

    if (isMovie) {
      return {
        id: "jikan-movie-" + raw.mal_id,
        malId: raw.mal_id,
        medium: "movie",
        title,
        year,
        subtitle: studio + " • Animated Feature",
        posterUrl,
        ambientHex: pickTintForId(raw.mal_id),
        rating: raw.score || 7.5,
        genres,
        synopsis,
        isFranchise: false,
        films: [{ id: "jikan-film-" + raw.mal_id, title, theatricalMin: avgMin }],
        source: "jikan"
      };
    }

    return {
      id: "jikan-anime-" + raw.mal_id,
      malId: raw.mal_id,
      medium: "anime",
      title,
      year,
      subtitle: studio + " • " + episodes + " Episodes",
      posterUrl,
      ambientHex: pickTintForId(raw.mal_id),
      rating: raw.score || 7.5,
      genres,
      synopsis,
      totalEpisodes: episodes,
      avgEpisodeMin: avgMin,
      introOutroMin: 3,
      numberingMode: "absolute",
      fillerRanges: [],
      arcs: [],
      cliffhangers: [],
      source: "jikan"
    };
  }

  /**
   * Search Jikan v4 directly in the browser with abort + graceful fallback.
   * Never throws unhandled errors when offline or rate-limited.
   */
  async function searchAnime(query, options) {
    const clean = (query || "").trim();
    if (clean.length < 2) return { items: [], fromLive: false };

    const cacheKey = clean.toLowerCase();
    const cached = memoryCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return { items: cached.items, fromLive: true };
    }

    const url = JIKAN_ENDPOINT + "?q=" + encodeURIComponent(clean) + "&limit=8&sfw=true";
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
      const response = await fetch(url, {
        signal: timeoutController ? timeoutController.signal : extSignal,
        headers: { Accept: "application/json" }
      });
      if (!response.ok) {
        return { items: [], fromLive: false, error: "Jikan HTTP " + response.status };
      }
      const payload = await response.json();
      const curatedByMalId = options && options.curatedByMalId;
      const list = Array.isArray(payload && payload.data) ? payload.data : [];
      const items = list.map((raw) => mapJikanAnime(raw, curatedByMalId));
      memoryCache.set(cacheKey, { timestamp: Date.now(), items });
      return { items, fromLive: true };
    } catch (err) {
      if (extSignal && extSignal.aborted) {
        return { items: [], aborted: true };
      }
      return { items: [], fromLive: false, error: "Offline or timed out" };
    } finally {
      if (timer) clearTimeout(timer);
      if (extSignal) extSignal.removeEventListener("abort", onExtAbort);
    }
  }

  root.WMT = root.WMT || {};
  root.WMT.JikanClient = {
    searchAnime,
    mapJikanAnime,
    parseJikanDurationMin
  };
})(typeof window !== "undefined" ? window : globalThis);
