(function (root) {
  "use strict";

  const CHUNK_SIZE = 100;

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function createDeepDiveDrawer(container, callbacks) {
    let showAllSessions = false;
    let activeItemId = null;
    let openDropdownField = null;
    let activeEpChunk = 0;
    let lastChunkSeason = 1;
    let lastExtraCliffhangers = null;
    let copyTimeout = null;

    function buildVerdictHtml(plan) {
      const calc = root.WMT.TimeCalculator;
      const c = plan.commitment;
      return `
        <div class="verdict-strip">
          <div class="verdict-cell">
            <span class="metric-label">REMAINING</span>
            <span class="verdict-val">${calc.formatHours(c.remainingHours)}</span>
          </div>
          <div class="verdict-cell">
            <span class="metric-label">FINISH DATE</span>
            <span class="verdict-val is-gold">${calc.formatFinishDate(c.finishDate)}</span>
          </div>
          <div class="verdict-cell">
            <span class="metric-label">NEXT SAFE STOP</span>
            <span class="verdict-val is-coral">${escapeHtml(plan.nextSafeStop)}</span>
          </div>
        </div>
      `;
    }

    function buildTimelineHtml(plan) {
      const sessions = plan.sessions || [];
      const limit = showAllSessions ? sessions.length : 45;
      const visibleSessions = sessions.slice(0, limit);

      const timelineRowsHtml = plan.unschedulable
        ? `<div class="timeline-row"><div class="timeline-main"><span class="timeline-units">Schedule paused (0h daily budget)</span><span class="timeline-note">Increase your daily or weekend hours above 0h to generate a session timeline.</span></div></div>`
        : sessions.length === 0
          ? `<div class="timeline-row"><div class="timeline-main"><span class="timeline-units">Already Completed</span><span class="timeline-note">Remaining commitment is 0.0h based on your current progress.</span></div></div>`
          : visibleSessions
              .map((s) => {
                const tagClass = s.tagTone === "coral" ? "is-coral" : s.tagTone === "gold" ? "is-gold" : "is-muted";
                return `
                  <div class="timeline-row">
                    <div class="timeline-date">${escapeHtml(s.dateLabel)}</div>
                    <div class="timeline-main">
                      <span class="timeline-units">${escapeHtml(s.unitLabel)}</span>
                      ${s.note ? `<span class="timeline-note">${escapeHtml(s.note)}</span>` : ""}
                    </div>
                    <div class="timeline-right">
                      <span class="timeline-duration">${escapeHtml(s.durationLabel)}</span>
                      <span class="timeline-tag ${tagClass}">${escapeHtml(s.tag)}</span>
                    </div>
                  </div>
                `;
              })
              .join("");

      const expandBtnHtml = !showAllSessions && sessions.length > limit
        ? `<div style="padding: 12px; border-top: 1px solid var(--border-hairline); text-align: center;">
             <button type="button" class="btn-hairline" data-drawer-action="expand-sessions">
               Show all ${sessions.length} sessions
             </button>
           </div>`
        : "";

      return `
        <h3 class="section-kicker">
          <span>SMART PACING SESSION TIMELINE (${sessions.length} SESSIONS)</span>
          ${plan.cliffhangersAvoided > 0
            ? `<span style="color:var(--accent-coral);">${plan.cliffhangersAvoided} CLIFFHANGER${plan.cliffhangersAvoided > 1 ? "S" : ""} AVOIDED</span>`
            : ""}
        </h3>
        <div class="timeline-list">
          ${timelineRowsHtml}
          ${expandBtnHtml}
        </div>
      `;
    }

    function buildCustomDropdownHtml(field, selectedValue, optionsList) {
      const Icons = root.WMT.Icons;
      const isOpen = openDropdownField === field;
      const activeOpt = optionsList.find((o) => String(o.value) === String(selectedValue)) || optionsList[0];

      return `
        <div class="archival-dropdown ${isOpen ? "is-open" : ""}" data-dropdown-field="${escapeHtml(field)}">
          <button
            type="button"
            class="dropdown-trigger"
            role="combobox"
            aria-haspopup="listbox"
            aria-expanded="${isOpen}"
            data-dropdown-toggle="${escapeHtml(field)}"
          >
            <span class="dropdown-trigger-label">${escapeHtml(activeOpt ? activeOpt.label : "")}</span>
            <span class="dropdown-chevron">${Icons.chevronDown(13)}</span>
          </button>
          ${isOpen
            ? `<div class="dropdown-menu" role="listbox">
                 ${optionsList.map((opt) => {
                   const selected = String(opt.value) === String(selectedValue);
                   return `
                     <button
                       type="button"
                       role="option"
                       aria-selected="${selected}"
                       class="dropdown-option ${selected ? "is-selected" : ""}"
                       data-dropdown-select="${escapeHtml(field)}"
                       data-dropdown-value="${escapeHtml(opt.value)}"
                     >
                       <span>${escapeHtml(opt.label)}</span>
                       ${selected ? `<span class="dropdown-option-dot" aria-hidden="true"></span>` : ""}
                     </button>
                   `;
                 }).join("")}
               </div>`
            : ""}
        </div>
      `;
    }

    function buildStepperHtml(inputId, field, value, min, max, step) {
      return `
        <div class="archival-stepper">
          <button
            type="button"
            class="stepper-btn"
            aria-label="Decrease value"
            data-stepper-field="${escapeHtml(field)}"
            data-stepper-delta="${-step}"
            data-stepper-min="${min}"
            data-stepper-max="${max}"
          >&minus;</button>
          <input
            id="${escapeHtml(inputId)}"
            type="number"
            class="stepper-input"
            min="${min}"
            max="${max}"
            step="${step}"
            value="${value}"
            data-adj-input="${escapeHtml(field)}"
          >
          <button
            type="button"
            class="stepper-btn"
            aria-label="Increase value"
            data-stepper-field="${escapeHtml(field)}"
            data-stepper-delta="${step}"
            data-stepper-min="${min}"
            data-stepper-max="${max}"
          >+</button>
        </div>
      `;
    }

    function isGenuineSeasonal(item) {
      const calc = root.WMT && root.WMT.TimeCalculator;
      if (calc && typeof calc.shouldUseSeasonalMode === "function") {
        return calc.shouldUseSeasonalMode(item);
      }
      if (!item || item.numberingMode === "absolute" || item.numberingMode !== "seasonal") return false;
      if (!Array.isArray(item.seasons) || item.seasons.length <= 1) return false;
      if (item.seasons.some((s) => Number(s.season) < 1 || Number(s.season) >= 100)) return false;
      return true;
    }

    function getEpisodeScope(item, adj) {
      if (isGenuineSeasonal(item)) {
        const currSeason = Number(adj.currentSeason) || 1;
        let seasonOffset = 0;
        let epCount = 1;
        for (let i = 0; i < item.seasons.length; i += 1) {
          const s = item.seasons[i];
          if (s.season < currSeason) seasonOffset += s.episodes;
          else if (s.season === currSeason) epCount = s.episodes;
        }
        return { seasonOffset, epCount, currSeason };
      }
      return { seasonOffset: 0, epCount: Math.max(1, item.totalEpisodes || 1), currSeason: 1 };
    }

    function buildCliffhangerSet(item, extraCliffhangers) {
      const set = new Set();
      []
        .concat(Array.isArray(item.cliffhangers) ? item.cliffhangers : [])
        .concat(Array.isArray(extraCliffhangers) ? extraCliffhangers : [])
        .forEach((m) => {
          if (m && m.risk === "high" && m.episode != null) {
            set.add(Number(m.episode));
          }
        });
      return set;
    }

    function buildEpisodeGridBodyHtml(item, adj, extraCliffhangers) {
      const calc = root.WMT.TimeCalculator;
      const scope = getEpisodeScope(item, adj);
      const currentEp = Math.max(1, Math.min(scope.epCount + 1, Number(adj.currentEpisode) || 1));
      const totalChunks = Math.ceil(scope.epCount / CHUNK_SIZE);
      const safeChunk = Math.max(0, Math.min(totalChunks - 1, activeEpChunk));
      const startEp = safeChunk * CHUNK_SIZE + 1;
      const endEp = Math.min(scope.epCount, startEp + CHUNK_SIZE - 1);

      const highCliffSet = buildCliffhangerSet(item, extraCliffhangers);
      const hasFillers = item.medium === "anime" && Array.isArray(item.fillerRanges) && item.fillerRanges.length > 0;
      const hasCliffMarkers = highCliffSet.size > 0;

      let chunkTabsHtml = "";
      if (scope.epCount > CHUNK_SIZE) {
        const tabs = [];
        for (let c = 0; c < totalChunks; c += 1) {
          const cStart = c * CHUNK_SIZE + 1;
          const cEnd = Math.min(scope.epCount, cStart + CHUNK_SIZE - 1);
          tabs.push(`
            <button
              type="button"
              class="ep-chunk-btn ${c === safeChunk ? "is-active" : ""}"
              data-ep-chunk="${c}"
            >${cStart}–${cEnd}</button>
          `);
        }
        chunkTabsHtml = `<div class="ep-chunk-tabs" role="tablist" aria-label="Episode ranges">${tabs.join("")}</div>`;
      }

      const tiles = [];
      for (let ep = startEp; ep <= endEp; ep += 1) {
        const absEp = scope.seasonOffset + ep;
        const isFiller = hasFillers && calc.isFillerEpisode(absEp, item.fillerRanges);
        const isCurrent = ep === currentEp;
        const isWatched = ep < currentEp;
        const isHighCliff = highCliffSet.has(absEp);

        let stateClass = "is-canon";
        if (isCurrent) stateClass = "is-current";
        else if (isWatched) stateClass = "is-watched";
        else if (isFiller) stateClass = "is-filler";

        if (isFiller && adj.skipFillers && !isWatched) {
          stateClass += " is-skipped";
        }

        const ariaParts = [`Episode ${ep}`];
        if (isCurrent) ariaParts.push("Next Up");
        else if (isWatched) ariaParts.push("Watched");
        if (isFiller) ariaParts.push(adj.skipFillers ? "Skipped Filler" : "Filler");
        if (isHighCliff) ariaParts.push("Cliffhanger risk");

        tiles.push(`
          <button
            type="button"
            class="ep-tile ${stateClass}"
            data-ep-select="${ep}"
            aria-pressed="${isCurrent}"
            aria-label="${ariaParts.join(", ")}"
            title="${ariaParts.join(" · ")}"
          >
            <span>${ep}</span>
            ${isHighCliff ? `<span class="ep-cliff-dot" aria-hidden="true"></span>` : ""}
          </button>
        `);
      }

      const legendItems = [
        `<span class="ep-legend-item"><span class="ep-swatch is-watched"></span>Watched</span>`,
        `<span class="ep-legend-item"><span class="ep-swatch is-current"></span>Next Up</span>`
      ];
      if (hasFillers) {
        legendItems.push(`<span class="ep-legend-item"><span class="ep-swatch is-filler"></span>Filler</span>`);
      }
      if (hasCliffMarkers) {
        legendItems.push(`<span class="ep-legend-item"><span class="ep-swatch is-cliff"></span>Cliffhanger</span>`);
      }

      return `
        ${chunkTabsHtml}
        <div class="ep-grid" role="group" aria-label="Episode selector">
          ${tiles.join("")}
        </div>
        <div class="ep-legend" aria-hidden="true">
          ${legendItems.join("")}
        </div>
      `;
    }

    function buildEpisodeSelectorHtml(item, adj, extraCliffhangers) {
      const scope = getEpisodeScope(item, adj);
      const currentEp = Math.max(1, Math.min(scope.epCount + 1, Number(adj.currentEpisode) || 1));

      return `
        <div class="form-field">
          <div class="ep-selector-header">
            <label class="form-label" for="ep-jump-input">
              Next Episode (${currentEp > scope.epCount ? "All Watched" : `Ep ${currentEp} of ${scope.epCount}`})
            </label>
            <div class="ep-jump-wrap">
              <span class="ep-jump-label">Jump</span>
              <input
                id="ep-jump-input"
                type="number"
                class="ep-jump-input"
                min="1"
                max="${scope.epCount}"
                value="${Math.min(scope.epCount, currentEp)}"
                data-ep-jump
                aria-label="Jump to episode number"
              >
            </div>
          </div>
          <div id="ep-grid-area" style="display:flex;flex-direction:column;gap:6px;">
            ${buildEpisodeGridBodyHtml(item, adj, extraCliffhangers)}
          </div>
        </div>
      `;
    }

    function buildAdjusterControlsHtml(item, adj, commitment, budget, extraCliffhangers) {
      const blocks = [];

      // 1. Current Progress
      if (item.medium === "anime" || item.medium === "series") {
        if (isGenuineSeasonal(item)) {
          const currSeason = Number(adj.currentSeason) || 1;
          const seasonOptions = item.seasons.map((s) => ({
            value: s.season,
            label: `Season ${s.season} (${s.episodes} eps)`
          }));

          blocks.push(`
            <div class="form-field">
              <span class="form-label">Current Season</span>
              ${buildCustomDropdownHtml("currentSeason", currSeason, seasonOptions)}
            </div>
          `);
        }

        blocks.push(buildEpisodeSelectorHtml(item, adj, extraCliffhangers));
      } else if (item.medium === "movie") {
        const films = item.films || [];
        if (films.length > 1) {
          const filmOptions = films
            .map((_, idx) => ({ value: idx, label: `Watched ${idx} of ${films.length} films` }))
            .concat([{ value: films.length, label: `Watched all ${films.length} films` }]);

          blocks.push(`
            <div class="form-field">
              <span class="form-label">Franchise Progress</span>
              ${buildCustomDropdownHtml("completedFilms", Number(adj.completedFilms) || 0, filmOptions)}
            </div>
          `);
        }
      } else if (item.medium === "game") {
        blocks.push(`
          <div class="form-field">
            <label class="form-label" for="adj-hours">Hours Already Played</label>
            ${buildStepperHtml("adj-hours", "playedHours", adj.playedHours || 0, 0, 500, 1)}
          </div>
        `);
      }

      // 2. Medium-Specific Modifiers
      if (item.medium === "anime") {
        const hasFillers = Array.isArray(item.fillerRanges) && item.fillerRanges.length > 0;
        if (hasFillers) {
          blocks.push(`
            <button type="button" class="toggle-row" data-adj-toggle="skipFillers">
              <span class="toggle-row-text" style="text-align:left;">
                <span class="toggle-title">Skip Filler Episodes</span>
                <span class="toggle-hint">${adj.skipFillers ? `${commitment.skippedFillerCount} fillers skipped ahead` : "Only subtracts fillers after your progress"}</span>
              </span>
              <span class="archival-switch ${adj.skipFillers ? "is-on" : ""}"></span>
            </button>
          `);
        } else {
          blocks.push(`
            <div class="filler-missing-note" role="note">
              Note: Filler episode data is not available for some anime and series (including most live search results). All remaining episodes are included in this calculation.
            </div>
          `);
        }
        blocks.push(`
          <button type="button" class="toggle-row" data-adj-toggle="skipIntro">
            <span class="toggle-row-text" style="text-align:left;">
              <span class="toggle-title">Skip Intro &amp; Outro</span>
              <span class="toggle-hint">Saves ~${item.introOutroMin || 3} min per episode</span>
            </span>
            <span class="archival-switch ${adj.skipIntro ? "is-on" : ""}"></span>
          </button>
        `);
      } else if (item.medium === "series") {
        const hasFillers = Array.isArray(item.fillerRanges) && item.fillerRanges.length > 0;
        if (!hasFillers) {
          blocks.push(`
            <div class="filler-missing-note" role="note">
              Note: Filler episode data is not available for some anime and series (including most live search results). All remaining episodes are included in this calculation.
            </div>
          `);
        }
        blocks.push(`
          <button type="button" class="toggle-row" data-adj-toggle="skipIntro">
            <span class="toggle-row-text" style="text-align:left;">
              <span class="toggle-title">Skip Intro &amp; Recaps</span>
              <span class="toggle-hint">Saves ~${item.introOutroMin || 2.5} min per episode</span>
            </span>
            <span class="archival-switch ${adj.skipIntro ? "is-on" : ""}"></span>
          </button>
        `);
      } else if (item.medium === "game") {
        const pt = item.playtimes || {};
        const styles = [
          { id: "main", label: `Main (${pt.mainHours}h)` },
          { id: "mainExtras", label: `Main + Extras (${pt.mainExtrasHours}h)` },
          { id: "completionist", label: `100% (${pt.completionistHours}h)` }
        ];
        blocks.push(`
          <div class="form-field">
            <span class="form-label">Playstyle Target</span>
            <div class="segmented-group">
              ${styles.map((st) => `
                <button type="button" class="segmented-btn ${(adj.playstyle || "main") === st.id ? "is-active" : ""}" data-adj-set="playstyle" data-adj-val="${st.id}">
                  ${st.label}
                </button>
              `).join("")}
            </div>
          </div>
        `);
      } else if (item.medium === "movie") {
        if (commitment.hasExtendedCut) {
          blocks.push(`
            <div class="form-field">
              <span class="form-label">Edition / Cut</span>
              <div class="segmented-group">
                <button type="button" class="segmented-btn ${(adj.movieCut || "theatrical") === "theatrical" ? "is-active" : ""}" data-adj-set="movieCut" data-adj-val="theatrical">Theatrical</button>
                <button type="button" class="segmented-btn ${adj.movieCut === "extended" ? "is-active" : ""}" data-adj-set="movieCut" data-adj-val="extended">Extended Cut</button>
              </div>
            </div>
          `);
        }
        const hasLongFilm = (item.films || []).some((f) => (f.extendedMin || f.theatricalMin) > 150);
        if (hasLongFilm) {
          blocks.push(`
            <button type="button" class="toggle-row" data-adj-toggle="allowSplitLongMovies">
              <span class="toggle-row-text" style="text-align:left;">
                <span class="toggle-title">Allow Intermission Split</span>
                <span class="toggle-hint">Splits films over 150m into two parts</span>
              </span>
              <span class="archival-switch ${adj.allowSplitLongMovies ? "is-on" : ""}"></span>
            </button>
          `);
        }
      }

      // 3. Schedule Split Mirror
      const isSplit = budget.mode === "split";
      blocks.push(`
        <button type="button" class="toggle-row" data-drawer-action="toggle-budget-mode">
          <span class="toggle-row-text" style="text-align:left;">
            <span class="toggle-title">Weekday / Weekend Schedule Split</span>
            <span class="toggle-hint">${isSplit ? `Active: ${budget.weekdayHours}h Mon–Fri · ${budget.weekendHours}h Sat–Sun` : `Flat: ${budget.dailyHours}h every day`}</span>
          </span>
          <span class="archival-switch ${isSplit ? "is-on" : ""}"></span>
        </button>
      `);

      return blocks.join("");
    }

    function scrollActiveEpisodeIntoView() {
      const currentTile = container.querySelector(".ep-tile.is-current");
      if (currentTile && typeof currentTile.scrollIntoView === "function") {
        currentTile.scrollIntoView({ block: "nearest", inline: "nearest" });
      }
    }

    function updateEpisodeGridOnly(item, adj) {
      const gridArea = container.querySelector("#ep-grid-area");
      if (!gridArea || !item) return;
      gridArea.innerHTML = buildEpisodeGridBodyHtml(item, adj, lastExtraCliffhangers);

      const labelEl = container.querySelector('label[for="ep-jump-input"]');
      if (labelEl) {
        const scope = getEpisodeScope(item, adj);
        const currentEp = Math.max(1, Math.min(scope.epCount + 1, Number(adj.currentEpisode) || 1));
        labelEl.textContent = `Next Episode (${currentEp > scope.epCount ? "All Watched" : `Ep ${currentEp} of ${scope.epCount}`})`;
      }
      scrollActiveEpisodeIntoView();
    }

    function render(state, item, extraCliffhangers) {
      if (!item) {
        activeItemId = null;
        showAllSessions = false;
        openDropdownField = null;
        activeEpChunk = 0;
        lastExtraCliffhangers = null;
        container.classList.remove("is-open");
        container.setAttribute("aria-hidden", "true");
        container.innerHTML = "";
        return;
      }

      const calc = root.WMT.TimeCalculator;
      const adj = Object.assign(calc.getDefaultAdjustments(item), state.adjustmentsById[item.id] || {});
      const currSeason = Number(adj.currentSeason) || 1;

      if (activeItemId !== item.id) {
        activeItemId = item.id;
        showAllSessions = false;
        openDropdownField = null;
        lastChunkSeason = currSeason;
        activeEpChunk = Math.floor((Math.max(1, Number(adj.currentEpisode) || 1) - 1) / CHUNK_SIZE);
      } else if (lastChunkSeason !== currSeason) {
        lastChunkSeason = currSeason;
        activeEpChunk = Math.floor((Math.max(1, Number(adj.currentEpisode) || 1) - 1) / CHUNK_SIZE);
      }

      lastExtraCliffhangers = extraCliffhangers || null;
      const Icons = root.WMT.Icons;
      const Poster = root.WMT.Poster;
      const Pacing = root.WMT.SmartPacing;

      const plan = Pacing.generatePacingPlan(item, state.budget, adj, { extraCliffhangers });
      const isQueued = state.compareIds.includes(item.id);

      container.classList.add("is-open");
      container.setAttribute("aria-hidden", "false");

      container.innerHTML = `
        <div class="drawer-backdrop" data-planner-backdrop>
          <section class="planner-modal-card" role="dialog" aria-modal="true" aria-label="${escapeHtml(item.title)} pacing planner">
            <div class="drawer-header">
              <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
                <span class="medium-tag" style="color:var(--accent-gold);">${escapeHtml(plan.commitment.tier.label)}</span>
                ${item.isCustom ? `<span class="meta-pill-static is-custom">CUSTOM</span>` : ""}
              </div>
              <div class="drawer-header-actions">
                ${item.isCustom
                  ? `<button type="button" class="btn-delete-crisp" data-drawer-action="delete-custom">${Icons.close(11)} Delete</button>`
                  : ""}
                <button type="button" class="btn-hairline ${isQueued ? "is-active" : ""}" data-drawer-action="toggle-compare">
                  ${isQueued ? Icons.check(12) + " In Compare" : Icons.plus(12) + " Compare"}
                </button>
                <button type="button" class="btn-hairline" data-drawer-action="copy-share">
                  ${Icons.share(12)} <span data-copy-label>Copy Share Link</span>
                </button>
                <button type="button" class="btn-hairline" data-drawer-action="close" aria-label="Close planner modal">
                  ${Icons.close(14)}
                </button>
              </div>
            </div>

            <div class="planner-body-grid">
              <div class="planner-left-col">
                <div class="drawer-hero">
                  ${Poster.renderPosterHtml(item)}
                  <div>
                    <span class="medium-tag">${escapeHtml(item.medium.toUpperCase())} · ${item.year || "—"}</span>
                    <h2 class="drawer-title">${escapeHtml(item.title)}</h2>
                    <p class="drawer-sub">${escapeHtml(item.subtitle)}</p>
                  </div>
                </div>

                <div id="planner-verdict-output">
                  ${buildVerdictHtml(plan)}
                </div>

                <div class="adjuster-box">
                  <h3 class="section-kicker">REALITY ADJUSTER</h3>
                  ${buildAdjusterControlsHtml(item, adj, plan.commitment, state.budget, extraCliffhangers)}
                </div>
              </div>

              <div class="planner-right-col" id="planner-timeline-output">
                ${buildTimelineHtml(plan)}
              </div>
            </div>
          </section>
        </div>
      `;

      scrollActiveEpisodeIntoView();
    }

    function updateOutputOnly(state, item, extraCliffhangers) {
      if (!item) return;
      if (extraCliffhangers !== undefined) lastExtraCliffhangers = extraCliffhangers;

      const verdictEl = container.querySelector("#planner-verdict-output");
      const timelineEl = container.querySelector("#planner-timeline-output");
      if (!verdictEl || !timelineEl) return;

      const calc = root.WMT.TimeCalculator;
      const Pacing = root.WMT.SmartPacing;
      const adj = Object.assign(calc.getDefaultAdjustments(item), state.adjustmentsById[item.id] || {});
      const plan = Pacing.generatePacingPlan(item, state.budget, adj, { extraCliffhangers: lastExtraCliffhangers });
      verdictEl.innerHTML = buildVerdictHtml(plan);
      timelineEl.innerHTML = buildTimelineHtml(plan);

      if (item.medium === "anime" || item.medium === "series") {
        updateEpisodeGridOnly(item, adj);
      }
    }

    function hasOpenDropdown() {
      return Boolean(openDropdownField);
    }

    function closeDropdown() {
      if (!openDropdownField) return;
      openDropdownField = null;
      callbacks.onRefreshDrawer();
    }

    container.addEventListener("click", (e) => {
      if (e.target && e.target.hasAttribute && e.target.hasAttribute("data-planner-backdrop")) {
        if (openDropdownField) {
          openDropdownField = null;
          callbacks.onRefreshDrawer();
          return;
        }
        callbacks.onClose();
        return;
      }

      // Custom Dropdown Toggle / Select
      const ddToggle = e.target.closest("[data-dropdown-toggle]");
      if (ddToggle) {
        const field = ddToggle.getAttribute("data-dropdown-toggle");
        openDropdownField = openDropdownField === field ? null : field;
        callbacks.onRefreshDrawer();
        return;
      }

      const ddOpt = e.target.closest("[data-dropdown-select]");
      if (ddOpt) {
        const field = ddOpt.getAttribute("data-dropdown-select");
        const val = parseFloat(ddOpt.getAttribute("data-dropdown-value"));
        openDropdownField = null;
        callbacks.onSetAdjustment(activeItemId, field, Number.isFinite(val) ? val : 1, false);
        return;
      }

      if (openDropdownField && !e.target.closest("[data-dropdown-field]")) {
        openDropdownField = null;
        callbacks.onRefreshDrawer();
      }

      // Episode Range Chunk Tabs
      const chunkBtn = e.target.closest("[data-ep-chunk]");
      if (chunkBtn) {
        activeEpChunk = parseInt(chunkBtn.getAttribute("data-ep-chunk"), 10) || 0;
        const item = callbacks.getItemById ? callbacks.getItemById(activeItemId) : null;
        if (item) {
          const adj = callbacks.getAdjustmentsForItem ? callbacks.getAdjustmentsForItem(activeItemId) : {};
          updateEpisodeGridOnly(item, adj);
        } else {
          callbacks.onRefreshDrawer();
        }
        return;
      }

      // One-Click Episode Tile Selection
      const epTile = e.target.closest("[data-ep-select]");
      if (epTile) {
        const ep = parseInt(epTile.getAttribute("data-ep-select"), 10);
        if (Number.isFinite(ep) && ep >= 1) {
          activeEpChunk = Math.floor((ep - 1) / CHUNK_SIZE);
          const jumpEl = container.querySelector("#ep-jump-input");
          if (jumpEl) jumpEl.value = String(ep);
          callbacks.onSetAdjustment(activeItemId, "currentEpisode", ep, true);
        }
        return;
      }

      // Custom - / + Stepper Buttons (Games / hours)
      const stepperBtn = e.target.closest("[data-stepper-field]");
      if (stepperBtn) {
        const field = stepperBtn.getAttribute("data-stepper-field");
        const delta = parseFloat(stepperBtn.getAttribute("data-stepper-delta")) || 1;
        const min = parseFloat(stepperBtn.getAttribute("data-stepper-min"));
        const max = parseFloat(stepperBtn.getAttribute("data-stepper-max"));
        const inputEl = container.querySelector(`[data-adj-input="${field}"]`);
        const currentVal = inputEl ? parseFloat(inputEl.value) : min;
        const base = Number.isFinite(currentVal) ? currentVal : min;
        const nextVal = Math.max(min, Math.min(max, Math.round((base + delta) * 10) / 10));
        if (inputEl) inputEl.value = String(nextVal);
        callbacks.onSetAdjustment(activeItemId, field, nextVal, true);
        return;
      }

      const actionEl = e.target.closest("[data-drawer-action]");
      if (actionEl) {
        const action = actionEl.getAttribute("data-drawer-action");
        if (action === "close") callbacks.onClose();
        else if (action === "toggle-compare") callbacks.onToggleCompare(activeItemId);
        else if (action === "delete-custom") callbacks.onDeleteCustom(activeItemId);
        else if (action === "toggle-budget-mode") callbacks.onToggleBudgetMode();
        else if (action === "expand-sessions") {
          showAllSessions = true;
          callbacks.onRefreshDrawer();
        } else if (action === "copy-share") {
          callbacks.onCopyShareLink(() => {
            const lbl = container.querySelector("[data-copy-label]");
            if (lbl) {
              lbl.textContent = "Copied";
              clearTimeout(copyTimeout);
              copyTimeout = setTimeout(() => {
                lbl.textContent = "Copy Share Link";
              }, 1800);
            }
          });
        }
        return;
      }

      const toggleEl = e.target.closest("[data-adj-toggle]");
      if (toggleEl) {
        const key = toggleEl.getAttribute("data-adj-toggle");
        callbacks.onToggleAdjustment(activeItemId, key);
        return;
      }

      const segEl = e.target.closest("[data-adj-set]");
      if (segEl) {
        const key = segEl.getAttribute("data-adj-set");
        const val = segEl.getAttribute("data-adj-val");
        callbacks.onSetAdjustment(activeItemId, key, val, false);
      }
    });

    container.addEventListener("change", (e) => {
      if (e.target.hasAttribute("data-ep-jump")) {
        const ep = parseInt(e.target.value, 10);
        const max = parseInt(e.target.getAttribute("max"), 10) || 9999;
        if (Number.isFinite(ep)) {
          const clamped = Math.max(1, Math.min(max, ep));
          e.target.value = String(clamped);
          activeEpChunk = Math.floor((clamped - 1) / CHUNK_SIZE);
          callbacks.onSetAdjustment(activeItemId, "currentEpisode", clamped, true);
        }
        return;
      }

      const field = e.target.getAttribute("data-adj-input");
      if (!field) return;
      const val = parseFloat(e.target.value);
      callbacks.onSetAdjustment(activeItemId, field, Number.isFinite(val) ? val : 0, true);
    });

    container.addEventListener("input", (e) => {
      if (e.target.tagName !== "INPUT") return;
      if (e.target.hasAttribute("data-ep-jump")) {
        const ep = parseInt(e.target.value, 10);
        const max = parseInt(e.target.getAttribute("max"), 10) || 9999;
        if (Number.isFinite(ep) && ep >= 1) {
          const clamped = Math.min(max, ep);
          activeEpChunk = Math.floor((clamped - 1) / CHUNK_SIZE);
          callbacks.onSetAdjustment(activeItemId, "currentEpisode", clamped, true);
        }
        return;
      }

      const field = e.target.getAttribute("data-adj-input");
      if (!field) return;
      const val = parseFloat(e.target.value);
      if (Number.isFinite(val)) {
        callbacks.onSetAdjustment(activeItemId, field, val, true);
      }
    });

    return { render, updateOutputOnly, hasOpenDropdown, closeDropdown };
  }

  root.WMT = root.WMT || {};
  root.WMT.DeepDiveDrawer = { createDeepDiveDrawer };
})(typeof window !== "undefined" ? window : globalThis);
