<script setup lang="ts">
import { ref, onBeforeUnmount, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import BusyOverlay from "@/components/lamp/BusyOverlay.vue";
import PageHead from "@/components/lamp/PageHead.vue";
import { useAuth } from "@/composables/useAuth";
import {
  getMeSummary,
  NotificationDto,
  getWonItems,
  getBiddingItems,
} from "@/api/me";
import type { SearchItemDto } from "@/api/auction";
import AuctionItemRealtimeGrid from "@/components/AuctionItemRealtimeGrid.vue";
import WonItemMiniCard from "@/components/WonItemMiniCard.vue";
import { shortDateTime } from "@/lib/timeText";
import { usePointsBalanceStore } from "@/stores/pointsBalance";

// Stores & Auth
const { user, ensureUserLoaded, logout } = useAuth();
const pointsBalanceStore = usePointsBalanceStore();

// State
const news = ref<NotificationDto[]>([]);
const totalSpent = ref<number>(0);
const points = ref<number>(0);
const summaryLoaded = ref(false);
const loadingSummary = ref<boolean>(false);
const loadingNotifications = ref<boolean>(false);
const errorSummary = ref<string | null>(null);
const errorNotifications = ref<string | null>(null);

const wonItems = ref<SearchItemDto[]>([]);
const loadingWon = ref(false);
const itemsError = ref<string | null>(null);

// Goal / progress
const spendingGoal = 200000;
const spendingProgress = computed(() => {
  if (!spendingGoal) return 0;
  return Math.min(totalSpent.value / spendingGoal, 1);
});
const spendingProgressPercent = computed(() =>
  Math.round(spendingProgress.value * 100),
);

// Notifications helpers
const unreadCount = computed(() => news.value.filter((n) => !n.isRead).length);

// Popup overlay state
const router = useRouter();
const overlayActive = ref(false);
let pollId: number | null = null;

const clearPolling = () => {
  if (pollId != null) {
    window.clearInterval(pollId);
    pollId = null;
  }
};

onBeforeUnmount(() => clearPolling());

// Summary & notifications
const fetchSummary = async () => {
  loadingSummary.value = true;
  errorSummary.value = null;
  try {
    const data = await getMeSummary();
    points.value = data.pointBalance;
    totalSpent.value = data.totalSpentAmount;
    pointsBalanceStore.setBalance(data.pointBalance);
    summaryLoaded.value = true;
  } catch (e) {
    errorSummary.value = "サマリー取得に失敗しました";
  } finally {
    loadingSummary.value = false;
  }
};

const fetchNotifications = async () => {
  loadingNotifications.value = true;
  errorNotifications.value = null;
  try {
    const data = await getMeSummary();
    news.value = data.notifications;
  } catch (e) {
    errorNotifications.value = "新着情報の取得に失敗しました";
  } finally {
    loadingNotifications.value = false;
  }
};

const refreshAll = () => {
  fetchSummary();
  fetchNotifications();
  fetchWonItems();
};

const fetchWonItems = async () => {
  loadingWon.value = true;
  itemsError.value = null;
  try {
    const won = await getWonItems(6);
    wonItems.value = won.items;
  } catch {
    itemsError.value = "落札商品取得に失敗しました";
  } finally {
    loadingWon.value = false;
  }
};

const fetchBiddingItems = async () => {
  return await getBiddingItems(6);
};

onMounted(() => {
  ensureUserLoaded?.();
  refreshAll();
});

const openChargeWindow = () => {
  const width = 600;
  const height = 900;
  const dualLeft = window.screenLeft ?? window.screenX ?? 0;
  const dualTop = window.screenTop ?? window.screenY ?? 0;
  const screenW =
    window.innerWidth ?? document.documentElement.clientWidth ?? screen.width;
  const screenH =
    window.innerHeight ??
    document.documentElement.clientHeight ??
    screen.height;
  const left = dualLeft + (screenW - width) / 2;
  const top = dualTop + (screenH - height) / 2;
  const features = `width=${width},height=${height},left=${left},top=${top},resizable=yes,scrollbars=yes`;
  const win = window.open("/mypage/charge", "chargePointsWindow", features);
  if (!win) {
    router.push({ name: "mypage-charge" });
  } else {
    win.focus();
    overlayActive.value = true;
    clearPolling();
    pollId = window.setInterval(() => {
      if (win.closed) {
        overlayActive.value = false;
        clearPolling();
        refreshAll();
      }
    }, 200);
  }
};

function onLogout() {
  logout();
  router.push({ name: "home" });
}
</script>

<template>
  <BusyOverlay
    v-if="overlayActive"
    title="ポイント購入ウィンドウを操作してください"
  >
    閉じると自動で操作可能になります…
  </BusyOverlay>
  <PageHead title="マイページ">
    <template #beside>
      <p v-if="user" class="user">{{ user.username }} さん</p>
    </template>
    <p>アカウントの状態とアクティビティを確認できます。</p>
    <nav class="links" aria-label="マイページのメニュー">
      <router-link :to="{ name: 'mypage-bidding' }" class="lamp-link"
        >入札中一覧</router-link
      >
      <router-link :to="{ name: 'mypage-won' }" class="lamp-link"
        >落札一覧</router-link
      >
      <router-link :to="{ name: 'search' }" class="lamp-link"
        >商品検索</router-link
      >
      <AlertDialog>
        <AlertDialogTrigger class="lamp-link">ログアウト</AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>ログアウト確認</AlertDialogTitle>
            <AlertDialogDescription>
              ログアウトしますが、よろしいですか。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>キャンセル</AlertDialogCancel>
            <AlertDialogAction @click="onLogout">ログアウト</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </nav>
  </PageHead>

  <section class="summary" aria-label="ポイントと利用状況">
    <div class="lamp-inner summary-inner">
      <div class="figure">
        <span>所持ポイント</span>
        <span class="number"
          >{{ summaryLoaded ? points.toLocaleString() : "－"
          }}<span class="unit">ポイント</span></span
        >
      </div>
      <div class="figure">
        <span>利用金額合計</span>
        <span class="number"
          >{{ summaryLoaded ? totalSpent.toLocaleString() : "－"
          }}<span class="unit">円</span></span
        >
        <div class="goal">
          <span>次の特典まで</span>
          <span class="bar"
            ><span :style="{ width: spendingProgressPercent + '%' }"></span
          ></span>
          <span>{{ spendingProgressPercent }}%</span>
        </div>
      </div>
      <Button size="lg" class="charge" @click="openChargeWindow"
        >ポイント購入</Button
      >
      <p v-if="errorSummary" class="summary-error" role="alert">
        {{ errorSummary }}
      </p>
    </div>
  </section>

  <section class="lamp-section">
    <div class="lamp-inner columns">
      <div class="news">
        <div class="head">
          <h2 class="lamp-h2">
            新着情報<span v-if="unreadCount" class="unread">{{
              unreadCount
            }}</span>
          </h2>
          <button
            type="button"
            class="lamp-link"
            :disabled="loadingSummary || loadingNotifications"
            @click="refreshAll"
          >
            {{ loadingNotifications ? "更新中…" : "再読み込み" }}
          </button>
        </div>
        <p v-if="errorNotifications" class="message failed" role="alert">
          {{ errorNotifications }}
        </p>
        <ul v-else>
          <li v-for="n in news" :key="n.id" :class="{ new: !n.isRead }">
            <div class="news-title">
              <strong>{{ n.title }}</strong>
              <time :datetime="new Date(n.createdAt).toISOString()">{{
                shortDateTime(new Date(n.createdAt))
              }}</time>
            </div>
            <p>{{ n.message }}</p>
          </li>
          <li v-if="!news.length" class="message">
            {{
              loadingNotifications ? "読み込み中…" : "新着情報はありません。"
            }}
          </li>
        </ul>
      </div>

      <div class="won">
        <div class="head">
          <h2 class="lamp-h2">
            落札商品<span v-if="wonItems.length" class="count"
              >{{ wonItems.length }}件</span
            >
          </h2>
          <router-link :to="{ name: 'mypage-won' }" class="lamp-link"
            >もっと見る</router-link
          >
        </div>
        <p v-if="itemsError" class="message failed" role="alert">
          {{ itemsError }}
        </p>
        <ul v-else>
          <WonItemMiniCard v-for="w in wonItems" :key="w.id" :item="w" />
          <li v-if="!wonItems.length" class="message">
            {{ loadingWon ? "読み込み中…" : "落札商品はまだありません。" }}
          </li>
        </ul>
      </div>
    </div>
  </section>

  <section class="lamp-section mint">
    <div class="lamp-inner">
      <AuctionItemRealtimeGrid
        :fetch-fn="fetchBiddingItems"
        empty-message="現在入札中の商品はありません。"
      >
        <div class="bidding-head">
          <h2 class="lamp-h2">入札中</h2>
          <router-link :to="{ name: 'mypage-bidding' }" class="lamp-link"
            >もっと見る</router-link
          >
        </div>
      </AuctionItemRealtimeGrid>
    </div>
  </section>
</template>

<style scoped>
.user {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
}
.links {
  display: flex;
  flex-wrap: wrap;
  gap: 0 24px;
  margin-top: 6px;
}

.summary {
  padding: 30px clamp(16px, 2.4vw, 32px) 34px;
  background: var(--ink);
  color: #fff;
  --focus: #fff;
}
.summary-inner {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 20px 44px;
}
.figure {
  flex: 1 1 300px;
  display: flex;
  flex-direction: column;
  font-size: 15px;
}
.number {
  font-size: 52px;
  font-weight: 900;
  line-height: 1.15;
  letter-spacing: -0.03em;
}
.unit {
  margin-left: 2px;
  font-size: 22px;
  letter-spacing: 0;
}
.goal {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 8px;
  font-weight: 700;
}
.bar {
  flex: 1;
  height: 12px;
  overflow: hidden;
  border-radius: 6px;
  background: #3b5a53;
}
.bar span {
  display: block;
  height: 100%;
  border-radius: 6px;
  background: var(--gold);
  transition: width 0.5s;
}
.charge {
  flex: 1 1 320px;
  align-self: center;
  min-height: 80px;
  border-radius: 40px;
  font-size: 24px;
}
.summary-error {
  flex-basis: 100%;
  margin: 0;
  color: var(--gold);
  font-weight: 700;
}

.columns {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 44px 72px;
}
.news,
.won {
  flex: 1 1 440px;
  min-width: 0;
}
.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 8px;
}
.head .lamp-h2,
.bidding-head .lamp-h2 {
  margin: 0;
}
.unread {
  display: inline-block;
  min-width: 28px;
  margin-left: 10px;
  padding: 0 8px;
  border-radius: 14px;
  background: var(--hot);
  color: #fff;
  font-size: 16px;
  line-height: 28px;
  text-align: center;
  vertical-align: 3px;
}
.count {
  margin-left: 14px;
  font-size: 16px;
  font-weight: 700;
}
ul {
  margin: 0;
  padding: 0;
  border-top: 2px solid var(--ink);
  list-style: none;
}
.news li {
  padding: 14px 10px 14px 12px;
  border-bottom: 1px solid var(--line);
}
.news li.new {
  background: var(--gold-pale);
}
.news-title {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
}
.news-title strong {
  font-weight: 900;
}
time {
  flex: none;
  font-size: 14px;
}
.news li p {
  margin: 2px 0 0;
  font-size: 15px;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
.message {
  margin: 0;
  padding: 18px 4px;
  font-weight: 700;
}
.failed {
  color: var(--hot);
}
.bidding-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0 24px;
}
@media (max-width: 699px) {
  .summary {
    padding-block: 20px 24px;
  }
  .figure,
  .charge,
  .news,
  .won {
    flex: 1 1 100%;
  }
  .number {
    font-size: 44px;
  }
  .charge {
    min-height: 68px;
    font-size: 22px;
  }
}
</style>
