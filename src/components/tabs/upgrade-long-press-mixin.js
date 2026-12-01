export const upgradeLongPressMixin = {
  data: () => ({
    longPressTimer: null,
    repeatTimer: null,
    longPressTriggered: false,
    touchStartPos: { x: 0, y: 0 },
  }),
  beforeDestroy() {
    this.clearLongPress();
  },
  methods: {
    _performPurchase() {
      if (this.attemptPurchase) this.attemptPurchase();
      else if (this.purchaseUpgrade) this.purchaseUpgrade();
      else this.upgrade.purchase();
    },
    _isRepeatHold() {
      return Boolean(this.isHoldRepeatable || this.isRebuyable || (this.upgrade && this.upgrade.isRebuyable));
    },
    handleUpgradeClick() {
      if (this.longPressTriggered) {
        this.longPressTriggered = false;
        return;
      }
      this._performPurchase();
    },
    onBtnTouchStart(e) {
      this.longPressTriggered = false;
      if (e.touches.length !== 1) {
        this.clearLongPress();
        return;
      }
      this.touchStartPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      this.clearLongPress();
      const isRepeat = this._isRepeatHold();
      if (!isRepeat && !this.toggleLock) return;
      this.longPressTimer = setTimeout(() => {
        this.longPressTimer = null;
        this.longPressTriggered = true;
        if (isRepeat) {
          this._performPurchase();
          this.repeatTimer = setInterval(() => this._performPurchase(), 35);
        } else if (this.toggleLock) {
          this.toggleLock(this.upgrade);
        }
      }, isRepeat ? 320 : 450);
    },
    onBtnTouchMove(e) {
      if ((!this.longPressTimer && !this.repeatTimer) || e.touches.length !== 1 ||
        Math.hypot(e.touches[0].clientX - this.touchStartPos.x, e.touches[0].clientY - this.touchStartPos.y) > 10) {
        this.clearLongPress();
      }
    },
    clearLongPress() {
      clearTimeout(this.longPressTimer);
      this.longPressTimer = null;
      clearInterval(this.repeatTimer);
      this.repeatTimer = null;
    },
    onUpgradeContextMenu() {
      if (this._isRepeatHold() || !this.toggleLock) return;
      if (this.longPressTriggered) return;
      if (this.longPressTimer !== null) this.longPressTriggered = true;
      this.clearLongPress();
      this.toggleLock(this.upgrade);
    }
  }
};
