<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { AuctionStatus } from "@/api/auction";
import BidHistory from "@/components/auction/BidHistory.vue";
import ItemDetails from "@/components/auction/ItemDetails.vue";
import ItemScene from "@/components/auction/ItemScene.vue";
import BidBand from "@/components/lamp/BidBand.vue";
import LampLayout from "@/components/lamp/LampLayout.vue";
import { genieLine, type GenieLine } from "@/components/lamp/genie";
import { useAuctionDetail } from "@/composables/useAuctionDetail";
import { useAuth } from "@/composables/useAuth";
import { useHeader } from "@/composables/useHeader";
import { useOvertaken } from "@/composables/useOvertaken";
import { usePageTitle } from "@/composables/usePageTitle";
import { useServerNow } from "@/composables/useServerNow";
import { toCdnUrl } from "@/lib/cdn";

// 吸い込まれた商品が、またランプから出てくるまで
const IN_LAMP_MS = 3_000;

const props = defineProps<{ id: string }>();

const { user } = useAuth();
const isWide = useMediaQuery("(min-width: 1000px)");
const now = useServerNow();

const { item, loading, error, load, refresh } = useAuctionDetail(
  Number(props.id),
);

const { setTitle } = usePageTitle();
watch(
  () => item.value?.name,
  (name) => setTitle(name),
);
useHeader(() => {
  if (!item.value) return {};
  return {
    title: item.value.name,
    description: (item.value.description || "")
      .replace(/\s+/g, " ")
      .slice(0, 120)
      .trim(),
    image:
      typeof item.value.imageUrl === "string"
        ? toCdnUrl(item.value.imageUrl)
        : undefined,
    url: `${window.location.origin}/auction/${item.value.id}`,
  };
});

const seconds = computed(() =>
  item.value
    ? Math.floor((new Date(item.value.endTime).getTime() - now.value) / 1000)
    : null,
);
const ended = computed(() => item.value?.status === AuctionStatus.Ended);
const isHighest = computed(
  () =>
    user.value?.id != null &&
    user.value.id === item.value?.currentHighestBidUserId,
);
const overtaken = useOvertaken(
  () => item.value?.id,
  () => isHighest.value,
);

// 見ている間に終了したら、ランプに吸い込む
const inLamp = ref(false);
let lampTimer: number | undefined;
watch(
  () => item.value?.status,
  (status, old) => {
    if (status !== AuctionStatus.Ended || old !== AuctionStatus.Active) return;
    inLamp.value = true;
    lampTimer = window.setTimeout(() => (inLamp.value = false), IN_LAMP_MS);
  },
);
onUnmounted(() => window.clearTimeout(lampTimer));

// 残り時間がなくなったら、終了したのか延長されたのかを確かめる
let checkedEndTime = 0;
watch(now, (ms) => {
  if (!item.value || item.value.status !== AuctionStatus.Active) return;
  const end = new Date(item.value.endTime).getTime();
  if (ms - end < 1000 || checkedEndTime === end) return;
  checkedEndTime = end;
  void refresh();
});

const genie = computed<GenieLine>(() => {
  if (!item.value) return { mood: "normal", lines: [] };
  if (ended.value && !inLamp.value && !isHighest.value) {
    return { mood: "normal", lines: ["この商品は", "もう終わったよ"] };
  }
  return genieLine(
    {
      remainingSeconds: seconds.value ?? 0,
      ended: ended.value,
      isHighest: isHighest.value,
      overtaken: overtaken.value,
    },
    ["0秒になったら、", "ランプのなかだよ"],
  );
});

const savingsPercent = computed(() => {
  if (!item.value || item.value.originalPrice <= 0) return 0;
  const { originalPrice, currentPrice } = item.value;
  return Math.max(
    0,
    Math.floor(((originalPrice - currentPrice) / originalPrice) * 100),
  );
});
</script>

<template>
  <LampLayout v-slot="{ join }">
    <ItemScene
      :item="item"
      :seconds="item?.status === AuctionStatus.Preparing ? null : seconds"
      :ended="ended"
      :in-lamp="inLamp"
      :genie="genie"
      :wide="isWide"
    />
    <template v-if="item">
      <BidBand
        :item="item"
        :checking="(seconds ?? 0) < 0"
        :is-highest="isHighest"
        flash
        class="item-band"
        @join="join"
        @placed="refresh"
        @refresh="refresh"
      >
        <template #what>
          <span class="caption">{{ ended ? "落札者" : "最高入札者" }}</span>
          <span v-if="item.currentHighestBidUserName" class="name">{{
            isHighest ? "あなた" : `${item.currentHighestBidUserName} さん`
          }}</span>
          <span v-else class="name">{{
            ended ? "いませんでした" : "まだいません"
          }}</span>
        </template>
        <template #caption>
          <template v-if="savingsPercent > 0"
            >元値{{ item.originalPrice.toLocaleString() }}円から{{
              savingsPercent
            }}%OFF</template
          >
          <template v-else>{{ ended ? "落札価格" : "いまの価格" }}</template>
        </template>
        <template #won>
          <router-link
            :to="{ name: 'auction-purchase', params: { id: item.id } }"
            class="action gold"
            >購入手続きへ進む</router-link
          >
        </template>
      </BidBand>
      <section class="item-body">
        <div class="item-body-inner">
          <ItemDetails class="item-details" :item="item" />
          <BidHistory
            class="item-history"
            :bids="item.bidHistories"
            :count="item.bidCount"
            :now="now"
          />
        </div>
      </section>
    </template>
    <div v-else class="lamp-status">
      <template v-if="loading">読み込み中…</template>
      <template v-else-if="error === 'missing'"
        >商品が見つかりませんでした<router-link to="/search"
          >開催中の商品を見る</router-link
        ></template
      >
      <template v-else
        >取得に失敗しました<button type="button" @click="load">
          もう一度読み込む
        </button></template
      >
    </div>
  </LampLayout>
</template>

<style scoped>
.item-body {
  padding: 52px clamp(16px, 2.4vw, 32px) 60px;
  background: #fff;
}
.item-body-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 44px 72px;
  max-width: 1296px;
  margin: 0 auto;
}
.item-details {
  flex: 1.15 1 440px;
  min-width: 0;
}
.item-history {
  flex: 1 1 400px;
  min-width: 0;
}
@media (min-width: 700px) {
  .item-band :deep(.what),
  .item-band :deep(.now) {
    flex-basis: 220px;
  }
}
@media (max-width: 699px) {
  .item-body {
    padding-block: 32px 44px;
  }
  .item-details,
  .item-history {
    flex: 1 1 100%;
  }
  /* 入札ボタンまで1画面に収まるように、入札者と価格を横に並べる */
  .item-band :deep(.what) {
    flex: 1 1 0;
    justify-content: flex-start;
  }
  .item-band :deep(.now) {
    flex: none;
  }
  .item-band .name {
    font-size: 20px;
  }
}
</style>
