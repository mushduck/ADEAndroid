<script>
import HeaderCenterContainer from "./prestige-header/HeaderCenterContainer";
import HeaderEternityContainer from "./prestige-header/HeaderEternityContainer";
import HeaderInfinityContainer from "./prestige-header/HeaderInfinityContainer";
import DivinityContainer from "./prestige-header/DivinityContainer";

export default {
  name: "HeaderPrestigeGroup",
  components: {
    DivinityContainer,
    HeaderCenterContainer,
    HeaderEternityContainer,
    HeaderInfinityContainer,
  },
  data() {
    return {
      isDestroyed: false,
      isDivine: false,
      hasRealityButton: false,
      amount: new Decimal(0),
      antimatterPerSec: new Decimal(0),
      antimatterPerSecBeforeAlter: new Decimal(0),
      antimatterPerSecAfterAlter: new Decimal(0),
      hasSeenAlterations: false,
      inCursedCore: false,
      isMobile: window.innerWidth <= 768,
      isFlipped: false
    };
  },
  mounted() {
    this._onResize = () => {
      this.isMobile = window.innerWidth <= 768;
    };
    window.addEventListener("resize", this._onResize);
  },
  beforeDestroy() {
    if (this._onResize) window.removeEventListener("resize", this._onResize);
  },
  computed: {
    alterText() {
      if (!this.hasSeenAlterations) return "before";
      return `before any ${this.isFlipped ? "matter" : "antimatter"} production alterations and`;
    }
  },
  methods: {
    update() {
      this.isDestroyed = Alpha.isDestroyedForDisplay;
      this.isDivine = DivinityMilestone.divineDimensions.isReached;
      this.hasRealityButton = PlayerProgress.realityUnlocked() || TimeStudy.reality.isBought;
      this.hasSeenAlterations = EffarigUnlock.reality.isUnlocked || PlayerProgress.endgameUnlocked();
      this.inCursedCore = player.celestials.slabdrill.core.isActive;
      this.isFlipped = player.universes.current === 2;
      if (this.hasRealityButton && !this.inCursedCore) {
        const ad1 = AntimatterDimension(1);
        this.amount.copyFrom(Laitela.continuumActive ? ad1.continuumAmount : ad1.amount);
        this.antimatterPerSec.copyFrom(Currency.antimatter.productionPerSecond);
        let basePerSec = CMilestones.antimatterEqualizer(
          this.amount.times(ad1.multiplier),
          Tickspeed.perSecond
        );
        if (NormalChallenge(2).isRunning) basePerSec = basePerSec.times(player.chall2Pow);
        if (NormalChallenge(3).isRunning) basePerSec = basePerSec.times(player.chall3Pow);
        this.antimatterPerSecBeforeAlter.copyFrom(basePerSec);
        if (this.hasSeenAlterations) {
          let afterAlter = basePerSec;
          if (afterAlter.gt(1)) {
            afterAlter = afterAlter.pow(Accelerators.potency.effectValue1).powEffectOf(ResurgenceUpgrade.synergy5);
          }
          this.antimatterPerSecAfterAlter.copyFrom(this.locallyDilate(afterAlter));
        }
      }
    },
    locallyDilate(multiplier) {
      if (multiplier.lte(10)) return multiplier;
      const log10 = multiplier.log10();
      const uiGroup = GameUI._uiTick >> 2;
      if (this._dilateExpGroup !== uiGroup) {
        const eg = Currency.endgames.value;
        const endgameMult = Pelle.isDoomed
          ? 1 + (Math.log10(Math.min(eg, 1e6) * Math.max(Math.log2(eg + 1) - Math.log2(5e5), 1) + 1) / 80)
          : 1 + (Math.log10(Math.min(eg, 1e6) * Math.max(Math.log2(eg + 1) - Math.log2(5e5), 1) + 1) / 200);
        const endgameMultValue = (EndgameMilestone.endgameAntimatter.isReached && !player.disablePostReality) ? endgameMult : 1;
        const singDoomEffect = SingularityMilestone.singAMDoomDilation.effectOrDefault(1);
        const singDoomMult = singDoomEffect instanceof Decimal ? singDoomEffect.toNumber() : singDoomEffect;
        const pelleOnly = Pelle.isDoomed
          ? DivineDimensions.conversionFormula2 * Accelerators.cosmic.effectValue2 * EndgameMastery(222).effectOrDefault(1) * singDoomMult * EndgameMastery(301).effectOrDefault(DC.D1).toNumber()
          : 1;
        this._dilateExpGroup = uiGroup;
        this._dilateExp = getAdjustedGlyphEffect("effarigantimatter") *
          Effects.product(EndgameMastery(101), EndgameUpgrade(15), SingularityMilestone.antimatterExponentPower, Achievement(233)) *
          endgameMultValue * EtherealStars.black.reward.toNumber() * pelleOnly;
      }
      return Decimal.pow10(Decimal.pow(log10, this._dilateExp));
    },
    classObject() {
      return {
        "c-prestige-info-blocks": true,
        "c-prestige-info-blocks--tall": this.isDestroyed && !this.isDivine && !this.inCursedCore,
        "c-prestige-info-blocks--taller": this.isDivine && !this.inCursedCore
      };
    }
  }
};
</script>

<template>
  <div>
    <!-- Native Mobile 4-Row Matrix & Perfect Resource Hierarchy Stack -->
    <div
      v-if="isMobile"
      class="c-mobile-prestige-matrix"
    >
      <!-- Row 1: Normal Infinity (L) + Normal Eternity (R) -->
      <div class="c-mobile-matrix-row">
        <HeaderInfinityContainer
          mode="normal"
          class="c-mobile-matrix-col"
        />
        <HeaderEternityContainer
          mode="normal"
          class="c-mobile-matrix-col"
        />
      </div>

      <!-- Row 2: Reality Full Width -->
      <div class="c-mobile-matrix-row-full">
        <HeaderCenterContainer mode="reality" />
      </div>

      <!-- Row 3: Celestial Infinity (L) + Celestial Eternity (R) -->
      <div class="c-mobile-matrix-row">
        <HeaderInfinityContainer
          mode="celestial"
          class="c-mobile-matrix-col"
        />
        <HeaderEternityContainer
          mode="celestial"
          class="c-mobile-matrix-col"
        />
      </div>

      <!-- Row 4: Condense (L) + Supernova (R) -->
      <div class="c-mobile-matrix-row-full c-mobile-matrix-row-4">
        <HeaderCenterContainer mode="divinity" />
      </div>

      <!-- Row 5: Exact Hierarchical Resource Stack Below Buttons -->
      <div class="c-mobile-matrix-resources">
        <HeaderCenterContainer mode="endgame-resources" />
        <DivinityContainer mode="resources" />
        <HeaderEternityContainer mode="celestial-resource" />
        <HeaderInfinityContainer mode="celestial-resource" />
        <HeaderCenterContainer mode="reality-machines" />
        <HeaderEternityContainer mode="normal-resource" />
        <HeaderInfinityContainer mode="normal-resource" />
        <HeaderCenterContainer mode="antimatter" />
      </div>
    </div>

    <!-- Desktop Original (100% Intact) -->
    <div
      v-else
      :class="classObject()"
    >
      <HeaderEternityContainer
        v-if="!inCursedCore"
        class="l-game-header__eternity"
      />
      <HeaderCenterContainer class="l-game-header__center" />
      <HeaderInfinityContainer
        v-if="!inCursedCore"
        class="l-game-header__infinity"
      />
    </div>
    <div
      v-if="hasRealityButton && !inCursedCore"
      class="c-production-text"
    >
      <span>You are getting {{ format(antimatterPerSec, 2) }} {{ isFlipped ? "matter" : "antimatter" }} per second.</span>
      <span>You are getting {{ format(antimatterPerSecBeforeAlter, 2) }} {{ isFlipped ? "matter" : "antimatter" }} per second {{ alterText }} Game Speed effects.</span>
    </div>
    <div
      v-if="hasRealityButton && hasSeenAlterations && !inCursedCore"
      class="c-prevent-overflow"
    >
      You are getting {{ format(antimatterPerSecAfterAlter, 2) }} {{ isFlipped ? "matter" : "antimatter" }} per second.<br>
      This is after positive {{ isFlipped ? "matter" : "antimatter" }} production alterations, and before negative
      {{ isFlipped ? "matter" : "antimatter" }} production alterations, any positive {{ isFlipped ? "matter" : "antimatter" }}
      production alterations that apply after certain negative ones, and Game Speed effects.
    </div>
  </div>
</template>

<style scoped>
.c-prevent-overflow {
  margin-left: 5rem;
  margin-right: 5rem;
  color: var(--color-text);
}

.c-production-text {
  color: var(--color-text);
}

.c-prestige-info-blocks {
  display: flex;
  flex-direction: row;
  height: 14rem;
  width: 100%;
  color: var(--color-text);
}

.c-prestige-info-blocks--tall {
  height: 24rem;
}

.c-prestige-info-blocks--taller {
  height: 30rem;
}

.l-game-header__eternity {
  position: absolute;
  left: calc(25% - 22rem);
  width: 22rem;
}

.l-game-header__center {
  position: absolute;
  right: calc(50% - 25rem);
  width: 50rem;
}

.l-game-header__infinity {
  position: absolute;
  right: calc(25% - 22rem);
  width: 22rem;
}
</style>
