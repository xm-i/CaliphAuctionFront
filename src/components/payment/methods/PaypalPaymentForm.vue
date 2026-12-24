<script setup lang="ts">
import { ref, computed } from "vue";
import FormField from "@/components/lamp/FormField.vue";
import Input from "@/components/ui/input/Input.vue";
import PaymentForm from "../PaymentForm.vue";
import { createPaypalDeposit, type DepositResponse } from "@/api/points";

interface Props {
  amount: number;
}
const props = defineProps<Props>();
const emit = defineEmits<{
  (e: "completed", deposit: DepositResponse): void;
}>();

const email = ref("");
const password = ref("");
const submitting = ref(false);
const error = ref<string | null>(null);

const canSubmit = computed(
  () => email.value && password.value && !submitting.value,
);

async function submit() {
  if (!canSubmit.value) return;
  submitting.value = true;
  error.value = null;
  try {
    // artificial pre-submit delay (2s)
    await new Promise((r) => setTimeout(r, 2000));
    const deposit = await createPaypalDeposit({
      loginId: email.value,
      password: password.value,
      amount: props.amount,
    });
    emit("completed", deposit);
  } catch (e: any) {
    error.value = "PayPal決済に失敗しました";
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <PaymentForm
    title="PayPal 決済"
    submit-label="PayPalで支払う"
    :can-submit="!!canSubmit"
    :submitting="submitting"
    :error="error"
    @submit="submit"
  >
    <template #notice>実在のID/パスワードを入力しないでください。</template>
    <FormField v-slot="{ field }" label="ログインID (メール)">
      <Input
        v-model="email"
        v-bind="field"
        type="text"
        placeholder="auction@example.com"
      />
    </FormField>
    <FormField v-slot="{ field }" label="パスワード">
      <Input
        v-model="password"
        v-bind="field"
        type="text"
        placeholder="password"
      />
    </FormField>
  </PaymentForm>
</template>
