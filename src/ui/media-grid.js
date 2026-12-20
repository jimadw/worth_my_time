(function (root) {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getMediumTagLabel(item) {
    if (item.medium === "anime") return "ANIME";
    if (item.medium === "series") return "SERIES";
    if (item.medium === "movie") return item.isFranchise ? "FRANCHISE" : "FILM";
    if (item.medium === "game") return "GAME";
    return "MEDIA";
  }

  function buildStaticMetaHtml(item, calcResult) {
    const pills = [];
    if (item.isCustom) {
      pills.push(`<span class="meta-pill-static is-custom">CUSTOM</span>`);
    }
    if (item.medium === "anime" || item.medium === "series") {
      pills.push(`<span class="meta-pill-static">${item.totalEpisodes} eps</span>`);
      if (item.fillerRanges && item.fillerRanges.length > 0) {
        pills.push(`<span class="meta-pill-static is-feature">Filler Map</span>`);
      }
      if (item.cliffhangers && item.cliffhangers.length > 0) {
        pills.push(`<span class="meta-pill-static is-feature">Safe Stops</span>`);
      }
    } else if (item.medium === "movie") {
      const filmCount = (item.films || []).length;
      pills.push(`<span class="meta-pill-static">${filmCount > 1 ? `${filmCount} films` : "Standalone"}</span>`);
      if (calcResult.hasExtendedCut) {
        pills.push(`<span class="meta-pill-static is-feature">Extended Cut</span>`);
      }
    } else if (item.medium === "game") {
      pills.push(`<span class="meta-pill-static">Main ${item.playtimes.mainHours}h</span>`);
      pills.push(`<span class="meta-pill-static">100% ${item.playtimes.completionistHours}h</span>`);
    }
    return pills.join("");
  }

  function createMediaGrid(container, callbacks) {
    let showCustomForm = false;
    let customMedium = "series";

    function buildCustomFormHtml(defaultTitle) {
      const mediaOptions = [
        { id: "anime", label: "Anime" },
        { id: "series", label: "TV Series" },
        { id: "movie", label: "Movie" },
        { id: "game", label: "Video Game" }
      ];
      const countLabel = customMedium === "anime" || customMedium === "series"
        ? "Episode Count"
        : "Total Hours";
      const defaultVal = customMedium === "anime" ? 12 : customMedium === "series" ? 10 : customMedium === "movie" ? 2.5 : 20;

      return `
        <section class="empty-panel" aria-label="Custom Title Calculator">
          <div class="empty-panel-header">
            <div>
              <h2 class="empty-panel-title">Add Custom Title</h2>
              <p class="empty-panel-sub">Enter runtime details manually to calculate your commitment and daily schedule locally.</p>
            </div>
            <button type="button" class="btn-hairline" data-action="close-custom-form" aria-label="Close custom form">Close</button>
          </div>
          <form class="custom-entry-form" data-custom-form>
            <div class="form-field">
              <label class="form-label" for="custom-title">Title</label>
              <input id="custom-title" name="title" type="text" class="form-control" required value="${escapeHtml(defaultTitle)}" placeholder="e.g., Monster">
            </div>
            <div class="form-field">
              <span class="form-label">Medium</span>
              <div class="segmented-group is-equal" role="group" aria-label="Custom entry medium">
                ${mediaOptions.map((m) => `
                  <button type="button" class="segmented-btn ${customMedium === m.id ? "is-active" : ""}" data-action="set-custom-medium" data-custom-medium="${m.id}">
                    ${m.label}
                  </button>
                `).join("")}
              </div>
            </div>
            <div class="form-field">
              <label class="form-label" for="custom-episodes">${countLabel}</label>
              <input id="custom-episodes" name="countOrHours" type="number" min="0.5" step="0.5" class="form-control mono-num" value="${defaultVal}">
            </div>
            <div class="form-field">
              <button type="submit" class="btn-primary-crisp" style="height: 36px;">Add &amp; Plan</button>
            </div>
          </form>
        </section>
      `;
    }

    function buildCardHtml(item, state) {
      const calc = root.WMT.TimeCalculator;
      const Icons = root.WMT.Icons;
      const Poster = root.WMT.Poster;

      const itemAdj = state.adjustmentsById[item.id] || {};
      const res = calc.calculateRemainingCommitment(item, state.budget, itemAdj);
      const isQueued = state.compareIds.includes(item.id);
      const ratingStr = item.rating ? item.rating.toFixed(1) : "—";
      const daysStr = res.unschedulable ? "—" : `${res.estimatedDays}d`;

      return `
        <article class="media-card" data-action="open-overview" data-id="${escapeHtml(item.id)}" data-card-id="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="View overview for ${escapeHtml(item.title)}">
          <div class="media-card-body">
            ${Poster.renderPosterHtml(item)}
            <div class="card-info">
              <div class="card-kicker-row">
                <span class="medium-tag">${getMediumTagLabel(item)} · ${item.year || "—"}</span>
                <span class="rating-tag">${ratingStr}</span>
              </div>
              <h2 class="card-title">${escapeHtml(item.title)}</h2>
              <p class="card-subtitle">${escapeHtml(item.subtitle)}</p>
              <div class="card-meta-line">
                ${buildStaticMetaHtml(item, res)}
              </div>
            </div>
          </div>

          <div class="card-metrics">
            <div class="metric-cell">
              <span class="metric-label">REMAINING</span>
              <span class="metric-val">${calc.formatHours(res.remainingHours)}</span>
            </div>
            <div class="metric-cell">
              <span class="metric-label">DAYS NEEDED</span>
              <span class="metric-val is-coral">${daysStr}</span>
            </div>
            <div class="metric-cell">
              <span class="metric-label">FINISH</span>
              <span class="metric-val is-gold">${calc.formatFinishDate(res.finishDate)}</span>
            </div>
          </div>

          <div class="card-footer">
            <span class="tier-badge">${escapeHtml(res.tier.label)}</span>
            <div class="card-actions">
              ${item.isCustom
                ? `<button type="button" class="btn-delete-crisp" data-action="delete-custom" data-id="${escapeHtml(item.id)}">${Icons.close(11)} Delete</button>`
                : ""}
              <button
                type="button"
                class="btn-hairline ${isQueued ? "is-active" : ""}"
                data-action="toggle-compare"
                data-id="${escapeHtml(item.id)}"
              >
                ${isQueued ? Icons.check(12) + " In Compare" : Icons.plus(12) + " Compare"}
              </button>
              <button
                type="button"
                class="btn-plan-cta"
                data-action="inspect-item"
                data-id="${escapeHtml(item.id)}"
              >
                View Plan ${Icons.arrowRight(12)}
              </button>
            </div>
          </div>
        </article>
      `;
    }

    function render(state) {
      const Icons = root.WMT.Icons;
      if (state.category !== "all" && !showCustomForm) {
        customMedium = state.category;
      }

      const isSearching = state.query.trim().length > 0;
      const sectionLabel = isSearching
        ? `SEARCH RESULTS FOR "${escapeHtml(state.query.trim().toUpperCase())}"`
        : "CURATED QUICK PRESETS & ARCHIVE";

      const liveBadge = state.isSearchingLive
        ? `<span class="live-status-pill" style="color:var(--accent-coral);"><span class="live-dot is-loading"></span>Searching live APIs...</span>`
        : state.liveSearchError
          ? `<span class="live-status-pill" style="color:var(--accent-coral);"><span class="live-dot"></span>LIVE SEARCH UNAVAILABLE — LOCAL ARCHIVE</span>`
          : state.liveSourceActive
            ? `<span class="live-status-pill"><span class="live-dot"></span>CURATED + LIVE RESULTS</span>`
            : `<span class="live-status-pill"><span class="live-dot"></span>LIVE SEARCH: ANIME, SERIES &amp; MOVIES</span>`;

      const headerBarHtml = `
        <div class="workspace-meta-bar">
          <h2 class="workspace-section-title">
            ${sectionLabel}
            <span class="workspace-section-count">(${state.items.length})</span>
          </h2>
          <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap;">
            ${liveBadge}
            <button type="button" class="btn-hairline" data-action="toggle-custom-form">
              ${Icons.plus(12)} Custom Title
            </button>
          </div>
        </div>
      `;

      const catLabelMap = { all: "All", anime: "Anime", series: "Series", movie: "Movies", game: "Games" };
      const hints = Array.isArray(state.crossCategoryHints) ? state.crossCategoryHints : [];
      const hasHints = hints.length > 0 && state.category !== "all";
      const showAutoCustom = state.items.length === 0 && !state.isSearchingLive && !hasHints;

      const customFormHtml = (showCustomForm || showAutoCustom)
        ? `<div style="margin-bottom: 20px;">${buildCustomFormHtml(state.query.trim())}</div>`
        : "";

      const buildSkeletonCards = (count) => {
        const one = `
          <div class="skeleton-card" aria-hidden="true">
            <div class="skeleton-poster"></div>
            <div class="skeleton-lines">
              <div class="skeleton-bar is-short"></div>
              <div class="skeleton-bar is-title"></div>
              <div class="skeleton-bar is-mid"></div>
              <div class="skeleton-bar is-short" style="margin-top:auto;"></div>
            </div>
          </div>
        `;
        return new Array(count).fill(one).join("");
      };

      const skeletonHtml = state.isSearchingLive && !showCustomForm
        ? buildSkeletonCards(3)
        : "";

      let emptyPanelHtml = "";
      if (state.items.length === 0 && !showCustomForm) {
        if (state.isSearchingLive) {
          emptyPanelHtml = `<div class="media-grid">${skeletonHtml}</div>`;
        } else if (hasHints) {
          const hintBtns = hints
            .map((h) => `
              <button type="button" class="btn-primary-crisp" data-action="switch-category" data-category="${escapeHtml(h.category)}">
                Found in ${escapeHtml(h.label)} (${h.count})
              </button>
            `)
            .join("");

          emptyPanelHtml = `
            <div class="empty-panel">
              <div class="empty-panel-header">
                <div>
                  <h2 class="empty-panel-title">No matches in ${escapeHtml(catLabelMap[state.category] || state.category)}</h2>
                  <p class="empty-panel-sub">Your search matched titles in another category of the archive.</p>
                </div>
              </div>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                ${hintBtns}
                <button type="button" class="btn-hairline" data-action="switch-category" data-category="all">
                  Search All Categories
                </button>
              </div>
            </div>
          `;
        } else {
          const noMatchMessage = state.category === "game"
            ? "No matching game found in the curated archive. Use the Custom Title fallback above to calculate any unlisted game."
            : state.liveSearchError
              ? "Live search could not reach external APIs (offline or blocked). Use Custom Title above to add any unlisted title manually."
              : "No matches found in the local archive or live APIs. Add niche or unreleased titles manually using Custom Title above.";

          emptyPanelHtml = `
            <div class="empty-panel">
              <div class="empty-panel-header">
                <div>
                  <h2 class="empty-panel-title">No Archive Match Found</h2>
                  <p class="empty-panel-sub">${noMatchMessage}</p>
                </div>
                ${state.category !== "all"
                  ? `<button type="button" class="btn-hairline" data-action="switch-category" data-category="all">Search All Categories</button>`
                  : ""}
              </div>
            </div>
          `;
        }
      }

      const gridHtml = state.items.length > 0
        ? `<div class="media-grid">${state.items.map((item) => buildCardHtml(item, state)).join("")}${skeletonHtml}</div>`
        : emptyPanelHtml;

      const footerNoteHtml = `
        <footer class="workspace-archival-footer">
          Filler maps and cliffhanger safe-stops are available on curated titles; live-searched anime and series default to full episode counts.
        </footer>
      `;

      container.innerHTML = headerBarHtml + customFormHtml + gridHtml + footerNoteHtml;
    }

    // Delegated interactions on stable parent container (#workspace-root)
    container.addEventListener("mouseover", (e) => {
      const card = e.target.closest("[data-card-id]");
      if (card) {
        callbacks.onHoverItem(card.getAttribute("data-card-id"));
      }
    });

    container.addEventListener("mouseleave", () => {
      callbacks.onHoverItem(null);
    });

    container.addEventListener("click", (e) => {
      // Direct card button clicks take priority and do not open Overview
      const deleteBtn = e.target.closest('[data-action="delete-custom"]');
      if (deleteBtn) {
        e.stopPropagation();
        callbacks.onDeleteCustom(deleteBtn.getAttribute("data-id"));
        return;
      }

      const compareBtn = e.target.closest('[data-action="toggle-compare"]');
      if (compareBtn) {
        e.stopPropagation();
        callbacks.onToggleCompare(compareBtn.getAttribute("data-id"));
        return;
      }

      const planBtn = e.target.closest('[data-action="inspect-item"]');
      if (planBtn) {
        e.stopPropagation();
        callbacks.onInspectItem(planBtn.getAttribute("data-id"));
        return;
      }

      const actionEl = e.target.closest("[data-action]");
      if (!actionEl) return;
      const action = actionEl.getAttribute("data-action");

      if (action === "open-overview") {
        callbacks.onOpenOverview(actionEl.getAttribute("data-id"));
      } else if (action === "switch-category") {
        callbacks.onSwitchCategory(actionEl.getAttribute("data-category") || "all");
      } else if (action === "toggle-custom-form") {
        showCustomForm = !showCustomForm;
        if (showCustomForm && callbacks.onCancelLiveSearch) {
          callbacks.onCancelLiveSearch();
        }
        callbacks.onRequestRender();
      } else if (action === "close-custom-form") {
        showCustomForm = false;
        callbacks.onRequestRender();
      } else if (action === "set-custom-medium") {
        customMedium = actionEl.getAttribute("data-custom-medium") || "series";
        callbacks.onRequestRender();
      }
    });

    container.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        if (e.target.closest('[data-action="toggle-compare"], [data-action="inspect-item"]')) return;
        const cardEl = e.target.closest('[data-action="open-overview"]');
        if (cardEl) {
          e.preventDefault();
          callbacks.onOpenOverview(cardEl.getAttribute("data-id"));
        }
      }
    });

    container.addEventListener("submit", (e) => {
      const form = e.target.closest("[data-custom-form]");
      if (!form) return;
      e.preventDefault();
      const fd = new FormData(form);
      const val = parseFloat(String(fd.get("countOrHours") || "12")) || 12;

      callbacks.onCreateCustom({
        title: String(fd.get("title") || "").trim(),
        medium: customMedium,
        episodes: customMedium === "anime" || customMedium === "series" ? val : undefined,
        hours: customMedium === "game" || customMedium === "movie" ? val : undefined
      });
      showCustomForm = false;
    });

    return { render };
  }

  root.WMT = root.WMT || {};
  root.WMT.MediaGrid = { createMediaGrid };
})(typeof window !== "undefined" ? window : globalThis);
