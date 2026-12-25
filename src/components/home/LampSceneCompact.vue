<script setup lang="ts">
import { computed, ref } from "vue";
import { useElementSize } from "@vueuse/core";
import type { SearchItemDto } from "@/api/auction";
import type { GenieLine } from "@/components/lamp/genie";
import GenieBubble from "@/components/lamp/GenieBubble.vue";
import LampCountdown from "@/components/lamp/LampCountdown.vue";
import LampMouth from "@/components/lamp/LampMouth.vue";
import LampLead from "./LampLead.vue";
import LampQueue, { type QueueSlot } from "./LampQueue.vue";
import {
  MOON_PATH,
  PALACE_PATH,
  PALACE_WINDOW_PATH,
} from "@/components/lamp/lampShapes";
import { compactSmokePath } from "./compactSmoke";
import type { Sold } from "@/components/lamp/sold";

/**
 * スマホ・タブレット幅のシーン。ランプと入札の帯（band スロット）を上に置き、
 * けむりは画面の下へ折り返しながら続く
 */
const props = defineProps<{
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

const TOP = 40; // 帯からいちばん上の段まで
const ROW = 156;
const GAP = 34;
const COLUMNS = 2;
const MAX_ROWS = 4;

const trail = ref<HTMLElement | null>(null);
const { width: measured } = useElementSize(trail);
const width = computed(() => measured.value || 390);
const margin = computed(() => (width.value < 600 ? 10 : 24));

const rows = computed(() =>
  Math.min(MAX_ROWS, Math.max(1, Math.ceil(props.queue.length / COLUMNS))),
);
const height = computed(
  () => TOP + rows.value * ROW + (rows.value - 1) * GAP + 44,
);

const smoke = computed(() =>
  compactSmokePath({
    width: width.value,
    margin: margin.value,
    rows: rows.value,
    top: TOP,
    row: ROW,
    gap: GAP,
  }),
);

// 右から左、つぎの段は左から右、と折り返す
const slots = computed<QueueSlot[]>(() => {
  const pad = margin.value + 14;
  const cell = (width.value - pad * 2 + 8) / COLUMNS;
  return Array.from({ length: rows.value * COLUMNS }, (_, i) => {
    const row = Math.floor(i / COLUMNS);
    const step = i % COLUMNS;
    const column = row % 2 === 0 ? COLUMNS - 1 - step : step;
    return {
      x: pad + column * cell,
      y: TOP + row * (ROW + GAP),
      width: cell - 8,
    };
  });
});
</script>

<template>
  <div class="scene">
    <div class="sky">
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
      <h1>0秒になったら、<br />最後の人が落札。</h1>
      <GenieBubble
        class="genie-place"
        :campaign="guest"
        :line="genie"
        @join="emit('join')"
      />
    </div>

    <LampMouth>
      <template #count>
        <LampCountdown
          :seconds="leadSeconds"
          :ended="leadEnded"
          :percent-off="leadPercentOff"
        />
      </template>
      <template #picture><LampLead :lead="lead" :sold="leadSold" /></template>
    </LampMouth>

    <slot name="band" />

    <div ref="trail" class="trail" :style="{ height: height + 'px' }">
      <svg
        class="drawing"
        :width="width"
        :height="height"
        :viewBox="`0 0 ${width} ${height}`"
        aria-hidden="true"
      >
        <path
          :d="smoke"
          fill="var(--smoke-shadow)"
          transform="translate(0 10)"
        />
        <path :d="smoke" fill="var(--smoke)" />
      </svg>
      <LampQueue
        :items="queue"
        :slots="slots"
        :now="now"
        @join="emit('join')"
        @refresh="emit('refresh', $event)"
      />
    </div>
  </div>
</template>

<style scoped>
.scene {
  overflow: clip;
}
.sky,
.trail {
  position: relative;
}
.sky {
  padding: 4px clamp(16px, 2.4vw, 32px) 0;
}
.palace {
  position: absolute;
  left: 50%;
  bottom: 0;
  width: 510px;
  max-width: none;
  height: 270px;
  transform: translateX(-50%);
}
.moon {
  position: absolute;
  right: 20px;
  top: 58px;
  width: 44px;
}
h1 {
  position: relative;
  margin: 0 0 14px;
  color: inherit;
  font-size: clamp(38px, 10.6vw, 58px);
  font-weight: 900;
  line-height: 1.22;
  letter-spacing: -0.02em;
}
.genie-place {
  position: relative;
  --majin: 112px;
  --bubble: 226px;
  --points: 40px;
  gap: 18px;
}
.trail {
  max-width: 760px;
  margin: 0 auto;
  --row: 156px;
  --photo: clamp(70px, 20.5vw, 132px);
  --left-size: clamp(15px, 4.1vw, 18px);
}
@media (max-width: 599px) {
  .trail {
    --bid-pad: 16px;
  }
  .trail :deep(.until) {
    display: none;
  }
}
.trail :deep(.item) {
  gap: 9px;
}
.drawing {
  position: absolute;
  inset: 0;
  max-width: none;
  overflow: visible;
}
@media (max-width: 379px) {
  .genie-place {
    --majin: 104px;
    --bubble: 194px;
    --bubble-pad: 13px;
    --points: 36px;
    --bubble-text: 17px;
    gap: 14px;
  }
}
@media (min-width: 600px) {
  .genie-place {
    --majin: 140px;
    --bubble: 270px;
    --points: 48px;
  }
}
</style>
