(function (root) {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildEditorialFallbackSynopsis(item) {
    const genreList = Array.isArray(item.genres) && item.genres.length > 0
      ? item.genres.join(", ")
      : "selected";
    const mediumLabel = item.medium === "anime"
      ? "anime series"
      : item.medium === "series"
        ? "television series"
        : item.medium === "movie"
          ? (item.isFranchise ? "film collection" : "feature film")
          : "video game";

    return `${item.title} (${item.year || "Archive"}) is a ${genreList.toLowerCase()} ${mediumLabel}. Open View Plan to adjust your current progress, toggle medium-specific skips or cuts, and generate a cliffhanger-safe daily schedule.`;
  }

  function trimSynopsis(text) {
    const clean = String(text || "").replace(/\s+/g, " ").trim();
    if (!clean) return "";
    if (clean.length <= 360) return clean;
    const sliced = clean.slice(0, 355);
    const lastPeriod = sliced.lastIndexOf(".");
    if (lastPeriod > 140) return sliced.slice(0, lastPeriod + 1);
    return sliced.trimEnd() + "…";
  }

  function createOverviewModal(container, callbacks) {
    let currentItemId = null;

    function render(state, item) {
      if (!item) {
        currentItemId = null;
        container.classList.remove("is-open");
        container.setAttribute("aria-hidden", "true");
        container.innerHTML = "";
        return;
      }

      currentItemId = item.id;
      const Icons = root.WMT.Icons;
      const Poster = root.WMT.Poster;
      const calc = root.WMT.TimeCalculator;

      const adj = state.adjustmentsById[item.id] || {};
      const res = calc.calculateRemainingCommitment(item, state.budget, adj);
      const isQueued = state.compareIds.includes(item.id);
      const ratingStr = item.rating ? `${item.rating.toFixed(1)} / 10` : "NR";
      const daysStr = res.unschedulable ? "—" : `${res.estimatedDays}d`;

      const rawSynopsis = trimSynopsis(item.synopsis);
      const synopsis = rawSynopsis || buildEditorialFallbackSynopsis(item);
      const genresHtml = (item.genres || [])
        .slice(0, 4)
        .map((g) => `<span class="meta-pill-static">${escapeHtml(g)}</span>`)
        .join("");

      container.classList.add("is-open");
      container.setAttribute("aria-hidden", "false");

      container.innerHTML = `
        <div class="modal-backdrop" data-overview-backdrop>
          <section class="overview-modal-card" role="dialog" aria-modal="true" aria-label="${escapeHtml(item.title)} overview">
            <div class="modal-header">
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <span class="medium-tag" style="color:var(--accent-gold);">${escapeHtml(item.medium.toUpperCase())} · ${item.year || "—"}</span>
                ${item.isCustom ? `<span class="meta-pill-static is-custom">CUSTOM</span>` : ""}
                <span class="rating-tag">${escapeHtml(ratingStr)}</span>
              </div>
              <button type="button" class="btn-hairline" data-overview-action="close" aria-label="Close overview">
                ${Icons.close(14)}
              </button>
            </div>

            <div class="overview-modal-body">
              <div class="overview-hero">
                ${Poster.renderPosterHtml(item)}
                <div style="min-width:0;">
                  <h2 class="drawer-title">${escapeHtml(item.title)}</h2>
                  <p class="drawer-sub">${escapeHtml(item.subtitle)}</p>
                  ${genresHtml ? `<div class="overview-genres">${genresHtml}</div>` : ""}
                </div>
              </div>

              <p class="overview-synopsis">${escapeHtml(synopsis)}</p>

              <div class="overview-snapshot" aria-label="Commitment snapshot">
                <div class="verdict-cell">
                  <span class="metric-label">REMAINING</span>
                  <span class="metric-val">${calc.formatHours(res.remainingHours)}</span>
                </div>
                <div class="verdict-cell">
                  <span class="metric-label">DAYS NEEDED</span>
                  <span class="metric-val is-coral">${daysStr}</span>
                </div>
                <div class="verdict-cell">
                  <span class="metric-label">FINISH DATE</span>
                  <span class="metric-val is-gold">${calc.formatFinishDate(res.finishDate)}</span>
                </div>
                <div class="verdict-cell">
                  <span class="metric-label">TIER</span>
                  <span class="metric-val" style="font-size:0.74rem;">${escapeHtml(res.tier.label)}</span>
                </div>
              </div>
            </div>

            <div class="overview-footer">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <button type="button" class="btn-hairline ${isQueued ? "is-active" : ""}" data-overview-action="toggle-compare">
                  ${isQueued ? Icons.check(12) + " In Compare" : Icons.plus(12) + " Compare"}
                </button>
                ${item.isCustom
                  ? `<button type="button" class="btn-delete-crisp" data-overview-action="delete-custom">${Icons.close(11)} Delete</button>`
                  : ""}
              </div>
              <button type="button" class="btn-primary-crisp" data-overview-action="view-plan">
                View Plan ${Icons.arrowRight(12)}
              </button>
            </div>
          </section>
        </div>
      `;
    }

    container.addEventListener("click", (e) => {
      if (e.target && e.target.hasAttribute && e.target.hasAttribute("data-overview-backdrop")) {
        callbacks.onClose();
        return;
      }
      const btn = e.target.closest("[data-overview-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-overview-action");
      if (action === "close") {
        callbacks.onClose();
      } else if (action === "toggle-compare") {
        callbacks.onToggleCompare(currentItemId);
      } else if (action === "delete-custom") {
        callbacks.onDeleteCustom(currentItemId);
      } else if (action === "view-plan") {
        callbacks.onViewPlan(currentItemId);
      }
    });

    return { render };
  }

  root.WMT = root.WMT || {};
  root.WMT.OverviewModal = { createOverviewModal };
})(typeof window !== "undefined" ? window : globalThis);
