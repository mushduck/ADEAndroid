<script>
import { STUDY_TREE_LAYOUT_TYPE, TimeStudyTreeLayout } from "./time-study-tree-layout";

import DilationTimeStudy from "./DilationTimeStudy";
import ECTimeStudy from "./ECTimeStudy";
import EnslavedTimeStudy from "./EnslavedTimeStudy";
import HiddenTimeStudyConnection from "./HiddenTimeStudyConnection";
import NormalTimeStudy from "./NormalTimeStudy";
import PrimaryButton from "@/components/PrimaryButton";
import PrimaryToggleButton from "@/components/PrimaryToggleButton";
import SecretTimeStudy from "./SecretTimeStudy";
import TimeStudyConnection from "./TimeStudyConnection";
import TimeStudySaveLoadButton from "./tt-shop/TimeStudySaveLoadButton";
import TriadTimeStudy from "./TriadTimeStudy";

export default {
  name: "TimeStudiesTab",
  components: {
    PrimaryButton,
    PrimaryToggleButton,
    NormalTimeStudy,
    ECTimeStudy,
    EnslavedTimeStudy,
    DilationTimeStudy,
    TriadTimeStudy,
    SecretTimeStudy,
    TimeStudyConnection,
    HiddenTimeStudyConnection,
    TimeStudySaveLoadButton
  },
  data() {
    return {
      respec: player.respec,
      layoutType: STUDY_TREE_LAYOUT_TYPE.NORMAL,
      vLevel: 0,
      renderedStudyCount: 0,
      renderedConnectionCount: 0,
      isEnslaved: false,
      delayTimer: 0,
      theoremAmount: new Decimal(0),
      theoremGeneration: new Decimal(0),
      totalTimeTheorems: new Decimal(0),
      hasTTAutobuyer: false,
      isAutobuyerOn: false,
      budget: {
        am: new Decimal(0),
        ip: new Decimal(0),
        ep: new Decimal(0)
      },
      costs: {
        am: new Decimal(0),
        ip: new Decimal(0),
        ep: new Decimal(0)
      },
      showST: false,
      STamount: 0,
      hasTTGen: false,
      isFlipped: false,
      isLockedTT: false,
      treeScale: window.__mobileTimeStudyScale || 0.54,
      isPinching: false,
      pinchZoomUnlocked: false,
      pinchStartDist: 0,
      pinchStartScale: 0.54,
      pinchTreeX: 0,
      pinchTreeY: 0,
      panStartX: 0,
      panStartY: 0,
      pinchRafId: null,
      pendingPinch: null
    };
  },
  computed: {
    layout() {
      return TimeStudyTreeLayout.create(this.layoutType);
    },
    allStudies() {
      return this.layout.studies;
    },
    studies() {
      return this.allStudies;
    },
    allConnections() {
      return this.layout.connections;
    },
    connections() {
      return this.allConnections;
    },
    svgStyleObject() {
      return {
        width: `${this.layout.width}rem`,
        height: `${this.layout.height}rem`
      };
    },
    treeStyleObject() {
      return {
        width: `${this.layout.width}rem`,
        height: `${this.layout.height}rem`,
        transform: `scale(${this.treeScale})`,
        transformOrigin: "top left"
      };
    },
    treeScalerStyle() {
      return {
        width: `${this.layout.width * this.treeScale}rem`,
        height: `${(this.layout.height + 4) * this.treeScale}rem`
      };
    },
    respecClassObject() {
      return {
        "o-primary-btn--subtab-option": true,
        "c-mobile-ts-btn-green": true,
        "o-primary-btn--respec-active": this.respec
      };
    },
    formatTimeTheoremType() {
      if (this.theoremAmount.gte(1e6)) {
        return format;
      }
      if (!(Teresa.isRunning || Enslaved.isRunning) &&
        getAdjustedGlyphEffect("dilationTTgen").gt(0) && !DilationUpgrade.ttGenerator.isBought) {
        return formatFloat;
      }
      return formatInt;
    },
    TTgenRateText() {
      if (this.theoremGeneration.lt(1 / 3600)) {
        return `You are gaining one TT every ${TimeSpan.fromSeconds(
          this.theoremGeneration.reciprocal()).toStringShort(false)}.`;
      }
      if (this.theoremGeneration.lt(0.1)) {
        return `You are gaining ${format(this.theoremGeneration.times(3600), 2, 2)} TT/hour.`;
      }
      return `You are gaining ${format(this.theoremGeneration, 2, 2)} TT/sec.`;
    }
  },
  watch: {
    respec(newValue) {
      player.respec = newValue;
    },
    vLevel() {
      // When vLevel changes, we recompute the study tree because of triad studies
      this.$recompute("layout");
    },
    isAutobuyerOn(newValue) {
      Autobuyer.timeTheorem.isActive = newValue;
    },
    treeScale(newValue) {
      window.__mobileTimeStudyScale = newValue;
    }
  },
  created() {
    // Render all nodes and connections at once to avoid progressive multi-frame SVG rebuild stalls on mobile.
    this.renderedStudyCount = this.allStudies.length;
    this.renderedConnectionCount = this.allConnections.length;

    // CSS controlling the fade in/out for the Enslaved study is an animation happening over the course of 1 second.
    // Removing it normally via key-switching ends up getting rid of it immediately without animating, which we do if it
    // wasn't purchased - otherwise it animates to the unbought state and then remove it after the animation finishes.
    this.on$(GAME_EVENT.REALITY_RESET_AFTER, () => {
      this.delayTimer = player.celestials.enslaved.hasSecretStudy
        ? Date.now()
        : 0;
    });

    document.body.scrollTop = 0;
  },
  mounted() {
    this.$nextTick(() => {
      this.centerTreeHorizontally();
    });
  },
  beforeDestroy() {
    if (this.pinchRafId !== null) {
      cancelAnimationFrame(this.pinchRafId);
      this.pinchRafId = null;
    }
  },
  methods: {
    update() {
      this.respec = player.respec;
      this.layoutType = STUDY_TREE_LAYOUT_TYPE.current;
      this.vLevel = Ra.pets.v.level;
      this.isEnslaved = Enslaved.isRunning || Date.now() - this.delayTimer < 1000;

      this.theoremAmount.copyFrom(Currency.timeTheorems);
      this.theoremGeneration.copyFrom(getTTPerSecond().times(Alpha.isRunning ? 1 : getGameSpeedupForDisplay()));
      this.totalTimeTheorems.copyFrom(Currency.timeTheorems.max);
      this.hasTTAutobuyer = Autobuyer.timeTheorem.isUnlocked;
      this.isAutobuyerOn = Autobuyer.timeTheorem.isActive;
      this.budget.am.copyFrom(TimeTheoremPurchaseType.am.currency);
      this.budget.ip.copyFrom(TimeTheoremPurchaseType.ip.currency);
      this.budget.ep.copyFrom(TimeTheoremPurchaseType.ep.currency);
      this.costs.am.copyFrom(TimeTheoremPurchaseType.am.cost);
      this.costs.ip.copyFrom(TimeTheoremPurchaseType.ip.cost);
      this.costs.ep.copyFrom(TimeTheoremPurchaseType.ep.cost);
      this.showST = V.spaceTheorems > 0 && (!Pelle.isDoomed || PelleDestructionUpgrade.spaceTheorems.canBeApplied);
      this.STamount = V.availableST;
      this.hasTTGen = this.theoremGeneration.gt(0);
      this.isFlipped = player.universes.current === 2;
      this.isLockedTT = player.eternities.eq(0);
    },
    formatAM(am) {
      return `${format(am)} ${this.isFlipped ? "M" : "AM"}`;
    },
    buyWithAM() {
      TimeTheorems.buyOne(false, "am");
    },
    formatIP(ip) {
      return `${format(ip)} IP`;
    },
    buyWithIP() {
      TimeTheorems.buyOne(false, "ip");
    },
    formatEP(ep) {
      return `${format(ep, 2, 0)} EP`;
    },
    buyWithEP() {
      TimeTheorems.buyOne(false, "ep");
    },
    buyMaxTheorems() {
      TimeTheorems.buyMax(false);
    },
    ttBtnClass(type) {
      if (this.isLockedTT || !this.budget[type].gte(this.costs[type])) {
        return "c-tt-buy-button c-tt-buy-button--locked c-mobile-ts-tt-btn";
      }
      return "c-tt-buy-button c-tt-buy-button--unlocked c-mobile-ts-tt-btn";
    },
    studyComponent(study) {
      switch (study.type) {
        case TIME_STUDY_TYPE.NORMAL: return NormalTimeStudy;
        case TIME_STUDY_TYPE.ETERNITY_CHALLENGE: return ECTimeStudy;
        case TIME_STUDY_TYPE.DILATION: return DilationTimeStudy;
        case TIME_STUDY_TYPE.TRIAD: return TriadTimeStudy;
      }
      throw "Unknown Time Study type";
    },
    exportStudyTree() {
      if (player.timestudy.studies.length === 0) {
        GameUI.notify.error("You cannot export an empty Time Study Tree!");
      } else {
        copyToClipboard(GameCache.currentStudyTree.value.exportString);
        GameUI.notify.info("Exported current Time Studies to your clipboard");
      }
    },
    centerTreeHorizontally() {
      const vp = this.$refs.treeViewport;
      if (!vp) return;
      const maxScroll = vp.scrollWidth - vp.clientWidth;
      if (maxScroll > 0) {
        vp.scrollLeft = maxScroll / 2;
      }
    },
    onSliderZoom() {
      const vp = this.$refs.treeViewport;
      if (!vp) return;
      const centerRatio = (vp.scrollLeft + vp.clientWidth / 2) / Math.max(1, vp.scrollWidth);
      this.$nextTick(() => {
        const newScrollLeft = centerRatio * vp.scrollWidth - vp.clientWidth / 2;
        vp.scrollLeft = Math.max(0, newScrollLeft);
      });
    },
    onTreeTouchStart(e) {
      const vp = this.$refs.treeViewport;
      if (!vp) return;
      if (e.touches.length === 2) {
        this.isPinching = true;
        this.pinchZoomUnlocked = false;
        window.__tsDragging = true;
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        this.pinchStartDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        this.pinchStartScale = this.treeScale;
        const rect = vp.getBoundingClientRect();
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;
        this.pinchTreeX = (vp.scrollLeft + midX - rect.left) / this.treeScale;
        this.pinchTreeY = (vp.scrollTop + midY - rect.top) / this.treeScale;
      } else if (e.touches.length === 1) {
        this.isPinching = false;
        this.pinchZoomUnlocked = false;
        this.panStartX = e.touches[0].clientX;
        this.panStartY = e.touches[0].clientY;
      }
    },
    onTreeTouchMove(e) {
      const vp = this.$refs.treeViewport;
      if (!vp) return;
      if (e.touches.length === 2 && this.isPinching) {
        if (e.cancelable) e.preventDefault();
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        const dist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;
        if (!this.pinchZoomUnlocked && Math.abs(dist - this.pinchStartDist) > 14) {
          this.pinchZoomUnlocked = true;
          this.pinchStartDist = dist;
          this.pinchStartScale = this.treeScale;
          const rect = vp.getBoundingClientRect();
          this.pinchTreeX = (vp.scrollLeft + midX - rect.left) / this.treeScale;
          this.pinchTreeY = (vp.scrollTop + midY - rect.top) / this.treeScale;
        }
        const newScale = this.pinchZoomUnlocked && this.pinchStartDist > 10
          ? Math.min(1.15, Math.max(0.32, Math.round(this.pinchStartScale * (dist / this.pinchStartDist) * 100) / 100))
          : this.treeScale;
        this.pendingPinch = { newScale, midX, midY };
        if (this.pinchRafId === null) {
          this.pinchRafId = requestAnimationFrame(() => {
            this.pinchRafId = null;
            const pinch = this.pendingPinch;
            this.pendingPinch = null;
            if (!pinch || !this.$refs.treeViewport) return;
            const viewport = this.$refs.treeViewport;
            const rect = viewport.getBoundingClientRect();
            const applyScroll = () => {
              const maxLeft = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
              const maxTop = Math.max(0, viewport.scrollHeight - viewport.clientHeight);
              viewport.scrollLeft = Math.min(maxLeft, Math.max(0, this.pinchTreeX * pinch.newScale - (pinch.midX - rect.left)));
              viewport.scrollTop = Math.min(maxTop, Math.max(0, this.pinchTreeY * pinch.newScale - (pinch.midY - rect.top)));
            };
            if (pinch.newScale === this.treeScale) {
              applyScroll();
            } else {
              this.treeScale = pinch.newScale;
              this.$nextTick(applyScroll);
            }
          });
        }
      } else if (e.touches.length === 1 && !this.isPinching) {
        const dx = e.touches[0].clientX - this.panStartX;
        const dy = e.touches[0].clientY - this.panStartY;
        if (!window.__tsDragging && Math.hypot(dx, dy) > 8) {
          window.__tsDragging = true;
        }
      }
    },
    onTreeTouchEnd(e) {
      if (e.touches.length < 2) {
        this.isPinching = false;
        this.pinchZoomUnlocked = false;
        this.pendingPinch = null;
        if (this.pinchRafId !== null) {
          cancelAnimationFrame(this.pinchRafId);
          this.pinchRafId = null;
        }
      }
      if (e.touches.length === 1) {
        this.panStartX = e.touches[0].clientX;
        this.panStartY = e.touches[0].clientY;
      }
      if (e.touches.length === 0) {
        setTimeout(() => {
          window.__tsDragging = false;
        }, 80);
      }
    }
  }
};
</script>

<template>
  <div class="l-time-studies-tab">
    <div class="c-mobile-ts-control-panel">
      <div class="c-mobile-ts-info">
        <div class="c-mobile-ts-info__main">
          You have <span class="c-tt-amount">{{ quantify("Time Theorem", theoremAmount, 2, 0, formatTimeTheoremType) }}</span>.
        </div>
        <div
          v-if="showST"
          class="c-mobile-ts-info__sub"
        >
          You have {{ quantifyInt("Space Theorem", STamount) }}.
        </div>
        <div
          v-if="hasTTGen"
          class="c-mobile-ts-info__rate"
        >
          {{ TTgenRateText }}
        </div>
        <div class="c-mobile-ts-info__total">
          (Total: {{ formatTimeTheoremType(totalTimeTheorems, 2, 2) }})
        </div>
      </div>

      <div class="c-mobile-ts-row-max-auto">
        <button
          class="c-tt-buy-button c-tt-buy-button--unlocked c-mobile-ts-btn-max"
          @click="buyMaxTheorems"
        >
          Buy max Time Theorems
        </button>
        <PrimaryToggleButton
          v-if="hasTTAutobuyer"
          v-model="isAutobuyerOn"
          class="c-tt-buy-button c-tt-buy-button--unlocked c-mobile-ts-btn-auto"
          label="Auto:"
        />
      </div>

      <div class="c-mobile-ts-row-buy-three">
        <button
          :class="ttBtnClass('am')"
          @click="buyWithAM"
        >
          <div>Buy Time Theorem</div>
          <div>Cost: {{ isLockedTT ? "Requires Eternity" : formatAM(costs.am) }}</div>
        </button>
        <button
          :class="ttBtnClass('ip')"
          @click="buyWithIP"
        >
          <div>Buy Time Theorem</div>
          <div>Cost: {{ isLockedTT ? "Requires Eternity" : formatIP(costs.ip) }}</div>
        </button>
        <button
          :class="ttBtnClass('ep')"
          @click="buyWithEP"
        >
          <div>Buy Time Theorem</div>
          <div>Cost: {{ isLockedTT ? "Requires Eternity" : formatEP(costs.ep) }}</div>
        </button>
      </div>

      <div class="c-mobile-ts-row-respec">
        <PrimaryButton
          :class="respecClassObject"
          @click="respec = !respec"
        >
          Respec Time Studies on next Eternity
        </PrimaryButton>
      </div>

      <div class="c-mobile-ts-row-actions">
        <PrimaryButton
          class="o-primary-btn--subtab-option c-mobile-ts-btn-green"
          @click="exportStudyTree"
        >
          Export tree
        </PrimaryButton>
        <PrimaryButton
          class="o-primary-btn--subtab-option c-mobile-ts-btn-green"
          onclick="Modal.preferredTree.show()"
        >
          Preferred paths
        </PrimaryButton>
        <PrimaryButton
          class="o-primary-btn--subtab-option c-mobile-ts-btn-green"
          onclick="Modal.studyString.show({ id: -1 })"
        >
          Import tree
        </PrimaryButton>
      </div>

      <div class="c-mobile-ts-row-presets">
        <TimeStudySaveLoadButton
          v-for="saveslot in 6"
          :key="saveslot"
          :saveslot="saveslot"
        />
      </div>

      <div class="c-mobile-ts-hint-text">
        <div>Tap to load a preset Time Study tree; hold to edit.</div>
        <div>You can hold down a Time Study to buy all studies before it.</div>
        <div>Use two fingers to pan or zoom the tree; one finger scrolls the page.</div>
      </div>

      <div class="c-mobile-ts-zoom-row">
        <span class="c-mobile-ts-zoom-label">Zoom:</span>
        <input
          v-model.number="treeScale"
          type="range"
          min="0.32"
          max="1.15"
          step="0.01"
          class="c-mobile-ts-zoom-slider"
          @input="onSliderZoom"
        >
      </div>
    </div>

    <div
      ref="treeViewport"
      class="c-mobile-study-tree-viewport"
      @touchstart.passive="onTreeTouchStart"
      @touchmove="onTreeTouchMove"
      @touchend.passive="onTreeTouchEnd"
      @touchcancel.passive="onTreeTouchEnd"
    >
      <div
        class="c-mobile-study-tree-scaler"
        :style="treeScalerStyle"
      >
        <div
          class="l-time-study-tree l-time-studies-tab__tree"
          :style="treeStyleObject"
        >
          <component
            :is="studyComponent(setup.study)"
            v-for="(setup) in studies"
            :key="setup.study.type.toString() + setup.study.id.toString()"
            :setup="setup"
          />
          <SecretTimeStudy :setup="layout.secretStudy" />
          <EnslavedTimeStudy
            v-if="isEnslaved"
            :setup="layout.enslavedStudy"
          />
          <svg
            :style="svgStyleObject"
            class="l-time-study-connection"
          >
            <TimeStudyConnection
              v-for="(setup, index) in connections"
              :key="'connection' + index"
              :setup="setup"
            />
            <HiddenTimeStudyConnection :setup="layout.secretStudyConnection" />
            <HiddenTimeStudyConnection
              v-if="isEnslaved"
              :setup="layout.enslavedStudyConnection"
              :is-enslaved="isEnslaved"
            />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>
