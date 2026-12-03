<script>
import CelestialQuoteHistoryDisplay from "@/components/modals/celestial-quotes/CelestialQuoteHistoryDisplay";
import CelestialQuoteModal from "@/components/modals/celestial-quotes/CelestialQuoteModal";
import CreditsContainer from "@/components/tabs/celestial-pelle/CreditsContainer";
import EndgameCreditsDisplay from "@/components/EndgameCreditsDisplay";
import EndgameSkillShop from "@/components/tabs/endgame-masteries/es-shop/EndgameSkillShop";
import FadeAway from "@/components/tabs/celestial-pelle/FadeAway";
import FloatButtonGroup from "@/components/float-buttons/FloatButtonGroup";
import ModalProgressBar from "@/components/modals/ModalProgressBar";
import ModernSidebar from "@/components/ui-modes/modern/ModernSidebar";
import NewGame from "@/components/tabs/celestial-pelle/NewGame";
import PopupModal from "@/components/modals/PopupModal";
import Prologue from "@/components/ui-modes/Prologue";
import RestartEndgameUpdateDisplay from "@/components/RestartEndgameUpdateDisplay";
import MobileBottomNav from "@/components/ui-modes/mobile-native/MobileBottomNav";
import MobileNavDrawer from "@/components/ui-modes/mobile-native/MobileNavDrawer";
import MobileToolbar from "@/components/ui-modes/mobile-native/MobileToolbar";
import MobileUpgradeNotification from "@/components/ui-modes/mobile-native/MobileUpgradeNotification";
import SaveTimer from "@/components/SaveTimer";
import ScreenOverlay from "@/components/ui-modes/ScreenOverlay";
import SpectateGame from "@/components/SpectateGame";
import SpeedrunStatus from "@/components/SpeedrunStatus";
import TimeTheoremShop from "@/components/tabs/time-studies/tt-shop/TimeTheoremShop";

import { isMobilePortraitViewport } from "@/components/ui-modes/mobile-native/mobile-tab-icons";

export default {
  name: "GameUiComponentFixed",
  components: {
    TimeTheoremShop,
    EndgameSkillShop,
    ModernSidebar,
    MobileBottomNav,
    MobileNavDrawer,
    MobileToolbar,
    MobileUpgradeNotification,
    SaveTimer,
    SpeedrunStatus,
    PopupModal,
    ModalProgressBar,
    CelestialQuoteModal,
    CelestialQuoteHistoryDisplay,
    FadeAway,
    ScreenOverlay,
    Prologue,
    CreditsContainer,
    EndgameCreditsDisplay,
    SpectateGame,
    NewGame,
    RestartEndgameUpdateDisplay,
    FloatButtonGroup
  },
  data() {
    return {
      ending: false,
      dark: false,
      intro: false,
      warping: false,
      goodbye: false,
      newCredits: false,
      isCursedCore: false,
      isMobilePortrait: isMobilePortraitViewport(),
      mobileDrawerOpen: false
    };
  },
  computed: {
    view() {
      return this.$viewModel;
    },
    isFullscreenOverlay() {
      return this.ending || this.intro || this.newCredits;
    },
    hideChrome() {
      return this.isCursedCore || this.isFullscreenOverlay || ui.view.tabs.reality.automator.fullScreen;
    },
    hideIfMatoFullscreen() {
      return {
        visibility: this.hideChrome ? "hidden" : "visible"
      };
    }
  },
  mounted() {
    this._mq = window.matchMedia("(max-width: 768px) and (orientation: portrait)");
    this._onMqChange = e => {
      this.isMobilePortrait = e.matches;
      if (!e.matches) this.mobileDrawerOpen = false;
    };
    this._mq.addEventListener?.("change", this._onMqChange);
  },
  beforeDestroy() {
    this._mq?.removeEventListener?.("change", this._onMqChange);
  },
  methods: {
    update() {
      this.ending = GameEnd.endState >= END_STATE_MARKERS.FADE_AWAY && !GameEnd.creditsClosed;
      this.dark = Alpha.isRunning;
      this.intro = !player.hasSeenIntro;
      this.warping = player.celestials.slabdrill.isWarping;
      this.goodbye = player.celestials.slabdrill.isGoodbye;
      this.newCredits = player.endgame.credits;
      this.isCursedCore = player.celestials.slabdrill.core.isActive;
    }
  }
};
</script>


<template>
  <!-- Hide the button if the automator is in fullscreen mode: Nothing here needs to be visible during fullscreen -->
  <div
    id="ui-fixed"
    class="c-game-ui--fixed"
  >
    <div
      id="notification-container"
      class="l-notification-container"
    />
    <TimeTheoremShop
      v-if="view.subtab === 'studies'"
      :class="{ 'l-fixed-chrome--hidden': hideChrome }"
      class="l-time-studies-tab__tt-shop"
    />
    <EndgameSkillShop
      v-if="view.subtab === 'masteries'"
      :class="{ 'l-fixed-chrome--hidden': hideChrome }"
      class="l-endgame-masteries-tab__es-shop"
    />
    <ModernSidebar
      v-if="!isMobilePortrait && view.newUI && view.theme !== 'S12'"
      :class="{ 'l-fixed-chrome--hidden': hideChrome }"
      :style="hideIfMatoFullscreen"
    />
    <template v-if="isMobilePortrait && view.newUI && view.theme !== 'S12' && !hideChrome">
      <MobileToolbar @toggle-drawer="mobileDrawerOpen = !mobileDrawerOpen" />
      <MobileNavDrawer
        :open="mobileDrawerOpen"
        @close="mobileDrawerOpen = false"
      />
      <MobileUpgradeNotification />
      <MobileBottomNav />
    </template>
    <FloatButtonGroup
      :class="{ 'l-fixed-chrome--hidden': hideChrome }"
      :style="hideIfMatoFullscreen"
    />
    <SaveTimer
      :class="{ 'l-fixed-chrome--hidden': hideChrome }"
      :style="hideIfMatoFullscreen"
    />
    <SpeedrunStatus
      :class="{ 'l-fixed-chrome--hidden': hideChrome }"
      :style="hideIfMatoFullscreen"
    />
    <template v-if="view.theme !== 'S12'">
      <ModalProgressBar v-if="view.modal.progressBar" />
      <CelestialQuoteModal
        v-else-if="view.quotes.current"
        :quote="view.quotes.current"
      />
      <CelestialQuoteHistoryDisplay
        v-else-if="view.quotes.history"
        :quotes="view.quotes.history"
      />
      <PopupModal
        v-else-if="view.modal.current"
        :modal="view.modal.current"
      />
      <ModalProgressBar v-if="view.modal.progressBar" />
      <ScreenOverlay />
      <Prologue />
      <FadeAway v-if="ending || dark || intro || warping || goodbye || newCredits" />
      <EndgameCreditsDisplay v-if="newCredits" />
      <CreditsContainer v-if="ending" />
      <NewGame v-if="ending" />
      <SpectateGame />
      <RestartEndgameUpdateDisplay v-if="newCredits" />
    </template>
  </div>
</template>

<style scoped>
.c-game-ui--fixed {
  display: flex;
  width: 100%;
  height: 100%;
  position: fixed;
  top: 0;
  left: 0;
  z-index: 5;
  justify-content: center;
  pointer-events: none;
}

.t-s12 .c-game-ui--fixed {
  position: absolute;
}

#ui-fixed .l-fixed-chrome--hidden,
#ui-fixed .l-fixed-chrome--hidden >>> .subtabs,
#ui-fixed .l-fixed-chrome--hidden >>> .o-tab-btn .subtabs {
  display: none !important;
  visibility: hidden !important;
  pointer-events: none !important;
}
</style>
