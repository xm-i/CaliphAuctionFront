<script setup lang="ts">
import { provide, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import PreRegisterModal from "@/components/PreRegisterModal.vue";
import { usePointsBalanceStore } from "@/stores/pointsBalance";
import LampFooter from "./LampFooter.vue";
import LampHeader from "./LampHeader.vue";
import { joinKey } from "./join";
import "./lamp.css";

/** すべての画面の枠。bare ではヘッダーとフッターを出さない */
defineProps<{ bare: boolean }>();

const route = useRoute();
const router = useRouter();
const pointsStore = usePointsBalanceStore();
const showPreRegister = ref(false);
function join() {
  showPreRegister.value = true;
}
provide(joinKey, join);

function onRegistered() {
  void pointsStore.updateBalanceFromApi();
  // 登録するとログインした状態になるので、ログイン画面には残さない
  if (route.name === "signin") router.replace({ name: "home" });
}
</script>

<template>
  <div class="lamp-page">
    <LampHeader v-if="!bare" @join="join" />
    <main>
      <slot />
    </main>
    <LampFooter v-if="!bare" />
    <PreRegisterModal
      :open="showPreRegister"
      @update:open="showPreRegister = $event"
      @registered="onRegistered"
    />
  </div>
</template>
