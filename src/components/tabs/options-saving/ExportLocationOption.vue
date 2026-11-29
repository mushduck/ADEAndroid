<script>
import { FileExportConfig, sanitizeSubdir } from "@/core/storage/file-export";

export default {
  name: "ExportLocationOption",
  props: {
    mode: {
      type: String,
      required: true
    }
  },
  data() {
    return {
      subdir: FileExportConfig.getSubdir()
    };
  },
  computed: {
    isShareMode() {
      return this.mode === "share";
    },
    displayPath() {
      return FileExportConfig.getDisplayPath(this.mode, this.subdir);
    },
    inputPlaceholder() {
      return this.isShareMode ? "Using system share" : "e.g. ADEndgame (blank = root)";
    }
  },
  methods: {
    onInput(event) {
      this.subdir = event.target.value;
    },
    onCommit(event) {
      const clean = FileExportConfig.setSubdir(event.target.value);
      this.subdir = clean;
      if (event.target.value !== clean) {
        // eslint-disable-next-line no-param-reassign
        event.target.value = clean;
      }
    },
    previewSubdir() {
      return sanitizeSubdir(this.subdir);
    }
  }
};
</script>

<template>
  <div class="o-primary-btn o-primary-btn--option o-primary-btn--input l-options-grid__button">
    <b>Export Subfolder:</b>
    <span ach-tooltip="Set a custom subfolder for mobile save file exports (leave blank to save directly in the selected root folder)">
      <input
        class="c-custom-save-name__input"
        type="text"
        maxlength="64"
        :placeholder="inputPlaceholder"
        :disabled="isShareMode"
        :value="subdir"
        @input="onInput"
        @compositionend="onInput"
        @change="onCommit"
        @blur="onCommit"
      >
    </span>
    <span class="c-export-path-hint">
      {{ displayPath }}
    </span>
  </div>
</template>

<style scoped>
.c-custom-save-name__input {
  text-align: center;
  font-family: Typewriter;
  font-size: 1.3rem;
  font-weight: bold;
  border: 0.1rem solid black;
  border-radius: var(--var-border-radius, 0.3rem);
}

.c-export-path-hint {
  display: block;
  max-width: 100%;
  margin-top: 0.15rem;
  font-size: 0.85rem;
  line-height: 1.2;
  opacity: 0.85;
  overflow-wrap: anywhere;
  word-break: break-all;
}
</style>
