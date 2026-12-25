<script setup lang="ts">
import { computed } from "vue";
import type { SearchItemDto } from "@/api/auction";
import { soldTo } from "@/components/lamp/sold";
import { useAuth } from "@/composables/useAuth";
import { usePlaceBid } from "@/composables/usePlaceBid";

const props = defineProps<{
  item: SearchItemDto;
  loading: boolean;
}>();

const emit = defineEmits<{
  (e: "join"): void;
  (e: "refresh", id: number): void;
}>();

const { user } = useAuth();
const { state, nextAmount, place } = usePlaceBid(
  () => ({
    auctionItemId: props.item.id,
    currentPrice: props.item.currentPrice,
    bidIncrement: props.item.bidIncrement,
    bidPointCost: props.item.bidPointCost,
    highestBidUserId: props.item.currentHighestBidUserId,
    status: props.item.status,
    loading: props.loading,
  }),
  {
    onGuest: () => emit("join"),
    onFailed: () => emit("refresh", props.item.id),
  },
);

const winner = computed(
  () =>
    soldTo(props.item, user.value?.id === props.item.currentHighestBidUserId)
      ?.name ?? "入札なし",
);

const label = computed(
  () =>
    `${props.item.name}に${nextAmount.value.toLocaleString()}円で入札（${props.item.bidPointCost}ポイント使います）`,
);
</script>

<template>
  <span v-if="state === 'ended'" class="note"
    ><span class="winner">{{ winner }}</span></span
  >
  <span v-else-if="state === 'highest'" class="note">あなたが最高</span>
  <router-link
    v-else-if="state === 'insufficient'"
    to="/mypage/charge"
    class="note link"
    >ポイント不足</router-link
  >
  <button
    v-else
    type="button"
    :disabled="state === 'loading' || state === 'placing'"
    :aria-label="label"
    :title="label"
    @click="place"
  >
    <slot :next-amount="nextAmount">入札</slot>
  </button>
</template>

<style scoped>
button {
  align-self: flex-start;
  min-height: 44px;
  padding: 4px var(--bid-pad, 20px);
  border-radius: 22px;
  background: var(--ink);
  color: #fff;
  font-size: 15px;
  font-weight: 700;
  white-space: nowrap;
}
button:hover {
  background: var(--ink-hover);
}
button:disabled {
  opacity: 0.45;
}
.note {
  display: flex;
  align-items: center;
  min-height: 44px;
  font-size: 14px;
  font-weight: 700;
  white-space: nowrap;
}
.winner {
  overflow: hidden;
  text-overflow: ellipsis;
}
.link {
  text-decoration: underline;
}
</style>
