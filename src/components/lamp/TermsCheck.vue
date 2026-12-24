<script setup lang="ts">
import { useId } from "vue";

/** 利用規約への同意のチェック */
defineOptions({ inheritAttrs: false });
defineProps<{ error?: string; disabled?: boolean }>();
const checked = defineModel<boolean | undefined>({ required: true });
const id = useId();
</script>

<template>
  <div>
    <div class="terms">
      <input
        :id="id"
        v-model="checked"
        v-bind="$attrs"
        type="checkbox"
        :disabled="disabled"
        :aria-invalid="!!error"
        :aria-describedby="error ? `${id}-error` : undefined"
      />
      <label :for="id"
        ><router-link to="/about/terms" target="_blank">利用規約</router-link
        >を読み、内容に同意します</label
      >
    </div>
    <p v-if="error" :id="`${id}-error`" class="error">{{ error }}</p>
  </div>
</template>

<style scoped>
.terms {
  display: flex;
  align-items: center;
  gap: 10px;
}
input {
  flex: none;
  width: 24px;
  height: 24px;
  accent-color: var(--ink);
}
label {
  flex: 1;
  padding: 9px 0;
  line-height: 1.6;
}
a {
  font-weight: 700;
  text-decoration: underline;
}
.error {
  margin: 0;
  color: var(--hot);
  font-size: 15px;
  font-weight: 700;
}
</style>
