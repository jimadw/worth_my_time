(function (root) {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function createReverseView(container, callbacks) {
    function buildResultsHtml(state, allLocalItems) {
      const Reverse = root.WMT.ReverseBudget;
      const calc = root.WMT.TimeCalculator;
      const Poster = root.WMT.Poster;
      const Icons = root.WMT.Icons;

      const windowHours = state.reverseHours || 6;
      const matches = Reverse.findFittingExperiences(allLocalItems, windowHours, {
        category: state.category,
        adjustmentsById: state.adjustmentsById
      });

      const cardsHtml = matches.length === 0
        ? `
          <div class="empty-panel">
            <div class="empty-panel-header">
              <div>
                <h2 class="empty-panel-title">No Complete Experience Fits Under ${windowHours}h</h2>
                <p class="empty-panel-sub">Try increasing your available time window or switching the category tab to All.</p>
              </div>
            </div>
          </div>
        `
        : `
          <div class="media-grid">
            ${matches.map(({ item, commitment, fitPercent, spareMinutes }) => {
              const isQueued = state.compareIds.includes(item.id);
              const spareLabel = spareMinutes >= 60
                ? `${(spareMinutes / 60).toFixed(1)}h spare`
                : `${spareMinutes}m spare`;

              return `
                <article class="media-card" data-action="open-overview" data-id="${escapeHtml(item.id)}" data-card-id="${escapeHtml(item.id)}" tabindex="0" role="button" aria-label="View overview for ${escapeHtml(item.title)}">
                  <div class="media-card-body">
                    ${Poster.renderPosterHtml(item)}
                    <div class="card-info">
                      <div class="card-kicker-row">
                        <span class="medium-tag">${escapeHtml(item.medium.toUpperCase())} · ${item.year || "—"}</span>
                        <span class="rating-tag">${fitPercent}% FIT</span>
                      </div>
                      <h3 class="card-title">${escapeHtml(item.title)}</h3>
                      <p class="card-subtitle">${escapeHtml(item.subtitle)}</p>
                      <div class="fit-bar-track" aria-hidden="true">
                        <div class="fit-bar-fill" style="width:${fitPercent}%;"></div>
                      </div>
                      <div class="card-meta-line">
                        ${item.isCustom ? `<span class="meta-pill-static is-custom">CUSTOM</span>` : ""}
                        <span class="meta-pill-static is-feature">${calc.formatHours(commitment.remainingHours)} total</span>
                        <span class="meta-pill-static">${spareLabel}</span>
                      </div>
                    </div>
                  </div>
                  <div class="card-footer">
                    <span class="tier-badge">${escapeHtml(commitment.tier.label)}</span>
                    <div class="card-actions">
                      ${item.isCustom
                        ? `<button type="button" class="btn-delete-crisp" data-action="delete-custom" data-id="${escapeHtml(item.id)}">${Icons.close(11)} Delete</button>`
                        : ""}
                      <button type="button" class="btn-hairline ${isQueued ? "is-active" : ""}" data-action="toggle-compare" data-id="${escapeHtml(item.id)}">
                        ${isQueued ? Icons.check(12) + " In Compare" : Icons.plus(12) + " Compare"}
                      </button>
                      <button type="button" class="btn-plan-cta" data-action="inspect-item" data-id="${escapeHtml(item.id)}">
                        View Plan ${Icons.arrowRight(12)}
                      </button>
                    </div>
                  </div>
                </article>
              `;
            }).join("")}
          </div>
        `;

      return `
        <div class="workspace-meta-bar">
          <h2 class="workspace-section-title">
            COMPLETE EXPERIENCES UNDER ${windowHours} HOURS
            <span class="workspace-section-count">(${matches.length})</span>
          </h2>
        </div>
        ${cardsHtml}
        <footer class="workspace-archival-footer">
          Filler maps and cliffhanger safe-stops are available on curated titles; live-searched anime and series default to full episode counts.
        </footer>
      `;
    }

    function render(state, allLocalItems) {
      const presets = root.WMT.REVERSE_BUDGET_PRESETS || [];
      const windowHours = state.reverseHours || 6;

      const chipsHtml = presets
        .map((p) => {
          const active = Math.abs(windowHours - p.hours) < 0.01 ? "is-active" : "";
          return `<button type="button" class="segmented-btn ${active}" data-reverse-preset="${p.hours}">${escapeHtml(p.label)}</button>`;
        })
        .join("");

      container.innerHTML = `
        <section class="reverse-controls-panel" aria-label="Reverse Time Budget Controls">
          <div>
            <h2 class="empty-panel-title" style="margin:0;">Reverse Time Budget</h2>
            <p class="empty-panel-sub">Enter the total hours you have available right now to find complete experiences that fit cleanly inside your window.</p>
          </div>

          <div style="display:flex;align-items:center;gap:16px;flex-wrap:wrap;justify-content:space-between;">
            <label class="budget-field" style="flex:0 1 auto;">
              <span class="budget-label">AVAILABLE HOURS</span>
              <input type="range" class="archival-range" style="width:170px;max-width:100%;" min="1" max="40" step="0.5" value="${windowHours}" data-reverse-slider>
              <span class="budget-value" data-reverse-display>${windowHours}h</span>
            </label>
            <div class="segmented-group" aria-label="Quick time window presets">
              ${chipsHtml}
            </div>
          </div>
        </section>

        <div id="reverse-results-output">
          ${buildResultsHtml(state, allLocalItems)}
        </div>
      `;
    }

    function updateResultsOnly(state, allLocalItems) {
      const outEl = container.querySelector("#reverse-results-output");
      if (!outEl) {
        render(state, allLocalItems);
        return;
      }
      const disp = container.querySelector("[data-reverse-display]");
      if (disp) disp.textContent = (state.reverseHours || 6) + "h";
      outEl.innerHTML = buildResultsHtml(state, allLocalItems);
    }

    container.addEventListener("click", (e) => {
      const presetBtn = e.target.closest("[data-reverse-preset]");
      if (presetBtn) {
        callbacks.onReverseHoursChange(parseFloat(presetBtn.getAttribute("data-reverse-preset")), false);
      }
    });

    container.addEventListener("input", (e) => {
      if (e.target.hasAttribute("data-reverse-slider")) {
        const val = parseFloat(e.target.value);
        callbacks.onReverseHoursChange(val, true);
      }
    });

    return { render, updateResultsOnly };
  }

  root.WMT = root.WMT || {};
  root.WMT.ReverseView = { createReverseView };
})(typeof window !== "undefined" ? window : globalThis);
