<script>
import { getMobileTabMeta } from "./mobile-tab-icons";

export default {
  name: "MobileBottomNav",
  data() {
    return {
      isHidden: false,
      activeTabKey: "",
      activeSubtabKey: "",
      visibleTabs: [],
      visibleSubtabs: []
    };
  },
  computed: {
    fitAllSubtabs() {
      return this.visibleSubtabs.length <= 7;
    }
  },
  created() {
    this.on$(GAME_EVENT.TAB_CHANGED, () => this.update());
  },
  methods: {
    update() {
      this.isHidden = AutomatorData.isEditorFullscreen;
      if (this.isHidden) return;
      this.activeTabKey = ui.view.tab;
      this.activeSubtabKey = ui.view.subtab;

      const tabsOut = [];
      for (const tab of Tabs.newUI) {
        if (tab.isHidden || !tab.isAvailable) continue;
        tabsOut.push({
          key: tab.key,
          name: tab.name,
          meta: getMobileTabMeta(tab.key),
          hasNotification: tab.hasNotification,
          isOpen: tab.isOpen,
          ref: tab
        });
      }
      this.visibleTabs = tabsOut;

      const currentTab = Tabs.current;
      const subsOut = [];
      if (currentTab) {
        for (const sub of currentTab.subtabs) {
          if (!sub.isAvailable) continue;
          subsOut.push({
            key: sub.key,
            name: sub.name,
            symbol: sub.symbol,
            hasNotification: sub.hasNotification,
            isOpen: sub.isOpen,
            ref: sub
          });
        }
      }
      this.visibleSubtabs = subsOut;
    },
    selectTab(tabEntry) {
      tabEntry.ref.show(true);
      this.update();
    },
    selectSubtab(subEntry) {
      subEntry.ref.show(true);
      this.update();
    },
    openH2P() {
      Modal.h2p.show();
    }
  }
};
</script>

<template>
  <nav
    v-if="!isHidden"
    class="c-mobile-bottom-dock"
    aria-label="Bottom Navigation"
  >
    <div class="c-mobile-bottom-main">
      <button
        v-for="tab in visibleTabs"
        :key="tab.key"
        type="button"
        class="c-mobile-bottom-main__btn"
        :class="{ 'is-active': tab.isOpen }"
        :style="{ color: tab.meta.color }"
        :aria-label="tab.name"
        @click="selectTab(tab)"
      >
        <span
          class="c-mobile-bottom-main__icon"
          v-html="tab.meta.iconHtml"
        />
        <span
          v-if="tab.hasNotification"
          class="c-mobile-bottom-dot"
        />
      </button>
      <button
        type="button"
        class="c-mobile-bottom-main__btn c-mobile-bottom-main__btn--info"
        aria-label="How to Play"
        @click="openH2P"
      >
        <span class="c-mobile-bottom-main__icon">
          <i class="fas fa-info-circle" />
        </span>
      </button>
    </div>

    <div
      v-if="visibleSubtabs.length > 0"
      class="c-mobile-bottom-sub"
      :class="{ 'c-mobile-bottom-sub--fit': fitAllSubtabs }"
    >
      <button
        v-for="sub in visibleSubtabs"
        :key="activeTabKey + '-' + sub.key"
        type="button"
        class="c-mobile-bottom-sub__btn"
        :class="{ 'is-active': sub.isOpen }"
        :aria-label="sub.name"
        @click="selectSubtab(sub)"
      >
        <span
          class="c-mobile-bottom-sub__symbol"
          v-html="sub.symbol"
        />
        <span
          v-if="sub.hasNotification"
          class="c-mobile-bottom-dot"
        />
      </button>
    </div>
  </nav>
</template>

<style scoped>
.c-mobile-bottom-dock {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 100;
  background: rgba(14, 14, 18, 0.94);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  padding-bottom: env(safe-area-inset-bottom, 0px);
  pointer-events: auto;
  box-sizing: border-box;
}

.c-mobile-bottom-main {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  justify-content: flex-start;
  height: 40px;
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
}

.c-mobile-bottom-main::-webkit-scrollbar {
  display: none;
}

.c-mobile-bottom-main__btn {
  position: relative;
  flex: 0 0 10%;
  min-width: 10%;
  height: 40px;
  padding: 0 2px;
  margin: 0;
  border: none;
  background: transparent;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  opacity: 0.85;
}

.c-mobile-bottom-main__btn.is-active {
  opacity: 1;
}

.c-mobile-bottom-main__btn.is-active::after {
  content: "";
  position: absolute;
  left: 4px;
  right: 4px;
  bottom: 0;
  height: 2.5px;
  background: #d81b60;
}

.c-mobile-bottom-main__btn--info {
  color: #e4e4ec;
}

.c-mobile-bottom-main__icon {
  font-size: 16px;
  line-height: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.c-mobile-bottom-main__icon >>> .c-mobile-tab-svg {
  width: 17px;
  height: 17px;
  display: block;
}

.c-mobile-bottom-main__icon >>> .c-mobile-tab-glyph {
  font-size: 18px;
  font-weight: 700;
  line-height: 1;
}

.c-mobile-bottom-sub {
  display: flex;
  flex-direction: row;
  align-items: stretch;
  height: 40px;
  background: rgba(6, 6, 9, 0.96);
  overflow-x: auto;
  overflow-y: hidden;
  scrollbar-width: none;
}

.c-mobile-bottom-sub::-webkit-scrollbar {
  display: none;
}

.c-mobile-bottom-sub__btn {
  position: relative;
  flex: 0 0 48px;
  min-width: 44px;
  height: 40px;
  padding: 0 4px;
  margin: 0;
  border: none;
  background: transparent;
  color: #b4b4c0;
  font-size: 16px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.c-mobile-bottom-sub--fit .c-mobile-bottom-sub__btn {
  flex: 1 1 0;
  min-width: 0;
}

.c-mobile-bottom-sub__btn.is-active {
  color: #ffffff;
}

.c-mobile-bottom-sub__btn.is-active::after {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2.5px;
  background: #d81b60;
}

.c-mobile-bottom-sub__symbol {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  line-height: 1;
}

.c-mobile-bottom-sub__symbol >>> .o-tab-btn--cel3 {
  font-family: "Font Awesome 6 Free", "Font Awesome 5 Free", FontAwesome, sans-serif;
  font-weight: 900;
  font-style: normal;
  display: inline-block;
  transform: rotate(45deg);
}

.c-mobile-bottom-dot {
  position: absolute;
  top: 5px;
  right: 4px;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #4caf50;
}
</style>
