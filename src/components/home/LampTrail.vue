<script setup lang="ts">
import { computed, ref } from "vue";
import { useElementSize } from "@vueuse/core";
import type { SearchItemDto } from "@/api/auction";
import LampQueue, { type QueueSlot } from "./LampQueue.vue";
import { trailSmokePath } from "./trailSmoke";

/** 入札の帯の下で折り返しながら続くけむりと、その上に並ぶ商品 */
const props = defineProps<{
  queue: SearchItemDto[];
  columns: number;
  maxRows: number;
  now: number;
}>();
const emit = defineEmits<{
  (e: "join"): void;
  (e: "refresh", id: number): void;
}>();

const TOP = 40; // 帯からいちばん上の段まで
const ROW = 156;
const GAP = 34;

const trail = ref<HTMLElement | null>(null);
const { width: measured } = useElementSize(trail);
const width = computed(() => measured.value || 390);
const margin = computed(() => (width.value < 600 ? 10 : 24));

const rows = computed(() =>
  Math.min(
    props.maxRows,
    Math.max(1, Math.ceil(props.queue.length / props.columns)),
  ),
);
const height = computed(
  () => TOP + rows.value * ROW + (rows.value - 1) * GAP + 44,
);

const smoke = computed(() =>
  trailSmokePath({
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
  const { columns } = props;
  const pad = margin.value + 14;
  const cell = (width.value - pad * 2 + 8) / columns;
  return Array.from({ length: rows.value * columns }, (_, i) => {
    const row = Math.floor(i / columns);
    const step = i % columns;
    const column = row % 2 === 0 ? columns - 1 - step : step;
    return {
      x: pad + column * cell,
      y: TOP + row * (ROW + GAP),
      width: cell - 8,
    };
  });
});
</script>

<template>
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
    <!-- 幅がわかる前に並べると、仮の位置から動いて見える -->
    <LampQueue
      v-if="measured > 0"
      :items="queue"
      :slots="slots"
      :now="now"
      @join="emit('join')"
      @refresh="emit('refresh', $event)"
    />
  </div>
</template>

<style scoped>
.trail {
  position: relative;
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
</style>
