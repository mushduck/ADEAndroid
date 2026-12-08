<script>
export default {
  name: "CelestialEternityButton",
  data() {
    return {
      isVisible: false,
      type: CEP_BUTTON_DISPLAY_TYPE.FIRST_TIME,
      gainedCEP: new Decimal(0),
      currentCEP: new Decimal(0),
      currentCEPRate: new Decimal(0),
      peakCEPRateVal: new Decimal(0),
      peakCEPRate: new Decimal(0),
      canCelestialEternity: false,
      celestialEternityGoal: new Decimal(0),
      hover: false,
      headerTextColored: true,
      creditsClosed: false,
      showCEPRate: false,
    };
  },
  computed: {
    buttonClassObject() {
      return {
        "o-celestial-eternity-button": true,
        "o-celestial-eternity-button--unavailable": !this.canCelestialEternity,
        "o-pelle-disabled-pointer": this.creditsClosed,
      };
    },
    // Show CEP/min below this threshold, color the CEP number above it
    rateThreshold: () => 1e30,
    amountStyle() {
      return Theme.interpolatedAmountStyle(
        this.gainedCEP,
        this.currentCEP,
        this.hover,
        this.headerTextColored,
        this.rateThreshold
      );
    }
  },
  methods: {
    update() {
      this.canCelestialEternity = player.endgame.celDimExpansion.celestialInfinityPoints.gte(DC.NUMMAX);
      this.isVisible = this.canCelestialEternity || player.endgame.celDimExpansion.celestialEternities.gt(0);
      if (!this.isVisible) return;
      this.celestialEternityGoal.copyFrom(DC.NUMMAX);
      this.headerTextColored = player.options.headerTextColored;

      if (!this.canCelestialEternity) {
        this.type = CEP_BUTTON_DISPLAY_TYPE.CANNOT_CELESTIAL_ETERNITY;
        return;
      }

      if (!PlayerProgress.celestialEternityUnlocked()) {
        this.type = CEP_BUTTON_DISPLAY_TYPE.FIRST_TIME;
        return;
      }

      const gainedCEP = gainedCelestialEternityPoints();
      this.currentCEP.copyFrom(Currency.celestialEternityPoints);
      this.gainedCEP.copyFrom(gainedCEP);
      const hasNewContent = Currency.celestialEternityPoints.value.add(1).log10().gte(4000)
        && !Slabdrill.isCursed && !Slabdrill.isDestroyed;

      this.type = hasNewContent
        ? CEP_BUTTON_DISPLAY_TYPE.NORMAL_EXPLORE_NEW_CONTENT
        : CEP_BUTTON_DISPLAY_TYPE.NORMAL;
      this.currentCEPRate.copyFrom(gainedCEP.dividedBy(
        TimeSpan.fromMilliseconds(new Decimal(player.records.thisCelestialEternity.realTime)).totalMinutes));
      this.peakCEPRateVal.copyFrom(player.records.thisCelestialEternity.bestCEPminVal);
      this.peakCEPRate.copyFrom(player.records.thisCelestialEternity.bestCEPmin);
      this.showCEPRate = this.peakCEPRate.lte(this.rateThreshold);
      this.creditsClosed = GameEnd.creditsEverClosed;
    }
  },
};

const CEP_BUTTON_DISPLAY_TYPE = {
  CANNOT_CELESTIAL_ETERNITY: -1,
  FIRST_TIME: 0,
  NORMAL: 1,
  NORMAL_EXPLORE_NEW_CONTENT: 2
};
</script>

<template>
  <button
    v-if="isVisible"
    :class="buttonClassObject"
    class="o-prestige-button"
    onclick="celestialEternityResetRequest()"
    @mouseover="hover = true"
    @mouseleave="hover = false"
  >
    <!-- Cannot Eternity -->
    <template v-if="type === -1">
      Reach {{ format(celestialEternityGoal, 2, 2) }}
      <br>
      Celestial Infinity Points
    </template>

    <!-- First time -->
    <template v-else-if="type === 0">
      Divine timelines await... I need to become Celestially Eternal
    </template>

    <!-- Normal -->
    <template v-else-if="type === 1">
      <div class="c-prestige-gain-line">
        <span v-if="showCEPRate">Cel Eternity for </span>
        <span v-else>Celestial Eternity for </span>
        <span :style="amountStyle">{{ format(gainedCEP, 2) }}</span>
        <span v-if="showCEPRate"> CEP</span>
        <span v-else> Celestial Eternity {{ pluralize("Point", gainedCEP) }}</span>
      </div>
      <template v-if="showCEPRate">
        <div class="c-prestige-rate-line">Curr: {{ format(currentCEPRate, 2, 2) }}/min</div>
        <div class="c-prestige-rate-line">Peak: {{ format(peakCEPRate, 2, 2) }}/min ({{ format(peakCEPRateVal, 2, 2) }})</div>
      </template>
    </template>

    <!-- New content available -->
    <template v-else-if="type === 2">
      <div class="c-prestige-gain-line">
        Celestial Eternity for <span :style="amountStyle">{{ format(gainedCEP, 2, 2) }}</span> CEP
      </div>
      <div>Someone waits for you. Do not keep them waiting.</div>
    </template>
  </button>
</template>

<style scoped>

</style>
