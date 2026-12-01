<script>
const MIN_THUMB_PX = 32;
const PAD_PX = 2;

export default {
  name: "AutomatorLeftScrollbar",
  props: {
    isTextAutomator: { type: Boolean, required: true },
    currentScriptId: { type: [Number, String], required: true },
  },
  data: () => ({
    pointerId: null,
    scrollTop: 0,
    maxScroll: 0,
    clientHeight: 0,
    contentHeight: 0,
    trackHeight: 0,
    grabOffset: 0,
  }),
  computed: {
    isDragging() {
      return this.pointerId !== null;
    },
    thumbMetrics() {
      const inner = Math.max(0, this.trackHeight - PAD_PX * 2);
      if (this.maxScroll <= 0 || inner <= 0 || this.contentHeight <= 0) {
        return { thumbHeight: inner, usableTrack: 0, thumbTop: PAD_PX };
      }
      const ratio = Math.min(1, Math.max(0.08, this.clientHeight / this.contentHeight));
      const thumbHeight = Math.min(inner, Math.max(Math.min(MIN_THUMB_PX, inner), inner * ratio));
      const usableTrack = Math.max(0, inner - thumbHeight);
      const thumbTop = PAD_PX + (this.scrollTop / this.maxScroll) * usableTrack;
      return { thumbHeight, usableTrack, thumbTop };
    },
    thumbStyle() {
      return { top: `${this.thumbMetrics.thumbTop}px`, height: `${this.thumbMetrics.thumbHeight}px` };
    },
  },
  watch: {
    currentScriptId() { this.$nextTick(() => this.syncMetrics()); },
    isTextAutomator() { this.$nextTick(() => this.syncMetrics()); },
  },
  mounted() {
    this._onResize = () => this.syncMetrics();
    window.addEventListener("resize", this._onResize);
    this.$nextTick(() => this.syncMetrics());
  },
  beforeDestroy() {
    window.removeEventListener("resize", this._onResize);
    if (this.isDragging) AutomatorScroller.holdUntil = Date.now() + 3000;
  },
  methods: {
    update() {
      if (!this.isDragging) this.syncMetrics();
    },
    syncMetrics() {
      const track = this.$refs.track;
      if (track) this.trackHeight = track.clientHeight;
      let clientHeight = 0;
      let contentHeight = 0;
      let scrollTop = 0;
      if (this.isTextAutomator) {
        const cm = AutomatorTextUI.editor;
        const scroller = cm?.getScrollerElement();
        if (!scroller) return;
        const info = cm.getScrollInfo();
        clientHeight = Math.max(0, info.clientHeight || scroller.clientHeight);
        contentHeight = Math.max(clientHeight, info.height || scroller.scrollHeight);
        scrollTop = info.top ?? scroller.scrollTop;
      } else {
        const el = BlockAutomator.editor;
        if (!el) return;
        clientHeight = Math.max(0, el.clientHeight);
        contentHeight = Math.max(clientHeight, el.scrollHeight);
        scrollTop = el.scrollTop;
      }
      this.clientHeight = clientHeight;
      this.contentHeight = contentHeight;
      this.maxScroll = Math.max(0, contentHeight - clientHeight);
      this.scrollTop = Math.min(this.maxScroll, Math.max(0, scrollTop));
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
    onPointerDown(e) {
      if (e.button && e.button !== 0) return;
      this.syncMetrics();
      const track = this.$refs.track;
      if (!track || this.maxScroll <= 0) return;
      this.pointerId = e.pointerId;
      e.currentTarget.setPointerCapture(e.pointerId);
      AutomatorScroller.holdUntil = Infinity;
      const { thumbHeight, thumbTop } = this.thumbMetrics;
      const localY = e.clientY - track.getBoundingClientRect().top;
      if (localY >= thumbTop && localY <= thumbTop + thumbHeight) {
        this.grabOffset = localY - thumbTop;
      } else {
        this.grabOffset = thumbHeight / 2;
        this.onPointerMove(e);
      }
    },
    onPointerMove(e) {
      if (this.pointerId !== e.pointerId || this.maxScroll <= 0) return;
      const { usableTrack } = this.thumbMetrics;
      if (usableTrack <= 0) return;
      const top = e.clientY - this.$refs.track.getBoundingClientRect().top - this.grabOffset;
      const clamped = Math.min(PAD_PX + usableTrack, Math.max(PAD_PX, top));
      this.applyScrollTop(((clamped - PAD_PX) / usableTrack) * this.maxScroll);
    },
    onPointerEnd(e) {
      if (this.pointerId !== e.pointerId) return;
      this.pointerId = null;
      AutomatorScroller.holdUntil = Date.now() + 3000;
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
    aria-label="Drag to scroll automator code"
    @pointerdown.stop.prevent="onPointerDown"
    @pointermove.prevent="onPointerMove"
    @pointerup="onPointerEnd"
    @pointercancel="onPointerEnd"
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
