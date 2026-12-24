<script setup lang="ts">
import { useRoute, useRouter } from "vue-router";
import { computed, ref } from "vue";
import LampLayout from "./components/lamp/LampLayout.vue";
import ConnectionStatusOverlay from "./components/ConnectionStatusOverlay.vue";
import GlobalErrorToasts from "./components/GlobalErrorToasts.vue";

const route = useRoute();
const router = useRouter();
// 最初の画面が決まるまでは、ヘッダーのいらない画面かどうかがわからない
const ready = ref(false);
router.isReady().then(() => (ready.value = true));
const hideChrome = computed(
  () => !ready.value || route.meta.blankLayout === true,
);
</script>

<template>
  <LampLayout :bare="hideChrome">
    <router-view />
  </LampLayout>
  <ConnectionStatusOverlay />
  <GlobalErrorToasts />
</template>
