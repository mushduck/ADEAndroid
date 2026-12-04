<script>
import { PlayerProgress } from "../../core/player-progress";
import { pressAKeyOnce, stuckKey } from "../../core/sticky-keys";
import FloatButton from "./FloatButton";

export default {
  name: "FloatButtonGroup",
  components: {
    FloatButton
  },
  data() {
    return {
      currentPage: 0,
      pageSize: 5,
      isCollapsed: false,
      hasStuckKey: false,
      pageHoldTimer: 0,
      pagePointerId: null,
      didLongPress: false,
      hasShownPageHint: false,
      showBigCrunchButton: false,
      showReplicantiGalaxyButton: false,
      showEternityButton: false,
      showCelMaxButton: false,
      showCelBigCrunchButton: false,
      showCelEternityButton: false,
      showCondenseButton: false
    };
  },
  computed: {
    allButtons() {
      return [
        { actionId: "max", label: "Max", show: true },
        { actionId: "dimboost", label: "Dimboost", show: true },
        { actionId: "ag", label: "Galaxy", show: true },
        { actionId: "big-crunch", label: "Crunch", show: this.showBigCrunchButton },
        { actionId: "rg", label: "RG", show: this.showReplicantiGalaxyButton },
        { actionId: "eternity", label: "Eternity", show: this.showEternityButton },
        { actionId: "cel-max", label: "Cel Max", show: this.showCelMaxButton },
        { actionId: "cel-big-crunch", label: "Cel Crunch", show: this.showCelBigCrunchButton },
        { actionId: "cel-eternity", label: "Cel Eter", show: this.showCelEternityButton },
        { actionId: "condense", label: "Condense", show: this.showCondenseButton },
        { actionId: "toggle-autobuyers", label: "Toggle\nAuto", show: true, stickable: false }
      ];
    },
    visibleButtons() {
      return this.allButtons.filter(b => b.show);
    },
    totalPages() {
      return Math.max(1, Math.ceil(this.visibleButtons.length / this.pageSize));
    },
    safePage() {
      return this.currentPage >= this.totalPages ? 0 : this.currentPage;
    },
    pagedButtons() {
      const start = this.safePage * this.pageSize;
      return this.visibleButtons.slice(start, start + this.pageSize);
    },
    pageMainLabel() {
      if (this.isCollapsed) return "Show";
      return `Page\n${this.safePage + 1}/${this.totalPages}`;
    },
    pageBtnClass() {
      return {
        "float-button--page": true,
        "float-button--collapsed": this.isCollapsed,
        "sticky-float-button": this.isCollapsed && this.hasStuckKey
      };
    }
  },
  mounted() {
    document.body.classList.toggle("l-float-bar-open", !this.isCollapsed);
    this._stickyLogicHandler = () => {
      if (!stuckKey.actionID || GameUI.suppressUpdates || ui.view.modal.current ||
        !player.hasSeenIntro || player.endgame.credits ||
        (GameEnd.endState >= END_STATE_MARKERS.FADE_AWAY && !GameEnd.creditsClosed)) {
        return;
      }
      const curTick = window._tickCounter || 0;
      if (this._lastStickyTick === curTick) return;
      this._lastStickyTick = curTick;
      pressAKeyOnce(stuckKey.actionID);
    };
    EventHub.logic.on(GAME_EVENT.GAME_TICK_AFTER, this._stickyLogicHandler, this);
  },
  beforeDestroy() {
    clearTimeout(this.pageHoldTimer);
    EventHub.logic.offAll(this);
    document.body.classList.remove("l-float-bar-open");
  },
  methods: {
    setCollapsed(val) {
      this.isCollapsed = val;
      document.body.classList.toggle("l-float-bar-open", !val);
    },
    nextPage() {
      this.currentPage = (this.safePage + 1) % this.totalPages;
    },
    onPageBtnDown(e) {
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      window.getSelection()?.removeAllRanges();
      this.pagePointerId = e.pointerId;
      this.didLongPress = false;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      clearTimeout(this.pageHoldTimer);
      if (this.isCollapsed) return;
      this.pageHoldTimer = setTimeout(() => {
        this.didLongPress = true;
        this.setCollapsed(true);
        GameUI.notify.info("Quick buttons collapsed; tap the corner button to restore", 2500);
      }, 450);
    },
    onPageBtnUp(e) {
      if (this.pagePointerId !== e.pointerId) return;
      clearTimeout(this.pageHoldTimer);
      this.pageHoldTimer = 0;
      this.pagePointerId = null;
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      if (this.didLongPress) {
        this.didLongPress = false;
        return;
      }
      if (this.isCollapsed) {
        this.setCollapsed(false);
        return;
      }
      this.nextPage();
      if (!this.hasShownPageHint) {
        this.hasShownPageHint = true;
      }
    },
    onPageBtnCancel(e) {
      if (this.pagePointerId !== null && e && e.pointerId !== this.pagePointerId) return;
      clearTimeout(this.pageHoldTimer);
      this.pageHoldTimer = 0;
      this.pagePointerId = null;
      this.didLongPress = false;
    },
    update() {
      this.hasStuckKey = Boolean(stuckKey.actionID);
      this.showBigCrunchButton = (
        PlayerProgress.infinityUnlocked() ||
        PlayerProgress.eternityUnlocked() ||
        PlayerProgress.realityUnlocked() ||
        PlayerProgress.endgameUnlocked()
      );
      this.showReplicantiGalaxyButton = (
        PlayerProgress.replicantiUnlocked() ||
        PlayerProgress.eternityUnlocked() ||
        PlayerProgress.realityUnlocked() ||
        PlayerProgress.endgameUnlocked()
      );
      this.showEternityButton = (
        PlayerProgress.eternityUnlocked() ||
        PlayerProgress.realityUnlocked() ||
        PlayerProgress.endgameUnlocked()
      );
      this.showCelMaxButton = PlayerProgress.endgameUnlocked();
      this.showCelBigCrunchButton = PlayerProgress.celestialInfinityUnlocked();
      this.showCelEternityButton = PlayerProgress.celestialEternityUnlocked();
      this.showCondenseButton = PlayerProgress.divinityUnlocked();
    }
  }
};
</script>

<template>
  <div
    class="float-button-group"
    :class="{ 'float-button-group--collapsed': isCollapsed }"
  >
    <button
      class="float-button"
      :class="pageBtnClass"
      title="Tap to switch page, hold to collapse"
      @contextmenu.prevent
      @selectstart.prevent
      @dragstart.prevent
      @touchstart.prevent
      @pointerdown="onPageBtnDown"
      @pointerup="onPageBtnUp"
      @pointercancel="onPageBtnCancel"
    >
      <span class="float-button__main">{{ pageMainLabel }}</span>
      <span
        v-if="!isCollapsed"
        class="float-button__hint"
      >
        Hold
      </span>
    </button>
    <template v-if="!isCollapsed">
      <FloatButton
        v-for="btn in pagedButtons"
        :key="btn.actionId"
        :action-id="btn.actionId"
        :label="btn.label"
        :show="btn.show"
        :stickable="btn.stickable !== false"
      />
    </template>
  </div>
</template>

<style>
.float-button-group {
  display: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  touch-action: none;
}

.float-button--page {
  flex-direction: column;
  gap: 1px;
}

.float-button__main {
  line-height: 1.08;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}

.float-button__hint {
  font-size: 0.5rem;
  font-weight: normal;
  opacity: 0.72;
  line-height: 1;
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
}

.float-button--collapsed {
  width: 42px;
  height: 42px;
  flex: 0 0 42px;
  opacity: 0.72;
  font-size: 0.7rem;
}

@media screen and (max-width: 768px) {
  .float-button-group {
    position: fixed;
    left: 0;
    right: 0;
    bottom: calc(92px + env(safe-area-inset-bottom, 0px));
    padding: 0 6px;
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    gap: 5px;
    width: 100%;
    pointer-events: none;
    z-index: 95;
  }

  .float-button-group--collapsed {
    justify-content: flex-start;
    padding-left: 8px;
  }
}
</style>
