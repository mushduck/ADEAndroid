<script>
export default {
  name: "SupernovaButton",
  data() {
    return {
      isVisible: false,
      gainedNeb: new Decimal(0),
      currentNebRate: new Decimal(0),
      peakNebRate: new Decimal(0),
      peakNebRateVal: new Decimal(0),
      currentNeb: new Decimal(0),
      canSupernova: false,
      supernovaGoal: new Decimal(0),
      hover: false,
      headerTextColored: true,
      creditsClosed: false,
      showNebRate: false,
    };
  },
  computed: {
    buttonClassObject() {
      return {
        "o-supernova-button--unavailable": !this.canSupernova,
        "o-pelle-disabled-pointer": this.creditsClosed
      };
    },
    // Show Neb/min below this threshold, color the Neb number above it
    rateThreshold: () => 1e10,
    amountStyle() {
      return Theme.interpolatedAmountStyle(
        this.gainedNeb,
        this.currentNeb,
        this.hover,
        this.headerTextColored,
        this.rateThreshold
      );
    },
  },
  methods: {
    update() {
      this.isVisible = PlayerProgress.supernovaUnlocked() || Currency.divineStars.gte(DC.NUMMAX);
      if (!this.isVisible) return;
      this.canSupernova = Currency.divineStars.gte(DC.NUMMAX);
      this.supernovaGoal.copyFrom(DC.NUMMAX);
      this.headerTextColored = player.options.headerTextColored;
      this.creditsClosed = GameEnd.creditsEverClosed;

      const gainedNeb = gainedNebulae();
      this.currentNeb.copyFrom(Currency.nebulae);
      this.gainedNeb.copyFrom(gainedNeb);
      this.currentNebRate.copyFrom(gainedNeb.dividedBy(Math.clampMin(0.0005, Time.thisSupernovaRealTime.totalMinutes.toNumber())));
      this.peakNebRate.copyFrom(player.records.thisSupernova.bestNebmin);
      this.peakNebRateVal.copyFrom(player.records.thisSupernova.bestNebminVal);
      this.showNebRate = this.peakNebRate.lte(this.rateThreshold);
    },
    supernova() {
      if (!this.canSupernova) return;
      supernovaResetRequest();
    }
  },
};
</script>

<template>
  <button
    v-if="isVisible"
    :class="buttonClassObject"
    class="o-prestige-button o-supernova-button"
    @click="supernova"
    @mouseover="hover = true"
    @mouseleave="hover = false"
  >
    <!-- Cannot Supernova -->
    <template v-if="!canSupernova">
      Reach {{ format(supernovaGoal, 2, 2) }}
      <br>
      Divine Stars
    </template>

    <!-- Can Supernova -->
    <template v-else>
      <div v-if="!showNebRate" />
      <b>
        Supernova for
        <span :style="amountStyle">{{ format(gainedNeb, 2) }}</span>
        <span v-if="showNebRate"> Neb</span>
        <span v-else> {{ pluralize("Nebula", gainedNeb) }}</span>
      </b>
      <template v-if="showNebRate">
        <div class="c-prestige-rate-line">Current: {{ format(currentNebRate, 2) }} Neb/min</div>
        <div class="c-prestige-rate-line">Peak: {{ format(peakNebRate, 2) }} Neb/min</div>
        <div class="c-prestige-rate-line">at {{ format(peakNebRateVal, 2) }} Neb</div>
      </template>
      <div v-else />
    </template>
  </button>
</template>

<style scoped>

</style>
