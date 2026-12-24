<script setup lang="ts">
import { Button } from "@/components/ui/button";

/** 支払い方法ごとのフォームに共通の枠 */
defineProps<{
  title: string;
  submitLabel: string;
  canSubmit: boolean;
  submitting: boolean;
  error: string | null;
}>();
const emit = defineEmits<{ (e: "submit"): void }>();
</script>

<template>
  <div class="form">
    <h3>{{ title }}</h3>
    <p v-if="$slots.notice" class="notice"><slot name="notice" /></p>
    <slot />
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <Button size="lg" :disabled="!canSubmit" @click="emit('submit')">
      {{ submitting ? "処理中..." : submitLabel }}
    </Button>
  </div>
</template>

<style scoped>
.form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
h3 {
  margin: 0;
  color: inherit;
  font-size: 18px;
  font-weight: 900;
}
p {
  margin: 0;
}
.notice {
  padding: 10px 16px;
  border-radius: 14px;
  background: var(--gold-pale);
  font-size: 15px;
}
.error {
  color: var(--hot);
  font-weight: 700;
}
</style>
