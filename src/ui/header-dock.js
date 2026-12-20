(function (root) {
  "use strict";

  const CATEGORIES = [
    { id: "all", label: "All" },
    { id: "anime", label: "Anime" },
    { id: "series", label: "Series" },
    { id: "movie", label: "Movies" },
    { id: "game", label: "Games" }
  ];

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function formatBudgetSummary(budget) {
    if (budget.mode === "split") {
      return budget.weekdayHours + "h / " + budget.weekendHours + "h";
    }
    return budget.dailyHours + "h / day";
  }

  function createHeaderDock(container, callbacks) {
    let mobileBudgetOpen = false;
    let currentStateSnapshot = null;

    function buildHtml(state) {
      const Icons = root.WMT.Icons;
      const budget = state.budget;

      const catTabsHtml = CATEGORIES.map((c) => {
        const active = state.category === c.id ? "is-active" : "";
        return `<button type="button" class="cat-tab ${active}" data-action="set-category" data-category="${c.id}">${c.label}</button>`;
      }).join("");

      const isSplit = budget.mode === "split";
      const budgetSlidersHtml = isSplit
        ? `
          <label class="budget-field">
            <span class="budget-label">MON–FRI</span>
            <input type="range" class="archival-range" data-budget-input="weekdayHours" min="0" max="6" step="0.5" value="${budget.weekdayHours}">
            <span class="budget-value" data-budget-display="weekdayHours">${budget.weekdayHours}h/d</span>
          </label>
          <label class="budget-field">
            <span class="budget-label">SAT–SUN</span>
            <input type="range" class="archival-range" data-budget-input="weekendHours" min="0" max="10" step="0.5" value="${budget.weekendHours}">
            <span class="budget-value" data-budget-display="weekendHours">${budget.weekendHours}h/d</span>
          </label>
        `
        : `
          <label class="budget-field">
            <span class="budget-label">DAILY FREE TIME</span>
            <input type="range" class="archival-range" data-budget-input="dailyHours" min="0.5" max="8" step="0.5" value="${budget.dailyHours}">
            <span class="budget-value" data-budget-display="dailyHours">${budget.dailyHours}h/d</span>
          </label>
        `;

      return `
        <div class="header-shell">
          <!-- Scrolls away cleanly on mobile (<768px) -->
          <div class="header-top-band">
            <div class="header-brand-row">
              <div class="brand-mark">
                <div class="brand-title-line">
                  <button type="button" class="brand-home-btn" data-action="go-home" aria-label="Go to homepage">
                    <h1 class="brand-title">Is It Worth My Time?</h1>
                    <span class="brand-index">SMART PACING PLANNER</span>
                  </button>
                </div>
                <p class="brand-orientation">Set your daily free time, then click any title to adjust your progress and generate a cliffhanger-safe schedule.</p>
              </div>
              <div class="mode-switcher" role="tablist" aria-label="Planner Mode">
                <button type="button" role="tab" aria-selected="${state.mode === "reality"}" class="mode-btn ${state.mode === "reality" ? "is-active" : ""}" data-action="set-mode" data-mode="reality">Reality Check</button>
                <button type="button" role="tab" aria-selected="${state.mode === "reverse"}" class="mode-btn ${state.mode === "reverse" ? "is-active" : ""}" data-action="set-mode" data-mode="reverse">Reverse Budget</button>
              </div>
            </div>
            <nav class="category-tabs" aria-label="Media Category Filter">
              ${catTabsHtml}
            </nav>
          </div>
        </div>

        <!-- On mobile (<768px), ONLY this compact band sticks to top -->
        <div class="sticky-action-band">
          <div class="sticky-action-inner">
            <div class="sticky-primary-row">
              <div class="search-box">
                <span class="search-icon">${Icons.search(15)}</span>
                <input
                  id="global-search-input"
                  type="text"
                  inputmode="search"
                  class="search-input"
                  value="${escapeHtml(state.query)}"
                  placeholder="Search anime, series, films, games..."
                  autocomplete="off"
                  aria-label="Search media titles"
                >
                <button
                  type="button"
                  class="search-clear-btn"
                  data-action="clear-search"
                  aria-label="Clear search"
                  ${state.query ? "" : "hidden"}
                >${Icons.close(13)}</button>
                <span class="search-kbd" aria-hidden="true" ${state.query ? "hidden" : ""}>/</span>
              </div>

              <button
                type="button"
                class="budget-pill-toggle ${mobileBudgetOpen ? "is-open" : ""}"
                data-action="toggle-mobile-budget"
                aria-expanded="${mobileBudgetOpen}"
                aria-label="Toggle daily time budget"
              >
                ${Icons.clock(13)}
                <span class="budget-pill-accent mono-num" data-mobile-budget-summary>${formatBudgetSummary(budget)}</span>
                ${Icons.chevronDown(12)}
              </button>
            </div>

            <div class="budget-panel ${mobileBudgetOpen ? "is-expanded" : ""}" id="budget-panel">
              <div class="budget-slider-group">
                ${budgetSlidersHtml}
              </div>
              <button
                type="button"
                class="split-toggle-btn ${isSplit ? "is-active" : ""}"
                data-action="toggle-budget-mode"
                title="Toggle flat daily budget vs Weekday / Weekend split"
              >
                ${isSplit ? "Split Weekends: ON" : "Split Weekends"}
              </button>
            </div>
          </div>
        </div>
      `;
    }

    function render(state) {
      const activeEl = document.activeElement;
      const wasSearchFocused = activeEl && activeEl.id === "global-search-input";
      const selectionStart = wasSearchFocused ? activeEl.selectionStart : null;

      currentStateSnapshot = state;
      container.innerHTML = buildHtml(state);

      if (wasSearchFocused) {
        const nextInput = container.querySelector("#global-search-input");
        if (nextInput) {
          nextInput.focus();
          if (selectionStart !== null) {
            nextInput.setSelectionRange(selectionStart, selectionStart);
          }
        }
      }
    }

    function updateSearchControls(query) {
      const hasText = String(query || "").length > 0;
      const clearBtn = container.querySelector('[data-action="clear-search"]');
      const kbdEl = container.querySelector(".search-kbd");
      if (clearBtn) {
        if (hasText) clearBtn.removeAttribute("hidden");
        else clearBtn.setAttribute("hidden", "");
      }
      if (kbdEl) {
        if (hasText) kbdEl.setAttribute("hidden", "");
        else kbdEl.removeAttribute("hidden");
      }
    }

    function updateBudgetDisplays(budget) {
      const summaryEl = container.querySelector("[data-mobile-budget-summary]");
      if (summaryEl) summaryEl.textContent = formatBudgetSummary(budget);

      ["dailyHours", "weekdayHours", "weekendHours"].forEach((key) => {
        const valEl = container.querySelector(`[data-budget-display="${key}"]`);
        if (valEl && budget[key] !== undefined) {
          valEl.textContent = budget[key] + "h/d";
        }
      });
    }

    container.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-action");

      if (action === "go-home") {
        callbacks.onGoHome();
      } else if (action === "set-mode") {
        callbacks.onModeChange(btn.getAttribute("data-mode"));
      } else if (action === "set-category") {
        callbacks.onCategoryChange(btn.getAttribute("data-category"));
      } else if (action === "clear-search") {
        const input = container.querySelector("#global-search-input");
        if (input) {
          input.value = "";
          input.focus();
        }
        updateSearchControls("");
        callbacks.onQueryChange("");
      } else if (action === "toggle-mobile-budget") {
        mobileBudgetOpen = !mobileBudgetOpen;
        if (currentStateSnapshot) render(currentStateSnapshot);
      } else if (action === "toggle-budget-mode") {
        callbacks.onToggleBudgetMode();
      }
    });

    container.addEventListener("input", (e) => {
      const target = e.target;
      if (target.id === "global-search-input") {
        updateSearchControls(target.value);
        callbacks.onQueryChange(target.value);
        return;
      }
      const budgetField = target.getAttribute("data-budget-input");
      if (budgetField) {
        const val = parseFloat(target.value);
        callbacks.onBudgetFieldChange(budgetField, val, true);
      }
    });

    container.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target && e.target.id === "global-search-input") {
        e.preventDefault();
        if (callbacks.onImmediateSearch) {
          callbacks.onImmediateSearch(e.target.value);
        }
      }
    });

    return {
      render,
      updateSearchControls,
      updateBudgetDisplays
    };
  }

  root.WMT = root.WMT || {};
  root.WMT.HeaderDock = { createHeaderDock };
})(typeof window !== "undefined" ? window : globalThis);
