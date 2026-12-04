<script>
import NewsTicker from "@/components/ui-modes/NewsTicker";

export default {
  name: "MobileToolbar",
  components: {
    NewsTicker
  },
  data() {
    return {
      newsEnabled: false,
      currentTitle: "",
      newGameKey: ""
    };
  },
  created() {
    this.on$(GAME_EVENT.TAB_CHANGED, () => this.update());
  },
  methods: {
    update() {
      this.newsEnabled = Boolean(this.$viewModel.news);
      this.newGameKey = Pelle.isDoomed;
      if (!this.newsEnabled) {
        const current = Tabs.current;
        this.currentTitle = current ? `${current.name}` : "Antimatter Dimensions: Endgame";
      }
    }
  }
};
</script>

<template>
  <header class="c-mobile-toolbar">
    <button
      type="button"
      class="c-mobile-toolbar__menu-btn"
      aria-label="Open navigation menu"
      @click="$emit('toggle-drawer')"
    >
      <span class="c-mobile-toolbar__hamburger" />
    </button>
    <div class="c-mobile-toolbar__ticker-wrap">
      <NewsTicker
        v-if="newsEnabled"
        :key="newGameKey"
        class="c-mobile-toolbar__news"
      />
      <div
        v-else
        class="c-mobile-toolbar__title"
      >
        {{ currentTitle }}
      </div>
    </div>
  </header>
</template>

<style scoped>
.c-mobile-toolbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: calc(50px + env(safe-area-inset-top, 0px));
  padding-top: env(safe-area-inset-top, 0px);
  padding-right: 10px;
  background: #141417;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.65);
  display: flex;
  flex-direction: row;
  align-items: center;
  z-index: 110;
  pointer-events: auto;
  box-sizing: border-box;
}

.c-mobile-toolbar__menu-btn {
  flex: 0 0 48px;
  width: 48px;
  height: 48px;
  padding: 0;
  margin: 0 2px;
  background: transparent;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}

.c-mobile-toolbar__hamburger,
.c-mobile-toolbar__hamburger::before,
.c-mobile-toolbar__hamburger::after {
  display: block;
  width: 20px;
  height: 2px;
  background: #d8d8de;
  border-radius: 1px;
  position: relative;
}

.c-mobile-toolbar__hamburger::before,
.c-mobile-toolbar__hamburger::after {
  content: "";
  position: absolute;
  left: 0;
}

.c-mobile-toolbar__hamburger::before {
  top: -6px;
}

.c-mobile-toolbar__hamburger::after {
  top: 6px;
}

.c-mobile-toolbar__ticker-wrap {
  flex: 1 1 auto;
  min-width: 0;
  height: 100%;
  display: flex;
  align-items: center;
  overflow: hidden;
  padding-left: 6px;
}

.c-mobile-toolbar__title {
  color: #e6e6ec;
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
