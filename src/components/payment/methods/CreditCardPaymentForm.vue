<script setup lang="ts">
import { ref, computed } from "vue";
import FormField from "@/components/lamp/FormField.vue";
import Input from "@/components/ui/input/Input.vue";
import PaymentForm from "../PaymentForm.vue";
import { createCreditCardDeposit, type DepositResponse } from "@/api/points";

interface Props {
  amount: number;
}
const props = defineProps<Props>();
const emit = defineEmits<{
  (e: "completed", deposit: DepositResponse): void;
}>();

const cardNumber = ref("");
const cardHolder = ref("");
const expiryMonth = ref("");
const expiryYear = ref("");
const cvv = ref("");
const submitting = ref(false);
const error = ref<string | null>(null);

const canSubmit = computed(
  () =>
    cardNumber.value.length >= 8 &&
    cardHolder.value &&
    expiryMonth.value &&
    expiryYear.value &&
    cvv.value &&
    !submitting.value,
);

async function submit() {
  if (!canSubmit.value) return;
  submitting.value = true;
  error.value = null;
  try {
    // artificial pre-submit delay (2s)
    await new Promise((r) => setTimeout(r, 2000));
    const deposit = await createCreditCardDeposit({
      cardNumber: cardNumber.value,
      cardHolder: cardHolder.value,
      expiryMonth: expiryMonth.value,
      expiryYear: expiryYear.value,
      cvv: cvv.value,
      amount: props.amount,
    });
    emit("completed", deposit);
  } catch (e: any) {
    error.value = "カード決済に失敗しました";
  } finally {
    submitting.value = false;
  }
}
</script>

<template>
  <PaymentForm
    title="クレジットカード決済"
    submit-label="カードで支払う"
    :can-submit="!!canSubmit"
    :submitting="submitting"
    :error="error"
    @submit="submit"
  >
    <template #notice
      >有効なカード番号は入力できません。存在しないカード番号を入力してください。</template
    >
    <FormField
      v-slot="{ field }"
      label="カード番号"
      :error="cardNumber && cardNumber.length <= 12 ? '桁数不足' : null"
    >
      <Input
        v-model="cardNumber"
        v-bind="field"
        type="text"
        inputmode="numeric"
        autocomplete="cc-number"
        placeholder="4242 4242 4242 4242"
      />
    </FormField>
    <FormField v-slot="{ field }" label="名義">
      <Input
        v-model="cardHolder"
        v-bind="field"
        type="text"
        placeholder="AKINA NAKAMORI"
      />
    </FormField>
    <div class="expiry">
      <FormField v-slot="{ field }" label="月">
        <Input
          v-model="expiryMonth"
          v-bind="field"
          type="text"
          placeholder="10"
        />
      </FormField>
      <FormField v-slot="{ field }" label="年(YY)">
        <Input
          v-model="expiryYear"
          v-bind="field"
          type="text"
          placeholder="27"
        />
      </FormField>
      <FormField v-slot="{ field }" label="CVV">
        <Input v-model="cvv" v-bind="field" type="text" placeholder="123" />
      </FormField>
    </div>
  </PaymentForm>
</template>

<style scoped>
.expiry {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 12px;
}
</style>
