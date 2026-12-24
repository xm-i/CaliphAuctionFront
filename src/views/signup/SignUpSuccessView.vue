<script setup lang="ts">
import SmokeScene from "@/components/lamp/SmokeScene.vue";
import Button from "@/components/ui/button/Button.vue";
import { onMounted, onUnmounted, ref } from "vue";
import { useRouter } from "vue-router";

const router = useRouter();
const countdown = ref(10);
let timer: number | undefined;

onMounted(() => {
  timer = window.setInterval(() => {
    countdown.value -= 1;
    if (countdown.value <= 0) {
      router.replace({ name: "signin" });
    }
  }, 1000);
});

onUnmounted(() => {
  if (timer) clearInterval(timer);
});
</script>

<template>
  <SmokeScene title="登録が完了しました">
    <p class="next">ログイン画面に遷移してログインしてください。</p>
    <p>{{ countdown }} 秒後に自動で遷移します。</p>
    <Button as-child size="lg" class="mt-6">
      <router-link :to="{ name: 'signin' }">ログインへ</router-link>
    </Button>
  </SmokeScene>
</template>

<style scoped>
p {
  margin: 0;
}
.next {
  font-size: 20px;
  font-weight: 700;
}
</style>
