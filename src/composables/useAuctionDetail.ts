import { onMounted, onUnmounted, ref, shallowRef } from "vue";
import axios from "axios";
import {
  AuctionStatus,
  getAuctionItem,
  type AuctionDetailDto,
} from "@/api/auction";
import { auctionHub, type BidUpdateDto } from "@/realtime/auctionHub";

/** 持っておく入札履歴の数。サーバーが返す最大の件数に合わせる */
const HISTORY_LIMIT = 20;

/** 商品1つの詳細。入札と終了をリアルタイムに反映する */
export function useAuctionDetail(itemId: number) {
  const item = ref<AuctionDetailDto | null>(null);
  const loading = ref(true);
  /** missing は商品が存在しない、failed は通信などの失敗 */
  const error = shallowRef<"missing" | "failed" | null>(null);

  async function load() {
    loading.value = true;
    error.value = null;
    try {
      item.value = await getAuctionItem(itemId);
    } catch (e) {
      error.value =
        axios.isAxiosError(e) && e.response?.status === 404
          ? "missing"
          : "failed";
    } finally {
      loading.value = false;
    }
  }

  /** 表示したまま最新にする。失敗の通知は API クライアントが出す */
  async function refresh() {
    if (!item.value) return;
    try {
      const fresh = await getAuctionItem(itemId);
      // 取得中に届いた入札のほうが新しければ、そちらを残す
      if (fresh.currentPrice < item.value.currentPrice) return;
      item.value = fresh;
    } catch {
      // 表示中の内容を残す
    }
  }

  function applyBid(dto: BidUpdateDto) {
    if (!item.value || dto.auctionItemId !== itemId) return;
    // 取り直した内容にすでに入っている入札
    if (dto.currentPrice < item.value.currentPrice) return;
    const isNew = dto.currentPrice > item.value.currentPrice;
    item.value.currentPrice = dto.currentPrice;
    item.value.endTime = new Date(dto.endTime);
    item.value.currentHighestBidUserId = dto.currentHighestBidUserId;
    item.value.currentHighestBidUserName = dto.currentHighestBidUserName;
    if (!isNew) return;
    item.value.bidCount++;
    item.value.bidHistories = [
      {
        userId: dto.currentHighestBidUserId,
        username: dto.currentHighestBidUserName,
        bidAmount: dto.currentPrice,
        bidTime: new Date(dto.bidTime),
      },
      ...item.value.bidHistories,
    ].slice(0, HISTORY_LIMIT);
  }

  const unbinds: Array<() => void> = [];
  onMounted(() => {
    unbinds.push(
      auctionHub.onBidUpdate(applyBid),
      auctionHub.onAuctionClosed((dto) => {
        if (dto.auctionItemId !== itemId) return;
        if (item.value?.status === AuctionStatus.Ended) return;
        void refresh();
      }),
      auctionHub.onResync(() => void refresh()),
    );
    void auctionHub.subscribeItem(itemId);
    void load();
  });
  onUnmounted(() => {
    for (const unbind of unbinds) unbind();
    void auctionHub.unsubscribeItem(itemId);
  });

  return { item, loading, error, load, refresh };
}
