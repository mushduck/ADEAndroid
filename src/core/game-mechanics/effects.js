import { Effect } from "./effect";

const defaultApplyEffect = Effect.prototype.applyEffect;

function applyNumberFallback(result, combiner, source) {
  let out = result;
  source.applyEffect(v => {
    out = combiner(out, v);
  });
  return out;
}

const addNumbers = (a, b) => a + b;
const mulNumbers = (a, b) => a * b;

export const Effects = {
  /**
   * @param effectSources
   * @return {Number}
   */
  sum(...effectSources) {
    let result = 0;
    for (let i = 0; i < effectSources.length; i++) {
      const s = effectSources[i];
      if (s === null || s === undefined) continue;
      if (s.applyEffect === defaultApplyEffect) {
        if (s.canBeApplied) result += s.effectValue;
      } else {
        result = applyNumberFallback(result, addNumbers, s);
      }
    }
    return result;
  },
  /**
   * @param effectSources
   * @return {Number}
   */
  product(...effectSources) {
    let result = 1;
    for (let i = 0; i < effectSources.length; i++) {
      const s = effectSources[i];
      if (s === null || s === undefined) continue;
      if (s.applyEffect === defaultApplyEffect) {
        if (s.canBeApplied) result *= s.effectValue;
      } else {
        result = applyNumberFallback(result, mulNumbers, s);
      }
    }
    return result;
  },
  /**
   * @param {Number} defaultValue
   * @param effectSources
   * @return {Number}
   */
  last(defaultValue, ...effectSources) {
    let result = defaultValue;
    let foundLast = false;
    const reducer = v => {
      result = v;
      foundLast = true;
    };
    for (let i = effectSources.length - 1; i >= 0; i--) {
      const effectSource = effectSources[i];
      if (effectSource === null || effectSource === undefined) continue;
      if (effectSource.applyEffect === defaultApplyEffect) {
        if (effectSource.canBeApplied) {
          result = effectSource.effectValue;
          break;
        }
      } else {
        effectSource.applyEffect(reducer);
        if (foundLast) break;
      }
    }
    return result;
  },
  /**
   * @param {Number} defaultValue
   * @param effectSources
   * @return {Number}
   */
  max(defaultValue, ...effectSources) {
    let result = defaultValue;
    for (let i = 0; i < effectSources.length; i++) {
      const s = effectSources[i];
      if (s === null || s === undefined) continue;
      if (s.applyEffect === defaultApplyEffect) {
        if (s.canBeApplied) result = Math.max(result, s.effectValue);
      } else {
        result = applyNumberFallback(result, Math.max, s);
      }
    }
    return result;
  },
  /**
   * @param {Number} defaultValue
   * @param effectSources
   * @return {Number}
   */
  min(defaultValue, ...effectSources) {
    let result = defaultValue;
    for (let i = 0; i < effectSources.length; i++) {
      const s = effectSources[i];
      if (s === null || s === undefined) continue;
      if (s.applyEffect === defaultApplyEffect) {
        if (s.canBeApplied) result = Math.min(result, s.effectValue);
      } else {
        result = applyNumberFallback(result, Math.min, s);
      }
    }
    return result;
  }
};

function applyDecimalFallback(result, combiner, effectSource) {
  let out = result;
  effectSource.applyEffect(v => {
    out = combiner(out, v);
  });
  return out;
}

function applyDecimalEffect(init, combiner, effectSource) {
  if (effectSource === null || effectSource === undefined) return init;
  if (effectSource.applyEffect === defaultApplyEffect) {
    return effectSource.canBeApplied ? combiner(init, effectSource.effectValue) : init;
  }
  return applyDecimalFallback(init, combiner, effectSource);
}

function applyDecimalEffects(init, combiner, effectSources) {
  let result = init;
  for (let i = 0; i < effectSources.length; i++) {
    const s = effectSources[i];
    if (s === null || s === undefined) continue;
    if (s.applyEffect === defaultApplyEffect) {
      if (s.canBeApplied) result = combiner(result, s.effectValue);
    } else {
      result = applyDecimalFallback(result, combiner, s);
    }
  }
  return result;
}

const opPlus = (a, b) => a.plus(b);
const opMinus = (a, b) => a.minus(b);
const opTimes = (a, b) => a.times(b);
const opDividedBy = (a, b) => a.dividedBy(b);
const opPow = (a, b) => a.pow(b);

/**
 * @returns {Decimal}
 */
Decimal.prototype.plusEffectOf = function(effectSource) {
  return applyDecimalEffect(this, opPlus, effectSource);
};

/**
 * @returns {Decimal}
 */
Decimal.prototype.plusEffectsOf = function(...effectSources) {
  return applyDecimalEffects(this, opPlus, effectSources);
};

/**
 * @returns {Decimal}
 */
Decimal.prototype.minusEffectOf = function(effectSource) {
  return applyDecimalEffect(this, opMinus, effectSource);
};

/**
 * @returns {Decimal}
 */
Decimal.prototype.minusEffectsOf = function(...effectSources) {
  return applyDecimalEffects(this, opMinus, effectSources);
};

/**
 * @returns {Decimal}
 */
Decimal.prototype.timesEffectOf = function(effectSource) {
  return applyDecimalEffect(this, opTimes, effectSource);
};

/**
 * @returns {Decimal}
 */
Decimal.prototype.timesEffectsOf = function(...effectSources) {
  return applyDecimalEffects(this, opTimes, effectSources);
};

/**
 * @returns {Decimal}
 */
Decimal.prototype.dividedByEffectOf = function(effectSource) {
  return applyDecimalEffect(this, opDividedBy, effectSource);
};

/**
 * @returns {Decimal}
 */
Decimal.prototype.dividedByEffectsOf = function(...effectSources) {
  return applyDecimalEffects(this, opDividedBy, effectSources);
};

/**
 * @returns {Decimal}
 */
Decimal.prototype.powEffectOf = function(effectSource) {
  return applyDecimalEffect(this, opPow, effectSource);
};

/**
 * @returns {Decimal}
 */
Decimal.prototype.powEffectsOf = function(...effectSources) {
  return applyDecimalEffects(this, opPow, effectSources);
};
