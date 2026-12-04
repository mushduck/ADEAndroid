<script>
import TachyonParticle from "./TachyonParticle";

export default {
  name: "TachyonParticles",
  components: {
    TachyonParticle
  },
  data() {
    return {
      count: 0,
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
      this.count = Currency.tachyonParticles.gte(1)
        ? Decimal.clampMin(Decimal.floor(Decimal.log10(Currency.tachyonParticles.value.add(10).log10()).times(20)), 1).toNumber()
        : 0;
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
    <TachyonParticle
      v-for="i in count"
      :key="i"
      :bounds="bounds"
      :is-blob="isBlob"
    />
  </svg>
</template>

<style scoped>

</style>
