<script setup lang="ts">
import { ref, watch } from "vue";
import { Button } from "@/components/ui/button";
import type { DepositResponse } from "@/api/points";
import PaypalPaymentForm from "./methods/PaypalPaymentForm.vue";
import CreditCardPaymentForm from "./methods/CreditCardPaymentForm.vue";
import BankTransferPaymentForm from "./methods/BankTransferPaymentForm.vue";

interface Props {
  amount: number; // 支払い金額
  open: boolean;
}
const props = withDefaults(defineProps<Props>(), {});
const emit = defineEmits<{
  (e: "close"): void;
  (e: "completed", deposit: DepositResponse): void;
}>();

// UIステップ: method選択 or 各種フォーム
const step = ref<"select" | "paypal" | "card" | "bank">("select");

watch(
  () => props.open,
  (o) => {
    if (!o) {
      // Reset state when closed
      step.value = "select";
    }
  },
);

function backToSelect() {
  step.value = "select";
}
function handleCompleted(deposit: DepositResponse) {
  emit("completed", deposit);
}
</script>

<template>
  <teleport to="body">
    <div v-if="open" class="payment">
      <div class="backdrop" @click="emit('close')" />
      <div
        class="panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-title"
      >
        <div class="head">
          <h2 id="payment-title" class="lamp-h2">決済方法の選択</h2>
          <Button
            v-if="step === 'select'"
            variant="link"
            size="sm"
            class="px-0"
            @click="emit('close')"
            >閉じる</Button
          >
          <Button
            v-else
            variant="link"
            size="sm"
            class="px-0"
            @click="backToSelect"
            >戻る</Button
          >
        </div>
        <slot />

        <div v-if="step === 'select'" class="methods">
          <p>支払い方法を選択してください</p>
          <Button variant="outline" @click="step = 'paypal'">PayPal</Button>
          <Button variant="outline" @click="step = 'card'"
            >クレジットカード</Button
          >
          <Button variant="outline" @click="step = 'bank'">銀行振込</Button>
        </div>
        <PaypalPaymentForm
          v-else-if="step === 'paypal'"
          :amount="amount"
          @completed="handleCompleted"
        />
        <CreditCardPaymentForm
          v-else-if="step === 'card'"
          :amount="amount"
          @completed="handleCompleted"
        />
        <BankTransferPaymentForm
          v-else-if="step === 'bank'"
          :amount="amount"
          @completed="handleCompleted"
        />
      </div>
    </div>
  </teleport>
</template>

<style scoped>
.payment {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
}
.backdrop {
  position: absolute;
  inset: 0;
  background: rgb(23 48 43 / 0.75);
}
.panel {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 100%;
  max-width: 520px;
  max-height: 100%;
  padding: 24px 28px 28px;
  overflow-y: auto;
  border-radius: 26px;
  background: #fff;
  animation: appear 0.2s ease;
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.head .lamp-h2 {
  margin: 0;
}
.methods {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.methods p {
  margin: 0;
  font-weight: 700;
}
@media (max-width: 699px) {
  .panel {
    padding: 18px 18px 22px;
  }
}
@keyframes appear {
  from {
    opacity: 0;
    transform: scale(0.95);
  }
}
</style>
