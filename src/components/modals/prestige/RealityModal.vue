<script>
import GlyphComponent from "@/components/GlyphComponent";
import ModalWrapperChoice from "@/components/modals/ModalWrapperChoice";
import PrimaryButton from "@/components/PrimaryButton";

export default {
  name: "RealityModal",
  components: {
    PrimaryButton,
    ModalWrapperChoice,
    GlyphComponent,
  },
  data() {
    return {
      firstReality: false,
      hasSpace: true,
      hasChoice: false,
      hasFilter: false,
      glyphs: [],
      bestLevel: new Decimal(),
      levelDifference: new Decimal(),
      selectedGlyph: undefined,
      canRefresh: false,
      level: new Decimal(),
      simRealities: new Decimal(0),
      realityMachines: new Decimal(),
      shardsGained: new Decimal(0),
      effarigUnlocked: false,
      willAutoPurge: false,
    };
  },
  computed: {
    firstRealityText() {
      return `Reality will reset everything except Challenge records and anything under the General header on the
        Statistics tab. The first ${formatInt(13)} rows of Achievements are also reset,
        but you will automatically get one Achievement back every
        ${timeDisplayNoDecimals(new Decimal(30 * 60000))}. You will also gain Reality Machines based on your Eternity Points, a
        Glyph with a level based on your Eternity Points, Replicanti, and Dilated Time, a Perk Point to spend
        on quality of life upgrades, and unlock various upgrades.`;
    },
    canSacrifice() {
      return RealityUpgrade(19).isEffectActive;
    },
    warnText() {
      if (!this.hasChoice) {
        return `You currently only have a single option for new Glyphs every
          Reality. You can unlock the ability to choose from multiple Glyphs by canceling out of this modal and
          purchasing the START Perk.`;
      }

      if (this.hasFilter && this.selectedGlyph === undefined) {
        return `If you do not choose a Glyph, one will be automatically selected using your Glyph filter.`;
      }
      return this.selectedGlyph === undefined
        ? `You must select a Glyph in order to continue.`
        : null;
    },
    gained() {
      const gainedResources = [];
      gainedResources.push(`${quantifyHybridLarge("Reality", this.simRealities)}`);
      gainedResources.push(`${quantifyHybridLarge("Perk Point", this.simRealities)}`);
      gainedResources.push(`${quantify("Reality Machine", this.realityMachines, 2)}`);
      if (this.effarigUnlocked) {
        gainedResources.push(`${quantify("Relic Shard", this.shardsGained, 2)}`);
      }
      return `You will gain ${makeEnumeration(gainedResources)}`;
    },
    gainedItems() {
      const items = [
        { label: "Realities", value: formatHybridLarge(this.simRealities, 3), tone: "reality" },
        { label: "Perk Points", value: formatHybridLarge(this.simRealities, 3), tone: "perk" },
        { label: "Reality Machines", value: format(this.realityMachines, 2), tone: "rm" },
      ];
      if (this.effarigUnlocked) {
        items.push({ label: "Relic Shards", value: format(this.shardsGained, 2), tone: "effarig" });
      }
      return items;
    },
    levelStats() {
      // Bit annoying to read due to needing >, <, and =, with = needing a different format.
      return `You will get a level ${formatHybridLarge(this.level, 3)} Glyph on Reality, which is
        ${this.level.eq(this.bestLevel) ? "equal to" : `
        ${quantifyHybridLarge("level", this.levelDifference)}
        ${this.level.gt(this.bestLevel) ? "higher" : "lower"} than`} your best.`;
    },
    confirmationToDisable() {
      return ConfirmationTypes.glyphSelection.isUnlocked() ? "glyphSelection" : undefined;
    },
    canConfirm() {
      return this.firstReality || this.selectedGlyph !== undefined || this.hasFilter;
    }
  },
  created() {
    this.getGlyphs();
    GlyphSelection.realityProps = getRealityProps(false, false);
  },
  methods: {
    update() {
      this.firstReality = player.realities.eq(0);
      this.hasChoice = Perk.firstPerk.isEffectActive;
      this.effarigUnlocked = TeresaUnlocks.effarig.canBeApplied;
      this.hasFilter = EffarigUnlock.glyphFilter.isUnlocked;
      this.level.copyFrom(gainedGlyphLevel().actualLevel);
      this.simRealities.copyFrom(new Decimal(simulatedRealityCount(false)).add(1));
      this.hasSpace = new Decimal(GameCache.glyphInventorySpace.value).gte(this.simRealities);
      const simRMGained = MachineHandler.gainedRealityMachines.times(this.simRealities);
      this.realityMachines.copyFrom(simRMGained.clampMax(MachineHandler.distanceToRMCap));
      this.shardsGained.copyFrom(Effarig.shardsGained.times(simulatedRealityCount(false) + 1));
      this.willAutoPurge = player.reality.autoAutoClean;
      if (this.firstReality) return;
      for (let i = 0; i < this.glyphs.length; ++i) {
        const currentGlyph = this.glyphs[i];
        const newGlyph = GlyphSelection.glyphList(
          GlyphSelection.choiceCount, gainedGlyphLevel(), { isChoosingGlyph: false }
        )[i];
        if (currentGlyph.level.eq(newGlyph.level)) continue;
        currentGlyph.level = newGlyph.level;
        currentGlyph.effects = newGlyph.effects;
      }
      this.bestLevel.copyFrom(player.records.bestReality.glyphLevel);
      this.levelDifference.copyFrom(Decimal.abs(this.bestLevel.sub(this.level)));
    },
    glyphClass(index) {
      return {
        "l-modal-glyph-selection__glyph": true,
        "l-modal-glyph-selection__glyph--selected": this.selectedGlyph === index,
      };
    },
    getGlyphs() {
      this.canRefresh = true;
      this.glyphs = GlyphSelection.upcomingGlyphs;
    },
    select(index) {
      this.selectedGlyph = index;
    },
    confirmModal(sacrifice) {
      if (!this.canConfirm) return;
      if (sacrifice) {
        // Sac isn't passed through confirm so we have to close it manually
        this.emitClose();
      }
      startManualReality(sacrifice, this.selectedGlyph);
    }
  },
};
</script>

<template>
  <ModalWrapperChoice
    class="c-reality-modal"
    :option="confirmationToDisable"
    :show-confirm="canConfirm"
    @confirm="confirmModal(false)"
  >
    <template #header>
      You are about to Reality
    </template>
    <div
      v-if="firstReality"
      class="c-reality-modal__first-info"
    >
      {{ firstRealityText }}
    </div>

    <div class="c-reality-modal__rewards">
      <div
        v-for="item in gainedItems"
        :key="item.label"
        class="c-reality-modal__reward-card"
        :class="`c-reality-modal__reward-card--${item.tone}`"
      >
        <span class="c-reality-modal__reward-label">{{ item.label }}</span>
        <span class="c-reality-modal__reward-value">{{ item.value }}</span>
      </div>
    </div>

    <div
      v-if="!firstReality"
      class="c-reality-modal__glyph-section"
    >
      <div class="c-reality-modal__section-header">
        <span>Choose a Glyph</span>
        <span class="c-reality-modal__level-badge">
          Glyph Level {{ formatHybridLarge(level, 3) }}
        </span>
      </div>
      <div class="l-glyph-selection__row c-reality-modal__glyphs">
        <GlyphComponent
          v-for="(glyph, index) in glyphs"
          :key="index"
          :class="glyphClass(index)"
          :glyph="glyph"
          :is-in-modal="true"
          :ignore-modified-level="true"
          :show-sacrifice="canSacrifice"
          @click.native="select(index)"
          @touchend.native="select(index)"
        />
      </div>
    </div>

    <div
      v-if="!firstReality"
      class="c-reality-modal__details"
    >
      <div class="c-reality-modal__detail-item">
        {{ levelStats }}
      </div>
      <div
        v-if="warnText"
        class="c-reality-modal__detail-item c-reality-modal__warning"
      >
        {{ warnText }}
      </div>
      <div
        v-if="simRealities.gt(1)"
        class="c-reality-modal__detail-item"
      >
        After choosing this Glyph the game will simulate the rest of your Realities,
        automatically choosing another {{ quantifyHybridSmall("Glyph", simRealities.sub(1)) }}
        based on your Glyph filter settings.
      </div>
      <div
        v-if="willAutoPurge"
        class="c-reality-modal__detail-item"
      >
        Auto-purge is currently enabled; your selected Glyph
        may not appear in your inventory after it triggers.
      </div>
      <div
        v-if="!hasSpace"
        class="c-reality-modal__detail-item c-reality-modal__warning c-reality-modal__warning--danger"
      >
        <span v-if="simRealities.gt(1)">
          You will be simulating more Realities than you have open inventory space for;
          this may result in some Glyphs being Sacrificed.
        </span>
        <span v-else>
          You do not have any free inventory space - your selected Glyph will be automatically
          {{ canSacrifice ? "Sacrificed" : "deleted" }}!
        </span>
      </div>
      <div
        v-if="confirmationToDisable"
        class="c-reality-modal__detail-item c-reality-modal__shift-tip"
      >
        You can force this modal to appear (even if disabled) by Shift-clicking the Reality button.
      </div>
    </div>

    <template
      v-if="canSacrifice && canConfirm"
      #extra-buttons
    >
      <PrimaryButton
        class="o-primary-btn--width-medium c-modal-message__okay-btn c-reality-modal__sac-btn"
        @click="confirmModal(true)"
      >
        Sacrifice
      </PrimaryButton>
    </template>
  </ModalWrapperChoice>
</template>

<style scoped>
.c-reality-modal__first-info {
  width: 100%;
  max-width: 52rem;
  font-size: 1.35rem;
  line-height: 1.55;
  white-space: pre-line;
  text-align: left;
  padding: 1rem 1.2rem;
  margin-bottom: 1rem;
  background: rgba(128, 128, 128, 0.1);
  border: 1px solid rgba(128, 128, 128, 0.25);
  border-radius: 0.6rem;
  box-sizing: border-box;
}

.c-reality-modal__rewards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  gap: 0.65rem;
  width: 100%;
  max-width: 54rem;
  margin: 0.4rem 0 0.9rem;
  box-sizing: border-box;
}

.c-reality-modal__reward-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  padding: 0.65rem 0.75rem;
  background: rgba(128, 128, 128, 0.1);
  border: 1px solid rgba(128, 128, 128, 0.24);
  border-radius: 0.5rem;
  box-sizing: border-box;
}

.c-reality-modal__reward-label {
  font-size: 1.15rem;
  opacity: 0.78;
}

.c-reality-modal__reward-value {
  font-size: 1.45rem;
  font-weight: bold;
  color: var(--color-reality, #0ba00e);
}

.c-reality-modal__reward-card--effarig .c-reality-modal__reward-value {
  color: var(--color-effarig--base, #ff5555);
}

.c-reality-modal__glyph-section {
  width: 100%;
  max-width: 54rem;
  padding: 0.75rem 0.9rem;
  margin-bottom: 0.85rem;
  background: rgba(128, 128, 128, 0.08);
  border: 1px solid rgba(128, 128, 128, 0.22);
  border-radius: 0.6rem;
  box-sizing: border-box;
}

.c-reality-modal__section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 1.25rem;
  font-weight: bold;
  margin-bottom: 0.55rem;
}

.c-reality-modal__level-badge {
  font-size: 1.15rem;
  font-weight: bold;
  padding: 0.15rem 0.6rem;
  border-radius: 999px;
  color: var(--color-reality, #0ba00e);
  background: rgba(11, 160, 14, 0.14);
  border: 1px solid rgba(11, 160, 14, 0.35);
}

.c-reality-modal__glyphs {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.45rem;
}

.c-reality-modal__glyphs >>> .l-modal-glyph-selection__glyph {
  margin: 0.35rem;
}

.c-reality-modal__details {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  width: 100%;
  max-width: 54rem;
  padding: 0.75rem 0.95rem;
  margin-bottom: 0.4rem;
  background: rgba(128, 128, 128, 0.08);
  border: 1px solid rgba(128, 128, 128, 0.2);
  border-radius: 0.6rem;
  font-size: 1.25rem;
  line-height: 1.48;
  text-align: left;
  box-sizing: border-box;
}

.c-reality-modal__detail-item {
  opacity: 0.92;
  word-break: break-word;
}

.c-reality-modal__warning {
  color: var(--color-infinity, #b67f33);
  font-weight: bold;
  opacity: 1;
}

.c-reality-modal__warning--danger {
  color: #ff6b6b;
}

.c-reality-modal__shift-tip {
  font-size: 1.15rem;
  opacity: 0.68;
}
</style>
