(function (root) {
  "use strict";

  const STORAGE_KEY = "wmt_state_v1";

  function loadPersistedState() {
    try {
      const raw = root.localStorage ? root.localStorage.getItem(STORAGE_KEY) : null;
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function savePersistedState(state) {
    try {
      if (!root.localStorage) return;
      const payload = {
        budget: state.budget,
        category: state.category,
        reverseHours: state.reverseHours,
        adjustmentsById: state.adjustmentsById,
        compareIds: state.compareIds
      };
      root.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (_) {
      // Ignore storage quota restrictions
    }
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(() => {});
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand("copy");
    } catch (_) {
      // Ignore copy failure
    }
    document.body.removeChild(ta);
    return Promise.resolve();
  }

  function initApp() {
    const WMT = root.WMT;
    const adapter = WMT.MediaAdapter.createMediaAdapter(
      WMT.CURATED_CATALOG || [],
      WMT.QUICK_PRESET_IDS || []
    );

    const persisted = loadPersistedState();
    const urlParsed = WMT.UrlState.parseQueryToState(typeof location !== "undefined" ? location.search : "");

    const adjustmentsById = Object.assign({}, persisted.adjustmentsById || {});
    if (urlParsed.activeDrawerId && urlParsed.drawerAdjustments) {
      adjustmentsById[urlParsed.activeDrawerId] = Object.assign(
        {},
        adjustmentsById[urlParsed.activeDrawerId] || {},
        urlParsed.drawerAdjustments
      );
    }

    const state = {
      mode: urlParsed.mode || "reality",
      category: urlParsed.category || persisted.category || "all",
      query: "",
      reverseHours: urlParsed.reverseHours || persisted.reverseHours || 6,
      budget: Object.assign(
        { mode: "flat", dailyHours: 1.5, weekdayHours: 1.0, weekendHours: 3.5 },
        persisted.budget || {},
        urlParsed.budget || {}
      ),
      adjustmentsById,
      compareIds: Array.isArray(urlParsed.compareIds)
        ? urlParsed.compareIds
        : (Array.isArray(persisted.compareIds) ? persisted.compareIds.slice(0, 3) : []),
      items: [],
      isSearchingLive: false,
      liveSourceActive: false,
      liveSearchError: null,
      crossCategoryHints: [],
      hoveredId: null,
      overviewId: null,
      activeDrawerId: urlParsed.activeDrawerId || null,
      isCompareModalOpen: Boolean(urlParsed.isCompareModalOpen),
      compareWarning: null,
      toastMessage: null
    };

    const extraCliffhangersById = {};
    const ambientWashEl = document.getElementById("ambient-wash");
    const headerContainer = document.getElementById("header-dock");
    const workspaceContainer = document.getElementById("workspace-root");
    const overviewContainer = document.getElementById("overview-layer");
    const drawerContainer = document.getElementById("drawer-layer");
    const trayContainer = document.getElementById("utility-layer");
    const modalContainer = document.getElementById("modal-layer");

    let searchDebounceTimer = null;
    let activeAbortController = null;
    let searchRequestId = 0;
    let compareWarningTimer = null;
    let toastTimer = null;

    // Keyless poster hydration for TV Series (TVMaze) & Movies (Wikipedia)
    const posterHydrator = WMT.PosterHydrator.createPosterHydrator((itemId, url) => {
      WMT.Poster.patchPosterInDom(itemId, url);
    });
    posterHydrator.applyCachedPosters(adapter.getAllLocalItems());

    function updateAmbientBackdrop(itemId) {
      if (!ambientWashEl) return;
      const targetId = itemId || state.activeDrawerId || state.overviewId;
      if (!targetId) {
        ambientWashEl.classList.remove("is-active");
        return;
      }
      const item = adapter.getById(targetId);
      if (item && item.ambientHex) {
        ambientWashEl.style.setProperty("--ambient-tint", item.ambientHex);
        ambientWashEl.classList.add("is-active");
      }
    }

    function renderWorkspace() {
      if (state.mode === "reverse") {
        reverseView.render(state, adapter.getAllLocalItems());
      } else {
        grid.render(state);
      }
    }

    function renderOverview() {
      if (!overviewContainer || !overviewModal) return;
      const overviewItem = state.overviewId ? adapter.getById(state.overviewId) : null;
      overviewModal.render(state, overviewItem);
    }

    function renderDrawer() {
      const activeItem = state.activeDrawerId ? adapter.getById(state.activeDrawerId) : null;
      drawer.render(state, activeItem, activeItem ? extraCliffhangersById[activeItem.id] : null);
    }

    function renderUtilityAndModal() {
      tray.render(state, (id) => adapter.getById(id));
      modal.render(state, (id) => adapter.getById(id));
    }

    function renderAll() {
      header.render(state);
      renderWorkspace();
      renderOverview();
      renderDrawer();
      renderUtilityAndModal();
    }

    function showToast(msg) {
      state.toastMessage = msg;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        state.toastMessage = null;
        renderUtilityAndModal();
      }, 2800);
      renderUtilityAndModal();
    }

    function deleteCustomEntry(id) {
      const removed = adapter.removeCustomItem(id);
      if (!removed) return;

      state.compareIds = state.compareIds.filter((x) => x !== id);
      delete state.adjustmentsById[id];
      if (state.overviewId === id) state.overviewId = null;
      if (state.activeDrawerId === id) state.activeDrawerId = null;
      if (state.compareIds.length < 2) state.isCompareModalOpen = false;
      state.compareWarning = null;

      savePersistedState(state);
      updateAmbientBackdrop(null);
      state.items = adapter.searchLocal(state.query, state.category);
      renderAll();
      showToast(`Removed "${removed.title}"`);
    }

    function toggleCompareItem(id) {
      const idx = state.compareIds.indexOf(id);
      if (idx >= 0) {
        state.compareIds.splice(idx, 1);
        state.compareWarning = null;
        clearTimeout(compareWarningTimer);
      } else if (state.compareIds.length < 3) {
        state.compareIds.push(id);
        state.compareWarning = null;
        clearTimeout(compareWarningTimer);
      } else {
        // Block 4th item cleanly and pulse tray with non-intrusive swap notice
        state.compareWarning = "Compare tray full (3/3) — remove a title to swap";
        clearTimeout(compareWarningTimer);
        compareWarningTimer = setTimeout(() => {
          state.compareWarning = null;
          renderUtilityAndModal();
        }, 3200);
        renderUtilityAndModal();
        return;
      }
      savePersistedState(state);
      renderWorkspace();
      renderOverview();
      renderDrawer();
      renderUtilityAndModal();
    }

    function openOverviewForItem(id) {
      const item = adapter.getById(id);
      if (!item) return;
      state.overviewId = id;
      updateAmbientBackdrop(id);
      renderOverview();

      posterHydrator.hydrateItem(item);
      if (item.needsEpisodeEnrichment && WMT.TvMazeClient) {
        WMT.TvMazeClient.enrichSeriesEpisodes(item).then((updated) => {
          if (updated) {
            renderWorkspace();
            if (state.overviewId === id) renderOverview();
            if (state.activeDrawerId === id) renderDrawer();
          }
        });
      }
    }

    function openDrawerForItem(id) {
      const item = adapter.getById(id);
      if (!item) return;
      state.overviewId = null;
      state.activeDrawerId = id;
      updateAmbientBackdrop(id);
      renderOverview();
      renderDrawer();

      // Hydrate optional poster, live TVMaze episode breakdown, or AI cliffhangers without blocking UI
      posterHydrator.hydrateItem(item);
      if (item.needsEpisodeEnrichment && WMT.TvMazeClient) {
        WMT.TvMazeClient.enrichSeriesEpisodes(item).then((updated) => {
          if (updated) {
            renderWorkspace();
            if (state.activeDrawerId === id) {
              renderDrawer();
            }
          }
        });
      }
      if (!extraCliffhangersById[id] && WMT.CliffhangerService) {
        WMT.CliffhangerService.resolveCliffhangers(item).then((markers) => {
          if (markers && markers.length > 0 && state.activeDrawerId === id) {
            extraCliffhangersById[id] = markers;
            drawer.updateOutputOnly(state, item, markers);
          }
        });
      }
    }

    function shareCurrentState(onSuccess) {
      const url = WMT.UrlState.buildShareableUrl(location.href, state);
      copyToClipboard(url).then(() => {
        if (onSuccess) onSuccess();
      });
    }

    function computeCrossCategoryHints(query, currentCategory) {
      const q = (query || "").trim();
      if (!q || currentCategory === "all") return [];
      const allMatches = adapter.searchLocal(q, "all");
      const labels = { anime: "Anime", series: "Series", movie: "Movies", game: "Games" };
      const counts = { anime: 0, series: 0, movie: 0, game: 0 };
      allMatches.forEach((item) => {
        if (item.medium && item.medium !== currentCategory && counts[item.medium] !== undefined) {
          counts[item.medium] += 1;
        }
      });
      return Object.keys(counts)
        .filter((cat) => counts[cat] > 0)
        .map((cat) => ({ category: cat, label: labels[cat], count: counts[cat] }));
    }

    function cancelLiveSearch() {
      searchRequestId += 1;
      clearTimeout(searchDebounceTimer);
      if (activeAbortController) {
        activeAbortController.abort();
        activeAbortController = null;
      }
      state.isSearchingLive = false;
    }

    function runSearch(opts) {
      const immediate = Boolean(opts && opts.immediate);
      cancelLiveSearch();
      const reqId = searchRequestId;
      const q = state.query.trim();
      state.items = adapter.searchLocal(q, state.category);
      state.liveSearchError = null;
      state.crossCategoryHints = state.items.length === 0 ? computeCrossCategoryHints(q, state.category) : [];

      if (state.mode === "reality" && q.length >= 2 && state.category !== "game") {
        const executeLiveFetch = async () => {
          activeAbortController = new AbortController();
          try {
            const result = await adapter.searchUnifiedProgressive(q, state.category, {
              signal: activeAbortController.signal,
              onBatch(batch) {
                if (reqId !== searchRequestId) return;
                state.liveSourceActive = Boolean(batch.fromLive);
                state.items = batch.items;
                state.crossCategoryHints = state.items.length === 0 ? computeCrossCategoryHints(q, state.category) : [];
                renderWorkspace();
              }
            });
            if (reqId !== searchRequestId || (result && result.aborted)) return;
            state.liveSourceActive = Boolean(result && result.fromLive);
            state.liveSearchError = (result && result.liveError) || null;
            state.items = result && result.items ? result.items : state.items;
            state.crossCategoryHints = state.items.length === 0 ? computeCrossCategoryHints(q, state.category) : [];
          } catch (_) {
            if (reqId !== searchRequestId) return;
            state.liveSearchError = "Live search failed";
          } finally {
            if (reqId === searchRequestId) {
              state.isSearchingLive = false;
              renderWorkspace();
            }
          }
        };

        state.isSearchingLive = true;
        renderWorkspace();

        if (immediate) {
          executeLiveFetch();
        } else {
          searchDebounceTimer = setTimeout(executeLiveFetch, 220);
        }
      } else {
        state.isSearchingLive = false;
        state.liveSourceActive = false;
        renderWorkspace();
      }
    }

    function resetHome() {
      cancelLiveSearch();
      state.mode = "reality";
      state.category = "all";
      state.query = "";
      state.overviewId = null;
      state.activeDrawerId = null;
      state.isCompareModalOpen = false;
      state.liveSourceActive = false;
      state.liveSearchError = null;
      state.crossCategoryHints = [];
      state.items = adapter.searchLocal("", "all");
      savePersistedState(state);
      updateAmbientBackdrop(null);
      try {
        if (typeof history !== "undefined" && history.replaceState && location && location.search) {
          const cleanUrl = String(location.href).split("?")[0].split("#")[0];
          history.replaceState(null, "", cleanUrl);
        }
      } catch (_) {
        // Ignore history restrictions on sandboxed file:// URLs
      }
      renderAll();
      if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }

    const header = WMT.HeaderDock.createHeaderDock(headerContainer, {
      onGoHome() {
        resetHome();
      },
      onModeChange(mode) {
        state.mode = mode;
        renderAll();
      },
      onCategoryChange(cat) {
        state.category = cat;
        savePersistedState(state);
        header.render(state);
        runSearch({ immediate: true });
      },
      onQueryChange(q) {
        state.query = q;
        if (state.mode !== "reality") {
          state.mode = "reality";
          header.render(state);
        }
        runSearch();
      },
      onImmediateSearch(q) {
        state.query = q;
        if (state.mode !== "reality") {
          state.mode = "reality";
          header.render(state);
        }
        runSearch({ immediate: true });
      },
      onToggleBudgetMode() {
        state.budget.mode = state.budget.mode === "split" ? "flat" : "split";
        savePersistedState(state);
        renderAll();
      },
      onBudgetFieldChange(field, value, liveSliderOnly) {
        state.budget[field] = value;
        savePersistedState(state);
        if (liveSliderOnly) {
          header.updateBudgetDisplays(state.budget);
          renderWorkspace();
          if (state.activeDrawerId) {
            const item = adapter.getById(state.activeDrawerId);
            drawer.updateOutputOnly(state, item, extraCliffhangersById[state.activeDrawerId]);
          }
          if (state.isCompareModalOpen) {
            modal.render(state, (id) => adapter.getById(id));
          }
        } else {
          renderAll();
        }
      }
    });

    const grid = WMT.MediaGrid.createMediaGrid(workspaceContainer, {
      onHoverItem(id) {
        state.hoveredId = id;
        updateAmbientBackdrop(id);
      },
      onToggleCompare(id) {
        toggleCompareItem(id);
      },
      onInspectItem(id) {
        openDrawerForItem(id);
      },
      onOpenOverview(id) {
        openOverviewForItem(id);
      },
      onDeleteCustom(id) {
        deleteCustomEntry(id);
      },
      onSwitchCategory(cat) {
        state.category = cat;
        savePersistedState(state);
        header.render(state);
        runSearch();
      },
      onCancelLiveSearch() {
        cancelLiveSearch();
      },
      onRequestRender() {
        renderWorkspace();
      },
      onCreateCustom(input) {
        const created = adapter.addCustomItem(input);
        state.query = "";
        state.category = "all";
        state.mode = "reality";
        state.items = adapter.searchLocal("", "all");
        renderAll();
        openDrawerForItem(created.id);
      }
    });

    const reverseView = WMT.ReverseView.createReverseView(workspaceContainer, {
      onReverseHoursChange(hours, sliderOnly) {
        state.reverseHours = hours;
        savePersistedState(state);
        if (sliderOnly) {
          reverseView.updateResultsOnly(state, adapter.getAllLocalItems());
        } else {
          renderWorkspace();
        }
      }
    });

    const overviewModal = overviewContainer && WMT.OverviewModal
      ? WMT.OverviewModal.createOverviewModal(overviewContainer, {
          onClose() {
            state.overviewId = null;
            updateAmbientBackdrop(null);
            renderOverview();
          },
          onToggleCompare(id) {
            toggleCompareItem(id);
          },
          onDeleteCustom(id) {
            deleteCustomEntry(id);
          },
          onViewPlan(id) {
            openDrawerForItem(id);
          }
        })
      : null;

    const drawer = WMT.DeepDiveDrawer.createDeepDiveDrawer(drawerContainer, {
      getItemById(id) {
        return adapter.getById(id);
      },
      getAdjustmentsForItem(id) {
        const item = adapter.getById(id);
        return item ? Object.assign(WMT.TimeCalculator.getDefaultAdjustments(item), state.adjustmentsById[id] || {}) : {};
      },
      onClose() {
        state.activeDrawerId = null;
        updateAmbientBackdrop(null);
        renderDrawer();
      },
      onToggleCompare(id) {
        toggleCompareItem(id);
      },
      onDeleteCustom(id) {
        deleteCustomEntry(id);
      },
      onToggleBudgetMode() {
        state.budget.mode = state.budget.mode === "split" ? "flat" : "split";
        savePersistedState(state);
        renderAll();
      },
      onToggleAdjustment(itemId, key) {
        const item = adapter.getById(itemId);
        if (!item) return;
        const curr = Object.assign(WMT.TimeCalculator.getDefaultAdjustments(item), state.adjustmentsById[itemId] || {});
        curr[key] = !curr[key];
        state.adjustmentsById[itemId] = curr;
        savePersistedState(state);
        renderWorkspace();
        renderDrawer();
      },
      onSetAdjustment(itemId, key, val, outputOnly) {
        const item = adapter.getById(itemId);
        if (!item) return;
        const curr = Object.assign(WMT.TimeCalculator.getDefaultAdjustments(item), state.adjustmentsById[itemId] || {});
        curr[key] = val;
        if (key === "currentSeason") {
          curr.currentEpisode = 1;
        }
        state.adjustmentsById[itemId] = curr;
        savePersistedState(state);
        renderWorkspace();
        if (outputOnly) {
          drawer.updateOutputOnly(state, item, extraCliffhangersById[itemId]);
        } else {
          renderDrawer();
        }
      },
      onRefreshDrawer() {
        renderDrawer();
      },
      onCopyShareLink(done) {
        shareCurrentState(done);
      }
    });

    const tray = WMT.CompareTray.createCompareTray(trayContainer, {
      onRemoveCompare(id) {
        state.compareIds = state.compareIds.filter((x) => x !== id);
        state.compareWarning = null;
        if (state.compareIds.length < 2) state.isCompareModalOpen = false;
        savePersistedState(state);
        renderWorkspace();
        renderOverview();
        renderDrawer();
        renderUtilityAndModal();
      },
      onClearCompare() {
        state.compareIds = [];
        state.compareWarning = null;
        state.isCompareModalOpen = false;
        savePersistedState(state);
        renderWorkspace();
        renderOverview();
        renderDrawer();
        renderUtilityAndModal();
      },
      onOpenCompareModal() {
        if (state.compareIds.length >= 2) {
          state.isCompareModalOpen = true;
          renderUtilityAndModal();
        }
      },
      onDismissToast() {
        state.toastMessage = null;
        clearTimeout(toastTimer);
        renderUtilityAndModal();
      }
    });

    const modal = WMT.CompareModal.createCompareModal(modalContainer, {
      onClose() {
        state.isCompareModalOpen = false;
        renderUtilityAndModal();
      },
      onRemoveCompare(id) {
        state.compareIds = state.compareIds.filter((x) => x !== id);
        if (state.compareIds.length < 2) state.isCompareModalOpen = false;
        savePersistedState(state);
        renderWorkspace();
        renderDrawer();
        renderUtilityAndModal();
      },
      onInspectFromModal(id) {
        state.isCompareModalOpen = false;
        renderUtilityAndModal();
        openDrawerForItem(id);
      },
      onCopyShareLink(done) {
        shareCurrentState(done);
      }
    });

    // Global Keyboard Shortcuts
    document.addEventListener("keydown", (e) => {
      const tag = document.activeElement && document.activeElement.tagName;
      const inInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (e.key === "/" && !inInput) {
        e.preventDefault();
        const searchEl = document.getElementById("global-search-input");
        if (searchEl) searchEl.focus();
      } else if (e.key === "Escape") {
        if (drawer.hasOpenDropdown && drawer.hasOpenDropdown()) {
          drawer.closeDropdown();
        } else if (state.isCompareModalOpen) {
          state.isCompareModalOpen = false;
          renderUtilityAndModal();
        } else if (state.activeDrawerId) {
          state.activeDrawerId = null;
          updateAmbientBackdrop(null);
          renderDrawer();
        } else if (state.overviewId) {
          state.overviewId = null;
          updateAmbientBackdrop(null);
          renderOverview();
        } else if (inInput && document.activeElement.id === "global-search-input") {
          document.activeElement.blur();
        }
      }
    });

    state.items = adapter.searchLocal("", state.category);
    renderAll();

    if (state.activeDrawerId) {
      updateAmbientBackdrop(state.activeDrawerId);
    }

    // Start non-blocking background poster hydration for TV Series & Movies
    posterHydrator.hydrateCatalog(adapter.getAllLocalItems());
  }

  document.addEventListener("DOMContentLoaded", initApp);
})(typeof window !== "undefined" ? window : globalThis);
