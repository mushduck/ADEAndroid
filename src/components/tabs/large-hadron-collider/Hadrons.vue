<script>
import Hadron from "./Hadron";

export default {
  name: "Hadrons",
  components: {
    Hadron
  },
  data() {
    return {
      lcount: 0,
      dcount: 0,
      ecount: 0,
      initialized: false,
      sizeEpoch: 0,
      bounds: {
        x: 0,
        y: 0
      },
      isBlob: false,
    };
  },
  mounted() {
    window.addEventListener("resize", this.updateSize);
    this.$nextTick(() => {
      requestAnimationFrame(() => {
        this.updateSize();
        this.initialized = true;
        this.$nextTick(() => {
          if (typeof ResizeObserver !== "undefined" && this.$el?.nodeType === 1) {
            this._ro = new ResizeObserver(() => this.updateSize());
            this._ro.observe(this.$el);
          }
        });
      });
    });
  },
  destroyed() {
    window.removeEventListener("resize", this.updateSize);
    this._ro?.disconnect();
  },
  methods: {
    update() {
      this.lcount = Math.min(Math.floor(Math.min(player.celestials.laitela.hadrons.totalLight, 100) *
        Math.max(Math.log10(player.celestials.laitela.hadrons.light) / 2, 1)), 500);
      this.dcount = Math.min(Math.floor(Math.min(player.celestials.laitela.hadrons.totalDark, 100) *
        Math.max(Math.log10(player.celestials.laitela.hadrons.dark) / 2, 1)), 500);
      this.ecount = Math.min(Math.floor(Math.min(player.celestials.laitela.hadrons.totalExotic, 100) *
        Math.max(Math.log10(player.celestials.laitela.hadrons.exotic) / 2, 1)), 500);
      this.isBlob = Theme.currentName() === "S11";
      this.updateSize();
    },
    updateSize() {
      const host = (this.$el && this.$el.nodeType === 1) ? this.$el : this.$el?.parentElement;
      if (!host) return;
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      const prevY = this.bounds.y;
      if (this.bounds.x !== w || this.bounds.y !== h) {
        this.bounds.x = w;
        this.bounds.y = h;
        if (prevY > 0 && h > prevY * 1.15) {
          this.sizeEpoch++;
        }
      }
    }
  }
};
</script>

<template>
  <svg
    v-if="initialized"
    :key="sizeEpoch"
    class="c-tachyon-particle-container"
  >
    <Hadron
      v-for="i in lcount"
      :key="i"
      :bounds="bounds"
      :is-blob="isBlob"
      :type="0"
    />
    <Hadron
      v-for="j in dcount"
      :key="j + 500"
      :bounds="bounds"
      :is-blob="isBlob"
      :type="1"
    />
    <Hadron
      v-for="k in ecount"
      :key="k + 1000"
      :bounds="bounds"
      :is-blob="isBlob"
      :type="2"
    />
  </svg>
</template>

<style scoped>

</style>
