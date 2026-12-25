<script setup lang="ts">
import type { SearchItemDto } from "@/api/auction";
import type { GenieLine } from "@/components/lamp/genie";
import GenieBubble from "@/components/lamp/GenieBubble.vue";
import LampCountdown from "@/components/lamp/LampCountdown.vue";
import LampMouth from "@/components/lamp/LampMouth.vue";
import LampLead from "./LampLead.vue";
import LampTrail from "./LampTrail.vue";
import {
  MOON_PATH,
  PALACE_PATH,
  PALACE_WINDOW_PATH,
} from "@/components/lamp/lampShapes";
import type { Sold } from "@/components/lamp/sold";

/**
 * スマホ・タブレット幅のシーン。ランプと入札の帯（band スロット）を上に置き、
 * けむりは画面の下へ折り返しながら続く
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

    <LampTrail
      class="trail"
      :queue="queue"
      :columns="2"
      :max-rows="4"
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
.sky {
  position: relative;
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
