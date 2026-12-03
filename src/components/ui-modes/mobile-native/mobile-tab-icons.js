export const MOBILE_TAB_META = {
  dimensions: {
    iconHtml: "<i class='fas fa-cube'></i>",
    color: "#df5050"
  },
  automation: {
    iconHtml: "<i class='fas fa-cogs'></i>",
    color: "#c8c8d2"
  },
  challenges: {
    iconHtml: "<svg viewBox='0 0 24 24' class='c-mobile-tab-svg' aria-hidden='true'>" +
      "<path fill='currentColor' d='M12 3.2L2.2 19.8h6.4l3.4-5.7 3.4 5.7h6.4L12 3.2z'/></svg>",
    color: "#e6e6ee"
  },
  infinity: {
    iconHtml: "<span class='c-mobile-tab-glyph'>∞</span>",
    color: "#ff9800"
  },
  eternity: {
    iconHtml: "<i class='fas fa-hourglass-half'></i>",
    color: "#a647cf"
  },
  reality: {
    iconHtml: "<i class='fas fa-rocket'></i>",
    color: "#35a037"
  },
  celestials: {
    iconHtml: "<i class='fas fa-meteor'></i>",
    color: "#5c6bc0"
  },
  endgame: {
    iconHtml: "<span class='c-mobile-tab-glyph'>∮</span>",
    color: "#d81b60"
  },
  cdexpansion: {
    iconHtml: "<i class='fas fa-atom'></i>",
    color: "#7e57c2"
  },
  divinity: {
    iconHtml: "<i class='fas fa-sun'></i>",
    color: "#ffd54f"
  },
  universes: {
    iconHtml: "<i class='fas fa-globe'></i>",
    color: "#26c6da"
  },
  achievements: {
    iconHtml: "<i class='fas fa-trophy'></i>",
    color: "#c8c8d2"
  },
  statistics: {
    iconHtml: "<i class='fas fa-clipboard-list'></i>",
    color: "#c8c8d2"
  },
  options: {
    iconHtml: "<i class='fas fa-sliders-h'></i>",
    color: "#c8c8d2"
  },
  shop: {
    iconHtml: "<span class='c-mobile-tab-glyph'>$</span>",
    color: "#d4af37"
  }
};

export function getMobileTabMeta(key) {
  return MOBILE_TAB_META[key] || {
    iconHtml: "<i class='fas fa-circle'></i>",
    color: "#c8c8d2"
  };
}

export function isMobilePortraitViewport() {
  return typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(max-width: 768px) and (orientation: portrait)").matches;
}
