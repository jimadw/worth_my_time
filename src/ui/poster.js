(function (root) {
  "use strict";

  function escapeXml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function wrapTitleLines(title, maxCharsPerLine, maxLines) {
    const words = String(title || "Untitled").trim().split(/\s+/);
    const lines = [];
    let current = "";

    for (let i = 0; i < words.length; i += 1) {
      const w = words[i];
      const next = current ? current + " " + w : w;
      if (next.length <= maxCharsPerLine) {
        current = next;
      } else {
        if (current) lines.push(current);
        current = w;
        if (lines.length === maxLines - 1) break;
      }
    }
    if (current && lines.length < maxLines) {
      lines.push(current);
    }
    if (lines.length === maxLines && words.join(" ").length > lines.join(" ").length) {
      const last = lines[maxLines - 1];
      lines[maxLines - 1] = last.length > maxCharsPerLine - 1
        ? last.slice(0, maxCharsPerLine - 2) + "…"
        : last + "…";
    }
    return lines;
  }

  function getMediumCode(medium) {
    if (medium === "anime") return "ANIME";
    if (medium === "series") return "SERIES";
    if (medium === "movie") return "CINEMA";
    if (medium === "game") return "GAME";
    return "ARCHIVE";
  }

  /**
   * Deterministic Archival Cinema SVG poster (Criterion / MUBI print aesthetic).
   * High-contrast legible fallback rendered underneath; live artwork fades over it seamlessly.
   */
  function buildArchivalPosterSvg(item) {
    const tint = item.ambientHex || "#6E5536";
    const mediumCode = getMediumCode(item.medium);
    const year = item.year || "—";
    const lines = wrapTitleLines(item.title, 13, 4);
    const ratingStr = item.rating ? item.rating.toFixed(1) : "NR";

    const startY = 140 - ((lines.length - 1) * 14);
    const titleTspans = lines
      .map((line, idx) => `<tspan x="100" dy="${idx === 0 ? 0 : 28}">${escapeXml(line)}</tspan>`)
      .join("");

    return `
      <svg class="poster-fallback-svg" viewBox="0 0 200 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${escapeXml(item.title)} archival poster">
        <defs>
          <radialGradient id="wash-${escapeXml(item.id)}" cx="50%" cy="35%" r="75%">
            <stop offset="0%" stop-color="${escapeXml(tint)}" stop-opacity="0.48"/>
            <stop offset="100%" stop-color="#141311" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="200" height="300" fill="#141311"/>
        <rect width="200" height="300" fill="url(#wash-${escapeXml(item.id)})"/>

        <!-- 1px Criterion-style inner hairline frame -->
        <rect x="10" y="10" width="180" height="280" fill="none" stroke="#363430" stroke-width="1.2"/>
        <line x1="10" y1="38" x2="190" y2="38" stroke="#2D2B28" stroke-width="1"/>
        <line x1="10" y1="262" x2="190" y2="262" stroke="#2D2B28" stroke-width="1"/>

        <!-- Catalog Header -->
        <text x="18" y="28" fill="#A19C91" font-family="JetBrains Mono, Consolas, monospace" font-size="11" letter-spacing="1.2">${escapeXml(mediumCode)}</text>
        <text x="182" y="28" text-anchor="end" fill="#A19C91" font-family="JetBrains Mono, Consolas, monospace" font-size="11">${escapeXml(year)}</text>

        <!-- Minimalist Aspect Frame Rule -->
        <line x1="72" y1="78" x2="128" y2="78" stroke="#E05A3A" stroke-width="1.5" opacity="0.85"/>

        <!-- Editorial Serif Title -->
        <text x="100" y="${startY}" text-anchor="middle" fill="#EDEAE2" font-family="Instrument Serif, Georgia, serif" font-size="25" letter-spacing="-0.2">${titleTspans}</text>

        <!-- Footer Index & Rating -->
        <text x="18" y="280" fill="#706C64" font-family="JetBrains Mono, Consolas, monospace" font-size="10" letter-spacing="0.8">ARCHIVE</text>
        <text x="182" y="280" text-anchor="end" fill="#D4AF37" font-family="JetBrains Mono, Consolas, monospace" font-size="11" font-weight="600">${escapeXml(ratingStr)}</text>
      </svg>
    `.trim();
  }

  function buildImgTag(item) {
    if (!item.posterUrl) return "";
    const fallbackAttr = item.fallbackPosterUrl
      ? `data-fallback-url="${escapeXml(item.fallbackPosterUrl)}"`
      : "";
    return `<img class="poster-img" src="${escapeXml(item.posterUrl)}" ${fallbackAttr} alt="${escapeXml(item.title)} poster" loading="lazy" referrerpolicy="no-referrer" onload="this.classList.add('is-loaded')" onerror="var fb=this.getAttribute('data-fallback-url');if(fb){this.removeAttribute('data-fallback-url');this.src=fb;}else{this.remove();}">`;
  }

  function renderPosterHtml(item) {
    const svgMarkup = buildArchivalPosterSvg(item);
    const imgMarkup = buildImgTag(item);
    return `<div class="poster-frame" data-poster-id="${escapeXml(item.id)}">${svgMarkup}${imgMarkup}</div>`;
  }

  /**
   * Patch existing poster frames in DOM when async TVMaze/Wikipedia hydration completes,
   * avoiding full grid re-renders or scroll/focus loss.
   */
  function patchPosterInDom(itemId, url) {
    if (!url) return;
    const frames = document.querySelectorAll(`[data-poster-id="${CSS.escape(itemId)}"]`);
    frames.forEach((frame) => {
      if (frame.querySelector("img.poster-img")) return;
      const img = document.createElement("img");
      img.className = "poster-img";
      img.src = url;
      img.alt = "";
      img.loading = "lazy";
      img.referrerPolicy = "no-referrer";
      img.onload = () => img.classList.add("is-loaded");
      img.onerror = () => img.remove();
      frame.appendChild(img);
    });
  }

  root.WMT = root.WMT || {};
  root.WMT.Poster = {
    buildArchivalPosterSvg,
    renderPosterHtml,
    patchPosterInDom
  };
})(typeof window !== "undefined" ? window : globalThis);
