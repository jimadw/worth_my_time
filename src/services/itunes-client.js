(function (root) {
  "use strict";

  const ITUNES_ENDPOINT = "https://itunes.apple.com/search";
  const CACHE_TTL_MS = 1000 * 60 * 30;
  const searchCache = new Map();

  const ARCHIVAL_TINTS = ["#5C5132", "#87613B", "#485947", "#63382E", "#495463", "#6E5238"];

  function pickTint(id) {
    return ARCHIVAL_TINTS[Math.abs(Number(id) || 0) % ARCHIVAL_TINTS.length];
  }

  function mapItunesMovie(raw) {
    const trackId = raw.trackId || Math.floor(Math.random() * 1e6);
    const title = raw.trackName || "Untitled Feature";
    const year = raw.releaseDate ? parseInt(raw.releaseDate.slice(0, 4), 10) : 2020;
    const runtimeMin = raw.trackTimeMillis ? Math.max(30, Math.round(raw.trackTimeMillis / 60000)) : 115;
    const artwork = raw.artworkUrl100
      ? String(raw.artworkUrl100).replace(/100x100bb/i, "600x600bb")
      : "";
    const director = raw.artistName || "Feature Film";
    const genre = raw.primaryGenreName || "Cinema";
    const synopsis = String(raw.longDescription || raw.shortDescription || "").replace(/\s+/g, " ").trim();

    return {
      id: "itunes-movie-" + trackId,
      itunesId: trackId,
      medium: "movie",
      title,
      year: Number.isFinite(year) ? year : 2020,
      subtitle: `${director} • ${runtimeMin}m Feature`,
      posterUrl: artwork,
      ambientHex: pickTint(trackId),
      rating: 0, // iTunes Search does not provide critic/user scores
      genres: [genre],
      synopsis,
      isFranchise: false,
      films: [{ id: "itunes-film-" + trackId, title, theatricalMin: runtimeMin }],
      source: "itunes"
    };
  }

  /**
   * JSONP fallback for browsers where file:// (Origin: null) triggers CORS rejection on iTunes.
   */
  function fetchItunesJsonp(url, signal) {
    if (typeof document === "undefined" || !document.head || typeof document.head.appendChild !== "function") {
      return Promise.reject(new Error("JSONP unavailable"));
    }
    return new Promise((resolve, reject) => {
      if (signal && signal.aborted) {
        const abortErr = new Error("Aborted");
        abortErr.name = "AbortError";
        reject(abortErr);
        return;
      }

      const cbName = "__wmtItunesCb_" + Date.now() + "_" + Math.floor(Math.random() * 1e5);
      const script = document.createElement("script");
      let settled = false;

      const cleanup = () => {
        try {
          delete root[cbName];
        } catch (_) {
          root[cbName] = undefined;
        }
        if (script.parentNode) script.parentNode.removeChild(script);
      };

      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        cleanup();
        reject(new Error("iTunes JSONP timeout"));
      }, 5000);

      if (signal) {
        signal.addEventListener("abort", () => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          cleanup();
          const abortErr = new Error("Aborted");
          abortErr.name = "AbortError";
          reject(abortErr);
        }, { once: true });
      }

      root[cbName] = (payload) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        resolve(payload);
      };

      script.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        cleanup();
        reject(new Error("iTunes JSONP load failed"));
      };

      script.src = url + "&callback=" + encodeURIComponent(cbName);
      document.head.appendChild(script);
    });
  }

  async function searchMovies(query, options) {
    const clean = (query || "").trim();
    if (clean.length < 2) return { items: [], fromLive: false };

    const key = clean.toLowerCase();
    const cached = searchCache.get(key);
    if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      return { items: cached.items, fromLive: true };
    }

    const sig = options && options.signal ? options.signal : undefined;
    const url = `${ITUNES_ENDPOINT}?term=${encodeURIComponent(clean)}&media=movie&entity=movie&limit=8`;
    try {
      let data = null;
      try {
        const res = await fetch(url, {
          signal: sig,
          headers: { Accept: "application/json" }
        });
        if (!res.ok) throw new Error("iTunes HTTP " + res.status);
        data = await res.json();
      } catch (fetchErr) {
        if (fetchErr && fetchErr.name === "AbortError") throw fetchErr;
        data = await fetchItunesJsonp(url, sig);
      }

      const list = Array.isArray(data && data.results) ? data.results : [];
      const items = list
        .filter((r) => r.trackName && r.trackTimeMillis)
        .map(mapItunesMovie);
      searchCache.set(key, { ts: Date.now(), items });
      return { items, fromLive: true };
    } catch (err) {
      if (err && err.name === "AbortError") return { items: [], aborted: true };
      return { items: [], fromLive: false, error: err ? err.message : "iTunes unreachable" };
    }
  }

  root.WMT = root.WMT || {};
  root.WMT.ItunesClient = {
    searchMovies,
    mapItunesMovie
  };
})(typeof window !== "undefined" ? window : globalThis);
