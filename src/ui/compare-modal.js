(function (root) {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function createCompareModal(container, callbacks) {
    let copyTimer = null;

    function render(state, getById) {
      if (!state.isCompareModalOpen || (state.compareIds || []).length < 2) {
        container.classList.remove("is-open");
        container.setAttribute("aria-hidden", "true");
        container.innerHTML = "";
        return;
      }

      const items = state.compareIds.map((id) => getById(id)).filter(Boolean);
      if (items.length < 2) {
        container.classList.remove("is-open");
        container.setAttribute("aria-hidden", "true");
        container.innerHTML = "";
        return;
      }

      const Icons = root.WMT.Icons;
      const Poster = root.WMT.Poster;
      const calc = root.WMT.TimeCalculator;
      const Insights = root.WMT.CompareInsights;

      const analysis = Insights.buildCompareAnalysis(items, state.budget, state.adjustmentsById);
      const colsClass = items.length === 2 ? "cols-2" : "cols-3";

      // A. Verdict, Opportunity Cost & Medium-Normalized Value-for-Time Banner
      const verdictBannerHtml = `
        <section class="compare-verdict-banner" aria-label="Comparison Verdict">
          <span class="compare-verdict-kicker">VERDICT &amp; OPPORTUNITY COST</span>
          <p class="compare-verdict-text">
            Fastest finish: <strong>${escapeHtml(analysis.verdict.fastestTitle)}</strong> (${escapeHtml(analysis.verdict.fastestDaysText)}).
            ${escapeHtml(analysis.verdict.opportunityText)}
          </p>
          ${analysis.verdict.valueBalanceText
            ? `<p class="compare-verdict-sub">
                 <strong style="color:var(--accent-gold);font-weight:600;">${escapeHtml(analysis.verdict.valueBalanceText)}</strong>
                 <span class="compare-verdict-note">${escapeHtml(analysis.verdict.nuanceNote)}</span>
               </p>`
            : ""}
        </section>
      `;

      // B. Proportional Time Scale Visualization
      const scaleBarsHtml = `
        <section class="compare-scale-panel" aria-label="Proportional Time Scale">
          <h3 class="section-kicker" style="margin-bottom:4px;">PROPORTIONAL COMMITMENT SCALE</h3>
          ${analysis.scaleBars.map((bar) => `
            <div class="scale-bar-row">
              <span class="scale-bar-title" title="${escapeHtml(bar.title)}">${escapeHtml(bar.title)}</span>
              <div class="scale-bar-track">
                <div class="scale-bar-fill is-${bar.tone}" style="width:${bar.percentWidth}%;"></div>
              </div>
              <span class="scale-bar-hours">${escapeHtml(bar.hoursLabel)}</span>
            </div>
          `).join("")}
        </section>
      `;

      // C. Showdown Columns with Winner Tags & Medium-Context Rating Rows
      const colsHtml = analysis.entries.map((entry) => {
        const item = entry.item;
        const c = entry.commitment;

        const winnerTags = [];
        if (entry.isFastest) winnerTags.push(`<span class="winner-tag">FASTEST FINISH</span>`);
        if (entry.isBestValue) winnerTags.push(`<span class="winner-tag">BEST VALUE FOR TIME</span>`);
        else if (entry.isHighestRated) winnerTags.push(`<span class="winner-tag">HIGHEST RATED</span>`);

        return `
          <div class="showdown-col">
            ${winnerTags.length > 0 ? `<div class="winner-tags-row">${winnerTags.join("")}</div>` : ""}
            <div class="showdown-col-head">
              ${Poster.renderPosterHtml(item)}
              <div style="min-width:0;">
                <span class="medium-tag">${escapeHtml(item.medium.toUpperCase())} · ${item.year || "—"}</span>
                <h3 style="margin:4px 0 2px;font-family:var(--font-serif);font-size:1.3rem;font-weight:400;line-height:1.1;">${escapeHtml(item.title)}</h3>
                <p style="margin:0;font-size:0.76rem;color:var(--text-secondary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(item.subtitle)}</p>
              </div>
            </div>

            <div class="showdown-metric-row">
              <span class="metric-label">REMAINING HOURS</span>
              <span class="metric-val">${calc.formatHours(c.remainingHours)}</span>
            </div>
            <div class="showdown-metric-row">
              <span class="metric-label">DAYS NEEDED</span>
              <span class="metric-val is-coral">${c.unschedulable ? "—" : c.estimatedDays + " days"}</span>
            </div>
            <div class="showdown-metric-row">
              <span class="metric-label">PROJECTED FINISH</span>
              <span class="metric-val is-gold">${calc.formatFinishDate(c.finishDate)}</span>
            </div>
            <div class="showdown-metric-row">
              <span class="metric-label">AVG SESSION</span>
              <span class="metric-val">${escapeHtml(entry.avgSessionLabel)} · ${entry.sessionsCount} sessions</span>
            </div>
            <div class="showdown-metric-row">
              <span class="metric-label">CRITICAL / USER RATING</span>
              <span class="metric-val ${entry.isHighestRated || entry.isBestValue ? "is-gold" : ""}" style="font-size:0.75rem;">${escapeHtml(entry.ratingContextLabel)}</span>
            </div>
            <div class="showdown-metric-row">
              <span class="metric-label">PACING FEATURES</span>
              <span class="metric-val" style="font-size:0.72rem;color:var(--text-secondary);">${escapeHtml(entry.pacingFeaturesLabel)}</span>
            </div>
            <div class="showdown-metric-row">
              <span class="metric-label">COMMITMENT TIER</span>
              <span class="tier-badge">${escapeHtml(c.tier.label)}</span>
            </div>

            <div style="padding:12px 16px;border-top:1px solid var(--border-hairline);display:flex;justify-content:space-between;gap:8px;margin-top:auto;">
              <button type="button" class="btn-hairline" data-modal-action="remove" data-id="${escapeHtml(item.id)}">Remove</button>
              <button type="button" class="btn-plan-cta" data-modal-action="inspect" data-id="${escapeHtml(item.id)}">
                View Plan ${Icons.arrowRight(12)}
              </button>
            </div>
          </div>
        `;
      }).join("");

      // D. Back-to-Back Combined Backlog Strip
      const combined = analysis.combined;
      const milestonesHtml = combined.milestones
        .map((ms, idx) => {
          const step = `<span class="combined-milestone-step"><span class="combined-milestone-date">${escapeHtml(ms.dateShort)}:</span> Finish ${escapeHtml(ms.title)}</span>`;
          return idx < combined.milestones.length - 1
            ? `${step} <span class="combined-milestone-arrow" aria-hidden="true">→</span>`
            : step;
        })
        .join(" ");

      const combinedStripHtml = `
        <section class="compare-combined-strip" aria-label="Back-to-Back Combined Backlog">
          <div class="combined-top-row">
            <span class="section-kicker" style="color:var(--text-primary);">BACK-TO-BACK COMBINED BACKLOG (SHORTEST FIRST)</span>
            <div class="combined-kpis">
              <div class="combined-kpi">
                <span class="metric-label">COMBINED TOTAL</span>
                <span class="metric-val">${escapeHtml(combined.totalHoursLabel)}</span>
              </div>
              <div class="combined-kpi">
                <span class="metric-label">TOTAL DAYS</span>
                <span class="metric-val is-coral">${combined.unschedulable ? "—" : combined.totalDays + " days"}</span>
              </div>
              <div class="combined-kpi">
                <span class="metric-label">FINAL FINISH</span>
                <span class="metric-val is-gold">${escapeHtml(combined.finalFinishDateLabel)}</span>
              </div>
            </div>
          </div>
          <div class="combined-milestones">
            ${milestonesHtml}
          </div>
        </section>
      `;

      container.classList.add("is-open");
      container.setAttribute("aria-hidden", "false");

      // Note: No stopPropagation() on .modal-card so delegated clicks inside modal reach #modal-layer!
      container.innerHTML = `
        <div class="modal-backdrop" data-modal-backdrop>
          <div class="modal-card" role="dialog" aria-modal="true" aria-label="Backlog Showdown comparison">
            <div class="modal-header">
              <div>
                <span class="medium-tag" style="color:var(--accent-gold);">CROSS-MEDIA SHOWDOWN</span>
                <h2 class="modal-title">Backlog Comparison</h2>
              </div>
              <div style="display:flex;align-items:center;gap:8px;">
                <button type="button" class="btn-hairline" data-modal-action="copy-share">
                  ${Icons.share(12)} <span data-modal-copy-label>Copy Share Link</span>
                </button>
                <button type="button" class="btn-hairline" data-modal-action="close" aria-label="Close comparison">
                  ${Icons.close(14)}
                </button>
              </div>
            </div>
            <div class="modal-body">
              ${verdictBannerHtml}
              ${scaleBarsHtml}
              <div class="showdown-grid ${colsClass}">
                ${colsHtml}
              </div>
              ${combinedStripHtml}
            </div>
          </div>
        </div>
      `;
    }

    container.addEventListener("click", (e) => {
      // Clicking directly on the dimmed backdrop outside .modal-card closes the modal
      if (e.target && e.target.hasAttribute && e.target.hasAttribute("data-modal-backdrop")) {
        callbacks.onClose();
        return;
      }

      const btn = e.target.closest("[data-modal-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-modal-action");

      if (action === "close") {
        callbacks.onClose();
      } else if (action === "remove") {
        callbacks.onRemoveCompare(btn.getAttribute("data-id"));
      } else if (action === "inspect") {
        callbacks.onInspectFromModal(btn.getAttribute("data-id"));
      } else if (action === "copy-share") {
        callbacks.onCopyShareLink(() => {
          const lbl = container.querySelector("[data-modal-copy-label]");
          if (lbl) {
            lbl.textContent = "Copied";
            clearTimeout(copyTimer);
            copyTimer = setTimeout(() => {
              lbl.textContent = "Copy Share Link";
            }, 1800);
          }
        });
      }
    });

    return { render };
  }

  root.WMT = root.WMT || {};
  root.WMT.CompareModal = { createCompareModal };
})(typeof window !== "undefined" ? window : globalThis);
