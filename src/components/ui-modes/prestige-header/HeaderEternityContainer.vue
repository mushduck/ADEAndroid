<script>
import CelestialEternityButton from "./CelestialEternityButton";
import EternityButton from "./EternityButton";
import UnlockInfinityDimButton from "./UnlockInfinityDimButton";

export default {
  name: "HeaderEternityContainer",
  props: {
    mode: {
      type: String,
      default: "both"
    }
  },
  components: {
    CelestialEternityButton,
    EternityButton,
    UnlockInfinityDimButton,
  },
  data() {
    return {
      showContainer: false,
      showEP: false,
      showNextEP: false,
      eternityPoints: new Decimal(0),
      nextEP: new Decimal(0),
      isPenteractUnlocked: false,
      penteractCost: new Decimal(0),
      penteractText: "",
      hasCelestial: false,
      celEternityPoints: new Decimal(0),
    };
  },
  methods: {
    update() {
      this.showContainer = player.break || PlayerProgress.eternityUnlocked();
      if (!this.showContainer || this.mode === "normal") return;
      if (this.mode === "normal-resource") {
        this.showEP = PlayerProgress.eternityUnlocked();
        if (this.showEP) this.eternityPoints.copyFrom(Currency.eternityPoints.value.floor());
        return;
      }
      if (this.mode === "celestial" || this.mode === "celestial-resource") {
        this.hasCelestial = (PlayerProgress.celestialEternityUnlocked() ||
          player.endgame.celDimExpansion.celestialInfinityPoints.gte(DC.NUMMAX)) && !Slabdrill.isCursed;
        if (this.mode === "celestial-resource" && this.hasCelestial) {
          this.celEternityPoints.copyFrom(Currency.celestialEternityPoints.value.floor());
        }
        return;
      }

      this.showEP = PlayerProgress.eternityUnlocked();
      this.eternityPoints.copyFrom(Currency.eternityPoints.value.floor());
      this.showNextEP = Player.canEternity && player.records.thisReality.maxEP.lt(100) &&
        gainedEternityPoints().lt(100);
      if (this.showNextEP) this.nextEP.copyFrom(requiredIPForEP(gainedEternityPoints().floor().toNumber() + 1));
      this.isPenteractUnlocked = DualityUpgrade(25).isBought && !player.disablePostReality;
      this.penteractCost = Penteracts.nextCost;
      this.penteractText = this.penteractProgress();
      this.hasCelestial = (PlayerProgress.celestialEternityUnlocked() ||
        player.endgame.celDimExpansion.celestialInfinityPoints.gte(DC.NUMMAX)) && !Slabdrill.isCursed;
      this.celEternityPoints.copyFrom(Currency.celestialEternityPoints.value.floor());
    },
    penteractProgress() {
      const progress = this.eternityPoints.add(1).log10().div(this.penteractCost.log10()).toNumber();
      if (progress > 1) return `<b>(${formatPercents(1)})</b>`;
      return `(${formatPercents(progress, 2, 2)})`;
    },
  },
};
</script>

<template>
  <div>
    <div
      v-if="showContainer && (mode === 'both' || mode === 'normal')"
      class="c-prestige-button-container"
    >
      <div
        v-if="mode === 'both' && showEP"
        class="c-eternity-points"
      >
        You have
        <span class="c-game-header__ep-amount">{{ format(eternityPoints, 2) }}</span>
        {{ pluralize("Eternity Point", eternityPoints) }}.
        <span v-if="showNextEP">(Next EP at {{ format(nextEP, 1) }} IP)</span>
        <span
          v-if="isPenteractUnlocked"
          v-html="penteractText"
        />
      </div>
      <UnlockInfinityDimButton />
      <EternityButton />
    </div>
    <div
      v-if="showContainer && hasCelestial && (mode === 'both' || mode === 'celestial')"
      class="c-prestige-button-container"
    >
      <div
        v-if="mode === 'both'"
        class="c-eternity-points"
      >
        You have
        <span class="c-game-header__cep-amount">{{ format(celEternityPoints, 2) }}</span>
        {{ pluralize("Celestial Eternity Point", celEternityPoints) }}.
      </div>
      <CelestialEternityButton />
    </div>
    <div
      v-if="showContainer && mode === 'celestial-resource'"
      class="c-mobile-resource-item"
    >
      <div v-if="hasCelestial">
        You have <span class="c-game-header__cep-amount">{{ format(celEternityPoints, 2) }}</span> <span class="c-currency-unit">{{ pluralize("Celestial Eternity Point", celEternityPoints) }}.</span>
      </div>
    </div>
    <div
      v-if="showContainer && mode === 'normal-resource'"
      class="c-mobile-resource-item"
    >
      <div v-if="showEP">
        You have <span class="c-game-header__ep-amount">{{ format(eternityPoints, 2) }}</span> <span class="c-currency-unit">{{ pluralize("Eternity Point", eternityPoints) }}.</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.c-eternity-points {
  font-size: 1.2rem;
  padding-bottom: 0.5rem;
}
</style>
