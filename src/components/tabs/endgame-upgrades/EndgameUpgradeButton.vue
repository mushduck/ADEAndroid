<script>
import CostDisplay from "@/components/CostDisplay";
import DescriptionDisplay from "@/components/DescriptionDisplay";
import EffectDisplay from "@/components/EffectDisplay";
import HintText from "@/components/HintText";
import PrimaryToggleButton from "@/components/PrimaryToggleButton";

export default {
  name: "EndgameUpgradeButton",
  components: {
    PrimaryToggleButton,
    DescriptionDisplay,
    EffectDisplay,
    CostDisplay,
    HintText
  },
  props: {
    upgrade: {
      type: Object,
      required: true
    }
  },
  data() {
    return {
      isAvailableForPurchase: false,
      canBeBought: false,
      isRebuyable: false,
      isBought: false,
      isPossible: false,
      isAutoUnlocked: false,
      isAutobuyerOn: false,
      canBeLocked: false,
      hasRequirementLock: false,
      longPressTimer: null,
      longPressTriggered: false,
      lastLongPressTime: 0,
      touchStartPos: { x: 0, y: 0 },
    };
  },
  computed: {
    config() {
      return this.upgrade.config;
    },
    classObject() {
      return {
        "c-endgame-upgrade-btn--bought": this.isBought,
        "c-endgame-upgrade-btn--unavailable": !this.isBought && !this.canBeBought && this.isAvailableForPurchase,
        "c-endgame-upgrade-btn--possible": !this.isAvailableForPurchase && this.isPossible,
        "c-endgame-upgrade-btn--locked": !this.isAvailableForPurchase && !this.isPossible,
      };
    },
    requirementConfig() {
      return {
        description: this.config.requirement
      };
    },
    canLock() {
      return this.config.canLock && !(this.isAvailableForPurchase || this.isBought);
    },
  },
  watch: {
    isAutobuyerOn(newValue) {
      Autobuyer.endgameUpgrade(this.upgrade.id).isActive = newValue;
    }
  },
  beforeDestroy() {
    this.clearLongPress();
  },
  methods: {
    update() {
      const upgrade = this.upgrade;
      this.isAvailableForPurchase = upgrade.isAvailableForPurchase;
      this.canBeBought = upgrade.canBeBought;
      this.isRebuyable = upgrade.isRebuyable;
      this.isBought = !upgrade.isRebuyable && upgrade.isBought;
      this.isPossible = upgrade.isPossible;
      this.isAutoUnlocked = DivinityMilestone.ascendedSurge.isReached && !player.disablePostReality;
      this.canBeLocked = upgrade.config.canLock && !this.isAvailableForPurchase;
      this.hasRequirementLock = upgrade.hasPlayerLock;
      if (this.isRebuyable) this.isAutobuyerOn = Autobuyer.endgameUpgrade(upgrade.id).isActive;
    },
    toggleLock(upgrade) {
      if (this.isRebuyable) return;
      upgrade.toggleMechanicLock();
    },
    handleClick() {
      if (this.longPressTriggered) {
        this.longPressTriggered = false;
        return;
      }
      this.upgrade.purchase();
    },
    onBtnTouchStart(e) {
      this.longPressTriggered = false;
      if (e.touches.length !== 1) {
        this.clearLongPress();
        return;
      }
      this.touchStartPos = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      this.clearLongPress();
      this.longPressTimer = setTimeout(() => {
        this.longPressTimer = null;
        this.longPressTriggered = true;
        this.lastLongPressTime = Date.now();
        this.toggleLock(this.upgrade);
      }, 450);
    },
    onBtnTouchMove(e) {
      if (!this.longPressTimer || e.touches.length !== 1) {
        this.clearLongPress();
        return;
      }
      const dx = e.touches[0].clientX - this.touchStartPos.x;
      const dy = e.touches[0].clientY - this.touchStartPos.y;
      if (Math.hypot(dx, dy) > 10) {
        this.clearLongPress();
      }
    },
    clearLongPress() {
      if (this.longPressTimer) {
        clearTimeout(this.longPressTimer);
        this.longPressTimer = null;
      }
    },
    onContextMenu() {
      if (this.longPressTriggered || (Date.now() - this.lastLongPressTime < 800)) return;
      const hadPendingTouch = this.longPressTimer !== null;
      this.clearLongPress();
      if (hadPendingTouch) {
        this.longPressTriggered = true;
      }
      this.lastLongPressTime = Date.now();
      this.toggleLock(this.upgrade);
    }
  }
};
</script>

<template>
  <div class="l-spoon-btn-group">
    <button
      :class="classObject"
      class="l-endgame-upgrade-btn c-endgame-upgrade-btn"
      @click.shift.exact="toggleLock(upgrade)"
      @contextmenu.prevent="onContextMenu"
      @click.exact="handleClick"
      @touchstart.passive="onBtnTouchStart"
      @touchmove.passive="onBtnTouchMove"
      @touchend="clearLongPress"
      @touchcancel="clearLongPress"
    >
      <HintText
        type="endgameUpgrades"
        class="l-hint-text--endgame-upgrade c-hint-text--endgame-upgrade"
      >
        {{ upgrade.name }}
      </HintText>
      <span>
        <DescriptionDisplay :config="config" />
        <template v-if="($viewModel.shiftDown === isAvailableForPurchase) && !isRebuyable">
          <br>
          <DescriptionDisplay
            :config="requirementConfig"
            label="Requirement:"
            class="c-endgame-upgrade-btn__requirement"
          />
        </template>
        <template v-else>
          <EffectDisplay
            :config="config"
            br
          />
          <CostDisplay
            v-if="!isBought"
            :config="config"
            br
            name="Celestial Point"
          />
        </template>
      </span>
    </button>
    <div
      v-if="canBeLocked"
      class="o-requirement-lock"
      @click.stop="toggleLock(upgrade)"
    >
      <i
        v-if="hasRequirementLock"
        class="fas fa-lock"
      />
      <i
        v-else-if="canLock"
        class="fas fa-lock-open"
      />
    </div>
    <PrimaryToggleButton
      v-if="isRebuyable && isAutoUnlocked"
      v-model="isAutobuyerOn"
      label="Auto:"
      class="l--spoon-btn-group__little-spoon-endgame-btn o-primary-btn--endgame-upgrade-toggle"
    />
  </div>
</template>

<style scoped>

</style>
