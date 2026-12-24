<script setup lang="ts">
import { GENIE_IMAGES, type GenieMood } from "./genie";
import { MOON_PATH, PALACE_PATH, PALACE_WINDOW_PATH } from "./lampShapes";

/** ページの見出し。けむりの帯（スロット）の上に魔人が立つ */
withDefaults(defineProps<{ title: string; mood?: GenieMood }>(), {
  mood: "smiling",
});
</script>

<template>
  <div class="page-head">
    <div class="sky">
      <div class="lamp-inner sky-inner">
        <svg
          class="palace"
          viewBox="440 0 510 270"
          preserveAspectRatio="xMidYMax meet"
          aria-hidden="true"
        >
          <path :d="PALACE_PATH" fill="var(--palace)" />
          <path :d="PALACE_WINDOW_PATH" fill="var(--palace-window)" />
        </svg>
        <svg class="moon" viewBox="560 20 62 62" aria-hidden="true">
          <path :d="MOON_PATH" fill="var(--gold)" />
        </svg>
        <div class="title">
          <h1 :style="{ '--chars': title.length }">{{ title }}</h1>
          <slot name="beside" />
        </div>
        <slot name="figure">
          <img :src="GENIE_IMAGES[mood]" alt="" class="majin" />
        </slot>
      </div>
    </div>
    <div v-if="$slots.default" class="smoke">
      <div class="lamp-inner"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.page-head {
  position: relative;
}
.sky {
  padding: 0 clamp(16px, 2.4vw, 32px);
}
.sky-inner {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  min-height: 196px;
}
.palace {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 400px;
  max-width: none;
  height: 212px;
}
.moon {
  position: absolute;
  top: 0;
  right: 0;
  width: 48px;
}
.title {
  position: relative;
  min-width: 0;
  padding: 12px 0 26px;
}
h1 {
  margin: 0;
  color: inherit;
  font-size: 48px;
  font-weight: 900;
  line-height: 1.25;
  letter-spacing: -0.01em;
  word-break: auto-phrase;
}
.majin {
  position: relative;
  flex: none;
  height: 188px;
  margin-right: 88px;
}
.smoke {
  padding: 22px clamp(16px, 2.4vw, 32px) 26px;
  background: var(--smoke);
  font-weight: 500;
  line-height: 1.75;
}
.smoke :slotted(p) {
  max-width: 50em;
  margin: 0;
}
@media (max-width: 999px) {
  .sky-inner {
    min-height: 132px;
  }
  .palace {
    width: 260px;
    height: 138px;
  }
  .title {
    padding-bottom: 18px;
  }
  h1 {
    /* 長い題名も魔人の横に1行で入る大きさにする */
    font-size: clamp(20px, min(7.4vw, (100vw - 140px) / var(--chars)), 40px);
  }
  .majin {
    height: 118px;
    margin-right: 20px;
  }
  .moon {
    display: none;
  }
}
@media (max-width: 699px) {
  .smoke {
    padding-block: 16px 20px;
  }
  .majin {
    margin-right: 4px;
  }
}
</style>
