<script setup lang="ts">
import { useMediaQuery } from "@vueuse/core";
import type { SearchItemDto } from "@/api/auction";
import lampImage from "@/assets/home/lamp.png";
import type { GenieLine } from "@/components/lamp/genie";
import GenieBubble from "@/components/lamp/GenieBubble.vue";
import LampCountdown from "@/components/lamp/LampCountdown.vue";
import {
  MOON_PATH,
  PALACE_PATH,
  PALACE_WINDOW_PATH,
  STAR_PATH,
} from "@/components/lamp/lampShapes";
import type { Sold } from "@/components/lamp/sold";
import LampLead from "./LampLead.vue";
import LampTrail from "./LampTrail.vue";

/**
 * PC 幅のシーン。つぎに終わる商品と入札の帯（band スロット）を最初の画面に収め、
 * けむりは帯のうしろを通って下へ続く
 */
defineProps<{
  lead: SearchItemDto | null;
  leadSeconds: number | null;
  leadEnded: boolean;
  leadSold: Sold | null;
  leadPercentOff: number;
  queue: SearchItemDto[];
  now: number;
  guest: boolean;
  genie: GenieLine;
}>();
const emit = defineEmits<{
  (e: "join"): void;
  (e: "refresh", id: number): void;
}>();

const isRoomy = useMediaQuery("(min-width: 1200px)");
</script>

<template>
  <div class="scene">
    <div class="stage">
      <svg class="palace" viewBox="440 0 510 270" aria-hidden="true">
        <path :d="PALACE_PATH" fill="var(--palace)" />
        <path :d="PALACE_WINDOW_PATH" fill="var(--palace-window)" />
        <path :d="STAR_PATH" fill="var(--star)" />
        <path :d="MOON_PATH" fill="var(--gold)" />
      </svg>
      <svg class="tower" viewBox="1190 0 150 270" aria-hidden="true">
        <path :d="PALACE_PATH" fill="var(--palace)" />
        <path :d="PALACE_WINDOW_PATH" fill="var(--palace-window)" />
        <path :d="STAR_PATH" fill="var(--star)" />
      </svg>
      <div class="smoke" />

      <h1>0秒になったら、<br />最後の人が落札。</h1>
      <GenieBubble
        class="genie-place"
        :campaign="guest"
        :line="genie"
        @join="emit('join')"
      />
      <img :src="lampImage" alt="" class="lamp" />
      <div class="lead-place">
        <!-- ランプの口へ細くなるけむり。商品が入れかわるあいだに見える -->
        <svg class="wisp" viewBox="0 0 100 100" aria-hidden="true">
          <path
            d="M -3 52 C 20 50 26 29.5 51 29.5 V 84 C 30 84 22 56 -3 52 Z"
            fill="var(--smoke)"
          />
        </svg>
        <LampLead :lead="lead" :sold="leadSold" />
      </div>
      <LampCountdown
        class="count-place"
        :seconds="leadSeconds"
        :ended="leadEnded"
        :percent-off="leadPercentOff"
      />
    </div>

    <slot name="band" />

    <LampTrail
      class="trail"
      :queue="queue"
      :columns="isRoomy ? 4 : 3"
      :max-rows="isRoomy ? 2 : 3"
      :now="now"
      @join="emit('join')"
      @refresh="emit('refresh', $event)"
    />
  </div>
</template>

<style scoped>
.scene {
  overflow: clip;
}
/* 中の大きさと位置は、すべて高さ --h からの割合で決める */
.stage {
  --h: clamp(340px, min(var(--scene-room), 35.5vw), 480px);
  --smoke-top: calc(var(--h) * 0.495);
  --smoke-size: calc(var(--h) * 0.36);
  --edge: clamp(16px, 2.4vw, 32px);
  --lead-left: calc(var(--edge) + var(--h) * 0.946);
  --lead-size: calc(var(--h) * 0.66);
  position: relative;
  max-width: 1360px;
  height: var(--h);
  margin: 0 auto;
}
.palace,
.tower {
  position: absolute;
  bottom: calc(100% - var(--smoke-top) - 1px);
  max-width: none;
  height: var(--smoke-top);
}
.palace {
  left: var(--lead-left);
}
.tower {
  right: 24px;
}

/* 商品の円から右へのび、入札の帯のうしろへおりるけむり。下のけむり（LampTrail）の入口につながる */
.smoke {
  position: absolute;
  left: calc(var(--lead-left) + var(--lead-size) / 2);
  right: 24px;
  top: var(--smoke-top);
  bottom: 0;
  filter: drop-shadow(0 12px 0 var(--smoke-shadow));
}
.smoke::before,
.smoke::after {
  content: "";
  position: absolute;
  right: 0;
}
.smoke::before {
  left: 0;
  top: 0;
  height: var(--smoke-size);
  border-top-right-radius: 66px;
  background: var(--smoke);
}
.smoke::after {
  --corner: 24px;
  top: var(--smoke-size);
  bottom: 0;
  width: calc(132px + var(--corner));
  background:
    radial-gradient(
        circle at 0 100%,
        transparent calc(var(--corner) - 0.5px),
        var(--smoke) var(--corner)
      )
      0 0 / var(--corner) var(--corner) no-repeat,
    linear-gradient(var(--smoke) 0 0) 100% 0 / 132px 100% no-repeat;
}

h1 {
  position: absolute;
  left: var(--edge);
  top: calc(var(--h) * 0.02);
  margin: 0;
  color: inherit;
  font-size: calc(var(--h) * 0.121);
  font-weight: 900;
  line-height: 1.25;
  letter-spacing: -0.02em;
  white-space: nowrap;
}
.genie-place {
  position: absolute;
  right: calc(var(--h) * 0.1);
  top: 0;
  --majin: calc(var(--h) * 0.333);
  --bubble: calc(var(--h) * 0.594);
  --bubble-pad: calc(var(--h) * 0.042);
  --bubble-text: max(15px, var(--h) * 0.0375);
  --bubble-button: calc(var(--h) * 0.105);
  --points: calc(var(--h) * 0.105);
}
.lamp {
  position: absolute;
  left: var(--edge);
  top: calc(var(--h) * 0.478);
  width: calc(var(--h) * 0.926);
  max-width: none;
}
.lead-place {
  position: absolute;
  left: var(--lead-left);
  top: calc(var(--h) * 0.3);
  width: var(--lead-size);
  height: var(--lead-size);
  --sold-who: calc(var(--h) * 0.046);
  --sold-price: calc(var(--h) * 0.1);
}
.wisp {
  position: absolute;
  inset: 0;
  overflow: visible;
}
.count-place {
  position: absolute;
  left: calc(var(--lead-left) + var(--lead-size) + 34px);
  top: var(--smoke-top);
  height: var(--smoke-size);
  justify-content: center;
  --count: calc(var(--h) * 0.27);
  --count-long: calc(var(--h) * 0.14);
  --count-off: calc(var(--h) * 0.21);
  --count-ended: calc(var(--h) * 0.08);
}
.trail {
  max-width: 1360px;
  --name-size: 15px;
}
</style>
