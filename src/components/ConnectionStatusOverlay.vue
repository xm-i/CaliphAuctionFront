<script setup lang="ts">
import { ref, onMounted, onUnmounted } from "vue";
import BusyOverlay from "@/components/lamp/BusyOverlay.vue";
import { auctionHub } from "@/realtime/auctionHub";

const visible = ref(false);
const state = ref<"connected" | "reconnecting" | "disconnected">("connected");
let unbind: (() => void) | null = null;

onMounted(() => {
  unbind = auctionHub.onStateChange((s) => {
    state.value = s;
    visible.value = s !== "connected";
  });
});
onUnmounted(() => {
  if (unbind) unbind();
});
</script>

<template>
  <transition name="fade">
    <BusyOverlay
      v-if="visible"
      class="connection"
      :title="state === 'reconnecting' ? '再接続中…' : '切断されました'"
    >
      リアルタイム更新が一時停止しています。
      {{
        state === "reconnecting"
          ? "接続の復旧を待っています。"
          : "ネットワークを確認してください。"
      }}
    </BusyOverlay>
  </transition>
</template>

<style scoped>
.connection {
  z-index: 500;
}
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
