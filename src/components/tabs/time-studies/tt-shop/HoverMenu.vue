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
    clearTimeout(this.touchHoldTimer);
    document.removeEventListener("touchstart", this._outsideDismissHandler);
    document.removeEventListener("mousedown", this._outsideDismissHandler);
  },
  methods: {
    onTouchStart(e) {
      this.lastTouchTime = Date.now();
      this.touchLongPressed = false;
      if (e.target?.closest?.(".l-tt-save-load-btn__menu, .l-es-save-load-btn__menu")) return;
      this.stopTimers();
      clearTimeout(this.touchHoldTimer);
      this.touchHoldTimer = null;
      if (e.touches?.length === 1) {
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
      if (!this.touchHoldTimer || !e.touches?.length) return;
      if (Math.hypot(e.touches[0].clientX - this.touchStartX, e.touches[0].clientY - this.touchStartY) > 10) {
        clearTimeout(this.touchHoldTimer);
        this.touchHoldTimer = null;
      }
    },
    onTouchEnd() {
      this.lastTouchTime = Date.now();
      clearTimeout(this.touchHoldTimer);
      this.touchHoldTimer = null;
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
      clearTimeout(this.contextMenuHideTimer);
      this.contextMenuHideTimer = null;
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
      clearTimeout(this.contextMenuShowTimer);
      this.contextMenuShowTimer = null;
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
      clearTimeout(this.contextMenuHideTimer);
      clearTimeout(this.contextMenuShowTimer);
      this.contextMenuHideTimer = null;
      this.contextMenuShowTimer = null;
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
