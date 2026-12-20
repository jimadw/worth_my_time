const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

/**
 * Lightweight DOM + Event Delegation Harness verifying that all browser scripts
 * from index.html load cleanly in order and every interactive flow executes
 * without runtime errors.
 */
function createDomHarness() {
  const storage = new Map();

  class FakeClassList {
    constructor(el) {
      this.el = el;
      this.set = new Set();
    }
    add(...names) {
      names.forEach((n) => this.set.add(n));
    }
    remove(...names) {
      names.forEach((n) => this.set.delete(n));
    }
    contains(name) {
      return this.set.has(name);
    }
  }

  class FakeElement {
    constructor(id, tagName = "DIV") {
      this.id = id || "";
      this.tagName = tagName.toUpperCase();
      this._innerHTML = "";
      this.attrs = {};
      this.style = { setProperty() {} };
      this.classList = new FakeClassList(this);
      this.listeners = {};
      this.value = "";
      this.textContent = "";
    }
    set innerHTML(html) {
      this._innerHTML = String(html);
    }
    get innerHTML() {
      return this._innerHTML;
    }
    setAttribute(k, v) {
      this.attrs[k] = String(v);
    }
    removeAttribute(k) {
      delete this.attrs[k];
    }
    getAttribute(k) {
      return this.attrs[k] !== undefined ? this.attrs[k] : null;
    }
    hasAttribute(k) {
      return this.attrs[k] !== undefined;
    }
    addEventListener(type, fn) {
      this.listeners[type] = this.listeners[type] || [];
      this.listeners[type].push(fn);
    }
    dispatchEvent(type, eventObj) {
      const list = this.listeners[type] || [];
      list.forEach((fn) => fn(eventObj));
    }
    querySelector(sel) {
      this._sub = this._sub || {};
      if (this._sub[sel]) return this._sub[sel];
      if (sel.startsWith("#")) {
        const id = sel.slice(1);
        if (this._innerHTML.includes(`id="${id}"`)) {
          this._sub[sel] = new FakeElement(id, "DIV");
          return this._sub[sel];
        }
      }
      if (sel.startsWith("[") || sel.startsWith(".") || sel.startsWith("label")) {
        this._sub[sel] = new FakeElement("", "SPAN");
        return this._sub[sel];
      }
      return null;
    }
    querySelectorAll() {
      return [];
    }
    focus() {}
    blur() {}
    setSelectionRange() {}
    appendChild() {}
    remove() {}
  }

  const containers = {
    "ambient-wash": new FakeElement("ambient-wash"),
    "header-dock": new FakeElement("header-dock"),
    "workspace-root": new FakeElement("workspace-root"),
    "overview-layer": new FakeElement("overview-layer"),
    "drawer-layer": new FakeElement("drawer-layer"),
    "utility-layer": new FakeElement("utility-layer"),
    "modal-layer": new FakeElement("modal-layer")
  };

  const docListeners = {};
  const fakeDocument = {
    activeElement: null,
    body: new FakeElement("body", "BODY"),
    createElement(tag) {
      return new FakeElement("", tag);
    },
    getElementById(id) {
      return containers[id] || null;
    },
    addEventListener(type, fn) {
      docListeners[type] = docListeners[type] || [];
      docListeners[type].push(fn);
    },
    execCommand() {}
  };

  const context = {
    console,
    setTimeout,
    clearTimeout,
    URLSearchParams,
    CSS: { escape: (s) => s },
    AbortController,
    fetch: async () => ({ ok: false }),
    FormData: class {
      constructor(form) {
        this._data = form._fields || {};
      }
      get(k) {
        return this._data[k];
      }
    },
    localStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v))
    },
    location: {
      href: "file:///C:/worth_my_time/index.html",
      protocol: "file:",
      search: ""
    },
    history: {
      replaceState() {}
    },
    scrollTo() {},
    navigator: {
      clipboard: {
        writeText: async (text) => {
          context.__lastCopied = text;
        }
      }
    },
    document: fakeDocument
  };
  context.window = context;
  context.globalThis = context;
  vm.createContext(context);

  const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
  const scriptMatches = [...html.matchAll(/<script\s+defer\s+src="([^"]+)"><\/script>/g)];
  assert.ok(scriptMatches.length >= 14, "Expected all deferred scripts in index.html");

  for (const m of scriptMatches) {
    const scriptPath = path.join(__dirname, "..", m[1]);
    const code = fs.readFileSync(scriptPath, "utf8");
    vm.runInContext(code, context, { filename: m[1] });
  }

  // Trigger DOMContentLoaded
  (docListeners.DOMContentLoaded || []).forEach((fn) => fn());

  return { context, containers, docListeners };
}

function makeTarget(attrs, extra = {}) {
  return Object.assign(
    {
      tagName: extra.tagName || "BUTTON",
      value: extra.value || "",
      closest(selector) {
        const attrMatch = selector.match(/^\[([^=\]]+)(?:="([^"]+)")?\]$/);
        if (attrMatch) {
          const k = attrMatch[1];
          const v = attrMatch[2];
          if (attrs[k] !== undefined && (v === undefined || attrs[k] === v)) {
            return {
              getAttribute: (key) => (attrs[key] !== undefined ? String(attrs[key]) : null),
              hasAttribute: (key) => attrs[key] !== undefined
            };
          }
        }
        return null;
      },
      getAttribute: (key) => (attrs[key] !== undefined ? String(attrs[key]) : null),
      hasAttribute: (key) => attrs[key] !== undefined
    },
    extra
  );
}

test("All index.html scripts load in order and render initial Archival Cinema UI", () => {
  const { containers } = createDomHarness();

  const headerHtml = containers["header-dock"].innerHTML;
  const workspaceHtml = containers["workspace-root"].innerHTML;

  assert.ok(headerHtml.includes("Set your daily free time"));
  assert.ok(headerHtml.includes("Split Weekends"));
  assert.ok(!headerHtml.includes("[ ALL ]"));
  assert.ok(workspaceHtml.includes("Neon Genesis Evangelion"));
  assert.ok(workspaceHtml.includes("DAYS NEEDED"));
  assert.ok(workspaceHtml.includes("View Plan"));
  assert.ok(workspaceHtml.includes("library_600x900_2x.jpg"));
  assert.ok(workspaceHtml.includes("Filler maps and cliffhanger safe-stops are available on curated titles"));
});

test("Category tabs, Mode Switcher, Deep Dive Drawer, Compare Modal, and Reverse Budget all respond cleanly", async () => {
  const { context, containers, docListeners } = createDomHarness();

  // 1. Category filter -> Games
  containers["header-dock"].dispatchEvent("click", {
    target: makeTarget({ "data-action": "set-category", "data-category": "game" })
  });
  assert.ok(containers["workspace-root"].innerHTML.includes("Elden Ring"));
  assert.ok(!containers["workspace-root"].innerHTML.includes("Neon Genesis Evangelion"));

  // 2. Category filter -> All
  containers["header-dock"].dispatchEvent("click", {
    target: makeTarget({ "data-action": "set-category", "data-category": "all" })
  });
  assert.ok(containers["workspace-root"].innerHTML.includes("Neon Genesis Evangelion"));

  // 3a. Click card body -> Opens Quick Overview Modal with synopsis & snapshot
  containers["workspace-root"].dispatchEvent("click", {
    target: makeTarget({ "data-action": "open-overview", "data-id": "anime-evangelion" })
  });
  assert.ok(containers["overview-layer"].classList.contains("is-open"));
  assert.ok(!containers["drawer-layer"].classList.contains("is-open"));
  assert.ok(containers["overview-layer"].innerHTML.includes("Shinji Ikari"));
  assert.ok(containers["overview-layer"].innerHTML.includes("View Plan"));

  // 3b. Click "View Plan" inside Overview Modal -> transitions to 2-column Planner Modal
  containers["overview-layer"].dispatchEvent("click", {
    target: makeTarget({ "data-overview-action": "view-plan" })
  });
  assert.ok(!containers["overview-layer"].classList.contains("is-open"));
  assert.ok(containers["drawer-layer"].classList.contains("is-open"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("planner-body-grid"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("planner-left-col"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("planner-right-col"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("SMART PACING SESSION TIMELINE"));

  // 4. Toggle Skip Intro inside Planner Modal
  containers["drawer-layer"].dispatchEvent("click", {
    target: makeTarget({ "data-adj-toggle": "skipIntro" })
  });
  assert.ok(containers["drawer-layer"].innerHTML.includes("is-on"));

  // 5. Copy Share Link inside Planner Modal
  containers["drawer-layer"].dispatchEvent("click", {
    target: makeTarget({ "data-drawer-action": "copy-share" })
  });
  await new Promise((r) => setTimeout(r, 10));
  assert.ok(context.__lastCopied.includes("id=anime-evangelion"));

  // 6a. ESC closes Planner Modal; 6b. Direct View Plan button on card bypasses Overview
  (docListeners.keydown || []).forEach((fn) => fn({ key: "Escape", preventDefault() {} }));
  assert.ok(!containers["drawer-layer"].classList.contains("is-open"));

  // Verify custom Season dropdown + Episode Selector Grid + verdict-val inside Planner Modal (Breaking Bad)
  containers["workspace-root"].dispatchEvent("click", {
    stopPropagation() {},
    target: makeTarget({ "data-action": "inspect-item", "data-id": "series-breaking-bad" })
  });
  assert.ok(containers["drawer-layer"].classList.contains("is-open"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("archival-dropdown"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("ep-grid"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("ep-legend"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("verdict-val"));
  assert.ok(!containers["drawer-layer"].innerHTML.includes("<select"));

  // Click episode tile 4 -> updates to Ep 4 of 7 and marks Ep 1-3 watched
  containers["drawer-layer"].dispatchEvent("click", {
    target: makeTarget({ "data-ep-select": "4" })
  });
  const epLabel = containers["drawer-layer"].querySelector('label[for="ep-jump-input"]');
  const epGridArea = containers["drawer-layer"].querySelector("#ep-grid-area");
  assert.ok(epLabel.textContent.includes("Ep 4 of 7"));
  assert.ok(epGridArea.innerHTML.includes("ep-tile is-watched"));

  // Video Game (Elden Ring) retains custom -/+ archival-stepper for hours played
  containers["workspace-root"].dispatchEvent("click", {
    stopPropagation() {},
    target: makeTarget({ "data-action": "inspect-item", "data-id": "game-elden-ring" })
  });
  assert.ok(containers["drawer-layer"].innerHTML.includes("archival-stepper"));

  // Long Anime (One Piece) has fillerRanges -> renders Skip Fillers toggle and omits filler-missing-note
  containers["workspace-root"].dispatchEvent("click", {
    stopPropagation() {},
    target: makeTarget({ "data-action": "inspect-item", "data-id": "anime-one-piece" })
  });
  assert.ok(containers["drawer-layer"].innerHTML.includes("ep-chunk-tabs"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("1–100"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("ep-tile is-filler"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("ep-cliff-dot"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("Skip Filler Episodes"));
  assert.ok(!containers["drawer-layer"].innerHTML.includes("filler-missing-note"));

  // Genuine seasonal anime without fillerRanges (Attack on Titan) -> renders Current Season dropdown + filler-missing-note
  containers["workspace-root"].dispatchEvent("click", {
    stopPropagation() {},
    target: makeTarget({ "data-action": "inspect-item", "data-id": "anime-aot" })
  });
  assert.ok(containers["drawer-layer"].innerHTML.includes("Current Season"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("Season 1 (25 eps)"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("filler-missing-note"));

  // Re-open One Piece to test Jump to Ep 520 + Skip Fillers strikethrough
  containers["workspace-root"].dispatchEvent("click", {
    stopPropagation() {},
    target: makeTarget({ "data-action": "inspect-item", "data-id": "anime-one-piece" })
  });

  // Jump to Ep 520 -> switches to 501-600 chunk; Skip Fillers marks filler tiles as skipped
  containers["drawer-layer"].dispatchEvent("input", {
    target: makeTarget({ "data-ep-jump": "", max: "1122" }, { tagName: "INPUT", value: "520" })
  });
  const opLabel = containers["drawer-layer"].querySelector('label[for="ep-jump-input"]');
  const opGridArea = containers["drawer-layer"].querySelector("#ep-grid-area");
  assert.ok(opLabel.textContent.includes("Ep 520 of 1122"));
  assert.ok(opGridArea.innerHTML.includes("501–600"));
  containers["drawer-layer"].dispatchEvent("click", {
    target: makeTarget({ "data-adj-toggle": "skipFillers" })
  });
  assert.ok(containers["drawer-layer"].innerHTML.includes("is-skipped"));

  // Re-open Breaking Bad to test Season dropdown + ESC-closes-dropdown-first
  containers["workspace-root"].dispatchEvent("click", {
    stopPropagation() {},
    target: makeTarget({ "data-action": "inspect-item", "data-id": "series-breaking-bad" })
  });

  // Open Season dropdown -> ESC closes dropdown first without closing Planner Modal
  containers["drawer-layer"].dispatchEvent("click", {
    target: makeTarget({ "data-dropdown-toggle": "currentSeason" })
  });
  assert.ok(containers["drawer-layer"].innerHTML.includes("dropdown-menu"));
  (docListeners.keydown || []).forEach((fn) => fn({ key: "Escape", preventDefault() {} }));
  assert.ok(!containers["drawer-layer"].innerHTML.includes("dropdown-menu"));
  assert.ok(containers["drawer-layer"].classList.contains("is-open"));

  // Select Season 2 via custom dropdown
  containers["drawer-layer"].dispatchEvent("click", {
    target: makeTarget({ "data-dropdown-toggle": "currentSeason" })
  });
  containers["drawer-layer"].dispatchEvent("click", {
    target: makeTarget({ "data-dropdown-select": "currentSeason", "data-dropdown-value": "2" })
  });
  assert.ok(containers["drawer-layer"].innerHTML.includes("Season 2 (13 eps)"));

  // Test brand home button resets mode, category, search, and closes Planner Modal
  containers["header-dock"].dispatchEvent("click", {
    target: makeTarget({ "data-action": "go-home" })
  });
  assert.ok(!containers["drawer-layer"].classList.contains("is-open"));
  assert.ok(containers["workspace-root"].innerHTML.includes("Neon Genesis Evangelion"));

  // 7. Queue 3 items -> 4th item is blocked with 3/3 warning; Modal X button closes cleanly
  containers["workspace-root"].dispatchEvent("click", {
    stopPropagation() {},
    target: makeTarget({ "data-action": "toggle-compare", "data-id": "game-elden-ring" })
  });
  assert.ok(containers["utility-layer"].innerHTML.includes("is-entering"));
  assert.ok(containers["utility-layer"].innerHTML.includes("compare-chip-thumb"));
  assert.ok(containers["utility-layer"].innerHTML.includes("Add 1 more to compare"));

  containers["workspace-root"].dispatchEvent("click", {
    stopPropagation() {},
    target: makeTarget({ "data-action": "toggle-compare", "data-id": "series-breaking-bad" })
  });
  assert.ok(containers["utility-layer"].innerHTML.includes("is-pulsing"));
  assert.ok(containers["utility-layer"].innerHTML.includes("2 / 3 QUEUED"));
  assert.ok(containers["utility-layer"].innerHTML.includes("Compare Now (2)"));

  // Add 3rd item
  containers["workspace-root"].dispatchEvent("click", {
    stopPropagation() {},
    target: makeTarget({ "data-action": "toggle-compare", "data-id": "anime-evangelion" })
  });
  assert.ok(containers["utility-layer"].innerHTML.includes("3 / 3 QUEUED"));

  // Attempt 4th item -> must NOT overwrite oldest, must show 3/3 warning
  containers["workspace-root"].dispatchEvent("click", {
    stopPropagation() {},
    target: makeTarget({ "data-action": "toggle-compare", "data-id": "movie-parasite" })
  });
  assert.ok(containers["utility-layer"].innerHTML.includes("Compare tray full (3/3)"));
  assert.ok(containers["utility-layer"].innerHTML.includes("is-warning-pulse"));
  assert.ok(containers["utility-layer"].innerHTML.includes("Elden Ring"));
  assert.ok(!containers["utility-layer"].innerHTML.includes("Parasite"));

  containers["utility-layer"].dispatchEvent("click", {
    target: makeTarget({ "data-tray-action": "open-modal" })
  });
  assert.ok(containers["modal-layer"].classList.contains("is-open"));
  const modalHtml = containers["modal-layer"].innerHTML;
  assert.ok(!modalHtml.includes("onclick=\"event.stopPropagation()\""));
  assert.ok(modalHtml.includes("Backlog Comparison"));
  assert.ok(modalHtml.includes("VERDICT &amp; OPPORTUNITY COST"));
  assert.ok(modalHtml.includes("Best Acclaim-to-Time Balance"));
  assert.ok(modalHtml.includes("CRITICAL / USER RATING"));
  assert.ok(modalHtml.includes("PROPORTIONAL COMMITMENT SCALE"));
  assert.ok(modalHtml.includes("FASTEST FINISH"));
  assert.ok(modalHtml.includes("BEST VALUE FOR TIME"));
  assert.ok(modalHtml.includes("AVG SESSION"));
  assert.ok(!modalHtml.includes("DAILY INTENSITY"));
  assert.ok(modalHtml.includes("BACK-TO-BACK COMBINED BACKLOG"));

  // Clicking inside modal-card (non-action) must NOT close modal
  containers["modal-layer"].dispatchEvent("click", {
    target: makeTarget({}, { tagName: "DIV" })
  });
  assert.ok(containers["modal-layer"].classList.contains("is-open"));

  // Clicking X close button inside modal-card MUST close modal
  containers["modal-layer"].dispatchEvent("click", {
    target: makeTarget({ "data-modal-action": "close" })
  });
  assert.ok(!containers["modal-layer"].classList.contains("is-open"));

  // Verify live TVMaze anime detection (seasonal preserved initially until enrichment inspects episodes)
  const tvAnime = context.WMT.TvMazeClient.mapTvMazeShow({
    show: {
      id: 2100,
      name: "Bleach",
      type: "Animation",
      language: "Japanese",
      premiered: "2004-10-05",
      averageRuntime: 25,
      rating: { average: 8.2 },
      genres: ["Action", "Anime", "Fantasy"]
    }
  });
  assert.equal(tvAnime.medium, "anime");
  assert.equal(tvAnime.isAnimeLike, true);

  // Even if an item carries year-based seasons (Season 2004, 2005), TimeCalculator & Planner force continuous absolute mode
  const yearSeasonItem = {
    id: "year-season-test",
    medium: "anime",
    title: "Continuous Anime Test",
    year: 2004,
    subtitle: "366 Episodes",
    totalEpisodes: 366,
    avgEpisodeMin: 24,
    numberingMode: "seasonal",
    seasons: [{ season: 2004, episodes: 13 }, { season: 2005, episodes: 49 }]
  };
  assert.equal(context.WMT.TimeCalculator.shouldUseSeasonalMode(yearSeasonItem), false);
  assert.equal(context.WMT.TimeCalculator.getSeasonEpisodeLabel(yearSeasonItem, 15), "EP 15");

  // Also ensure DeepDiveDrawer omits "Current Season" dropdown for yearSeasonItem
  const tempDrawerContainer = context.document.createElement("DIV");
  context.WMT.DeepDiveDrawer.createDeepDiveDrawer(tempDrawerContainer, {}).render(
    { budget: { mode: "flat", dailyHours: 1.5 }, adjustmentsById: {}, compareIds: [] },
    yearSeasonItem
  );
  assert.ok(!tempDrawerContainer.innerHTML.includes("Current Season"));
  assert.ok(tempDrawerContainer.innerHTML.includes("1–100"));

  // Verify live TVMaze & iTunes mappers (including synopsis HTML stripping & longDescription)
  const tvItem = context.WMT.TvMazeClient.mapTvMazeShow({
    show: { id: 169, name: "Breaking Bad", premiered: "2008-01-20", averageRuntime: 60, rating: { average: 9.2 }, genres: ["Drama"], summary: "<p>A chemistry teacher turns to crime.</p>" }
  });
  assert.equal(tvItem.medium, "series");
  assert.equal(tvItem.tvMazeId, 169);
  assert.equal(tvItem.synopsis, "A chemistry teacher turns to crime.");

  const movieItem = context.WMT.ItunesClient.mapItunesMovie({
    trackId: 999, trackName: "Arrival", releaseDate: "2016-11-11T08:00:00Z", trackTimeMillis: 6960000, artworkUrl100: "https://example.com/100x100bb.jpg", longDescription: "A linguist communicates with extraterrestrial visitors."
  });
  assert.equal(movieItem.medium, "movie");
  assert.equal(movieItem.films[0].theatricalMin, 116);
  assert.ok(movieItem.posterUrl.includes("600x600bb"));
  assert.equal(movieItem.synopsis, "A linguist communicates with extraterrestrial visitors.");

  // 8. Switch to Reverse Budget -> select 12h Weekend
  containers["header-dock"].dispatchEvent("click", {
    target: makeTarget({ "data-action": "set-mode", "data-mode": "reverse" })
  });
  assert.ok(containers["workspace-root"].innerHTML.includes("Reverse Time Budget"));

  containers["workspace-root"].dispatchEvent("click", {
    target: makeTarget({ "data-reverse-preset": "12" })
  });
  assert.ok(containers["workspace-root"].innerHTML.includes("COMPLETE EXPERIENCES UNDER 12 HOURS"));
  assert.ok(containers["workspace-root"].innerHTML.includes("Cyberpunk: Edgerunners"));

  // 9. Custom Title submit -> shows CUSTOM tag + Delete button -> Delete removes & shows toast
  containers["header-dock"].dispatchEvent("click", {
    target: makeTarget({ "data-action": "set-mode", "data-mode": "reality" })
  });
  containers["workspace-root"].dispatchEvent("submit", {
    preventDefault() {},
    target: {
      closest: () => ({ _fields: { title: "Custom Indie Show", countOrHours: "14" } })
    }
  });
  assert.ok(containers["drawer-layer"].classList.contains("is-open"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("Custom Indie Show"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("CUSTOM"));
  assert.ok(containers["drawer-layer"].innerHTML.includes("delete-custom"));
  assert.ok(containers["workspace-root"].innerHTML.includes("Custom Indie Show"));
  assert.ok(containers["workspace-root"].innerHTML.includes("Delete"));

  // Delete from Planner Modal -> closes modal, removes card, shows toast
  containers["drawer-layer"].dispatchEvent("click", {
    target: makeTarget({ "data-drawer-action": "delete-custom" })
  });
  assert.ok(!containers["drawer-layer"].classList.contains("is-open"));
  assert.ok(!containers["workspace-root"].innerHTML.includes("Custom Indie Show"));
  assert.ok(containers["utility-layer"].innerHTML.includes('Removed &quot;Custom Indie Show&quot;') || containers["utility-layer"].innerHTML.includes('Removed "Custom Indie Show"'));

  // 10. Search input is type="text" (single clear X) & clear-search resets query
  assert.ok(containers["header-dock"].innerHTML.includes('id="global-search-input"'));
  assert.ok(containers["header-dock"].innerHTML.includes('type="text"'));
  assert.ok(!containers["header-dock"].innerHTML.includes('type="search"'));
  containers["header-dock"].dispatchEvent("input", {
    target: { id: "global-search-input", value: "Cyberpunk", getAttribute: () => null }
  });
  assert.ok(containers["workspace-root"].innerHTML.includes("skeleton-card"));
  assert.ok(containers["workspace-root"].innerHTML.includes("Searching live APIs..."));
  containers["header-dock"].dispatchEvent("click", {
    target: makeTarget({ "data-action": "clear-search" })
  });
  assert.ok(!containers["workspace-root"].innerHTML.includes("Searching live APIs..."));
  assert.ok(containers["workspace-root"].innerHTML.includes("Neon Genesis Evangelion"));

  // 11. Cross-category hint: search "dark souls" on ANIME tab -> resolves live search -> shows "Found in Games (1)"
  containers["header-dock"].dispatchEvent("click", {
    target: makeTarget({ "data-action": "set-category", "data-category": "anime" })
  });
  containers["header-dock"].dispatchEvent("input", {
    target: { id: "global-search-input", value: "dark souls", getAttribute: () => null }
  });
  // Wait for 320ms debounce + async searchUnified completion
  await new Promise((r) => setTimeout(r, 400));
  assert.ok(!containers["workspace-root"].innerHTML.includes("Searching Live Archives..."));
  assert.ok(containers["workspace-root"].innerHTML.includes("No matches in Anime"));
  assert.ok(containers["workspace-root"].innerHTML.includes("Found in Games (1)"));
  assert.ok(containers["workspace-root"].innerHTML.includes("Search All Categories"));

  // Clicking "Found in Games (1)" switches category to game and displays Dark Souls III
  containers["workspace-root"].dispatchEvent("click", {
    target: makeTarget({ "data-action": "switch-category", "data-category": "game" })
  });
  assert.ok(containers["workspace-root"].innerHTML.includes("Dark Souls III"));

  // Opening Custom Title renders equal-width Medium segmented group
  containers["workspace-root"].dispatchEvent("click", {
    target: makeTarget({ "data-action": "toggle-custom-form" })
  });
  assert.ok(containers["workspace-root"].innerHTML.includes("segmented-group is-equal"));
});
