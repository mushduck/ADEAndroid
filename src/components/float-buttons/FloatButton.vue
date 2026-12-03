<script>
import { cancelStickingKey, pressAKeyOnce, stickAKey, stuckKey } from "../../core/sticky-keys";

export default {
  name: "FloatButton",
  props: {
    label: {
      type: String,
      required: true
    },
    show: {
      type: Boolean,
      default: true
    },
    actionId: {
      type: String,
      required: true
    },
    stickable: {
      type: Boolean,
      default: true
    }
  },
  data() {
    return {
      activePointerId: null,
      holdTimer: 0,
      didLongPress: false,
      stuck: false
    };
  },
  computed: {
    buttonClass() {
      return {
        "sticky-float-button": this.stuck
      };
    }
  },
  beforeDestroy() {
    clearTimeout(this.holdTimer);
  },
  methods: {
    handleClickOnce() {
      pressAKeyOnce(this.actionId);
    },
    handlePointerDown(e) {
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      window.getSelection()?.removeAllRanges();
      this.activePointerId = e.pointerId;
      this.didLongPress = false;
      e.currentTarget.setPointerCapture?.(e.pointerId);
      clearTimeout(this.holdTimer);
      if (!this.stickable) return;
      this.holdTimer = setTimeout(() => {
        this.didLongPress = true;
        stickAKey(this.actionId);
        this.stuck = true;
      }, 450);
    },
    handlePointerUp(e) {
      if (this.activePointerId !== e.pointerId) return;
      clearTimeout(this.holdTimer);
      this.holdTimer = 0;
      this.activePointerId = null;
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      if (this.didLongPress) {
        this.didLongPress = false;
        return;
      }
      if (stuckKey.actionID === this.actionId) {
        cancelStickingKey();
        this.stuck = false;
      } else {
        this.handleClickOnce();
      }
    },
    handlePointerCancel(e) {
      if (this.activePointerId !== null && e && e.pointerId !== this.activePointerId) return;
      clearTimeout(this.holdTimer);
      this.holdTimer = 0;
      this.activePointerId = null;
      this.didLongPress = false;
    },
    update() {
      this.stuck = this.actionId === stuckKey.actionID;
    }
  }
};
</script>

<template>
  <button
    v-if="show"
    class="float-button"
    :class="buttonClass"
    @contextmenu.prevent
    @selectstart.prevent
    @dragstart.prevent
    @touchstart.prevent
    @pointerdown="handlePointerDown"
    @pointerup="handlePointerUp"
    @pointercancel="handlePointerCancel"
  >
    {{ label }}
  </button>
</template>

<style>
.float-button {
  border-radius: 50%;
  width: min(54px, calc((100vw - 44px) / 6));
  height: min(54px, calc((100vw - 44px) / 6));
  flex: 0 0 min(54px, calc((100vw - 44px) / 6));
  box-sizing: border-box;
  padding: 2px;
  border: 1px solid rgba(255, 255, 255, 0.14);
  background: radial-gradient(circle at 38% 28%, rgba(84, 84, 92, 0.72), rgba(22, 22, 26, 0.88));
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  box-shadow: 0 3px 10px rgba(0, 0, 0, 0.65);
  color: #f0f0f6;
  font-size: clamp(8.2px, 2.25vw, 10.5px);
  font-weight: 700;
  line-height: 1.08;
  letter-spacing: -0.3px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  white-space: pre-line;
  pointer-events: auto;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  touch-action: none;
  transition: transform 0.1s ease, background-color 0.15s ease, border-color 0.15s ease;
}

.float-button * {
  pointer-events: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
}

.float-button:hover {
  cursor: pointer;
}

.float-button:active {
  cursor: pointer;
  transform: scale(0.92);
  background-color: #040406;
  border-color: #444454;
}

.float-button.sticky-float-button {
  border: 1.5px solid #ffd166;
  box-shadow: 0 0 8px rgba(255, 209, 102, 0.65);
  background-color: #14141c;
  color: #ffe6a3;
}

.float-button--page {
  background-color: #08080c;
  border-color: #2d3a54;
  color: #b8c4e0;
}
</style>
