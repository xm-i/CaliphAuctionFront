<script setup lang="ts">
import { GENIE_IMAGES, type GenieLine } from "./genie";

/** 魔人と吹き出し。campaign では、せりふのかわりに新規登録キャンペーンを案内する */
defineProps<{ campaign: boolean; line: GenieLine }>();
const emit = defineEmits<{ (e: "join"): void }>();
</script>

<template>
  <div class="genie">
    <div v-if="campaign" class="bubble campaign">
      <span class="small">いま新規登録すると</span>
      <span class="points">5,000<span class="unit">ポイント</span></span>
      <span class="small">無料プレゼント！</span>
      <button type="button" @click="emit('join')">受け取って始める</button>
      <svg
        class="tail"
        width="24"
        height="26"
        viewBox="0 0 24 26"
        aria-hidden="true"
      >
        <path d="M 0 0 L 24 15 L 0 24 Z" fill="#fff" />
      </svg>
    </div>
    <div
      v-else-if="line.lines.length > 0"
      class="bubble say"
      aria-live="polite"
    >
      <span v-for="(text, i) in line.lines" :key="i">{{ text }}</span>
      <svg
        class="tail"
        width="24"
        height="26"
        viewBox="0 0 24 26"
        aria-hidden="true"
      >
        <path d="M 0 0 L 24 15 L 0 24 Z" fill="#fff" />
      </svg>
    </div>
    <img :src="GENIE_IMAGES[line.mood]" alt="" class="majin" />
  </div>
</template>

<style scoped>
.genie {
  display: flex;
  align-items: flex-start;
  justify-content: flex-end;
  gap: 20px;
}
.bubble {
  position: relative;
  flex: none;
  display: flex;
  flex-direction: column;
  background: #fff;
  font-weight: 900;
}
.campaign {
  align-items: center;
  width: var(--bubble, 282px);
  margin-top: 8px;
  padding: var(--bubble-pad-y, 16px) var(--bubble-pad, 20px)
    calc(var(--bubble-pad-y, 16px) + 4px);
  border-radius: 26px;
  white-space: nowrap;
}
.small {
  font-size: var(--bubble-text, 18px);
  line-height: 1.3;
}
.points {
  color: var(--hot);
  font-size: var(--points, 50px);
  line-height: 1.1;
  letter-spacing: -0.04em;
}
.unit {
  font-size: 0.46em;
  letter-spacing: 0;
}
.campaign button {
  width: 100%;
  min-height: var(--bubble-button, 50px);
  margin-top: calc(var(--bubble-pad-y, 16px) - 4px);
  padding: 4px 8px;
  border-radius: 26px;
  background: var(--gold);
  font-size: calc(var(--bubble-text, 18px) + 1px);
  font-weight: 900;
  white-space: nowrap;
}
.campaign button:hover {
  background: var(--gold-hover);
}
.say {
  max-width: 236px;
  margin-top: var(--say-top, 26px);
  padding: var(--say-pad-y, 14px) 20px;
  border-radius: 22px;
  font-size: var(--say-text, 19px);
  line-height: 1.45;
}
.say span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.tail {
  position: absolute;
  top: 30px;
  right: -21px;
}
.majin {
  flex: none;
  width: var(--majin, 158px);
  height: calc(var(--majin, 158px) * 1.487);
  object-fit: contain;
}
</style>
