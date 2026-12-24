<script setup lang="ts">
import lampImage from "@/assets/home/lamp.png";
import { GENIE_IMAGES, type GenieMood } from "./genie";

/** ランプから出たけむりの上に、短いフォームや結果を載せる画面 */
withDefaults(defineProps<{ title: string; mood?: GenieMood }>(), {
  mood: "smiling",
});
</script>

<template>
  <div class="scene">
    <div class="left">
      <div class="title">
        <h1 :style="{ '--chars': title.length }">{{ title }}</h1>
        <slot name="beside" />
      </div>
      <img :src="GENIE_IMAGES[mood]" alt="" class="majin small" />
      <div class="lamp">
        <img :src="lampImage" alt="" />
        <!-- ランプの口から広がるけむり -->
        <svg
          viewBox="0 0 100 200"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M 0 98 C 44 96 46 24 100 0 V 200 C 46 176 44 106 0 104 Z"
            fill="var(--smoke)"
          />
        </svg>
      </div>
    </div>
    <div class="smoke">
      <img :src="GENIE_IMAGES[mood]" alt="" class="majin large" />
      <div class="content"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.scene {
  display: flex;
  flex-direction: column;
}
.left {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 12px clamp(16px, 2.4vw, 32px) 0;
}
.title {
  min-width: 0;
  padding: 4px 0 18px;
}
h1 {
  margin: 0;
  color: inherit;
  /* せまい画面では、長い題名も魔人の横に1行で入る大きさにする */
  font-size: clamp(20px, min(7.4vw, (100vw - 140px) / var(--chars)), 48px);
  font-weight: 900;
  line-height: 1.3;
  letter-spacing: -0.01em;
  word-break: auto-phrase;
}
.majin {
  flex: none;
}
.small {
  height: 118px;
  margin-right: 4px;
}
.large,
.lamp {
  display: none;
}
.smoke {
  position: relative;
  flex: 1;
  padding: 28px clamp(16px, 2.4vw, 32px) 44px;
  background: var(--smoke);
}
.content {
  max-width: 560px;
  margin: 0 auto;
}

@media (min-width: 1000px) {
  .scene {
    --side: max(32px, calc((100% - 1296px) / 2));
    flex-direction: row;
    align-items: center;
    padding: 152px 0 72px var(--side);
  }
  .left {
    position: relative;
    flex: 0 0 min(500px, 40vw);
    flex-direction: column;
    align-items: flex-start;
    align-self: stretch;
    justify-content: center;
    gap: 34px;
    padding: 0;
  }
  .title {
    padding: 0 24px 0 0;
  }
  .small {
    display: none;
  }
  .lamp {
    position: relative;
    display: block;
    width: calc(100% - 78px);
  }
  .lamp svg {
    position: absolute;
    /* 口の先（右端、上から27%）に、けむりの細いほうを合わせる */
    left: 98%;
    top: 27%;
    width: 92px;
    height: 200px;
    transform: translateY(-50%);
  }
  .smoke {
    display: flex;
    align-items: center;
    align-self: stretch;
    padding: 48px 40px 52px 64px;
    border-radius: 60px 0 0 60px;
    box-shadow: 0 12px 0 var(--smoke-shadow);
  }
  .content {
    width: 100%;
    margin: 0;
  }
  .large {
    position: absolute;
    right: max(72px, calc((100vw - 1296px) / 2 + 40px));
    bottom: 100%;
    display: block;
    height: 148px;
    margin-bottom: -2px;
  }
}
</style>
