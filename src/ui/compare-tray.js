(function (root) {
  "use strict";

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function createCompareTray(container, callbacks) {
    let prevCount = 0;

    function render(state, getById) {
      const Icons = root.WMT.Icons;
      const Poster = root.WMT.Poster;
      const ids = state.compareIds || [];

      const toastHtml = state.toastMessage
        ? `<div class="archival-toast" role="status">
             <span>${escapeHtml(state.toastMessage)}</span>
             <button type="button" class="compare-chip-remove" data-tray-action="dismiss-toast" aria-label="Dismiss notice">${Icons.close(11)}</button>
           </div>`
        : "";

      if (ids.length === 0) {
        prevCount = 0;
        container.innerHTML = toastHtml;
        return;
      }

      const items = ids.map((id) => getById(id)).filter(Boolean);
      const count = items.length;

      let animClass = "";
      if (state.compareWarning) {
        animClass = "is-warning-pulse";
      } else if (prevCount === 0 && count > 0) {
        animClass = "is-entering";
      } else if (count > prevCount) {
        animClass = "is-pulsing";
      }
      prevCount = count;

      const warningHtml = state.compareWarning
        ? `<div class="compare-tray-warning" role="status">${escapeHtml(state.compareWarning)}</div>`
        : "";

      const chipsHtml = items
        .map((item) => `
          <span class="compare-chip">
            <span class="compare-chip-thumb">${Poster.renderPosterHtml(item)}</span>
            <span class="compare-chip-title" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</span>
            <button type="button" class="compare-chip-remove" aria-label="Remove ${escapeHtml(item.title)}" data-tray-action="remove" data-id="${escapeHtml(item.id)}">
              ${Icons.close(11)}
            </button>
          </span>
        `)
        .join("");

      const canCompare = count >= 2;
      const ctaLabel = canCompare ? `Compare Now (${count})` : "Add 1 more to compare";

      container.innerHTML = `
        ${toastHtml}
        <div class="compare-tray ${animClass}" role="region" aria-label="Comparison tray">
          ${warningHtml}
          <div class="compare-tray-info">
            <span class="compare-tray-count">${count} / 3 QUEUED</span>
            ${chipsHtml}
          </div>
          <div class="compare-tray-actions">
            <button type="button" class="btn-hairline" data-tray-action="clear">Clear</button>
            <button type="button" class="btn-compare-cta" data-tray-action="open-modal" ${canCompare ? "" : "disabled"}>
              ${ctaLabel}
            </button>
          </div>
        </div>
      `;
    }

    container.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-tray-action]");
      if (!btn || btn.disabled) return;
      const action = btn.getAttribute("data-tray-action");
      if (action === "remove") {
        callbacks.onRemoveCompare(btn.getAttribute("data-id"));
      } else if (action === "clear") {
        callbacks.onClearCompare();
      } else if (action === "open-modal") {
        callbacks.onOpenCompareModal();
      } else if (action === "dismiss-toast") {
        callbacks.onDismissToast();
      }
    });

    return { render };
  }

  root.WMT = root.WMT || {};
  root.WMT.CompareTray = { createCompareTray };
})(typeof window !== "undefined" ? window : globalThis);
