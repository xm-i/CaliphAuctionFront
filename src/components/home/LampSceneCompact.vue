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
        :class="{ talk: !guest }"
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
/* スマホ。入札ボタンまで1画面に収まるように、残る高さ --room に合わせて縮める */
@media (max-width: 699px) {
  .scene {
    --below: 200px;
    /* ヘッダーと帯を除いて残る高さ */
    --room: calc(100svh - 60px - var(--below));
    --mouth-pad: clamp(9px, var(--room) * 0.032, 26px);
  }
  .sky {
    padding-top: 2px;
  }
  h1 {
    margin-bottom: 8px;
    font-size: clamp(28px, var(--room) * 0.072, 10.6vw);
    line-height: 1.2;
  }
  .moon {
    right: 76px;
    top: 14px;
    width: 38px;
  }
  .genie-place {
    --majin: clamp(92px, var(--room) * 0.237, 112px);
    --bubble-pad-y: clamp(8px, var(--room) * 0.026, 16px);
    --bubble-text: clamp(14px, var(--room) * 0.0335, 18px);
    --bubble-button: clamp(40px, var(--room) * 0.104, 50px);
    --points: clamp(30px, var(--room) * 0.077, 40px);
  }
  /* ログイン中はヘッダーが2段になることがあるので、その分だけ低くする */
  .genie-place.talk {
    --majin: clamp(66px, var(--room) * 0.19, 112px);
    --say-text: clamp(16px, var(--room) * 0.0385, 19px);
    --say-pad-y: 10px;
    --say-top: clamp(4px, var(--room) * 0.02, 20px);
  }
}
/* 高さの低いスマホでは、見出しを1行にする */
@media (max-width: 699px) and (max-height: 619px) {
  h1 {
    margin-bottom: 4px;
    font-size: min(28px, 5.7vw);
    white-space: nowrap;
  }
  h1 br,
  .moon {
    display: none;
  }
}
@media (max-width: 379px) {
  .genie-place {
    --bubble: 194px;
    --bubble-pad: 13px;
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
