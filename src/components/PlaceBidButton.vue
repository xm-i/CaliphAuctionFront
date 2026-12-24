<script setup lang="ts">
import { Button } from "@/components/ui/button";
import { ref } from "vue";
import type { AuctionStatus } from "@/api/auction";
import { usePlaceBid } from "@/composables/usePlaceBid";
import { usePointsBalanceStore } from "@/stores/pointsBalance";
import PreRegisterModal from "@/components/PreRegisterModal.vue";

const props = defineProps<{
  auctionItemId: number;
  currentPrice: number;
  bidIncrement: number;
  bidPointCost: number;
  disabled?: boolean;
  highestBidUserId: number | null;
  loading: boolean;
  status: AuctionStatus;
}>();

const emit = defineEmits<{
  (e: "placed"): void;
  (e: "error", message: string): void;
  (e: "onBeaforeClick"): void;
  (e: "onError"): void;
}>();

const showPreRegister = ref(false);
const pointsBalanceStore = usePointsBalanceStore();

const { state, insufficientBalance, place } = usePlaceBid(() => props, {
  onGuest: () => (showPreRegister.value = true),
  onBefore: () => emit("onBeaforeClick"),
  onPlaced: () => emit("placed"),
  onFailed: () => {
    emit("error", "入札に失敗しました");
    emit("onError");
  },
});
</script>

<template>
  <div class="flex flex-col items-center gap-2">
    <Button v-if="state === 'ended'" size="lg" disabled> 終了 </Button>
    <Button v-else-if="state === 'loading'" size="lg" disabled> 更新中 </Button>
    <Button
      v-else-if="state === 'guest'"
      size="lg"
      :disabled="disabled"
      @click="place"
    >
      入札
    </Button>
    <Button v-else-if="state === 'highest'" size="lg" disabled>
      最高入札者です
    </Button>
    <Button v-else-if="state === 'placing'" size="lg" disabled>
      処理中...
    </Button>
    <Button
      v-else-if="state === 'insufficient'"
      size="lg"
      disabled
      variant="secondary"
    >
      残高不足 (必要: 🪙{{ bidPointCost.toLocaleString() }})
    </Button>
    <Button v-else size="lg" :disabled="disabled" @click="place">
      +¥{{ bidIncrement.toLocaleString() }}で入札 <br />(🪙{{
        bidPointCost.toLocaleString()
      }}消費)
    </Button>
    <p
      v-if="insufficientBalance"
      class="text-xs text-destructive flex items-center gap-1"
    >
      残高: 🪙{{ pointsBalanceStore.balance?.toLocaleString() }} / 必要: 🪙{{
        bidPointCost.toLocaleString()
      }}
    </p>
    <PreRegisterModal
      :open="showPreRegister"
      @update:open="showPreRegister = $event"
      @registered="pointsBalanceStore.updateBalanceFromApi()"
    />
  </div>
</template>
