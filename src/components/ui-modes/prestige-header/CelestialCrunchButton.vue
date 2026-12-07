<script>
export default {
  name: "CelestialCrunchButton",
  data() {
    return {
      isVisible: false,
      gainedCIP: new Decimal(0),
      currentCIPRate: new Decimal(0),
      peakCIPRate: new Decimal(0),
      peakCIPRateVal: new Decimal(0),
      currentCIP: new Decimal(0),
      canCrunch: false,
      infinityGoal: new Decimal(0),
      hover: false,
      headerTextColored: true,
      creditsClosed: false,
      showCIPRate: false,
    };
  },
  computed: {
    buttonClassObject() {
      return {
        "o-celestial-infinity-button--unavailable": !this.canCrunch,
        "o-pelle-disabled-pointer": this.creditsClosed
      };
    },
    // Show IP/min below this threshold, color the IP number above it
    rateThreshold: () => 1e15,
    amountStyle() {
      return Theme.interpolatedAmountStyle(
        this.gainedCIP,
        this.currentCIP,
        this.hover,
        this.headerTextColored,
        this.rateThreshold
      );
    },
  },
  methods: {
    update() {
      this.isVisible = player.endgame.celDimExpansion.isBroken;
      if (!this.isVisible) return;
      this.canCrunch = Currency.celestialMatter.gte(DC.NUMMAX);
      this.infinityGoal.copyFrom(DC.NUMMAX);
      this.headerTextColored = player.options.headerTextColored;
      this.creditsClosed = GameEnd.creditsEverClosed;

      const gainedCIP = gainedCelestialInfinityPoints();
      this.currentCIP.copyFrom(Currency.celestialInfinityPoints);
      this.gainedCIP.copyFrom(gainedCIP);
      this.currentCIPRate.copyFrom(gainedCIP.dividedBy(Math.clampMin(0.0005, Time.thisCelestialInfinityRealTime.totalMinutes.toNumber())));
      this.peakCIPRate.copyFrom(player.records.thisCelestialInfinity.bestCIPmin);
      this.peakCIPRateVal.copyFrom(player.records.thisCelestialInfinity.bestCIPminVal);
      this.showCIPRate = this.peakCIPRate.lte(this.rateThreshold);
    },
    crunch() {
      if (Currency.celestialMatter.lt(DC.NUMMAX)) return;
      manualCelestialCrunchResetRequest();
    }
  },
};
</script>

<template>
  <button
    v-if="isVisible"
    :class="buttonClassObject"
    class="o-prestige-button o-celestial-infinity-button"
    @click="crunch"
    @mouseover="hover = true"
    @mouseleave="hover = false"
  >
    <!-- Cannot Crunch -->
    <template v-if="!canCrunch">
      Reach {{ format(infinityGoal, 2, 2) }}
      <br>
      Celestial Matter
    </template>

    <!-- Can Crunch -->
    <template v-else>
      <div v-if="!showCIPRate" />
      <b>
        <span v-if="showCIPRate">Cel Crunch for </span>
        <span v-else>Celestial Crunch for </span>
        <span :style="amountStyle">{{ format(gainedCIP, 2) }}</span>
        <span v-if="showCIPRate"> CIP</span>
        <span v-else> Celestial {{ pluralize("Point", gainedCIP) }} of Infinity</span>
      </b>
      <template v-if="showCIPRate">
        <div class="c-prestige-rate-line">Current: {{ format(currentCIPRate, 2) }} CIP/min</div>
        <div class="c-prestige-rate-line">Peak: {{ format(peakCIPRate, 2) }} CIP/min</div>
        <div class="c-prestige-rate-line">at {{ format(peakCIPRateVal, 2) }} CIP</div>
      </template>
      <div v-else />
    </template>
  </button>
</template>

<style scoped>

</style>
