<script lang="ts">
// 画面を移るときに前後の画面が重なっても、最後の1つが消えるまで配色を残す
let mounted = 0;
</script>

<script setup lang="ts">
import { onMounted, onUnmounted, ref } from "vue";
import PreRegisterModal from "@/components/PreRegisterModal.vue";
import { usePointsBalanceStore } from "@/stores/pointsBalance";
import LampFooter from "./LampFooter.vue";
import LampHeader from "./LampHeader.vue";
import "./lamp.css";

/** 「ランプ」デザインの画面の枠。スロットの join を呼ぶと登録画面が開く */
const pointsStore = usePointsBalanceStore();
const showPreRegister = ref(false);
function join() {
  showPreRegister.value = true;
}

// 登録ダイアログなど、画面の外側に出る部品にも配色を効かせる
function applyTheme() {
  document.documentElement.classList.toggle("theme-lamp", mounted > 0);
}
onMounted(() => {
  mounted++;
  applyTheme();
});
onUnmounted(() => {
  mounted--;
  applyTheme();
});
</script>

<template>
  <div class="lamp-page" lang="ja">
    <LampHeader @join="join" />
    <main>
      <slot :join="join" />
    </main>
    <LampFooter />
    <PreRegisterModal
      :open="showPreRegister"
      @update:open="showPreRegister = $event"
      @registered="pointsStore.updateBalanceFromApi()"
    />
  </div>
</template>
