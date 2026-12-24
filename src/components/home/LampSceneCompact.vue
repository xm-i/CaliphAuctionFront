<script setup lang="ts">
import { computed, ref } from "vue";
import { useElementSize } from "@vueuse/core";
import type { SearchItemDto } from "@/api/auction";
import lampImage from "@/assets/home/lamp.png";
import type { GenieLine } from "./genie";
import GenieBubble from "./GenieBubble.vue";
import LampCountdown from "./LampCountdown.vue";
import LampLead from "./LampLead.vue";
import LampQueue, { type QueueSlot } from "./LampQueue.vue";
import { MOON_PATH, PALACE_PATH, PALACE_WINDOW_PATH } from "./lampShapes";
import { compactSmokePath } from "./compactSmoke";

/**
 * スマホ・タブレット幅のシーン。ランプと入札の帯（band スロット）を上に置き、
 * けむりは画面の下へ折り返しながら続く
 */
const props = defineProps<{
  lead: SearchItemDto | null;
  leadSeconds: number | null;
  leadEnded: boolean;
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
      <h1>0秒になったら、<br />ランプのなか。</h1>
      <GenieBubble
        class="genie-place"
        :guest="guest"
        :line="genie"
        @join="emit('join')"
      />
    </div>

    <div class="mouth">
      <div class="rising" />
      <div class="left">
        <LampCountdown :seconds="leadSeconds" :ended="leadEnded" />
        <img :src="lampImage" alt="" class="lamp" />
      </div>
      <div class="lead-place">
        <!-- ランプの口へ細くなるけむり。商品が吸い込まれたあとに見える -->
        <svg class="wisp" viewBox="0 0 100 100" aria-hidden="true">
          <path
            d="M 0 71 C 28 68 34 40 66 40 H 84 L 88 80 L 64 96 C 44 92 30 75 0 71 Z"
            fill="var(--smoke)"
          />
        </svg>
        <LampLead :lead="lead" />
      </div>
    </div>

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
.mouth,
.trail {
  position: relative;
}
.mouth,
.trail {
  max-width: 760px;
  margin: 0 auto;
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
.mouth {
  --lead: clamp(160px, 46vw, 330px);
  --edge: 18px;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  gap: 4px;
  padding: 26px var(--edge) 26px 12px;
}
/* 帯のうしろを通って、つぎの段へつながるけむり */
.rising {
  position: absolute;
  right: 10px;
  bottom: 0;
  width: 132px;
  height: 60%;
  border-radius: 66px 66px 0 0;
  background: var(--smoke);
}
.left {
  position: relative;
  flex: 0 1 calc(var(--lead) * 0.86 + 34px);
  min-width: 0;
  height: var(--lead);
  --count: clamp(72px, 20vw, 92px);
}
.lamp {
  position: absolute;
  left: 0;
  right: -4px;
  /* 口の高さを商品の円のまんなかに合わせる */
  top: 55%;
  width: calc(100% + 12px);
  max-width: none;
}
.lead-place {
  position: relative;
  flex: none;
  width: var(--lead);
  height: var(--lead);
  --lead-ring: 7px;
}
.wisp {
  position: absolute;
  inset: 0;
}
.trail {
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
  .rising {
    right: 24px;
  }
  .mouth {
    --edge: 34px;
  }
  .genie-place {
    --majin: 140px;
    --bubble: 270px;
    --points: 48px;
  }
}
</style>
