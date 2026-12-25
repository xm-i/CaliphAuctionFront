<script setup lang="ts">
import { computed } from "vue";
import { remainingParts } from "@/lib/timeText";

const props = defineProps<{
  /** null は商品なし */
  seconds: number | null;
  ended: boolean;
  /** 落札されたときの、元値からの割引。わからなければ 0 */
  percentOff?: number;
}>();

const parts = computed(() => remainingParts(props.seconds ?? 0));
const isBig = computed(() => parts.value.length === 1);
</script>

<template>
  <div class="countdown" role="timer">
    <template v-if="ended && percentOff">
      <span class="label">元値から</span>
      <span class="time off"
        >{{ percentOff }}<span class="unit">%OFF</span></span
      >
    </template>
    <span v-else-if="ended" class="ended">終了</span>
    <template v-else-if="seconds !== null">
      <span class="label">あと</span>
      <span class="time" :class="{ big: isBig, hot: seconds <= 10 }"
        ><template v-for="p in parts" :key="p.unit"
          >{{ p.value }}<span class="unit">{{ p.unit }}</span></template
        ></span
      >
    </template>
  </div>
</template>

<style scoped>
.countdown {
  display: flex;
  flex-direction: column;
  font-weight: 900;
  white-space: nowrap;
}
.label {
  font-size: 17px;
  line-height: 1.3;
}
.time {
  font-size: var(--count-long, 40px);
  line-height: 1.1;
  letter-spacing: -0.04em;
  font-variant-numeric: tabular-nums;
}
.time.big {
  font-size: var(--count, 84px);
  line-height: 0.95;
}
.time.hot {
  color: var(--hot);
}
.time.off {
  color: var(--hot);
  font-size: var(--count-off, 62px);
}
.unit {
  font-size: 17px;
  letter-spacing: 0;
}
.off .unit {
  font-size: 0.38em;
}
.big .unit {
  font-size: 24px;
}
.ended {
  font-size: var(--count-ended, 30px);
  line-height: 1.3;
}
</style>
