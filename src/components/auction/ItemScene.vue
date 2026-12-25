<script setup lang="ts">
import { computed } from "vue";
import type { AuctionDetailDto } from "@/api/auction";
import lampImage from "@/assets/home/lamp.png";
import type { GenieLine } from "@/components/lamp/genie";
import GenieBubble from "@/components/lamp/GenieBubble.vue";
import LampCountdown from "@/components/lamp/LampCountdown.vue";
import LampMouth from "@/components/lamp/LampMouth.vue";
import LampPicture from "@/components/lamp/LampPicture.vue";
import {
  MOON_PATH,
  PALACE_PATH,
  PALACE_WINDOW_PATH,
} from "@/components/lamp/lampShapes";
import type { Sold } from "@/components/lamp/sold";

/** 商品ページの上半分。商品名と、ランプの口にある商品 */
const props = defineProps<{
  item: AuctionDetailDto | null;
  seconds: number | null;
  ended: boolean;
  sold: Sold | null;
  percentOff: number;
  genie: GenieLine;
  wide: boolean;
}>();

// 商品名は「iPhone 16e 128GB」から、型番と仕様が並ぶ150文字のものまである
const nameSize = computed(() => {
  const length = props.item?.name.length ?? 0;
  if (length <= 24) return "short";
  return length <= 60 ? "middle" : "long";
});
</script>

<template>
  <div class="scene" :class="{ wide }">
    <div class="top">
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
        <template v-if="item">
          <router-link
            :to="`/search?categoryId=${item.categoryId}`"
            class="category"
            >{{ item.categoryName }}</router-link
          >
          <h1 :class="nameSize">{{ item.name }}</h1>
        </template>
      </div>
      <GenieBubble class="genie-place" :campaign="false" :line="genie" />
    </div>

    <div v-if="wide" class="stream">
      <div class="smoke" />
      <img :src="lampImage" alt="" class="lamp" />
      <div class="picture-place">
        <!-- ランプの口へ細くなるけむり。商品を読み込むあいだに見える -->
        <svg class="wisp" viewBox="0 0 100 100" aria-hidden="true">
          <path
            d="M -2 44 C 20 42 26 20 51 20 V 80 C 30 80 22 48 -2 44 Z"
            fill="var(--smoke)"
          />
        </svg>
        <LampPicture :item="item" :sold="sold" />
      </div>
      <LampCountdown
        class="count"
        :seconds="seconds"
        :ended="ended"
        :percent-off="percentOff"
      />
    </div>
    <LampMouth v-else>
      <template #count>
        <LampCountdown
          :seconds="seconds"
          :ended="ended"
          :percent-off="percentOff"
        />
      </template>
      <template #picture><LampPicture :item="item" :sold="sold" /></template>
    </LampMouth>
  </div>
</template>

<style scoped>
.scene {
  overflow: clip;
}
.top {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 4px clamp(16px, 2.4vw, 32px) 0;
}
.palace {
  position: absolute;
  right: 0;
  bottom: 0;
  width: 340px;
  max-width: none;
  height: 180px;
}
.moon {
  display: none;
}
.title {
  position: relative;
  min-height: 92px;
}
.category {
  display: inline-block;
  margin-bottom: -8px;
  font-weight: 700;
  line-height: 44px;
  text-decoration: underline;
}
h1 {
  margin: 0;
  color: inherit;
  font-weight: 900;
  line-height: 1.3;
  letter-spacing: -0.01em;
  overflow-wrap: anywhere;
  /* 対応しているブラウザでは、単語の途中で折り返さない */
  word-break: auto-phrase;
}
h1.short {
  font-size: clamp(30px, 8vw, 40px);
}
h1.middle {
  font-size: clamp(24px, 6.2vw, 32px);
}
h1.long {
  font-size: clamp(18px, 4.7vw, 24px);
}
.genie-place {
  position: relative;
  gap: 18px;
  --majin: 72px;
  --say-top: 8px;
}

/* スマホ。入札ボタンまで1画面に収まるように、残る高さ --room に合わせて縮める */
@media (max-width: 699px) {
  .scene {
    --below: 176px;
    /* ヘッダーと帯を除いて残る高さ */
    --room: calc(100svh - 60px - var(--below));
    --mouth-pad: clamp(9px, var(--room) * 0.032, 26px);
  }
  .top {
    padding-top: 0;
  }
  .title {
    min-height: 0;
  }
  /* 商品を読み込むあいだも、2行の商品名と同じくらいの高さを空けておく */
  .title:empty {
    min-height: 92px;
  }
  h1.short {
    font-size: clamp(26px, var(--room) * 0.07, 8vw);
  }
  h1.middle {
    font-size: clamp(20px, var(--room) * 0.055, 24px);
  }
  h1.long {
    font-size: clamp(16px, var(--room) * 0.038, 18px);
  }
  .genie-place {
    --majin: 66px;
    --say-text: 16px;
    --say-pad-y: 10px;
    --say-top: 6px;
  }
}

/* 上の段 .top と、ランプの段 .stream の高さを、最初の画面に残る高さ --h から割りふる */
.wide {
  --h: clamp(380px, var(--scene-room), 634px);
  --size: min(max(31vw, 320px), var(--h) * 0.6625);
  --sold-who: max(16px, var(--size) * 0.057);
  --sold-price: calc(var(--size) * 0.129);
  /* ランプの行の上端から、けむりの上端まで */
  --smoke-top: calc(9px + var(--size) * 0.2);
}
.wide .top {
  max-width: 1360px;
  min-height: calc(var(--h) * 0.268);
  margin: 0 auto;
  padding-top: 0;
}
.wide .title {
  max-width: calc(100% - 470px);
  min-height: 0;
}
.wide h1.short {
  font-size: calc(var(--h) * 0.0883);
  line-height: 1.2;
}
.wide h1.middle {
  font-size: max(30px, var(--h) * 0.063);
}
.wide h1.long {
  font-size: max(18px, var(--h) * 0.0442);
  line-height: 1.4;
}
/* けむりの上に立たせる */
.wide .palace,
.wide .genie-place {
  position: absolute;
  bottom: calc(var(--smoke-top) * -1);
}
.wide .palace {
  right: 0;
  width: calc(var(--h) * 0.804);
  height: calc(var(--h) * 0.426);
}
.wide .genie-place {
  right: 92px;
  --majin: calc(var(--h) * 0.249);
  --say-top: calc(var(--h) * 0.041);
}
.wide .moon {
  position: absolute;
  top: 0;
  right: 24px;
  display: block;
  width: 58px;
}
.stream {
  position: relative;
  max-width: 1360px;
  height: calc(var(--size) + var(--h) * 0.0694);
  margin: 0 auto;
}
.smoke {
  position: absolute;
  left: calc(32px + var(--size) * 1.54);
  right: -50vw;
  top: var(--smoke-top);
  height: calc(var(--size) * 0.6);
  background: var(--smoke);
  box-shadow: 0 12px 0 var(--smoke-shadow);
}
.lamp {
  position: absolute;
  left: 32px;
  top: calc(var(--size) * 0.255);
  width: calc(var(--size) * 1.045);
  max-width: none;
}
.picture-place {
  position: absolute;
  left: calc(32px + var(--size) * 1.06);
  top: 9px;
  width: var(--size);
  height: var(--size);
}
.wisp {
  position: absolute;
  inset: 0;
  overflow: visible;
}
.count {
  position: absolute;
  left: calc(32px + var(--size) * 2.06 + 34px);
  top: var(--smoke-top);
  height: calc(var(--size) * 0.6);
  justify-content: center;
  --count: calc(var(--size) * 0.37);
  --count-long: calc(var(--size) * 0.162);
  --count-ended: 44px;
  --count-off: calc(var(--size) * 0.29);
}
</style>
