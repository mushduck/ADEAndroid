<script>
import CursedHeader from "./CursedHeader";
import HeaderBlackHole from "./HeaderBlackHole";
import HeaderChallengeDisplay from "./HeaderChallengeDisplay";
import HeaderChallengeEffects from "./HeaderChallengeEffects";
import HeaderPrestigeGroup from "./HeaderPrestigeGroup";

import GameSpeedDisplay from "@/components/GameSpeedDisplay";

export default {
  name: "GameHeader",
  components: {
    CursedHeader,
    HeaderChallengeDisplay,
    HeaderChallengeEffects,
    HeaderBlackHole,
    HeaderPrestigeGroup,
    GameSpeedDisplay,
  },
  data() {
    return {
      hasReality: false,
      inCursedCore: false,
    };
  },
  methods: {
    update() {
      this.hasReality = PlayerProgress.realityUnlocked();
      this.inCursedCore = player.celestials.slabdrill.core.isActive;
    },
  },
};
</script>

<template>
  <div>
    <HeaderChallengeDisplay v-if="!inCursedCore" />
    <HeaderChallengeEffects v-if="!inCursedCore" />
    <HeaderPrestigeGroup />
    <GameSpeedDisplay v-if="hasReality && !inCursedCore" />
    <br v-if="hasReality && !inCursedCore">
    <HeaderBlackHole v-if="!inCursedCore" />
    <CursedHeader v-if="inCursedCore" />
  </div>
</template>

<style scoped>

</style>
