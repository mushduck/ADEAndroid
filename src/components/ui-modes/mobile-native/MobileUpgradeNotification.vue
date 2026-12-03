<script>
export default {
  name: "MobileUpgradeNotification",
  data() {
    return {
      targetSubtab: null
    };
  },
  methods: {
    update() {
      let found = null;
      for (const tab of Tabs.newUI) {
        if (!tab.isUnlocked || !tab.hasNotification) continue;
        const sub = tab.subtabs.find(s => s.isUnlocked && s.hasNotification);
        if (sub) {
          found = sub;
          break;
        }
      }
      this.targetSubtab = found;
    },
    jumpToNotification() {
      if (this.targetSubtab) {
        this.targetSubtab.show(true);
      }
    }
  }
};
</script>

<template>
  <button
    v-if="targetSubtab"
    type="button"
    class="c-mobile-upgrade-notif"
    aria-label="Jump to unlocked tab or upgrade notification"
    @click="jumpToNotification"
  >
    !
  </button>
</template>

<style scoped>
.c-mobile-upgrade-notif {
  position: fixed;
  top: calc(50px + env(safe-area-inset-top, 0px) + 26px);
  right: 8px;
  width: 30px;
  height: 30px;
  padding: 0;
  margin: 0;
  background: #141418;
  border: 1.5px solid #2e7d32;
  border-radius: 2px;
  color: #dcdce6;
  font-size: 16px;
  font-weight: 700;
  line-height: 27px;
  text-align: center;
  z-index: 90;
  pointer-events: auto;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.7);
  cursor: pointer;
}
</style>
