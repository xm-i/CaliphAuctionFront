<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { getPointPlans, type PointPlanDto } from "@/api/points";
import { GENIE_IMAGES } from "@/components/lamp/genie";
import { CARPET_FRINGE_PATH } from "@/components/lamp/lampShapes";

const props = defineProps<{ guest: boolean }>();
const emit = defineEmits<{ (e: "join"): void }>();

const plans = ref<PointPlanDto[]>([]);

watch(
  () => props.guest,
  async (guest) => {
    if (guest || plans.value.length > 0) return;
    try {
      plans.value = await getPointPlans();
    } catch {
      // 割引率が出せないだけなので、そのまま続ける
    }
  },
  { immediate: true },
);

/** 1ポイントあたりがいちばん安いプラン */
const bestPlan = computed(() => {
  const discounted = plans.value.filter((p) => p.points > p.price);
  return discounted.sort((a, b) => a.price / a.points - b.price / b.points)[0];
});

const lines = computed<[string, string, string]>(() => {
  if (props.guest) {
    return ["いま新規登録すると", "5,000ポイント", "無料プレゼント！"];
  }
  const plan = bestPlan.value;
  if (!plan) return ["まとめて買うほど", "おトク", "ポイントのご購入"];
  const percent = Math.round((1 - plan.price / plan.points) * 100);
  return [
    "ポイントまとめ買いで",
    `最大${percent}%おトク`,
    `${plan.points.toLocaleString()}ポイントが${plan.price.toLocaleString()}円`,
  ];
});
</script>

<template>
  <div class="campaign">
    <div class="carpet">
      <svg viewBox="0 0 560 356" role="img" :aria-label="lines.join('')">
        <path
          d="M 34 346 C 170 324 300 364 520 336"
          fill="none"
          stroke="#DDE9E4"
          stroke-width="12"
          stroke-linecap="round"
        />
        <path
          :d="CARPET_FRINGE_PATH"
          fill="none"
          stroke="var(--gold)"
          stroke-width="4"
          stroke-linecap="round"
        />
        <path
          d="M 28 122 C 130 70 250 150 360 112 C 440 84 500 92 532 104 L 532 294 C 500 282 440 274 360 302 C 250 340 130 260 28 312 Z"
          fill="#B3381F"
        />
        <path
          d="M 44 134 C 140 92 250 166 364 126 C 436 100 490 104 516 114 L 516 274 C 490 266 436 260 358 288 C 250 324 140 248 44 288 Z"
          fill="none"
          stroke="var(--gold)"
          stroke-width="4"
        />
        <g fill="#fff" font-weight="900" text-anchor="middle">
          <text x="212" y="168" font-size="23">{{ lines[0] }}</text>
          <text
            x="212"
            y="220"
            font-size="46"
            letter-spacing="-1.5"
            fill="#FFD766"
          >
            {{ lines[1] }}
          </text>
          <text x="212" y="256" font-size="23">{{ lines[2] }}</text>
        </g>
      </svg>
      <img :src="GENIE_IMAGES.smiling" alt="" loading="lazy" />
    </div>
    <button v-if="guest" type="button" class="go" @click="emit('join')">
      5,000ポイント受け取って始める
    </button>
    <router-link v-else to="/mypage/charge" class="go"
      >ポイントを買い足す</router-link
    >
  </div>
</template>

<style scoped>
.campaign {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 22px;
}
.carpet {
  position: relative;
  width: 100%;
  max-width: 560px;
  aspect-ratio: 560 / 356;
}
svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
}
img {
  position: absolute;
  left: 70.5%;
  top: 0;
  width: 24.5%;
  height: 58%;
  object-fit: contain;
  object-position: center bottom;
}
.go {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 480px;
  min-height: 68px;
  padding: 6px 16px;
  border-radius: 34px;
  background: var(--gold);
  font-size: clamp(18px, 5vw, 22px);
  font-weight: 900;
}
.go:hover {
  background: var(--gold-hover);
}
</style>
