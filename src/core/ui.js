import VTooltip from "v-tooltip";
import VueGtag from "vue-gtag";

import { DEV } from "@/env";

import { useLongPress, useRepeatingClick } from "./longpress";
import { notify } from "./notify";
import { state } from "./ui.init";

import GameUIComponent from "@/components/GameUIComponent";

const UI_GATE_PERIODS = {
  ModernAntimatterDimensionRow: 2,
  ModernAntimatterDimensionsTab: 2,
  ModernAntimatterGalaxyRow: 2,
  ModernDimensionBoostRow: 2,
  TickspeedRow: 2,
  ModernInfinityDimensionRow: 2,
  ModernTimeDimensionRow: 2,
  ModernCelestialDimensionRow: 2,
  ModernDivineDimensionRow: 2,
  DarkMatterDimensionRow: 3,
  HadronsPane: 4,
  SingularityPane: 4,
  HeaderPrestigeGroup: 2,
  TimeStudyButton: 4,
  EndgameMasteryButton: 4,
  RealityButton: 3,
  LaitelaTab: 4,
  LaitelaAutobuyerPane: 4,
  CelestialNavigationTab: 6,
  SingularityMilestoneComponent: 6,
  SingularityMilestonePane: 6,
  NormalAchievement: 4,
  SecretAchievement: 4,
  PelleDestructionTab: 4,
  DivinityUpgradesTab: 4,
  MultiplierBreakdownEntry: 4,
  PelleBarPanel: 3,
  GlyphSetRecordsTab: 4,
  EternityUpgradesTab: 3
};
const SYNC_UI_GATE_TAGS = new Set([
  "ModernAntimatterDimensionRow",
  "ModernAntimatterDimensionsTab",
  "ModernInfinityDimensionRow",
  "ModernTimeDimensionRow",
  "ModernCelestialDimensionRow",
  "ModernDivineDimensionRow",
  "DarkMatterDimensionRow",
  "TickspeedRow",
  "ModernDimensionBoostRow",
  "ModernAntimatterGalaxyRow"
]);

Vue.mixin({
  computed: {
    $viewModel() {
      return state.view;
    }
  },
  created() {
    if (this.update) {
      // Gate UI updates to every 2 frames by default (30fps); set updateEveryTick = true if every-frame updates are needed.
      this.on$(GAME_EVENT.UPDATE, () => {
        // Skip updates for tabs cached in keep-alive while inactive
        if (this._inactive) return;
        if (this._defaultUpdateGate()) this.update();
      });
      if (GameUI.initialized) {
        this.update();
      }
    }

    // Following is used to force the recomputation of computed values
    // from this fiddle https://codepen.io/sirlancelot/pen/JBeXeV
    const recomputed = Object.create(null);
    const watchers = this._computedWatchers;

    if (!watchers) return;

    for (const key in watchers) makeRecomputable(watchers[key], key, recomputed);

    this.$recompute = key => recomputed[key] = !recomputed[key];
    Vue.observable(recomputed);
  },
  activated() {
    if (this.update && GameUI.initialized) {
      const prevForce = window._forceUIGate;
      window._forceUIGate = true;
      try {
        this.update();
      } finally {
        window._forceUIGate = prevForce;
      }
    }
  },
  destroyed() {
    EventHub.ui.offAll(this);
  },
  methods: {
    emitClick() {
      this.$emit("click");
    },
    emitInput(val) {
      this.$emit("input", val);
    },
    emitClose() {
      this.$emit("close");
    },
    on$(event, fn) {
      EventHub.ui.on(event, fn, this);
    },
    /**
     * Periodic throttling: assigns each component instance a fixed phase so updates distribute across ticks
     * rather than all running on tick % N === 0.
     * @param {number} period Update once every N frames
     * @returns {boolean} Whether this tick should run
     */
    /**
     * Default update gate: every 2 frames unless _throttleUpdate is used.
     */
    _defaultUpdateGate() {
      if (window._forceUIGate || this.updateEveryTick || this._usesOwnThrottle) return true;
      if (this._gatePeriod === undefined) {
        const tag = this.$options && this.$options.name;
        this._gatePeriod = (tag && UI_GATE_PERIODS[tag]) || 2;
        this._gatePhase = (tag && SYNC_UI_GATE_TAGS.has(tag)) ? 0 : ((this._uid || 0) % this._gatePeriod);
      }
      if (this._gatePeriod <= 1) return true;
      if (((window._tickCounter || 0) + this._gatePhase) % this._gatePeriod !== 0 && this._gateRan) return false;
      this._gateRan = true;
      return true;
    },
    _throttleUpdate(period) {
      this._usesOwnThrottle = true;
      if (window._forceUIGate) {
        this._hasUpdated = true;
        return true;
      }
      if (this._updatePhase === undefined) {
        this._updatePhase = (this._uid || 0) % period;
      }
      if (((window._tickCounter || 0) + this._updatePhase) % period !== 0 && this._hasUpdated) return false;
      this._hasUpdated = true;
      return true;
    },
    format(value, places, placesUnder1000) {
      return format(value, places, placesUnder1000);
    },
    formatInt(value) {
      return formatInt(value);
    },
    formatPercents(value, places) {
      return formatPercents(value, places);
    },
    formatDecimalPercents(value, places) {
      return formatDecimalPercents(value, places);
    },
    formatRarity(value) {
      return formatRarity(value);
    },
    formatX(value, places, placesUnder1000) {
      return formatX(value, places, placesUnder1000);
    },
    formatPow(value, places, placesUnder1000) {
      return formatPow(value, places, placesUnder1000);
    },
    formatPostBreak(value, places, placesUnder1000) {
      return formatPostBreak(value, places, placesUnder1000);
    },
    formatHybridSmall(value, places, placesUnder1000) {
      return formatHybridSmall(value, places, placesUnder1000);
    },
    formatHybridLarge(value, places, placesUnder1000) {
      return formatHybridLarge(value, places, placesUnder1000);
    },
    formatDimboostParts(value, places, placesUnder1000) {
      return formatDimboostParts(value, places, placesUnder1000);
    },
    formatHybridFloat(value, places) {
      return formatHybridFloat(value, places);
    },
    pluralize,
    quantify,
    quantifyInt,
    quantifyHybridSmall,
    quantifyHybridLarge
  }
});

// This function is also from the fiddle above
function makeRecomputable(watcher, key, recomputed) {
  const original = watcher.getter;
  recomputed[key] = true;

  // eslint-disable-next-line no-sequences
  watcher.getter = vm => (recomputed[key], original.call(vm, vm));
}

const ReactivityComplainer = {
  complain() {
    this.checkReactivity(player, "player");
  },
  checkReactivity(obj, path) {
    if (obj === undefined || obj === null) {
      return;
    }
    // If you are not a developer just ignore it. I guess it's used to tell devs there may be lagging when pressing buttons
    if (obj.__ob__ !== undefined && player.DEV) throw new Error(`Boi you fukked up - ${path} became REACTIVE (oh shite)`);
    for (const key in obj) {
      if (!Object.prototype.hasOwnProperty.call(obj, key)) continue;
      const prop = obj[key];
      if (typeof prop === "object") {
        this.checkReactivity(prop, `${path}.${key}`);
      }
    }
  }
};

export const GameUI = {
  notify,
  events: [],
  flushPromise: undefined,
  initialized: false,
  globalClickListener: null,
  touchDevice: ("ontouchstart" in window ||
    window.navigator.maxTouchPoints > 0 || window.navigator.msMaxTouchPoints > 0 ||
    (window.DocumentTouch && document instanceof DocumentTouch)),
  dispatch(event, args) {
    if (event !== GAME_EVENT.UPDATE) {
      const index = this.events.findIndex(e => e[0] === event);
      if (index !== -1) {
        this.events.splice(index, 1);
      }
      this.events.push([event, args]);
    }
    if (this.suppressUpdates) return;
    if (this.flushPromise) return;
    this.flushPromise = Promise.resolve()
      .then(this.flushEvents.bind(this));
  },
  flushEvents() {
    this.flushPromise = undefined;
    if (this.suppressUpdates) return;
    if (DEV) {
      if (PerformanceStats.isOn && PerformanceStats.currentBlocks.length > 0) {
        Vue.nextTick(() => PerformanceStats.start("Vue Render"));
        PerformanceStats.start("Vue Update");
      }
    }
    for (const event of this.events) {
      EventHub.ui.dispatch(event[0], event[1]);
    }
    const curTick = window._tickCounter || 0;
    window._forceUIGate = Boolean(this._forceNextFlush) ||
      (curTick === this._lastTickFlushed) ||
      this.events.length > 0;
    this._forceNextFlush = false;
    this._lastTickFlushed = curTick;
    window._snapId = (window._snapId || 0) + 1;
    window._inSnap = true;
    try {
      EventHub.ui.dispatch(GAME_EVENT.UPDATE);
    } finally {
      window._inSnap = false;
      window._forceUIGate = false;
    }
    if (DEV) {
      
      if (PerformanceStats.isOn && PerformanceStats.currentBlocks.length > 0) {
        PerformanceStats.end();
        Vue.nextTick(() => {
          PerformanceStats.end("Vue Render");
          PerformanceStats.end("Frame Time");
          PerformanceStats.render();
        });
      }
    }
    this.events = [];
  },
  // Set true during offline progress simulation to skip per-tick UI updates and flush once afterwards.
  suppressUpdates: false,
  update() {
    if (this.suppressUpdates) return;
    this.dispatch(GAME_EVENT.UPDATE);
  }
};

export const UIID = (function() {
  let id = 0;
  return { next: () => id++ };
}());

VTooltip.options.defaultClass = "general-tooltip";
VTooltip.options.popover.defaultBaseClass = "general-tooltip";
VTooltip.options.defaultTemplate =
  '<div role="tooltip"><div class="tooltip-arrow"></div><div class="tooltip-inner"></div></div>';
Vue.use(VTooltip);

(function() {
  const methodStrategy = Vue.config.optionMergeStrategies.methods;
  // eslint-disable-next-line max-params
  Vue.config.optionMergeStrategies.methods = (parentVal, childVal, vm, key) => {
    const result = methodStrategy(parentVal, childVal, vm, key);
    const hasUpdate = val => val && val.update;
    if (!hasUpdate(parentVal) || !hasUpdate(childVal)) return result;
    result.update = function() {
      parentVal.update.call(this);
      childVal.update.call(this);
    };
    return result;
  };
}());

useLongPress(Vue);
useRepeatingClick(Vue);
Vue.use(VueGtag, {
  config: { id: "UA-77268961-1" }
});

export const ui = new Vue({
  el: "#ui",
  components: {
    GameUIComponent
  },
  data: state,
  computed: {
    notation() {
      return Notations.find(this.notationName);
    },
    lnotation() {
      return LNotations.find(this.lnotationName);
    },
    currentGlyphTooltip() {
      return this.view.tabs.reality.currentGlyphTooltip;
    },
    scrollWindow() {
      return this.view.scrollWindow;
    },
    newUI() {
      return this.view.newUI;
    },
  },
  watch: {
    currentGlyphTooltip(newVal) {
      if (newVal !== -1 && !GameUI.globalClickListener) {
        GameUI.globalClickListener = () => {
          this.view.tabs.reality.currentGlyphTooltip = -1;
          document.removeEventListener("click", GameUI.globalClickListener);
          GameUI.globalClickListener = null;
        };
        document.addEventListener("click", GameUI.globalClickListener);
      } else if (newVal === -1 && GameUI.globalClickListener) {
        document.removeEventListener("click", GameUI.globalClickListener);
        GameUI.globalClickListener = null;
      }
    },
    scrollWindow(newVal, oldVal) {
      if (newVal !== 0 && oldVal === 0) {
        this.scroll(Date.now());
      }
    },
  },
  methods: {
    scroll(t) {
      const now = Date.now();
      if (this.view.scrollWindow) {
        window.scrollBy(0, this.view.scrollWindow * (now - t) / 2);
        setTimeout(() => this.scroll(now), 20);
      }
    }
  },
  render: h => h(GameUIComponent)
});

