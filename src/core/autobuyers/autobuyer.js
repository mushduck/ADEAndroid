/**
 * @abstract
 */
export class AutobuyerState {
  constructor(id = null) {
    this._id = id;
  }

  /**
   * @abstract
   */
  get data() { throw new NotImplementedError(); }

  /**
   * @abstract
   */
  get isUnlocked() { throw new NotImplementedError(); }

  get id() { return this._id; }

  get canTick() {
    const isDisabled = !player.auto.autobuyersOn || !this.constructor.isActive;
    return this.isActive && !isDisabled && (this.isUnlocked || this.isBought);
  }

  get isActive() {
    return this.data.isActive;
  }

  set isActive(value) {
    this.data.isActive = value;
  }

  get bulk() {
    return 1;
  }

  toggle() {
    this.isActive = !this.isActive;
  }

  /**
   * @abstract
   */
  tick() { throw new NotImplementedError(); }

  // eslint-disable-next-line no-empty-function
  reset() { }

  static get entryCount() { return 1; }

  /**
   * @abstract
   * @returns {string}
   */
  static get autobuyerGroupName() { throw new NotImplementedError(); }
  static get isActive() { return true; }
  /** @abstract */
  static set isActive(value) { throw new NotImplementedError(); }

  static createAccessor() {
    const entryCount = this.entryCount;
    /** @type {object[]} */
    const zeroIndexed = Array.range(1, entryCount).map(id => new this(id));
    const oneIndexed = [null, ...zeroIndexed];
    /** @param {number} id */
    const accessor = id => oneIndexed[id];
    Object.defineProperties(accessor, {
      oneIndexed: { get: () => oneIndexed },
      zeroIndexed: { get: () => zeroIndexed },
      entryCount: { get: () => entryCount },
      anyUnlocked: { get: () => zeroIndexed.some(x => x.isUnlocked) },
      allUnlocked: { get: () => zeroIndexed.every(x => x.isUnlocked) },
      allActive: { get: () => zeroIndexed.every(x => x.isActive) },
      groupName: { get: () => this.autobuyerGroupName },
      isActive: {
        get: () => this.isActive,
        set: value => { this.isActive = value; },
      },
    });
    accessor.toggle = () => this.isActive = !this.isActive;
    return accessor;
  }
}


/**
 * @abstract
 */
export class IntervaledAutobuyerState extends AutobuyerState {
  get interval() {
    return this.data.interval;
  }

  get canTick() {
    return super.canTick && this.timeSinceLastTick >= this.interval;
  }

  get timeSinceLastTick() {
    const loadGen = window._saveLoadGen || 0;
    if (this._saveLoadGen !== loadGen) {
      this._saveLoadGen = loadGen;
      this._safeLastTick = undefined;
      this._lastWrittenTick = undefined;
    }
    const rt = player.records.realTimePlayed;
    const dt = rt - this.data.lastTick;
    if (rt < 1e15 && this.data.lastTick <= rt) return dt;
    const clock = window._autoClockMs || 0;
    if (this._lastWrittenTick !== undefined && this.data.lastTick !== this._lastWrittenTick) {
      this._safeLastTick = undefined;
      this._lastWrittenTick = undefined;
    }
    if (this.data.lastTick === 0 || (this._safeLastTick !== undefined && this._safeLastTick > clock)) {
      return Math.max(dt, this.interval || 0, 1e9);
    }
    if (this._safeLastTick === undefined) {
      const clampedDt = Math.min(Math.max(dt, 0), 1e9);
      this._safeLastTick = clock - clampedDt;
      this._lastWrittenTick = this.data.lastTick;
      return Math.max(dt, 0);
    }
    return Math.max(dt, clock - this._safeLastTick);
  }

  tick() {
    const rt = player.records.realTimePlayed;
    this.data.lastTick = rt;
    this._saveLoadGen = window._saveLoadGen || 0;
    this._lastWrittenTick = rt;
    this._safeLastTick = window._autoClockMs || 0;
  }

  /**
   * @abstract
   */
  get resetTickOn() { return undefined; }

  resetTick(prestigeEvent) {
    if (prestigeEvent >= this.resetTickOn) {
      this.data.lastTick = 0;
      this._saveLoadGen = window._saveLoadGen || 0;
      this._lastWrittenTick = undefined;
      this._safeLastTick = undefined;
    }
  }
  // eslint-disable-next-line no-empty-function
  reset() { }
}


/**
 * @abstract
 */
export class UpgradeableAutobuyerState extends IntervaledAutobuyerState {
  /**
  * @abstract
  */
  get baseInterval() { throw new NotImplementedError(); }

  get cost() {
    return this.data.cost;
  }

  get interval() {
    const interval = this.data.interval;
    return BreakInfinityUpgrade.autobuyerSpeed.isBought ? interval / 2 : interval;
  }

  get hasMaxedInterval() {
    return this.data.interval <= 100;
  }

  upgradeInterval(free) {
    if (this.hasMaxedInterval) return;
    if (!free && !Currency.infinityPoints.purchase(this.cost)) return;
    if (!this.data.hasIncreasedAlphaCosts || !Alpha.isRunning) this.data.cost *= 2;
    if (this.data.hasIncreasedAlphaCosts && Alpha.isRunning) this.data.cost *= AlphaUnlocks.autoCrunchChallenge.effects.nerf.effectOrDefault(2);
    this.data.interval = Math.clampMin(this.data.interval * 0.6, 100);
    Achievement(52).tryUnlock();
    Achievement(53).tryUnlock();
    GameUI.update();
  }

  maxIntervalForFree() {
    while (!this.hasMaxedInterval) {
      this.upgradeInterval(true);
    }
  }

  reset() {
    if (EternityMilestone.keepAutobuyers.isReached || PelleUpgrade.keepAutobuyers.canBeApplied) return;
    this.data.interval = this.baseInterval;
    this.data.cost = 1;
  }

  static createAccessor() {
    const accessor = super.createAccessor();
    Object.defineProperty(accessor, "allMaxedInterval", {
      get: () => accessor.zeroIndexed.every(x => x.hasMaxedInterval)
    });
    Object.defineProperty(accessor, "hasInstant", {
      get: () => accessor.zeroIndexed.some(x => x.interval < player.options.updateRate)
    });
    return accessor;
  }
}
