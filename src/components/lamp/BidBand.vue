<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import { AuctionStatus, type SearchItemDto } from "@/api/auction";
import { usePlaceBid } from "@/composables/usePlaceBid";

/**
 * 入札の帯。左に what、まんなかに価格、右に入札ボタン。
 * caption で価格の上の1行を、won で落札した人に出すボタンを差し替えられる
 */
const props = defineProps<{
  item: Pick<
    SearchItemDto,
    | "id"
    | "currentPrice"
    | "bidIncrement"
    | "bidPointCost"
    | "currentHighestBidUserId"
    | "currentHighestBidUserName"
    | "status"
  >;
  /** 最新の状態を確認している間は true */
  checking: boolean;
  isHighest: boolean;
  /** 入札が入ったら価格を光らせる */
  flash?: boolean;
}>();

const emit = defineEmits<{
  (e: "join"): void;
  (e: "placed"): void;
  (e: "refresh", id: number): void;
}>();

const { state, nextAmount, place } = usePlaceBid(
  () => ({
    auctionItemId: props.item.id,
    currentPrice: props.item.currentPrice,
    bidIncrement: props.item.bidIncrement,
    bidPointCost: props.item.bidPointCost,
    highestBidUserId: props.item.currentHighestBidUserId,
    status: props.item.status,
    loading: props.checking,
  }),
  {
    onGuest: () => emit("join"),
    onPlaced: () => emit("placed"),
    onFailed: () => emit("refresh", props.item.id),
  },
);

const ended = computed(() => state.value === "ended");

const flashing = ref(false);
let flashTimer: number | undefined;
watch(
  () => props.item.currentPrice,
  (price, old) => {
    if (!props.flash || price <= old) return;
    flashing.value = true;
    window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => (flashing.value = false), 700);
  },
);
onUnmounted(() => window.clearTimeout(flashTimer));
</script>

<template>
  <section class="band" aria-label="入札">
    <div class="inner">
      <div class="what"><slot name="what" :ended="ended" /></div>
      <div class="now">
        <span class="caption"
          ><slot name="caption" :ended="ended"
            ><template v-if="item.currentHighestBidUserName"
              >{{ ended ? "落札者" : "最高入札者" }}　{{
                isHighest ? "あなた" : `${item.currentHighestBidUserName} さん`
              }}</template
            ><template v-else>{{
              ended ? "入札がありませんでした" : "まだ入札がありません"
            }}</template></slot
          ></span
        >
        <span class="price" :class="{ flashing }" aria-live="polite"
          >{{ item.currentPrice.toLocaleString()
          }}<span class="yen">円</span></span
        >
      </div>
      <span v-if="item.status === AuctionStatus.Preparing" class="action"
        >準備中です</span
      >
      <slot v-else-if="ended && isHighest" name="won" />
      <span v-else-if="ended" class="action">終了しました</span>
      <span v-else-if="state === 'highest'" class="action"
        >最高入札者はあなたです</span
      >
      <router-link
        v-else-if="state === 'insufficient'"
        to="/mypage/charge"
        class="action gold"
        >ポイントを買い足す<span class="cost"
          >入札には{{ item.bidPointCost }}ポイント必要です</span
        ></router-link
      >
      <button
        v-else
        type="button"
        class="action gold"
        :disabled="state === 'loading' || state === 'placing'"
        @click="place"
      >
        {{ nextAmount.toLocaleString() }}円で入札する<span class="cost"
          >{{ item.bidPointCost }}ポイント使います</span
        >
      </button>
    </div>
  </section>
</template>

<style scoped>
.band {
  position: relative;
  --focus: #fff;
  padding: var(--band-pad) clamp(16px, 2.4vw, 32px);
  background: var(--ink);
  color: #fff;
}
.inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 18px 44px;
  max-width: 1296px;
  margin: 0 auto;
}
.what,
.now {
  display: flex;
  flex-direction: column;
  min-width: 0;
}
.what {
  flex: 1 1 260px;
  justify-content: center;
  /* 商品名が2行になっても帯の高さを変えない */
  min-height: 108px;
}
.now {
  flex: 1 1 260px;
}
.caption,
.what :slotted(.caption) {
  font-size: 15px;
}
.what :slotted(.name) {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: clamp(24px, 2.4vw, 32px);
  font-weight: 900;
  line-height: 1.3;
}
.what :slotted(a.name:hover) {
  text-decoration: underline;
}
.price {
  font-size: 56px;
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -0.03em;
}
.price.flashing {
  color: var(--gold);
}
.yen {
  font-size: 24px;
}
.action,
.inner > :slotted(.action) {
  flex: 1 1 320px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 80px;
  padding: 8px 24px;
  border-radius: 40px;
  font-size: 22px;
  font-weight: 900;
  line-height: 1.35;
}
.gold,
.inner > :slotted(.gold) {
  background: var(--gold);
  color: var(--ink);
  font-size: 24px;
}
.gold:hover,
.inner > :slotted(.gold:hover) {
  background: var(--gold-hover);
}
.gold:disabled {
  opacity: 0.55;
}
.cost {
  font-size: 15px;
  font-weight: 700;
}
@media (max-width: 699px) {
  .band {
    padding-block: 16px;
  }
  .inner {
    gap: 10px;
  }
  .what,
  .now,
  .action {
    flex-basis: 100%;
  }
  .what {
    min-height: 0;
  }
  .price {
    font-size: 48px;
  }
  .action,
  .inner > :slotted(.action) {
    min-height: 64px;
  }
}
</style>
