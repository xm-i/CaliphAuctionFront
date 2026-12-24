<script setup lang="ts">
import { computed, useId } from "vue";
import Label from "@/components/ui/label/Label.vue";

/** 項目名、入力欄、エラーのひとまとまり。入力欄には field を v-bind で渡す */
const props = defineProps<{ label: string; error?: string | null }>();

const id = useId();
const field = computed(() => ({
  id,
  "aria-invalid": !!props.error,
  "aria-describedby": props.error ? `${id}-error` : undefined,
}));
</script>

<template>
  <div class="form-field">
    <Label :for="id">{{ label }}</Label>
    <slot :field="field" />
    <p v-if="error" :id="`${id}-error`" class="error">{{ error }}</p>
  </div>
</template>

<style scoped>
.form-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}
.error {
  margin: 0;
  color: var(--hot);
  font-size: 15px;
  font-weight: 700;
}
</style>
