<script>
import { MASTERY_TREE_LAYOUT_TYPE, EndgameMasteryTreeLayout } from "./endgame-mastery-tree-layout";

import PermanentEndgameMastery from "./PermanentEndgameMastery";
import NormalEndgameMastery from "./NormalEndgameMastery";
import PrimaryButton from "@/components/PrimaryButton";
import EndgameMasteryConnection from "./EndgameMasteryConnection";
import EndgameMasterySaveLoadButton from "./es-shop/EndgameMasterySaveLoadButton";

export default {
  name: "EndgameMasteryTab",
  components: {
    PrimaryButton,
    NormalEndgameMastery,
    PermanentEndgameMastery,
    EndgameMasteryConnection,
    EndgameMasterySaveLoadButton
  },
  data() {
    return {
      respec: player.endgame.respec,
      layoutType: MASTERY_TREE_LAYOUT_TYPE.NORMAL,
      skillAmount: new Decimal(0),
      skillGeneration: new Decimal(0),
      totalEndgameSkills: new Decimal(0),
      budget: {
        gg: new Decimal(0),
        cp: new Decimal(0),
        dp: new Decimal(0)
      },
      costs: {
        gg: new Decimal(0),
        cp: new Decimal(0),
        dp: new Decimal(0)
      },
      hasESGen: false,
      isLockedES: false,
      treeScale: window.__mobileEndgameMasteryScale || 0.54,
      isPinching: false,
      pinchZoomUnlocked: false,
      pinchStartDist: 0,
      pinchStartScale: 0.54,
      pinchTreeX: 0,
      pinchTreeY: 0,
      pinchStartScrollLeft: 0,
      pinchStartScrollTop: 0,
      panStartX: 0,
      panStartY: 0,
      pinchRafId: null,
      pendingPinch: null,
      pinchLastState: null,
      dragResetTimer: null
    };
  },
  computed: {
    layout() {
      return EndgameMasteryTreeLayout.create(this.layoutType);
    },
    allMasteries() {
      return this.layout.masteries;
    },
    masteries() {
      return this.allMasteries;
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
        "o-primary-btn--endgame-respec-active": this.respec
      };
    },
    formatEndgameSkillType() {
      if (this.skillAmount.gte(1e6)) {
        return format;
      }
      return formatInt;
    },
    ESgenRateText() {
      if (this.skillGeneration.lt(1 / 3600)) {
        return `You are gaining one ES every ${TimeSpan.fromSeconds(
          this.skillGeneration.reciprocal()).toStringShort(false)}.`;
      }
      if (this.skillGeneration.lt(0.1)) {
        return `You are gaining ${format(this.skillGeneration.times(3600), 2, 2)} ES/hour.`;
      }
      return `You are gaining ${format(this.skillGeneration, 2, 2)} ES/sec.`;
    }
  },
  watch: {
    respec(newValue) {
      player.endgame.respec = newValue;
    },
    treeScale(newValue) {
      window.__mobileEndgameMasteryScale = newValue;
    }
  },
  created() {
    document.body.scrollTop = 0;
  },
  mounted() {
    document.body.classList.add("l-ts-tab-active");
    this.$nextTick(() => {
      this.centerTreeHorizontally();
    });
  },
  activated() {
    document.body.classList.add("l-ts-tab-active");
  },
  deactivated() {
    document.body.classList.remove("l-ts-tab-active");
  },
  beforeDestroy() {
    document.body.classList.remove("l-ts-tab-active");
    if (this.pinchRafId !== null) {
      cancelAnimationFrame(this.pinchRafId);
      this.pinchRafId = null;
    }
    if (this.dragResetTimer !== null) {
      clearTimeout(this.dragResetTimer);
      this.dragResetTimer = null;
    }
    if (this.$refs.treeScaler) {
      this.$refs.treeScaler.style.transform = "";
      this.$refs.treeScaler.style.transformOrigin = "";
      this.$refs.treeScaler.style.willChange = "";
    }
  },
  methods: {
    update() {
      this.respec = player.endgame.respec;
      this.layoutType = MASTERY_TREE_LAYOUT_TYPE.current;
      this.skillAmount.copyFrom(Currency.endgameSkills);
      this.skillGeneration.copyFrom(getESPerSecond());
      this.totalEndgameSkills.copyFrom(Currency.endgameSkills.max);
      this.budget.gg.copyFrom(EndgameSkillPurchaseType.gg.currency);
      this.budget.cp.copyFrom(EndgameSkillPurchaseType.cp.currency);
      this.budget.dp.copyFrom(EndgameSkillPurchaseType.dp.currency);
      this.costs.gg.copyFrom(EndgameSkillPurchaseType.gg.cost);
      this.costs.cp.copyFrom(EndgameSkillPurchaseType.cp.cost);
      this.costs.dp.copyFrom(EndgameSkillPurchaseType.dp.cost);
      this.hasESGen = this.skillGeneration.gt(0);
      this.isLockedES = player.endgames <= 0;
    },
    formatGG(gg) {
      return `${format(gg, 2, 0)} Galaxies`;
    },
    buyWithGG() {
      EndgameSkills.buyOne(false, "gg");
    },
    formatCP(cp) {
      return `${format(cp, 2, 0)} CP`;
    },
    buyWithCP() {
      EndgameSkills.buyOne(false, "cp");
    },
    formatDP(dp) {
      return `${format(dp, 2, 0)} DP`;
    },
    buyWithDP() {
      EndgameSkills.buyOne(false, "dp");
    },
    buyMaxSkills() {
      EndgameSkills.buyMax(false);
    },
    esBtnClass(type) {
      if (this.isLockedES || !this.budget[type].gte(this.costs[type])) {
        return "c-es-buy-button c-es-buy-button--locked c-mobile-ts-tt-btn";
      }
      return "c-es-buy-button c-es-buy-button--unlocked c-mobile-ts-tt-btn";
    },
    masteryComponent(mastery) {
      switch (mastery.type) {
        case ENDGAME_MASTERY_TYPE.NORMAL: return NormalEndgameMastery;
        case ENDGAME_MASTERY_TYPE.PERMANENT: return PermanentEndgameMastery;
      }
      throw "Unknown Endgame Mastery type";
    },
    exportMasteryTree() {
      if (player.endgameMasteries.masteries.length === 0) {
        GameUI.notify.error("You cannot export an empty Endgame Mastery Tree!");
      } else {
        copyToClipboard(GameCache.currentMasteryTree.value.exportString);
        GameUI.notify.info("Exported current Endgame Masteries to your clipboard");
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
      if (this.dragResetTimer !== null) {
        clearTimeout(this.dragResetTimer);
        this.dragResetTimer = null;
      }
      if (e.touches.length === 2) {
        this.isPinching = true;
        this.pinchZoomUnlocked = false;
        this.pinchLastState = null;
        window.__tsDragging = true;
        const t0 = e.touches[0];
        const t1 = e.touches[1];
        this.pinchStartDist = Math.hypot(t1.clientX - t0.clientX, t1.clientY - t0.clientY);
        this.pinchStartScale = this.treeScale;
        this.pinchStartScrollLeft = vp.scrollLeft;
        this.pinchStartScrollTop = vp.scrollTop;
        const rect = vp.getBoundingClientRect();
        const midX = (t0.clientX + t1.clientX) / 2;
        const midY = (t0.clientY + t1.clientY) / 2;
        this.pinchTreeX = (vp.scrollLeft + midX - rect.left) / this.treeScale;
        this.pinchTreeY = (vp.scrollTop + midY - rect.top) / this.treeScale;
      } else if (e.touches.length === 1) {
        this.isPinching = false;
        this.pinchZoomUnlocked = false;
        window.__tsDragging = false;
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
        if (!this.pinchZoomUnlocked && Math.abs(dist - this.pinchStartDist) > 8) {
          this.pinchZoomUnlocked = true;
          this.pinchStartDist = dist;
          this.pinchStartScale = this.treeScale;
          this.pinchStartScrollLeft = vp.scrollLeft;
          this.pinchStartScrollTop = vp.scrollTop;
          const rect = vp.getBoundingClientRect();
          this.pinchTreeX = (vp.scrollLeft + midX - rect.left) / this.treeScale;
          this.pinchTreeY = (vp.scrollTop + midY - rect.top) / this.treeScale;
        }
        const targetScale = this.pinchZoomUnlocked && this.pinchStartDist > 10
          ? Math.min(1.15, Math.max(0.32, this.pinchStartScale * (dist / this.pinchStartDist)))
          : this.pinchStartScale;
        this.pendingPinch = { targetScale, midX, midY };
        this.pinchLastState = { targetScale, midX, midY };
        if (this.pinchRafId === null) {
          this.pinchRafId = requestAnimationFrame(() => {
            this.pinchRafId = null;
            const pinch = this.pendingPinch;
            this.pendingPinch = null;
            const scaler = this.$refs.treeScaler;
            const viewport = this.$refs.treeViewport;
            if (!pinch || !scaler || !viewport) return;
            const rect = viewport.getBoundingClientRect();
            const k = pinch.targetScale / this.pinchStartScale;
            const tx = (pinch.midX - rect.left) + this.pinchStartScrollLeft - this.pinchTreeX * pinch.targetScale;
            const ty = (pinch.midY - rect.top) + this.pinchStartScrollTop - this.pinchTreeY * pinch.targetScale;
            scaler.style.transformOrigin = "top left";
            scaler.style.willChange = "transform";
            scaler.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${k})`;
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
      if (e.touches.length < 2 && this.isPinching) {
        const finalState = this.pinchLastState;
        this.isPinching = false;
        this.pinchZoomUnlocked = false;
        this.pendingPinch = null;
        this.pinchLastState = null;
        if (this.pinchRafId !== null) {
          cancelAnimationFrame(this.pinchRafId);
          this.pinchRafId = null;
        }
        const vp = this.$refs.treeViewport;
        const scaler = this.$refs.treeScaler;
        const clearTransformAndScroll = () => {
          if (scaler) {
            scaler.style.transform = "";
            scaler.style.transformOrigin = "";
            scaler.style.willChange = "";
          }
          if (vp && finalState) {
            const rect = vp.getBoundingClientRect();
            const maxLeft = Math.max(0, vp.scrollWidth - vp.clientWidth);
            const maxTop = Math.max(0, vp.scrollHeight - vp.clientHeight);
            const left = this.pinchTreeX * finalState.targetScale - (finalState.midX - rect.left);
            const top = this.pinchTreeY * finalState.targetScale - (finalState.midY - rect.top);
            vp.scrollLeft = Math.min(maxLeft, Math.max(0, left));
            vp.scrollTop = Math.min(maxTop, Math.max(0, top));
          }
        };
        if (finalState && finalState.targetScale !== this.treeScale) {
          this.treeScale = finalState.targetScale;
          this.$nextTick(clearTransformAndScroll);
        } else {
          clearTransformAndScroll();
        }
      }
      if (e.touches.length === 1) {
        this.panStartX = e.touches[0].clientX;
        this.panStartY = e.touches[0].clientY;
      }
      if (e.touches.length === 0) {
        this.dragResetTimer = setTimeout(() => {
          this.dragResetTimer = null;
          window.__tsDragging = false;
        }, 80);
      }
    }
  }
};
</script>

<template>
  <div class="l-endgame-masteries-tab">
    <div class="c-mobile-ts-control-panel">
      <div class="c-mobile-ts-info">
        <div class="c-mobile-ts-info__main">
          You have <span class="c-es-amount">{{ quantify("Endgame Skill", skillAmount, 2, 0, formatEndgameSkillType) }}</span>.
        </div>
        <div
          v-if="hasESGen"
          class="c-mobile-ts-info__rate"
        >
          {{ ESgenRateText }}
        </div>
        <div class="c-mobile-ts-info__total">
          (Total: {{ formatEndgameSkillType(totalEndgameSkills, 2, 2) }})
        </div>
      </div>

      <div class="c-mobile-ts-row-max-auto">
        <button
          class="c-es-buy-button c-es-buy-button--unlocked c-mobile-ts-btn-max"
          @click="buyMaxSkills"
        >
          Buy max Endgame Skills
        </button>
      </div>

      <div class="c-mobile-ts-row-buy-three">
        <button
          :class="esBtnClass('gg')"
          @click="buyWithGG"
        >
          <div>Buy Endgame Skill</div>
          <div>Cost: {{ isLockedES ? "Requires Endgame" : formatGG(costs.gg) }}</div>
        </button>
        <button
          :class="esBtnClass('cp')"
          @click="buyWithCP"
        >
          <div>Buy Endgame Skill</div>
          <div>Cost: {{ isLockedES ? "Requires Endgame" : formatCP(costs.cp) }}</div>
        </button>
        <button
          :class="esBtnClass('dp')"
          @click="buyWithDP"
        >
          <div>Buy Endgame Skill</div>
          <div>Cost: {{ isLockedES ? "Requires Endgame" : formatDP(costs.dp) }}</div>
        </button>
      </div>

      <div class="c-mobile-ts-row-respec">
        <PrimaryButton
          :class="respecClassObject"
          @click="respec = !respec"
        >
          Respec Endgame Masteries on next Endgame
        </PrimaryButton>
      </div>

      <div class="c-mobile-ts-row-actions">
        <PrimaryButton
          class="o-primary-btn--subtab-option c-mobile-ts-btn-green"
          @click="exportMasteryTree"
        >
          Export tree
        </PrimaryButton>
        <PrimaryButton
          class="o-primary-btn--subtab-option c-mobile-ts-btn-green"
          onclick="Modal.preferredMasteryTree.show()"
        >
          Preferred paths
        </PrimaryButton>
        <PrimaryButton
          class="o-primary-btn--subtab-option c-mobile-ts-btn-green"
          onclick="Modal.masteryString.show({ id: -1 })"
        >
          Import tree
        </PrimaryButton>
      </div>

      <div class="c-mobile-ts-row-presets">
        <EndgameMasterySaveLoadButton
          v-for="saveslot in 6"
          :key="saveslot"
          :saveslot="saveslot"
        />
      </div>

      <div class="c-mobile-ts-hint-text">
        <div>Tap to load a preset Endgame Mastery tree; hold to edit.</div>
        <div>You can hold down an Endgame Mastery to buy all masteries before it.</div>
        <div>Use one finger to pan the tree and two fingers to zoom.</div>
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
        ref="treeScaler"
        class="c-mobile-study-tree-scaler"
        :style="treeScalerStyle"
      >
        <div
          class="l-endgame-mastery-tree l-endgame-masteries-tab__tree"
          :style="treeStyleObject"
        >
          <component
            :is="masteryComponent(setup.mastery)"
            v-for="(setup) in masteries"
            :key="setup.mastery.type.toString() + setup.mastery.id.toString()"
            :setup="setup"
          />
          <svg
            :style="svgStyleObject"
            class="l-endgame-mastery-connection"
          >
            <EndgameMasteryConnection
              v-for="(setup, index) in connections"
              :key="'connection' + index"
              :setup="setup"
            />
          </svg>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>

</style>
