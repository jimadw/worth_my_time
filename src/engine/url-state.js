(function (root) {
  "use strict";

  /**
   * Compact URL Query Parameter Serializer / Deserializer for Shareable Links.
   * Zero backend required; resilient against malformed parameters and safe on file://.
   */
  function serializeStateToQuery(state) {
    const params = new URLSearchParams();
    if (!state) return "";

    if (state.mode && state.mode !== "reality") {
      params.set("m", state.mode);
    }
    if (state.category && state.category !== "all") {
      params.set("cat", state.category);
    }
    if (state.reverseHours != null && state.mode === "reverse") {
      params.set("rw", String(state.reverseHours));
    }

    const b = state.budget || {};
    if (b.mode === "split") {
      params.set("bm", "split");
      params.set("wd", String(b.weekdayHours != null ? b.weekdayHours : 1));
      params.set("we", String(b.weekendHours != null ? b.weekendHours : 3.5));
    } else if (b.dailyHours != null) {
      params.set("dh", String(b.dailyHours));
    }

    if (state.activeDrawerId) {
      params.set("id", state.activeDrawerId);
      const adj = state.adjustmentsById && state.adjustmentsById[state.activeDrawerId];
      if (adj) {
        if (adj.currentSeason > 1) params.set("s", String(adj.currentSeason));
        if (adj.currentEpisode > 1) params.set("e", String(adj.currentEpisode));
        if (adj.completedFilms > 0) params.set("cf", String(adj.completedFilms));
        if (adj.playedHours > 0) params.set("ph", String(adj.playedHours));
        if (adj.skipFillers) params.set("sf", "1");
        if (adj.skipIntro) params.set("si", "1");
        if (adj.playstyle && adj.playstyle !== "main") params.set("ps", adj.playstyle);
        if (adj.movieCut && adj.movieCut !== "theatrical") params.set("mc", adj.movieCut);
        if (adj.allowSplitLongMovies) params.set("sm", "1");
      }
    }

    if (Array.isArray(state.compareIds) && state.compareIds.length > 0) {
      params.set("cmp", state.compareIds.slice(0, 3).join(","));
    }
    if (state.isCompareModalOpen && Array.isArray(state.compareIds) && state.compareIds.length >= 2) {
      params.set("showdown", "1");
    }

    const str = params.toString();
    return str ? "?" + str : "";
  }

  function parseQueryToState(searchString) {
    const clean = (searchString || "").replace(/^\?/, "");
    if (!clean) return {};

    const params = new URLSearchParams(clean);
    const out = {};

    const m = params.get("m");
    if (m === "reality" || m === "reverse") out.mode = m;

    const cat = params.get("cat");
    if (["all", "anime", "series", "movie", "game"].includes(cat)) out.category = cat;

    const rw = parseFloat(params.get("rw"));
    if (Number.isFinite(rw) && rw > 0 && rw <= 100) out.reverseHours = rw;

    const bm = params.get("bm");
    const dh = parseFloat(params.get("dh"));
    const wd = parseFloat(params.get("wd"));
    const we = parseFloat(params.get("we"));

    if (bm === "split") {
      out.budget = {
        mode: "split",
        weekdayHours: Number.isFinite(wd) && wd >= 0 ? wd : 1,
        weekendHours: Number.isFinite(we) && we >= 0 ? we : 3.5
      };
    } else if (Number.isFinite(dh) && dh > 0) {
      out.budget = { mode: "flat", dailyHours: dh };
    }

    const id = params.get("id");
    if (id) {
      out.activeDrawerId = id;
      const adj = {};
      const s = parseInt(params.get("s"), 10);
      const e = parseInt(params.get("e"), 10);
      const cf = parseInt(params.get("cf"), 10);
      const ph = parseFloat(params.get("ph"));

      if (Number.isFinite(s) && s >= 1) adj.currentSeason = s;
      if (Number.isFinite(e) && e >= 1) adj.currentEpisode = e;
      if (Number.isFinite(cf) && cf >= 0) adj.completedFilms = cf;
      if (Number.isFinite(ph) && ph >= 0) adj.playedHours = ph;
      if (params.get("sf") === "1") adj.skipFillers = true;
      if (params.get("si") === "1") adj.skipIntro = true;

      const ps = params.get("ps");
      if (["main", "mainExtras", "completionist"].includes(ps)) adj.playstyle = ps;

      const mc = params.get("mc");
      if (["theatrical", "extended"].includes(mc)) adj.movieCut = mc;

      if (params.get("sm") === "1") adj.allowSplitLongMovies = true;
      if (Object.keys(adj).length > 0) {
        out.drawerAdjustments = adj;
      }
    }

    const cmp = params.get("cmp");
    if (cmp) {
      const ids = cmp.split(",").map((x) => x.trim()).filter(Boolean).slice(0, 3);
      if (ids.length > 0) out.compareIds = ids;
    }

    if (params.get("showdown") === "1") {
      out.isCompareModalOpen = true;
    }

    return out;
  }

  function buildShareableUrl(currentHref, state) {
    const query = serializeStateToQuery(state);
    const base = String(currentHref || "").split("?")[0].split("#")[0];
    return base + query;
  }

  const api = {
    serializeStateToQuery,
    parseQueryToState,
    buildShareableUrl
  };

  root.WMT = root.WMT || {};
  root.WMT.UrlState = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
