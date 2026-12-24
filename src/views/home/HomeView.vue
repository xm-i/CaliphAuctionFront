<script lang="ts" setup>
import { computed, watch } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { AuctionStatus, searchAuctions } from "@/api/auction";
import CampaignCarpet from "@/components/home/CampaignCarpet.vue";
import CategoryBand from "@/components/home/CategoryBand.vue";
import LampScene from "@/components/home/LampScene.vue";
import LampSceneCompact from "@/components/home/LampSceneCompact.vue";
import RecentBids from "@/components/home/RecentBids.vue";
import BidBand from "@/components/lamp/BidBand.vue";
import LampLayout from "@/components/lamp/LampLayout.vue";
import { genieLine, type GenieLine } from "@/components/lamp/genie";
import { useAuth } from "@/composables/useAuth";
import { useOvertaken } from "@/composables/useOvertaken";
import { useRealtimeAuctionItems } from "@/composables/useRealtimeAuctionItems";
import { useRecentBids } from "@/composables/useRecentBids";
import { useServerNow } from "@/composables/useServerNow";

// ランプの口に1つ、けむりの上に9つ
const ITEM_COUNT = 10;
// 落札者を見せてから、つぎの商品へ進むまで
const ENDED_HOLD_MS = 6_000;
const RECENT_BID_COUNT = 6;
// 「いま入札した人」の最初の表示に使う商品の数
const RECENT_BID_SEEDS = 4;

const { isAuthenticated, user } = useAuth();
const isWide = useMediaQuery("(min-width: 1200px)");
const now = useServerNow();

const { items, loading, error, reloadAll, refreshItem } =
  useRealtimeAuctionItems({
    fetchFn: () => searchAuctions({ limit: ITEM_COUNT }),
    maxCount: () => ITEM_COUNT,
    removalDelayMs: ENDED_HOLD_MS,
    sortByEndTime: true,
  });
const { bids, seed } = useRecentBids(items, RECENT_BID_COUNT);

const lead = computed(() => items.value[0] ?? null);
const queue = computed(() => items.value.slice(1));

const leadSeconds = computed(() =>
  lead.value
    ? Math.floor((lead.value.endTime.getTime() - now.value) / 1000)
    : null,
);
const leadEnded = computed(() => lead.value?.status === AuctionStatus.Ended);
const isLeadHighest = computed(
  () =>
    user.value?.id != null &&
    user.value.id === lead.value?.currentHighestBidUserId,
);

const overtaken = useOvertaken(
  () => lead.value?.id,
  () => isLeadHighest.value,
);

const genie = computed<GenieLine>(() => {
  if (!lead.value) {
    return { mood: "normal", lines: ["つぎの商品を", "準備しているよ"] };
  }
  return genieLine(
    {
      remainingSeconds: leadSeconds.value ?? 0,
      ended: leadEnded.value,
      isHighest: isLeadHighest.value,
      overtaken: overtaken.value,
    },
    ["つぎは", lead.value.name, "を吸い込むよ"],
  );
});

// 残り時間がなくなった商品は、終了したのか延長されたのかを確かめる
const checkedEndTimes = new Map<number, number>();
watch(now, (ms) => {
  for (const item of items.value) {
    const end = item.endTime.getTime();
    if (item.status === AuctionStatus.Ended || ms - end < 1000) continue;
    if (checkedEndTimes.get(item.id) === end) continue;
    checkedEndTimes.set(item.id, end);
    void refresh(item.id);
  }
});

async function refresh(id: number) {
  try {
    await refreshItem(id);
  } catch {
    // 失敗の通知は API クライアントが出す
  }
}

let seeded = false;
watch(
  () => items.value.length,
  (length) => {
    if (seeded || length === 0) return;
    seeded = true;
    void seed(items.value.slice(0, RECENT_BID_SEEDS));
  },
);

const sceneProps = computed(() => ({
  lead: lead.value,
  leadSeconds: leadSeconds.value,
  leadEnded: leadEnded.value,
  queue: queue.value,
  now: now.value,
  guest: !isAuthenticated.value,
  genie: genie.value,
}));
</script>

<template>
  <LampLayout v-slot="{ join }">
    <component
      :is="isWide ? LampScene : LampSceneCompact"
      v-bind="sceneProps"
      @join="join"
      @refresh="refresh"
    >
      <template #band>
        <BidBand
          v-if="lead"
          :key="lead.id"
          :item="lead"
          :checking="(leadSeconds ?? 0) < 0"
          :is-highest="isLeadHighest"
          @join="join"
          @refresh="refresh"
        >
          <template #what="{ ended }">
            <span class="caption">{{
              ended ? "吸い込まれたのは" : "つぎに吸い込まれるのは"
            }}</span>
            <router-link :to="`/auction/${lead.id}`" class="name">{{
              lead.name
            }}</router-link>
          </template>
          <template #won>
            <router-link :to="`/auction/${lead.id}`" class="action gold"
              >落札した商品を見る</router-link
            >
          </template>
        </BidBand>
        <div v-else class="lamp-status">
          <template v-if="error">
            {{ error }}
            <button type="button" @click="reloadAll">もう一度読み込む</button>
          </template>
          <template v-else-if="loading">読み込み中…</template>
          <template v-else>現在出品されている商品はありません</template>
        </div>
      </template>
    </component>
    <CategoryBand />
    <section class="lamp-live">
      <div class="lamp-live-inner">
        <CampaignCarpet
          class="live-campaign"
          :guest="!isAuthenticated"
          @join="join"
        />
        <RecentBids class="live-bids" :bids="bids" :now="now" />
      </div>
    </section>
  </LampLayout>
</template>

<style scoped>
.lamp-live {
  padding: 52px clamp(16px, 2.4vw, 32px) 60px;
  background: #fff;
}
.lamp-live-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 44px 72px;
  max-width: 1296px;
  margin: 0 auto;
}
.live-campaign {
  flex: 1 1 400px;
  min-width: 0;
}
.live-bids {
  flex: 1.25 1 480px;
  min-width: 0;
}
@media (max-width: 699px) {
  .lamp-live {
    padding-block: 32px 44px;
  }
  .live-campaign,
  .live-bids {
    flex: 1 1 100%;
  }
}
</style>
