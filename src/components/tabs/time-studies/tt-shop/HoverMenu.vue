<script>
/**
 * This slotted component manages a context menu that is accessible both
 * by right clicking and by hovering; this is mostly about wrangling timers.
 */

export default {
  name: "HoverMenu",
  props: {
    saveslot: {
      type: Number,
      default: 0
    }
  },
  data: () => ({
    componentID: UIID.next(),
    contextMenuHideTimer: null,
    contextMenuShowTimer: null,
    lastTouchTime: 0,
    touchLongPressed: false,
    touchStartX: 0,
    touchStartY: 0,
    touchHoldTimer: null,
  }),
  computed: {
    contextMenuIsVisible() {
      return this.$viewModel.currentContextMenu === this.componentID;
    },
    listeners() {
      return Object.assign({}, this.$listeners, {
        touchstart: e => this.onTouchStart(e),
        touchmove: e => this.onTouchMove(e),
        touchend: () => this.onTouchEnd(),
        touchcancel: () => this.onTouchEnd(),
        mouseenter: () => this.onMouseEnter(),
        mouseleave: () => this.onMouseLeave(),
      });
    }
  },
  mounted() {
    this._outsideDismissHandler = e => {
      if (this.contextMenuIsVisible && this.$el && !this.$el.contains(e.target)) {
        this.hideContextMenu();
      }
    };
    document.addEventListener("touchstart", this._outsideDismissHandler, { passive: true });
    document.addEventListener("mousedown", this._outsideDismissHandler);
  },
  beforeDestroy() {
    this.stopTimers();
    this.stopTouchHoldTimer();
    if (this._outsideDismissHandler) {
      document.removeEventListener("touchstart", this._outsideDismissHandler);
      document.removeEventListener("mousedown", this._outsideDismissHandler);
      this._outsideDismissHandler = null;
    }
  },
  methods: {
    onTouchStart(e) {
      this.lastTouchTime = Date.now();
      this.touchLongPressed = false;
      if (e.target && e.target.closest &&
        (e.target.closest(".l-tt-save-load-btn__menu") || e.target.closest(".l-es-save-load-btn__menu"))) {
        return;
      }
      this.stopTimers();
      this.stopTouchHoldTimer();
      if (e.touches && e.touches.length === 1) {
        this.touchStartX = e.touches[0].clientX;
        this.touchStartY = e.touches[0].clientY;
        this.touchHoldTimer = setTimeout(() => {
          this.touchHoldTimer = null;
          this.touchLongPressed = true;
          this.showContextMenu();
        }, 450);
      }
    },
    onTouchMove(e) {
      if (!this.touchHoldTimer || !e.touches || e.touches.length === 0) return;
      const dx = e.touches[0].clientX - this.touchStartX;
      const dy = e.touches[0].clientY - this.touchStartY;
      if (Math.hypot(dx, dy) > 10) {
        this.stopTouchHoldTimer();
      }
    },
    onTouchEnd() {
      this.lastTouchTime = Date.now();
      this.stopTouchHoldTimer();
    },
    onClickCapture(e) {
      if (this.touchLongPressed) {
        this.touchLongPressed = false;
        e.preventDefault();
        e.stopPropagation();
      }
    },
    onContextMenu() {
      if (this.touchLongPressed || Date.now() - this.lastTouchTime < 1000) return;
      this.toggleContextMenu();
    },
    onMouseEnter() {
      if (Date.now() - this.lastTouchTime < 1000) return;
      this.startShowTimer();
    },
    onMouseLeave() {
      if (Date.now() - this.lastTouchTime < 1000) return;
      this.startHideTimer();
    },
    startShowTimer() {
      this.stopHideTimer();
      if (this.contextMenuIsVisible || this.contextMenuShowTimer) return;
      this.contextMenuShowTimer = setTimeout(() => {
        this.contextMenuShowTimer = null;
        this.showContextMenu();
      }, 250);
    },
    showContextMenu() {
      this.stopTimers();
      this.$viewModel.currentContextMenu = this.componentID;
    },
    startHideTimer() {
      this.stopShowTimer();
      if (!this.contextMenuIsVisible || this.contextMenuHideTimer) return;
      this.contextMenuHideTimer = setTimeout(() => {
        this.contextMenuHideTimer = null;
        this.hideContextMenu();
      }, 500);
    },
    hideContextMenu() {
      this.stopTimers();
      if (this.$viewModel.currentContextMenu === this.componentID) {
        this.$viewModel.currentContextMenu = null;
      }
    },
    toggleContextMenu() {
      if (this.contextMenuIsVisible) this.hideContextMenu();
      else this.showContextMenu();
    },
    stopTimers() {
      this.stopHideTimer();
      this.stopShowTimer();
    },
    stopTouchHoldTimer() {
      if (this.touchHoldTimer) {
        clearTimeout(this.touchHoldTimer);
        this.touchHoldTimer = null;
      }
    },
    stopHideTimer() {
      if (this.contextMenuHideTimer) {
        clearTimeout(this.contextMenuHideTimer);
        this.contextMenuHideTimer = null;
      }
    },
    stopShowTimer() {
      if (this.contextMenuShowTimer) {
        clearTimeout(this.contextMenuShowTimer);
        this.contextMenuShowTimer = null;
      }
    },
  },
};
</script>

<template>
  <div
    class="hover-menu__wrapper"
    v-on="listeners"
    @click.capture="onClickCapture"
    @contextmenu.prevent="onContextMenu"
  >
    <slot
      ref="clown"
      name="object"
    />
    <slot
      v-if="contextMenuIsVisible"
      name="menu"
    />
  </div>
</template>


<style scoped>
.hover-menu__wrapper {
  position: relative;
}
</style>
