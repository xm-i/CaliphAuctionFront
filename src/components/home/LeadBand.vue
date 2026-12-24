<script setup lang="ts">
import type { SearchItemDto } from "@/api/auction";
import { usePlaceBid } from "@/composables/usePlaceBid";

const props = defineProps<{
  lead: SearchItemDto;
  /** 最新の状態を確認している間は true */
  checking: boolean;
  isHighest: boolean;
}>();

const emit = defineEmits<{
  (e: "join"): void;
  (e: "refresh", id: number): void;
}>();

const { state, nextAmount, place } = usePlaceBid(
  () => ({
    auctionItemId: props.lead.id,
    currentPrice: props.lead.currentPrice,
    bidIncrement: props.lead.bidIncrement,
    bidPointCost: props.lead.bidPointCost,
    highestBidUserId: props.lead.currentHighestBidUserId,
    status: props.lead.status,
    loading: props.checking,
  }),
  {
    onGuest: () => emit("join"),
    onFailed: () => emit("refresh", props.lead.id),
  },
);
</script>

<template>
  <section class="band" aria-label="つぎに終わる商品">
    <div class="inner">
      <div class="what">
        <span class="caption">{{
          state === "ended" ? "吸い込まれたのは" : "つぎに吸い込まれるのは"
        }}</span>
        <router-link :to="`/auction/${lead.id}`" class="name">{{
          lead.name
        }}</router-link>
      </div>
      <div class="now">
        <span class="caption">
          <template v-if="lead.currentHighestBidUserName"
            >{{ state === "ended" ? "落札者" : "最高入札者" }}　{{
              isHighest ? "あなた" : `${lead.currentHighestBidUserName} さん`
            }}</template
          >
          <template v-else>まだ入札がありません</template>
        </span>
        <span class="price"
          >{{ lead.currentPrice.toLocaleString()
          }}<span class="yen">円</span></span
        >
      </div>
      <router-link
        v-if="state === 'ended' && isHighest"
        :to="`/auction/${lead.id}`"
        class="action gold"
        >落札した商品を見る</router-link
      >
      <span v-else-if="state === 'ended'" class="action">終了しました</span>
      <span v-else-if="state === 'highest'" class="action"
        >最高入札者はあなたです</span
      >
      <router-link
        v-else-if="state === 'insufficient'"
        to="/mypage/charge"
        class="action gold"
        >ポイントを買い足す<span class="cost"
          >入札には{{ lead.bidPointCost }}ポイント必要です</span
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
          >{{ lead.bidPointCost }}ポイント使います</span
        >
      </button>
    </div>
  </section>
</template>

<style scoped>
.band {
  position: relative;
  padding: 30px clamp(16px, 2.4vw, 32px) 34px;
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
  flex: 1 1 300px;
  justify-content: center;
  /* 商品名が2行になっても帯の高さを変えない */
  min-height: 108px;
}
.now {
  flex: 1 1 260px;
}
.caption {
  font-size: 15px;
}
.name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  font-size: clamp(24px, 2.4vw, 32px);
  font-weight: 900;
  line-height: 1.3;
}
.name:hover {
  text-decoration: underline;
}
.price {
  font-size: 56px;
  font-weight: 900;
  line-height: 1.1;
  letter-spacing: -0.03em;
}
.yen {
  font-size: 24px;
}
.action {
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
.gold {
  background: var(--gold);
  color: var(--ink);
  font-size: 24px;
}
.gold:hover {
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
    padding-block: 20px 22px;
  }
  .inner {
    gap: 12px;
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
  .action {
    min-height: 72px;
  }
}
</style>
