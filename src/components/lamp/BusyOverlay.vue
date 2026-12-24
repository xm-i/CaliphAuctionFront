<script setup lang="ts">
import lampImage from "@/assets/home/lamp.png";

/** 画面全体をおおって、待ってもらうあいだの表示 */
defineProps<{ title: string }>();
</script>

<template>
  <div class="overlay" role="status">
    <div class="panel">
      <img :src="lampImage" alt="" />
      <p class="title">{{ title }}</p>
      <div class="text"><slot /></div>
    </div>
  </div>
</template>

<style scoped>
.overlay {
  position: fixed;
  inset: 0;
  z-index: 300;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgb(23 48 43 / 0.75);
}
.panel {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 420px;
  padding: 32px 24px 28px;
  border-radius: 26px;
  background: #fff;
  color: var(--ink);
  text-align: center;
}
img {
  width: 150px;
  margin-bottom: 18px;
  /* こすられているように揺れる */
  transform-origin: 40% 100%;
  animation: rub 1.1s ease-in-out infinite;
}
.title {
  margin: 0;
  font-size: 22px;
  font-weight: 900;
  line-height: 1.4;
  text-wrap: balance;
}
.text {
  margin-top: 6px;
  line-height: 1.7;
}
@keyframes rub {
  0%,
  100% {
    transform: rotate(-3deg);
  }
  50% {
    transform: rotate(3deg);
  }
}
</style>
