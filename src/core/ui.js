import VTooltip from "v-tooltip";
import VueGtag from "vue-gtag";

import { DEV } from "@/env";

import { useLongPress, useRepeatingClick } from "./longpress";
import { notify } from "./notify";
import { state } from "./ui.init";

import GameUIComponent from "@/components/GameUIComponent";

const DEFAULT_UPDATE_PERIODS = {
  ModernAntimatterDimensionRow: 2, ModernAntimatterDimensionsTab: 2,
  ModernAntimatterGalaxyRow: 3, ModernDimensionBoostRow: 3, TickspeedRow: 2,
  ModernInfinityDimensionRow: 2, ModernTimeDimensionRow: 2,
  ModernCelestialDimensionRow: 2, ModernDivineDimensionRow: 2,
  GenericDimensionRowText: 2,
  ModernTabButton: 6, ModernSidebar: 6,
  MobileToolbar: 12, MobileNavDrawer: 12, MobileBottomNav: 12, MobileUpgradeNotification: 8,
  HeaderPrestigeGroup: 4, RealityButton: 6, EternityButton: 3, BigCrunchButton: 3,
  TimeStudyButton: 8, EndgameMasteryButton: 8, DescriptionDisplay: 8,
  CelestialNavigationTab: 10, NodeOverlay: 10,
  TeresaTab: 4, PerkShopUpgradeButton: 6,
  EffarigTab: 4, EffarigUnlockButton: 6,
  EnslavedTab: 4,
  VTab: 6, VUpgradeButton: 6,
  RaTab: 4, RaPet: 4, RaPetLevelBar: 4, RaUpgradeIcon: 12,
  LaitelaTab: 4, DarkMatterDimensionRow: 3, SingularityPane: 4,
  SingularityMilestonePane: 8, SingularityMilestoneComponent: 12,
  LaitelaAutobuyerPane: 6, HadronsPane: 4,
  PelleTab: 6, PelleUpgradePanel: 6, PelleUpgrade: 6, PelleRift: 4, PelleRiftBar: 4,
  PelleDestructionTab: 8, PelleDestructionUpgrade: 8, PelleAchievementUpgrade: 8,
  PelleRealityUpgrade: 8, PelleImaginaryUpgrade: 8, PelleCelestialUpgrade: 8,
  PellePerkUpgrade: 8, PelleAlchemyUpgrade: 8, PelleStrikeUpgrade: 8,
  AlphaTab: 6, SlabdrillTab: 4, SlabdrillStrike: 8,
  GlyphsTab: 6, EquippedGlyphs: 6, GlyphInventory: 6, GlyphComponent: 10,
  CurrentGlyphEffects: 8, SacrificedGlyphs: 8, RealityReminder: 10, GlyphPeek: 8,
  NormalAchievementsTab: 8, NormalAchievementRow: 12, NormalAchievement: 12,
  SecretAchievementTab: 8, SecretAchievementRow: 12, SecretAchievement: 12
};

Vue.mixin({
  computed: {
    $viewModel() {
      return state.view;
    }
  },
  created() {
    // Following is used to force the recomputation of computed values
    // from this fiddle https://codepen.io/sirlancelot/pen/JBeXeV
    const watchers = this._computedWatchers;
    if (watchers) {
      const recomputed = Object.create(null);
      for (const key in watchers) makeRecomputable(watchers[key], key, recomputed);

      this.$recompute = key => recomputed[key] = !recomputed[key];
      Vue.observable(recomputed);
    }

    if (this.update) {
      // Running Vue component update() every frame causes severe lag; gate updates and skip inactive keep-alive tabs
      this.on$(GAME_EVENT.UPDATE, () => {
        if (this._inactive) return;
        if (this._defaultUpdateGate()) this.update();
      });
      if (GameUI.initialized) {
        this.update();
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
    _defaultUpdateGate() {
      if (this.updateEveryTick || this._usesOwnThrottle) return true;
      const tag = this.$options && this.$options.name;
      const period = (tag && DEFAULT_UPDATE_PERIODS[tag]) || 2;
      if (period <= 1) return true;
      if (this._gatePhase === undefined) this._gatePhase = (this._uid || 0) % period;
      if (((window._uiTick || 0) + this._gatePhase) % period !== 0 && this._gateRan) return false;
      this._gateRan = true;
      return true;
    },
    _throttleUpdate(period) {
      this._usesOwnThrottle = true;
      if (this._updatePhase === undefined) {
        this._updatePhase = (this._uid || 0) % period;
      }
      if (((window._uiTick || 0) + this._updatePhase) % period !== 0 && this._hasUpdated) return false;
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
    window._uiTick = (window._uiTick || 0) + 1;
    EventHub.ui.dispatch(GAME_EVENT.UPDATE);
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

Vue.config.errorHandler = (err, vm, info) => {
  // eslint-disable-next-line no-console
  console.error("[Vue error]", err, info);
  if (window.GlobalErrorHandler) {
    GlobalErrorHandler.onerror(err);
  }
};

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
      clearTimeout(GameUI._tooltipClickTimer);
      if (GameUI.globalClickListener) {
        document.removeEventListener("click", GameUI.globalClickListener);
        GameUI.globalClickListener = null;
      }
      if (newVal !== -1) {
        GameUI.globalClickListener = ev => {
          if (ev?.target?.closest?.(".l-glyph-component, .c-glyph-tooltip")) return;
          this.view.tabs.reality.currentGlyphTooltip = -1;
          document.removeEventListener("click", GameUI.globalClickListener);
          GameUI.globalClickListener = null;
        };
        GameUI._tooltipClickTimer = setTimeout(() => {
          if (this.view.tabs.reality.currentGlyphTooltip !== -1 && GameUI.globalClickListener) {
            document.addEventListener("click", GameUI.globalClickListener);
          }
        }, 0);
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

