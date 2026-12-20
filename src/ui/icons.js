(function (root) {
  "use strict";

  const SVG_ATTRS = 'fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="square" stroke-linejoin="miter"';

  const Icons = {
    search(size) {
      const s = size || 15;
      return `<svg width="${s}" height="${s}" viewBox="0 0 16 16" ${SVG_ATTRS} aria-hidden="true"><circle cx="7" cy="7" r="4.75"/><path d="M10.5 10.5L14 14"/></svg>`;
    },
    clock(size) {
      const s = size || 14;
      return `<svg width="${s}" height="${s}" viewBox="0 0 16 16" ${SVG_ATTRS} aria-hidden="true"><circle cx="8" cy="8" r="6"/><path d="M8 4.5V8l2.5 1.5"/></svg>`;
    },
    plus(size) {
      const s = size || 13;
      return `<svg width="${s}" height="${s}" viewBox="0 0 16 16" ${SVG_ATTRS} aria-hidden="true"><path d="M8 3v10M3 8h10"/></svg>`;
    },
    check(size) {
      const s = size || 13;
      return `<svg width="${s}" height="${s}" viewBox="0 0 16 16" ${SVG_ATTRS} aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.5"/></svg>`;
    },
    close(size) {
      const s = size || 14;
      return `<svg width="${s}" height="${s}" viewBox="0 0 16 16" ${SVG_ATTRS} aria-hidden="true"><path d="M3.5 3.5l9 9M12.5 3.5l-9 9"/></svg>`;
    },
    chevronDown(size) {
      const s = size || 13;
      return `<svg width="${s}" height="${s}" viewBox="0 0 16 16" ${SVG_ATTRS} aria-hidden="true"><path d="M4 6l4 4 4-4"/></svg>`;
    },
    arrowRight(size) {
      const s = size || 13;
      return `<svg width="${s}" height="${s}" viewBox="0 0 16 16" ${SVG_ATTRS} aria-hidden="true"><path d="M3 8h10M9.5 4.5L13 8l-3.5 3.5"/></svg>`;
    },
    share(size) {
      const s = size || 13;
      return `<svg width="${s}" height="${s}" viewBox="0 0 16 16" ${SVG_ATTRS} aria-hidden="true"><path d="M6.5 9.5l3-3M7 4.5L9 2.5a2.1 2.1 0 0 1 3 3l-2 2M9 11.5l-2 2a2.1 2.1 0 0 1-3-3l2-2"/></svg>`;
    },
    sliders(size) {
      const s = size || 14;
      return `<svg width="${s}" height="${s}" viewBox="0 0 16 16" ${SVG_ATTRS} aria-hidden="true"><path d="M2.5 4.5h11M2.5 11.5h11"/><rect x="5" y="2.75" width="2.5" height="3.5" fill="#0D0D0C"/><rect x="9" y="9.75" width="2.5" height="3.5" fill="#0D0D0C"/></svg>`;
    }
  };

  root.WMT = root.WMT || {};
  root.WMT.Icons = Icons;
})(typeof window !== "undefined" ? window : globalThis);
