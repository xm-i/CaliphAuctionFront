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

.wide {
  --size: clamp(320px, 31vw, 420px);
  --sold-who: 24px;
  --sold-price: 54px;
  /* ランプの行の上端から、けむりの上端まで */
  --smoke-top: calc(9px + var(--size) * 0.2);
}
.wide .top {
  max-width: 1360px;
  min-height: 170px;
  margin: 0 auto;
  padding-top: 0;
}
.wide .title {
  max-width: calc(100% - 470px);
}
.wide h1.short {
  font-size: 56px;
  line-height: 1.2;
}
.wide h1.middle {
  font-size: 40px;
}
.wide h1.long {
  font-size: 28px;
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
  width: 510px;
  height: 270px;
}
.wide .genie-place {
  right: 92px;
  --majin: 158px;
  --say-top: 26px;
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
  height: calc(var(--size) + 44px);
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
  --count: clamp(110px, 11.4vw, 156px);
  --count-long: clamp(48px, 5vw, 68px);
  --count-ended: 44px;
  --count-off: clamp(84px, 9vw, 122px);
}
</style>
