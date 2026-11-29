<script>
const MIN_THUMB_HEIGHT_PX = 32;
const TRACK_PADDING_PX = 2;

export default {
  name: "AutomatorLeftScrollbar",
  props: {
    isTextAutomator: {
      type: Boolean,
      required: true,
    },
    currentScriptId: {
      type: [Number, String],
      required: true,
    },
  },
  data() {
    return {
      isDragging: false,
      scrollTop: 0,
      maxScroll: 0,
      clientHeight: 0,
      contentHeight: 0,
      trackHeight: 0,
      dragGrabOffset: 0,
    };
  },
  computed: {
    thumbStyle() {
      const { thumbHeight, thumbTop } = this.computeThumbMetrics();
      return {
        top: `${thumbTop}px`,
        height: `${thumbHeight}px`,
      };
    },
  },
  watch: {
    currentScriptId() {
      this.$nextTick(() => this.syncMetrics());
    },
    isTextAutomator() {
      this.$nextTick(() => this.syncMetrics());
    },
  },
  mounted() {
    const track = this.$refs.track;
    this._onTouchStart = e => {
      if (e.touches.length !== 1) return;
      e.preventDefault();
      e.stopPropagation();
      this.startDrag(e.touches[0].clientY);
    };
    this._onTouchMove = e => {
      if (!this.isDragging || e.touches.length === 0) return;
      e.preventDefault();
      e.stopPropagation();
      this.moveDrag(e.touches[0].clientY);
    };
    this._onTouchEnd = e => {
      if (!this.isDragging) return;
      e.stopPropagation();
      this.endDrag();
    };
    this._onWindowMouseMove = e => {
      if (!this.isDragging) return;
      e.preventDefault();
      this.moveDrag(e.clientY);
    };
    this._onWindowMouseUp = () => {
      this.endDrag();
    };
    this._onResize = () => {
      this.syncMetrics();
    };

    track.addEventListener("touchstart", this._onTouchStart, { passive: false });
    track.addEventListener("touchmove", this._onTouchMove, { passive: false });
    track.addEventListener("touchend", this._onTouchEnd, { passive: false });
    track.addEventListener("touchcancel", this._onTouchEnd, { passive: false });
    window.addEventListener("resize", this._onResize);
    this.$nextTick(() => this.syncMetrics());
  },
  beforeDestroy() {
    const track = this.$refs.track;
    if (track) {
      track.removeEventListener("touchstart", this._onTouchStart);
      track.removeEventListener("touchmove", this._onTouchMove);
      track.removeEventListener("touchend", this._onTouchEnd);
      track.removeEventListener("touchcancel", this._onTouchEnd);
    }
    window.removeEventListener("mousemove", this._onWindowMouseMove);
    window.removeEventListener("mouseup", this._onWindowMouseUp);
    window.removeEventListener("resize", this._onResize);
    if (this.isDragging) {
      this.isDragging = false;
      AutomatorScroller.setScrollbarActive(false);
    }
  },
  methods: {
    update() {
      if (!this.isDragging) this.syncMetrics();
    },
    computeThumbMetrics() {
      const innerHeight = Math.max(0, this.trackHeight - TRACK_PADDING_PX * 2);
      if (this.maxScroll <= 0 || innerHeight <= 0 || this.contentHeight <= 0) {
        return {
          thumbHeight: innerHeight,
          usableTrack: 0,
          thumbTop: TRACK_PADDING_PX,
        };
      }
      const ratio = Math.min(1, Math.max(0.08, this.clientHeight / this.contentHeight));
      const minThumb = Math.min(MIN_THUMB_HEIGHT_PX, innerHeight);
      const thumbHeight = Math.min(innerHeight, Math.max(minThumb, innerHeight * ratio));
      const usableTrack = Math.max(0, innerHeight - thumbHeight);
      const scrollProgress = this.maxScroll > 0 ? Math.min(1, Math.max(0, this.scrollTop / this.maxScroll)) : 0;
      const thumbTop = TRACK_PADDING_PX + scrollProgress * usableTrack;
      return {
        thumbHeight,
        usableTrack,
        thumbTop,
      };
    },
    readEditorScrollState() {
      if (this.isTextAutomator) {
        const cm = AutomatorTextUI.editor;
        if (!cm) return null;
        const scroller = cm.getScrollerElement();
        if (!scroller) return null;
        const info = cm.getScrollInfo();
        const clientHeight = Math.max(0, info.clientHeight || scroller.clientHeight);
        const contentHeight = Math.max(clientHeight, info.height || scroller.scrollHeight);
        const maxScroll = Math.max(0, contentHeight - clientHeight);
        const scrollTop = Math.min(maxScroll, Math.max(0, info.top ?? scroller.scrollTop));
        return {
          clientHeight,
          contentHeight,
          maxScroll,
          scrollTop,
        };
      }
      const el = BlockAutomator.editor;
      if (!el) return null;
      const clientHeight = Math.max(0, el.clientHeight);
      const contentHeight = Math.max(clientHeight, el.scrollHeight);
      const maxScroll = Math.max(0, contentHeight - clientHeight);
      const scrollTop = Math.min(maxScroll, Math.max(0, el.scrollTop));
      return {
        clientHeight,
        contentHeight,
        maxScroll,
        scrollTop,
      };
    },
    syncMetrics() {
      const track = this.$refs.track;
      const trackHeight = track ? track.clientHeight : 0;
      if (trackHeight !== this.trackHeight) this.trackHeight = trackHeight;
      const state = this.readEditorScrollState();
      if (!state) return;
      if (state.clientHeight !== this.clientHeight) this.clientHeight = state.clientHeight;
      if (state.contentHeight !== this.contentHeight) this.contentHeight = state.contentHeight;
      if (state.maxScroll !== this.maxScroll) this.maxScroll = state.maxScroll;
      if (state.scrollTop !== this.scrollTop) this.scrollTop = state.scrollTop;
    },
    applyScrollTop(targetTop) {
      const clamped = Math.min(this.maxScroll, Math.max(0, targetTop));
      this.scrollTop = clamped;
      if (this.isTextAutomator) {
        const cm = AutomatorTextUI.editor;
        if (!cm) return;
        cm.scrollTo(null, clamped);
        AutomatorTextUI.savedVertPos = clamped;
      } else {
        const el = BlockAutomator.editor;
        if (!el) return;
        el.scrollTop = clamped;
        BlockAutomator.previousScrollPosition = el.scrollTop;
        if (BlockAutomator.gutter) BlockAutomator.gutter.style.bottom = `${el.scrollTop}px`;
      }
    },
    onMouseDown(e) {
      if (e.button !== 0) return;
      window.addEventListener("mousemove", this._onWindowMouseMove);
      window.addEventListener("mouseup", this._onWindowMouseUp);
      this.startDrag(e.clientY);
    },
    startDrag(clientY) {
      this.syncMetrics();
      const track = this.$refs.track;
      if (!track || this.maxScroll <= 0) return;
      const rect = track.getBoundingClientRect();
      const { thumbHeight, thumbTop } = this.computeThumbMetrics();
      const localY = clientY - rect.top;
      this.isDragging = true;
      AutomatorScroller.setScrollbarActive(true);
      if (localY >= thumbTop && localY <= thumbTop + thumbHeight) {
        this.dragGrabOffset = localY - thumbTop;
      } else {
        this.dragGrabOffset = thumbHeight / 2;
        this.moveDrag(clientY);
      }
    },
    moveDrag(clientY) {
      const track = this.$refs.track;
      if (!track || !this.isDragging || this.maxScroll <= 0) return;
      const rect = track.getBoundingClientRect();
      const { usableTrack } = this.computeThumbMetrics();
      if (usableTrack <= 0) return;
      const clampedThumbTop = Math.min(
        TRACK_PADDING_PX + usableTrack,
        Math.max(TRACK_PADDING_PX, clientY - rect.top - this.dragGrabOffset)
      );
      const ratio = (clampedThumbTop - TRACK_PADDING_PX) / usableTrack;
      this.applyScrollTop(ratio * this.maxScroll);
    },
    endDrag() {
      window.removeEventListener("mousemove", this._onWindowMouseMove);
      window.removeEventListener("mouseup", this._onWindowMouseUp);
      if (!this.isDragging) return;
      this.isDragging = false;
      AutomatorScroller.setScrollbarActive(false);
    },
  },
};
</script>

<template>
  <div
    ref="track"
    class="c-automator-left-scrollbar"
    :class="{
      'c-automator-left-scrollbar--dragging': isDragging,
      'c-automator-left-scrollbar--disabled': maxScroll <= 0,
    }"
    aria-label="Drag to scroll automator script vertically"
    @mousedown.stop.prevent="onMouseDown"
  >
    <div class="c-automator-left-scrollbar__rail" />
    <div
      class="c-automator-left-scrollbar__thumb"
      :style="thumbStyle"
    />
  </div>
</template>

<style scoped>
.c-automator-left-scrollbar {
  position: relative;
  flex: 0 0 2rem;
  width: 2rem;
  height: 100%;
  background-color: var(--color-automator-controls-background);
  border-right: 0.1rem solid var(--color-automator-controls-border);
  box-sizing: border-box;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  cursor: pointer;
  z-index: 3;
}

.c-automator-left-scrollbar__rail {
  position: absolute;
  top: 0.2rem;
  bottom: 0.2rem;
  left: 50%;
  width: 0.3rem;
  transform: translateX(-50%);
  border-radius: 0.15rem;
  background-color: rgba(128, 128, 128, 0.25);
  pointer-events: none;
}

.c-automator-left-scrollbar__thumb {
  position: absolute;
  left: 0.25rem;
  right: 0.25rem;
  border-radius: 0.45rem;
  background-color: var(--color-automator-controls-border);
  border: 0.1rem solid rgba(255, 255, 255, 0.25);
  box-sizing: border-box;
  pointer-events: none;
  transition: background-color 0.12s ease;
}

.c-automator-left-scrollbar--dragging .c-automator-left-scrollbar__thumb {
  background-color: var(--color-automator-active-line-outline);
}

.c-automator-left-scrollbar--disabled {
  cursor: default;
}

.c-automator-left-scrollbar--disabled .c-automator-left-scrollbar__thumb {
  opacity: 0.3;
}
</style>
