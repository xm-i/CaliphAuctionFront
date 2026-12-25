<script setup lang="ts">
import { onMounted, ref } from "vue";
import { useResizeObserver } from "@vueuse/core";
import lampImage from "@/assets/home/lamp.png";

/**
 * スマホ・タブレット幅の、ランプの口。左上に残り時間（count）、右に商品の円（picture）。
 * スマホでは、すぐ下に置く入札の帯のボタンまで1画面に収まるように、円を縮める。
 * 帯の上端からボタンの下端までの高さを、置く側が --below で渡す
 */
const mouth = ref<HTMLElement | null>(null);
// ページの上端からランプの口まで。商品名の行数や、ヘッダーの段数で変わる
const above = ref(0);
function measure() {
  above.value = mouth.value?.offsetTop ?? 0;
}
onMounted(measure);
useResizeObserver(document.body, measure);
</script>

<template>
  <div ref="mouth" class="mouth" :style="{ '--above': above + 'px' }">
    <div class="rising" />
    <div class="left">
      <slot name="count" />
      <img :src="lampImage" alt="" class="lamp" />
    </div>
    <div class="picture-place">
      <!-- ランプの口へ細くなるけむり。商品が入れかわるあいだに見える -->
      <svg class="wisp" viewBox="0 0 100 100" aria-hidden="true">
        <path
          d="M 0 71 C 28 68 34 40 66 40 H 72 L 88 80 L 64 96 C 44 92 30 75 0 71 Z"
          fill="var(--smoke)"
        />
      </svg>
      <slot name="picture" />
    </div>
  </div>
</template>

<style scoped>
.mouth {
  position: relative;
  max-width: 760px;
  margin: 0 auto;
  --lead: clamp(160px, 46vw, 330px);
  --edge: 18px;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  gap: 4px;
  padding: var(--mouth-pad, 26px) var(--edge) var(--mouth-pad, 26px) 12px;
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
  /* 下のランプに重ならない大きさ */
  --count: min(clamp(72px, 20vw, 92px), var(--lead) * 0.43);
  --count-off: min(62px, var(--lead) * 0.38);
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
.picture-place {
  position: relative;
  flex: none;
  width: var(--lead);
  height: var(--lead);
  --lead-ring: 7px;
  --sold-who: 14px;
  --sold-price: clamp(25px, 7vw, 38px);
}
.wisp {
  position: absolute;
  inset: 0;
}
/* スマホ。円が縮んでも、残り時間を左端に、ランプを円のとなりに置く */
@media (max-width: 699px) {
  .mouth {
    --lead: clamp(
      106px,
      100svh - var(--above) - var(--below) - var(--mouth-pad) * 2,
      46vw
    );
  }
  .left {
    flex: 1 1 0;
  }
  .lamp {
    left: auto;
    right: -12px;
    /* 土台が下の帯に隠れない大きさ */
    width: min(
      100% + 12px,
      var(--lead) * 0.86 + var(--mouth-pad) * 1.8
    );
  }
}
@media (min-width: 600px) {
  .rising {
    right: 24px;
  }
  .mouth {
    --edge: 34px;
  }
}
</style>
