<script>
import BigCrunchButton from "../BigCrunchButton";
import CursedBackground from "@/components/ui-modes/CursedBackground";
import DivinityButton from "../DivinityButton";
import GameHeader from "../GameHeader";
import NewsTicker from "../NewsTicker";
import NullifyButton from "../NullifyButton";


import ClassicSubtabBar from "./ClassicSubtabBar";
import ClassicTabBar from "./ClassicTabBar";
import EternityPointsHeader from "@/components/EternityPointsHeader";
import InfinityPointsHeader from "@/components/InfinityPointsHeader";

export default {
  name: "ClassicUi",
  components: {
    GameHeader,
    ClassicSubtabBar,
    ClassicTabBar,
    NewsTicker,
    InfinityPointsHeader,
    EternityPointsHeader,
    BigCrunchButton,
    DivinityButton,
    NullifyButton,
    CursedBackground
  },
  data() {
    return {
      bigCrunch: false,
      divine: false,
      nullified: false,
      smallCrunch: false,
      newGameKey: "",
      inCursedCore: false,
    };
  },
  computed: {
    tab: () => Tabs.current,
    news() {
      return this.$viewModel.news && !this.inCursedCore;
    }
  },
  methods: {
    update() {
      const crunchButtonVisible = !player.break && Player.canCrunch;
      const divinityVisible = Pelle.isDoomed && player.antimatter.gte(DC.ENUMMAX);
      const nullifyVisible = player.endgame.largeHadronCollider.void.nullMatter.gte(DC.NUMMAX) &&
        !player.endgame.largeHadronCollider.void.nullified;
      this.bigCrunch = crunchButtonVisible && Time.bestInfinityRealTime.totalMinutes.gt(1);
      this.divine = divinityVisible;
      this.nullified = nullifyVisible;
      // This only exists to force a key-swap after pressing the button to start a new game; the news ticker can break
      // if it isn't redrawn
      this.newGameKey = Pelle.isDoomed;
      this.inCursedCore = player.celestials.slabdrill.core.isActive;
    }
  },
};
</script>

<template>
  <div
    id="container"
    class="container c-old-ui l-old-ui"
  >
    <link
      rel="stylesheet"
      type="text/css"
      href="stylesheets/old-ui.css"
    >
    <BigCrunchButton v-if="!inCursedCore" />
    <DivinityButton v-if="!inCursedCore" />
    <NullifyButton v-if="!inCursedCore" />
    <CursedBackground v-if="inCursedCore" />
    <template v-if="(!bigCrunch && !divine && !nullified) || inCursedCore">
      <NewsTicker
        v-if="news"
        :key="newGameKey"
        class="l-old-ui__news-bar"
      />
      <GameHeader class="l-old-ui__header" />
      <ClassicTabBar v-if="!inCursedCore" />
      <component
        :is="tab.config.before"
        v-if="tab.config.before && !inCursedCore"
      />
      <ClassicSubtabBar v-if="!inCursedCore" />
      <div class="l-old-ui__page">
        <slot />
      </div>
    </template>
  </div>
</template>

<style scoped>

</style>
