<script setup lang="ts">
import { computed, ref } from "vue";
import { useElementSize } from "@vueuse/core";
import type { SearchItemDto } from "@/api/auction";
import lampImage from "@/assets/home/lamp.png";
import type { GenieLine } from "@/components/lamp/genie";
import GenieBubble from "@/components/lamp/GenieBubble.vue";
import LampCountdown from "@/components/lamp/LampCountdown.vue";
import LampLead from "./LampLead.vue";
import LampQueue, { type QueueSlot } from "./LampQueue.vue";
import {
  MOON_PATH,
  PALACE_PATH,
  PALACE_WINDOW_PATH,
  STAR_PATH,
} from "@/components/lamp/lampShapes";
import type { Sold } from "@/components/lamp/sold";

/** PC 幅のシーン。幅 1360 の座標で組み、狭い画面では全体を縮める。入札の帯（band スロット）は下に置く */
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

const WIDTH = 1360;
const HEIGHT = 1010;

const SMOKE_PATH =
  "M 600 830 L 1130 830 C 1290 830 1290 575 1130 575 L 230 575 C 70 575 70 320 230 320 L 2600 320";

// ランプに近い順。下の段に1つ、中の段は右から左へ4つ、上の段は左から右へ4つ
const SLOTS: QueueSlot[] = [
  { x: 920, y: 746, width: 270 },
  ...[3, 2, 1, 0].map((i) => ({ x: 120 + i * 279, y: 491, width: 263 })),
  ...[0, 1, 2, 3].map((i) => ({ x: 200 + i * 286.5, y: 236, width: 270 })),
];

const root = ref<HTMLElement | null>(null);
const { width } = useElementSize(root);
const scale = computed(() =>
  width.value > 0 ? Math.min(1, width.value / WIDTH) : 1,
);
</script>

<template>
  <div>
    <div ref="root" class="scene" :style="{ height: HEIGHT * scale + 'px' }">
      <div
        class="stage"
        :style="{
          transform: `scale(${scale})`,
          marginLeft: scale < 1 ? 0 : `calc(50% - ${WIDTH / 2}px)`,
        }"
      >
        <svg
          class="drawing"
          :width="WIDTH"
          :height="HEIGHT"
          :viewBox="`0 0 ${WIDTH} ${HEIGHT}`"
          aria-hidden="true"
        >
          <path :d="PALACE_PATH" fill="var(--palace)" />
          <path :d="PALACE_WINDOW_PATH" fill="var(--palace-window)" />
          <path :d="STAR_PATH" fill="var(--star)" />
          <path :d="MOON_PATH" fill="var(--gold)" />
          <g fill="none" stroke-width="172">
            <path
              :d="SMOKE_PATH"
              stroke="var(--smoke-shadow)"
              transform="translate(0 12)"
            />
            <path :d="SMOKE_PATH" stroke="var(--smoke)" />
          </g>
          <!-- ランプの口へ細くなるけむり。商品が入れかわるあいだに見える -->
          <path
            d="M 468 806 C 540 800 556 744 610 744 V 916 C 566 916 548 816 468 806 Z"
            fill="var(--smoke)"
          />
        </svg>

        <h1>0秒になったら、<br />最後の人が落札。</h1>
        <GenieBubble
          class="genie-place"
          :campaign="guest"
          :line="genie"
          @join="emit('join')"
        />
        <img :src="lampImage" alt="" class="lamp" />
        <div class="lead-place"><LampLead :lead="lead" :sold="leadSold" /></div>
        <LampCountdown
          class="count-place"
          :seconds="leadSeconds"
          :ended="leadEnded"
          :percent-off="leadPercentOff"
        />
        <LampQueue
          :items="queue"
          :slots="SLOTS"
          :now="now"
          @join="emit('join')"
          @refresh="emit('refresh', $event)"
        />
      </div>
    </div>
    <slot name="band" />
  </div>
</template>

<style scoped>
.scene {
  position: relative;
  overflow: clip;
}
.stage {
  position: relative;
  width: 1360px;
  height: 1010px;
  transform-origin: 0 0;
}
.drawing {
  position: absolute;
  inset: 0;
  max-width: none;
  overflow: visible;
}
h1 {
  position: absolute;
  left: 32px;
  top: 22px;
  margin: 0;
  color: inherit;
  font-size: 58px;
  font-weight: 900;
  line-height: 1.25;
  letter-spacing: -0.02em;
}
.genie-place {
  position: absolute;
  right: 106px;
  top: 0;
}
.lamp {
  position: absolute;
  left: 30px;
  top: 728px;
  width: 440px;
  height: 229px;
  max-width: none;
}
.lead-place {
  position: absolute;
  left: 480px;
  top: 688px;
  width: 270px;
  height: 270px;
}
.count-place {
  position: absolute;
  left: 768px;
  top: 688px;
  height: 270px;
  justify-content: center;
}
</style>
