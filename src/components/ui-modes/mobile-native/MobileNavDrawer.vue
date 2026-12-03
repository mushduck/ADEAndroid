<script>
import { getMobileTabMeta } from "./mobile-tab-icons";

export default {
  name: "MobileNavDrawer",
  props: {
    open: {
      type: Boolean,
      required: true
    }
  },
  data() {
    return {
      showAllTabs: false,
      expandedTabKey: "",
      activeTabKey: "",
      activeSubtabKey: "",
      tabSnapshot: []
    };
  },
  watch: {
    open(isOpen) {
      if (isOpen) {
        this.activeTabKey = ui.view.tab;
        this.activeSubtabKey = ui.view.subtab;
        this.expandedTabKey = ui.view.tab;
        this.refreshSnapshot();
      }
    }
  },
  methods: {
    update() {
      if (!this.open) return;
      this.activeTabKey = ui.view.tab;
      this.activeSubtabKey = ui.view.subtab;
      this.refreshSnapshot();
    },
    refreshSnapshot() {
      const list = [];
      for (const tab of Tabs.newUI) {
        if (!tab.isUnlocked || tab.isPermanentlyHidden) continue;
        if (!this.showAllTabs && tab.isHidden) continue;
        const subtabs = [];
        for (const sub of tab.subtabs) {
          if (!sub.isUnlocked || sub.isPermanentlyHidden) continue;
          if (!this.showAllTabs && sub.isHidden) continue;
          subtabs.push({
            key: sub.key,
            name: sub.name,
            symbol: sub.symbol,
            hasNotification: sub.hasNotification,
            ref: sub
          });
        }
        if (subtabs.length === 0) continue;
        list.push({
          key: tab.key,
          name: tab.name,
          meta: getMobileTabMeta(tab.key),
          hasNotification: tab.hasNotification,
          subtabs,
          ref: tab
        });
      }
      this.tabSnapshot = list;
    },
    toggleShowAll() {
      this.showAllTabs = !this.showAllTabs;
      this.refreshSnapshot();
    },
    onGroupClick(entry) {
      if (entry.subtabs.length === 1) {
        entry.subtabs[0].ref.show(true);
        this.$emit("close");
        return;
      }
      this.expandedTabKey = this.expandedTabKey === entry.key ? "" : entry.key;
    },
    onSubtabClick(subEntry) {
      subEntry.ref.show(true);
      this.$emit("close");
    },
    openHiddenTabsModal() {
      this.$emit("close");
      Modal.hiddenTabs.show();
    },
    openH2P() {
      this.$emit("close");
      Modal.h2p.show();
    },
    openInfo() {
      this.$emit("close");
      Modal.information.show();
    }
  }
};
</script>

<template>
  <div
    class="c-mobile-drawer-root"
    :class="{ 'c-mobile-drawer-root--open': open }"
  >
    <div
      class="c-mobile-drawer-backdrop"
      @click="$emit('close')"
    />
    <aside
      class="c-mobile-drawer-panel"
      aria-label="Main Navigation Drawer"
    >
      <div class="c-mobile-drawer-header">
        <div class="c-mobile-drawer-logo">
          <svg
            viewBox="0 0 64 64"
            width="58"
            height="58"
            aria-hidden="true"
          >
            <circle
              cx="32"
              cy="32"
              r="7"
              fill="#e4e4ec"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="26"
              ry="10"
              fill="none"
              stroke="#df5050"
              stroke-width="2.6"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="26"
              ry="10"
              transform="rotate(60 32 32)"
              fill="none"
              stroke="#df5050"
              stroke-width="2.6"
            />
            <ellipse
              cx="32"
              cy="32"
              rx="26"
              ry="10"
              transform="rotate(120 32 32)"
              fill="none"
              stroke="#df5050"
              stroke-width="2.6"
            />
          </svg>
        </div>
        <div class="c-mobile-drawer-title">
          Antimatter Dimensions: Endgame
        </div>
        <div class="c-mobile-drawer-hint">
          Tap a tab or subtab to switch
        </div>
      </div>

      <div class="c-mobile-drawer-controls">
        <label
          class="c-mobile-drawer-check-row"
          @click.prevent="toggleShowAll"
        >
          <span
            class="c-mobile-drawer-checkbox"
            :class="{ 'is-checked': showAllTabs }"
          />
          <span>Show all tabs</span>
        </label>
        <button
          type="button"
          class="c-mobile-drawer-manage-btn"
          @click="openHiddenTabsModal"
        >
          Hidden settings
        </button>
      </div>

      <div class="c-mobile-drawer-list">
        <div
          v-for="entry in tabSnapshot"
          :key="entry.key"
          class="c-mobile-drawer-group"
        >
          <button
            type="button"
            class="c-mobile-drawer-group-btn"
            :class="{ 'is-active': activeTabKey === entry.key }"
            @click="onGroupClick(entry)"
          >
            <span
              class="c-mobile-drawer-icon"
              :style="{ color: entry.meta.color }"
              v-html="entry.meta.iconHtml"
            />
            <span class="c-mobile-drawer-label">{{ entry.name }}</span>
            <span
              v-if="entry.hasNotification"
              class="c-mobile-drawer-badge"
            >!</span>
            <span
              v-if="entry.subtabs.length > 1"
              class="c-mobile-drawer-chevron"
              :class="{ 'is-expanded': expandedTabKey === entry.key }"
            >▾</span>
          </button>

          <div
            v-if="entry.subtabs.length > 1 && expandedTabKey === entry.key"
            class="c-mobile-drawer-sublist"
          >
            <button
              v-for="sub in entry.subtabs"
              :key="sub.key"
              type="button"
              class="c-mobile-drawer-sub-btn"
              :class="{ 'is-active': activeTabKey === entry.key && activeSubtabKey === sub.key }"
              @click="onSubtabClick(sub)"
            >
              <span
                class="c-mobile-drawer-sub-symbol"
                v-html="sub.symbol"
              />
              <span class="c-mobile-drawer-sub-label">{{ sub.name }}</span>
              <span
                v-if="sub.hasNotification"
                class="c-mobile-drawer-badge"
              >!</span>
            </button>
          </div>
        </div>
      </div>

      <div class="c-mobile-drawer-footer">
        <button
          type="button"
          class="c-mobile-drawer-footer-btn"
          @click="openH2P"
        >
          <i class="fas fa-question-circle" /> How to Play
        </button>
        <button
          type="button"
          class="c-mobile-drawer-footer-btn"
          @click="openInfo"
        >
          <i class="fas fa-info-circle" /> About
        </button>
      </div>
    </aside>
  </div>
</template>

<style scoped>
.c-mobile-drawer-root {
  position: fixed;
  inset: 0;
  z-index: 200;
  pointer-events: none;
  visibility: hidden;
}

.c-mobile-drawer-root--open {
  pointer-events: auto;
  visibility: visible;
}

.c-mobile-drawer-backdrop {
  position: absolute;
  inset: 0;
  background: rgba(0, 0, 0, 0.62);
  opacity: 0;
  transition: opacity 0.18s ease;
}

.c-mobile-drawer-root--open .c-mobile-drawer-backdrop {
  opacity: 1;
}

.c-mobile-drawer-panel {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 276px;
  max-width: 82vw;
  background: linear-gradient(180deg, #1b1a1e 0%, #0e0d0f 65%, #000000 100%);
  border-right: 1px solid rgba(255, 255, 255, 0.08);
  display: flex;
  flex-direction: column;
  transform: translateX(-100%);
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1);
  padding-top: env(safe-area-inset-top, 0px);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  box-sizing: border-box;
}

.c-mobile-drawer-root--open .c-mobile-drawer-panel {
  transform: translateX(0);
}

.c-mobile-drawer-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 18px 14px 12px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  text-align: center;
}

.c-mobile-drawer-logo {
  margin-bottom: 8px;
}

.c-mobile-drawer-title {
  color: #f0f0f5;
  font-size: 16px;
  font-weight: 700;
}

.c-mobile-drawer-hint {
  margin-top: 3px;
  color: rgba(255, 255, 255, 0.58);
  font-size: 12px;
}

.c-mobile-drawer-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 14px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  color: rgba(255, 255, 255, 0.72);
  font-size: 13px;
}

.c-mobile-drawer-check-row {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.c-mobile-drawer-checkbox {
  width: 15px;
  height: 15px;
  border: 1.5px solid #ffffff;
  border-radius: 2px;
  background: transparent;
  box-sizing: border-box;
}

.c-mobile-drawer-checkbox.is-checked {
  background: #d81b60;
  border-color: #d81b60;
}

.c-mobile-drawer-manage-btn {
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.25);
  border-radius: 3px;
  color: #dcdce6;
  font-size: 11px;
  padding: 3px 7px;
}

.c-mobile-drawer-list {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 6px 0;
}

.c-mobile-drawer-group-btn {
  width: 100%;
  display: flex;
  align-items: center;
  padding: 10px 16px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.72);
  font-size: 14px;
  text-align: left;
  cursor: pointer;
}

.c-mobile-drawer-group-btn.is-active {
  background: rgba(255, 255, 255, 0.08);
  color: #ffffff;
  font-weight: 700;
}

.c-mobile-drawer-icon {
  width: 24px;
  text-align: center;
  margin-right: 12px;
  font-size: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.c-mobile-drawer-label {
  flex: 1 1 auto;
}

.c-mobile-drawer-chevron {
  font-size: 12px;
  opacity: 0.7;
  transition: transform 0.15s ease;
}

.c-mobile-drawer-chevron.is-expanded {
  transform: rotate(180deg);
}

.c-mobile-drawer-sublist {
  background: rgba(0, 0, 0, 0.28);
}

.c-mobile-drawer-sub-btn {
  width: 100%;
  display: flex;
  align-items: center;
  padding: 8px 16px 8px 46px;
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.65);
  font-size: 13px;
  text-align: left;
}

.c-mobile-drawer-sub-btn.is-active {
  background: rgba(216, 27, 96, 0.18);
  color: #ffffff;
  font-weight: 700;
}

.c-mobile-drawer-sub-symbol {
  width: 22px;
  text-align: center;
  margin-right: 10px;
}

.c-mobile-drawer-sub-symbol >>> .o-tab-btn--cel3 {
  font-family: "Font Awesome 6 Free", "Font Awesome 5 Free", FontAwesome, sans-serif;
  font-weight: 900;
  font-style: normal;
  display: inline-block;
  transform: rotate(45deg);
}

.c-mobile-drawer-sub-label {
  flex: 1 1 auto;
}

.c-mobile-drawer-badge {
  margin-left: 6px;
  min-width: 16px;
  height: 16px;
  line-height: 16px;
  text-align: center;
  font-size: 11px;
  font-weight: 700;
  color: #ffffff;
  background: #2e7d32;
  border-radius: 3px;
}

.c-mobile-drawer-footer {
  display: flex;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding: 8px 10px;
  gap: 8px;
}

.c-mobile-drawer-footer-btn {
  flex: 1 1 0;
  padding: 8px 6px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 4px;
  color: #dcdce6;
  font-size: 12px;
  text-align: center;
}
</style>
