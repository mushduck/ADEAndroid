<script>
import ImportFilterSingleType from "./ImportFilterSingleType";
import ModalWrapperChoice from "@/components/modals/ModalWrapperChoice";
import PrimaryButton from "@/components/PrimaryButton";

export default {
  name: "ImportFilterModal",
  components: {
    ModalWrapperChoice,
    PrimaryButton,
    ImportFilterSingleType
  },
  data() {
    return {
      currentSettings: {},
      input: "",
    };
  },
  computed: {
    inputIsValid() {
      let decoded;
      try {
        decoded = GameSaveSerializer.decodeText(this.input, "glyph filter");
        return decoded.length > 0 && decoded.match(/^[0-9,.|/-]*$/u) !== null;
      } catch {
        return false;
      }
    },
    parsedSettings() {
      if (!this.inputIsValid) return null;

      // Imported string may be truncated/corrupted; guard against missing fields throwing TypeError
      let decoded;
      try {
        decoded = GameSaveSerializer.decodeText(this.input, "glyph filter");
      } catch {
        return null;
      }
      const parts = decoded.split("|");
      if (parts.length < 3) return null;
      const typeInfo = {};
      let partIndex = 3;
      for (const type of ALCHEMY_BASIC_GLYPH_TYPES) {
        if (!type) continue;
        const raw = parts[partIndex];
        if (typeof raw !== "string") return null;
        const subparts = raw.split(",");
        if (subparts.length < 5) return null;
        const scores = subparts[4].split("/").map(Number);
        typeInfo[type] = {
          rarity: Number(subparts[0]),
          score: Number(subparts[1]),
          effectCount: Number(subparts[2]),
          specifiedMask: Number(subparts[3]),
          effectScores: scores,
        };
        partIndex++;
      }

      return {
        select: Number(parts[0]),
        simple: Number(parts[1]),
        trash: Number(parts[2]),
        types: typeInfo,
      };
    },
    selectStr() {
      return this.changedValue(this.parsedSettings.select, this.currentSettings.select,
        x => AutoGlyphProcessor.filterModeName(x));
    },
    basicCountStr() {
      return this.changedValue(this.parsedSettings.simple, this.currentSettings.simple, formatInt);
    },
    trashStr() {
      return this.changedValue(this.parsedSettings.trash, this.currentSettings.trash,
        x => AutoGlyphProcessor.trashModeDesc(x));
    },
    // Hide effarig if it hasn't been unlocked yet
    availableTypes() {
      return ALCHEMY_BASIC_GLYPH_TYPES.filter(t => !GlyphTypes.locked.map(e => e.id).includes(t));
    },
    settingTooltipText() {
      return `Mouseover each box for more details. ✔ and ✘ symbols denote an effect
        selected/unselected for Specified Effect mode.`;
    }
  },
  mounted() {
    this.$refs.input.select();
  },
  methods: {
    onInput(event) {
      const value = event?.target ? event.target.value : (this.$refs.input?.value ?? "");
      this.input = value;
    },
    onPaste() {
      setTimeout(() => {
        if (this.$refs.input) this.input = this.$refs.input.value;
      }, 0);
    },
    update() {
      if (this.$refs.input && this.$refs.input.value !== this.input) {
        this.input = this.$refs.input.value;
      }
      this.currentSettings = JSON.parse(JSON.stringify(player.reality.glyphs.filter));
    },
    changedValue(oldVal, newVal, applyFn) {
      if (oldVal === newVal) return "(No change)";
      return `${applyFn(oldVal)} ➜ ${applyFn(newVal)}`;
    },
    importFilter() {
      if (this.parsedSettings === null) return;
      this.emitClose();
      player.reality.glyphs.filter = this.parsedSettings;
    },
  },
};
</script>

<template>
  <ModalWrapperChoice
    :show-cancel="!inputIsValid"
    :show-confirm="false"
  >
    <template #header>
      Import Glyph filter settings
    </template>
    Note: Importing Glyph filter options will overwrite settings
    <br>
    in all filter modes, not just the currently-selected one.
    <input
      ref="input"
      :value="input"
      type="text"
      class="c-modal-input c-modal-import__input"
      @input="onInput"
      @compositionupdate="onInput"
      @compositionend="onInput"
      @change="onInput"
      @paste="onPaste"
      @keyup="onInput"
      @keyup.enter="importFilter"
      @keyup.esc="emitClose"
    >
    <div class="c-modal-import__save-info">
      <div v-if="!input" />
      <div v-else-if="inputIsValid">
        <b>Selection mode:</b> {{ selectStr }}
        <br>
        <b>Effect Count ("Number of Effects"):</b> {{ basicCountStr }}
        <br>
        <b>Rejected Glyphs:</b> {{ trashStr }}
        <br>
        <u><b>Type-specific Settings</b></u> <span :ach-tooltip="settingTooltipText">
          <i class="fas fa-question-circle" />
        </span>
        <br>
        <ImportFilterSingleType
          v-for="type in availableTypes"
          :key="type"
          class="c-single-type"
          :type="type"
          :curr-settings="currentSettings.types[type]"
          :new-settings="parsedSettings.types[type]"
        />
      </div>
      <div v-else>
        Not a valid Glyph filter string
      </div>
    </div>

    <PrimaryButton
      v-if="inputIsValid"
      class="o-primary-btn--width-medium c-modal-message__okay-btn c-modal__confirm-btn"
      @click="importFilter"
    >
      Import
    </PrimaryButton>
  </ModalWrapperChoice>
</template>

<style scoped>
.c-single-type {
  left: 0;
  text-align: left;
  padding: 0.5rem;
}
</style>
