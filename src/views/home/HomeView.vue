<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { AuctionStatus, searchAuctions } from "@/api/auction";
import PreRegisterModal from "@/components/PreRegisterModal.vue";
import CampaignCarpet from "@/components/home/CampaignCarpet.vue";
import CategoryBand from "@/components/home/CategoryBand.vue";
import LampFooter from "@/components/home/LampFooter.vue";
import LampHeader from "@/components/home/LampHeader.vue";
import LampScene from "@/components/home/LampScene.vue";
import LampSceneCompact from "@/components/home/LampSceneCompact.vue";
import LeadBand from "@/components/home/LeadBand.vue";
import RecentBids from "@/components/home/RecentBids.vue";
import { genieLine } from "@/components/home/genie";
import { useAuth } from "@/composables/useAuth";
import { useRealtimeAuctionItems } from "@/composables/useRealtimeAuctionItems";
import { useRecentBids } from "@/composables/useRecentBids";
import { useServerNow } from "@/composables/useServerNow";
import { usePointsBalanceStore } from "@/stores/pointsBalance";
import "@/components/home/lamp.css";

// ランプの口に1つ、けむりの上に9つ
const ITEM_COUNT = 10;
// 落札者を見せてから、つぎの商品へ進むまで
const ENDED_HOLD_MS = 6_000;
const RECENT_BID_COUNT = 6;
// 「いま入札した人」の最初の表示に使う商品の数
const RECENT_BID_SEEDS = 4;

const { isAuthenticated, user } = useAuth();
const pointsStore = usePointsBalanceStore();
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

// 自分が最高入札者だった商品で、ほかの人に抜かれたか
const overtaken = ref(false);
watch(
  () => [lead.value?.id, isLeadHighest.value] as const,
  ([id, highest], [oldId, wasHighest]) => {
    overtaken.value =
      id === oldId && !highest && (wasHighest || overtaken.value);
  },
);

const genie = computed(() =>
  genieLine({
    leadName: lead.value?.name ?? null,
    remainingSeconds: leadSeconds.value ?? 0,
    ended: leadEnded.value,
    isHighest: isLeadHighest.value,
    overtaken: overtaken.value,
  }),
);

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

const showPreRegister = ref(false);
function join() {
  showPreRegister.value = true;
}

const sceneProps = computed(() => ({
  lead: lead.value,
  leadSeconds: leadSeconds.value,
  leadEnded: leadEnded.value,
  queue: queue.value,
  now: now.value,
  guest: !isAuthenticated.value,
  genie: genie.value,
}));

// 登録ダイアログなど、画面の外側に出る部品にも配色を効かせる
onMounted(() => document.documentElement.classList.add("theme-lamp"));
onUnmounted(() => document.documentElement.classList.remove("theme-lamp"));
</script>

<template>
  <div class="lamp-home">
    <LampHeader @join="join" />
    <main>
      <component
        :is="isWide ? LampScene : LampSceneCompact"
        v-bind="sceneProps"
        @join="join"
        @refresh="refresh"
      >
        <template #band>
          <LeadBand
            v-if="lead"
            :key="lead.id"
            :lead="lead"
            :checking="(leadSeconds ?? 0) < 0"
            :is-highest="isLeadHighest"
            @join="join"
            @refresh="refresh"
          />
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
    </main>
    <LampFooter />
    <PreRegisterModal
      :open="showPreRegister"
      @update:open="showPreRegister = $event"
      @registered="pointsStore.updateBalanceFromApi()"
    />
  </div>
</template>

<style scoped>
.lamp-status {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 12px 24px;
  min-height: 148px;
  padding: 24px 16px;
  background: var(--ink);
  color: #fff;
  font-size: 20px;
  font-weight: 700;
}
.lamp-status button {
  min-height: 48px;
  padding: 4px 24px;
  border-radius: 24px;
  background: var(--gold);
  color: var(--ink);
  font-weight: 900;
}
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
