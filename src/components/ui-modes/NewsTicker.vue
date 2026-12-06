<script>
import { openExternalLink } from "@/utility/open-external-link";
import { STEAM } from "@/env";

export default {
  name: "NewsTicker",
  data() {
    return {
      enableAnimation: false,
    };
  },
  computed: {
    lineClass() {
      return this.enableAnimation ? undefined : "c-disable-ticker-animation";
    }
  },
  beforeCreate() {
    this.recentTickers = [];
  },
  mounted() {
    this._onVisibilityChange = () => this.restart();
    document.addEventListener("visibilitychange", this._onVisibilityChange);
    window.showMessage = this.showMessage;
    this.restart();
  },
  beforeDestroy() {
    this.clearTimeouts();
    if (this._onVisibilityChange) {
      document.removeEventListener("visibilitychange", this._onVisibilityChange);
      this._onVisibilityChange = null;
    }
    if (window.showMessage === this.showMessage) delete window.showMessage;
  },
  methods: {
    showMessage(id) {
      if (!GameDatabase.news.some(message => message.id === id)) return false;
      nextNewsMessageId = id;
      this.restart();
      return true;
    },
    update() {
      if (this.currentNews?.dynamic) {
        this.$refs.line.innerHTML = this.currentNews.text;
      }
      this.enableAnimation = player.options.news.includeAnimated;
    },
    restart() {
      if (!GameUI.initialized) {
        setTimeout(this.restart.bind(this), 100);
        return;
      }
      this.clearTimeouts();
      if (document.hidden) {
        return;
      }
      this.prepareNextMessage();
    },
    clearTimeouts() {
      clearTimeout(this.delayTimeout);
      clearTimeout(this.scrollTimeout);
    },
    prepareNextMessage() {
      const line = this.$refs.line;
      if (line === undefined) return;

      // Prevent tickers from repeating if they aren't unlocked or were seen recently
      const canShow = news => (news.unlocked ?? true) && !this.recentTickers.includes(news.id);

      if (nextNewsMessageId && GameDatabase.news.find(message => message.id === nextNewsMessageId)) {
        this.currentNews = GameDatabase.news.find(message => message.id === nextNewsMessageId);
        nextNewsMessageId = undefined;
      } else {
        let candidates = null;
        if (this.currentNews && this.currentNews.id === "a236") {
          candidates = GameDatabase.news.filter(message => message.isAdvertising && canShow(message));
        }
        if (!candidates || candidates.length === 0) {
          const isAI = Math.random() < player.options.news.AIChance;
          const isEND = Math.random() < player.options.news.ENDChance;
          const isStory = Math.random() < player.options.news.StoryChance;
          const isMature = Math.random() < player.options.news.MatureChance;
          candidates = GameDatabase.news
            .filter(message => message.id.includes("ai") === isAI)
            .filter(message => message.id.includes("e") === isEND)
            .filter(message => message.id.includes("se") === isStory)
            .filter(message => message.id.includes("m") === isMature)
            .filter(message => canShow(message));
          if (candidates.length === 0 && isStory) {
            candidates = GameDatabase.news.filter(message => message.id.includes("se") && canShow(message));
            if (candidates.length === 0) {
              candidates = GameDatabase.news.filter(message => message.id.includes("se") && (message.unlocked ?? true));
            }
          }
          if (candidates.length === 0) {
            candidates = GameDatabase.news.filter(message => canShow(message));
          }
          if (candidates.length === 0) {
            candidates = GameDatabase.news.filter(message => message.unlocked ?? true);
          }
          if (candidates.length === 0) {
            candidates = GameDatabase.news;
          }
        }
        this.currentNews = candidates.randomElement();
      }

      if (!this.currentNews) return;

      this.recentTickers.push(this.currentNews.id);
      while (this.recentTickers.length > player.options.news.repeatBuffer) this.recentTickers.shift();

      if (this.currentNews.reset) {
        this.currentNews.reset();
      }

      let text = this.currentNews.text;
      if (STEAM) {
        window.openNewsLink = openExternalLink;
        text = text.replace(
          /href=['"]([^"']+)['"]/gu,
          "href onClick='window.openNewsLink(\"$1\"); return false;'"
        );
      }
      line.innerHTML = text;

      line.style["transition-duration"] = "0ms";
      if (this.currentNews?.id === "a244" || this.currentNews?.id === "ai63" ||
        (this.currentNews?.id === "ae570" && this.currentNews?.text === "weeeeeeeeeeee")) {
        line.style.transform = "translateX(-100%)";
      } else {
        line.style.transform = "translateX(0)";
      }

      const DELAY = 1000;
      this.delayTimeout = setTimeout(this.scrollMessage.bind(this), DELAY);
    },
    scrollMessage() {
      const line = this.$refs.line;

      // SCROLL_SPEED is in pixels per second
      const SCROLL_SPEED = player.options.news.speed * 100;
      const scrollDuration = (this.$refs.ticker.clientWidth + line.clientWidth) / SCROLL_SPEED;

      line.style["transition-duration"] = `${scrollDuration}s`;
      if (this.currentNews && this.currentNews.id === "a244" ||
        (this.currentNews?.id === "ae570" && this.currentNews?.text === "weeeeeeeeeeee")) {
        line.style.transform = "translateX(0)";
      } else {
        line.style.transform = "translateX(-100%)";
      }

      NewsHandler.addSeenNews(this.currentNews.id);
      if (NewsHandler.uniqueTickersSeen >= 50) Achievement(22).unlock();

      this.scrollTimeout = setTimeout(this.prepareNextMessage.bind(this), scrollDuration * 1000);
    },
    onLineClick() {
      if (this.currentNews.onClick === undefined) {
        return;
      }
      SecretAchievement(24).unlock();
      const updatedText = this.currentNews.onClick();
      if (updatedText !== undefined) {
        this.$refs.line.innerHTML = updatedText;
      }
    }
  }
};
</script>

<template>
  <div
    ref="ticker"
    class="c-news-ticker"
  >
    <span
      ref="line"
      class="c-news-line c-news-ticker__line"
      :class="lineClass"
      @click="onLineClick"
    />
  </div>
</template>
