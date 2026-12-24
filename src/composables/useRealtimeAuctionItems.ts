import { onMounted, onUnmounted, ref } from "vue";
import {
  AuctionStatus,
  getAuctionItem,
  type SearchItemDto,
  type SearchResponse,
} from "@/api/auction";
import {
  auctionHub,
  type AuctionClosedDto,
  type BidUpdateDto,
} from "@/realtime/auctionHub";

export type RealtimeAuctionItemsOptions = {
  fetchFn: () => Promise<SearchResponse>;
  /** 表示する最大件数。null は無制限 */
  maxCount: () => number | null;
  /** 終了した商品を一覧から外すまでの時間 */
  removalDelayMs?: number;
  /** 終了した商品を外すたびに、終了時刻の早い順へ並べ直す（入札のたびには並べ直さない） */
  sortByEndTime?: boolean;
};

/** 商品一覧を取得し、入札・終了をリアルタイムに反映する。画面内で1つだけ使うこと */
export function useRealtimeAuctionItems(options: RealtimeAuctionItemsOptions) {
  const { fetchFn, maxCount, removalDelayMs = 20_000 } = options;

  const items = ref<SearchItemDto[]>([]);
  const loading = ref(false);
  const error = ref<string | null>(null);

  const removalTimers = new Map<number, number>();
  let refilling = false;
  let unmounted = false;

  function sortIfNeeded() {
    if (!options.sortByEndTime) return;
    items.value.sort((a, b) => a.endTime.getTime() - b.endTime.getTime());
  }

  function scheduleRemovalIfEnded() {
    const endedItems = items.value.filter(
      (x) => x.status == AuctionStatus.Ended && !removalTimers.has(x.id),
    );

    const handle = window.setTimeout(() => {
      for (const item of endedItems) {
        removalTimers.delete(item.id);
      }

      removeItemAndRefill(endedItems);
    }, removalDelayMs);
    for (const item of endedItems) {
      removalTimers.set(item.id, handle);
    }
  }

  function removeItemAndRefill(endedItems: SearchItemDto[]) {
    for (const item of endedItems) {
      const index = items.value.findIndex((x) => x.id === item.id);
      if (index >= 0) {
        items.value.splice(index, 1);
      }
    }
    if (endedItems.length > 0) {
      sortIfNeeded();
    }
    doRefill();
  }

  async function doRefill() {
    if (refilling) {
      return;
    }
    const max = maxCount();
    if (max !== null && items.value.length >= max) {
      return;
    }
    refilling = true;
    try {
      const res = await fetchFn();
      const existingIds = new Set(items.value.map((x) => x.id));
      const capacityLeft = max === null ? Infinity : max - items.value.length;
      if (capacityLeft <= 0) {
        return;
      }
      const toAdd: SearchItemDto[] = [];
      for (const it of res.items) {
        if (existingIds.has(it.id)) {
          continue;
        }
        toAdd.push(it);
        if (toAdd.length >= capacityLeft) {
          break;
        }
      }
      if (toAdd.length > 0) {
        items.value.push(...toAdd);
        void syncVisibleItems();
      }
    } finally {
      refilling = false;
    }
  }

  function clearAllRemovalTimers() {
    removalTimers.forEach((h) => window.clearTimeout(h));
    removalTimers.clear();
  }

  async function load() {
    loading.value = true;
    error.value = null;
    try {
      const res = await fetchFn();
      items.value = res.items;
    } catch {
      error.value = "取得に失敗しました";
    } finally {
      loading.value = false;
    }
  }

  let unbindUpdate: (() => void) | null = null;
  let unbindClosed: (() => void) | null = null;
  let unbindResync: (() => void) | null = null;

  async function refreshItem(id: number) {
    const index = items.value.findIndex((x) => x.id === id);
    if (index < 0) {
      return;
    }
    const current = items.value[index];
    if (current?.status === AuctionStatus.Ended) {
      return;
    }
    const fresh = await getAuctionItem(id);
    // 取得を待つ間に並びが変わることがあるので、位置を取り直す
    const latest = items.value.findIndex((x) => x.id === id);
    if (latest < 0) {
      return;
    }
    const updated = { ...items.value[latest] };
    updated.currentPrice = fresh.currentPrice;
    updated.endTime = fresh.endTime;
    updated.currentHighestBidUserId = fresh.currentHighestBidUserId;
    updated.currentHighestBidUserName = fresh.currentHighestBidUserName;
    updated.status = fresh.status;
    items.value.splice(latest, 1, updated);

    scheduleRemovalIfEnded();
  }

  function attachHubHandlers() {
    unbindUpdate = auctionHub.onBidUpdate((dto: BidUpdateDto) => {
      const index = items.value.findIndex((x) => x.id === dto.auctionItemId);
      if (index < 0) {
        return;
      }
      const updated = { ...items.value[index] };
      updated.currentPrice = dto.currentPrice;
      updated.endTime = new Date(dto.endTime);
      updated.currentHighestBidUserId = dto.currentHighestBidUserId;
      updated.currentHighestBidUserName = dto.currentHighestBidUserName;
      items.value.splice(index, 1, updated);
    });

    unbindClosed = auctionHub.onAuctionClosed(
      async (closed: AuctionClosedDto) => {
        await refreshItem(closed.auctionItemId);
      },
    );

    unbindResync = auctionHub.onResync(() => void reloadAll());
  }

  function detachHubHandlers() {
    if (unbindUpdate) unbindUpdate();
    if (unbindClosed) unbindClosed();
    if (unbindResync) unbindResync();
    unbindUpdate = null;
    unbindClosed = null;
    unbindResync = null;
  }

  async function syncVisibleItems() {
    // 画面を離れた後に取得が終わった場合、移動先の購読を上書きしない
    if (unmounted) return;
    await auctionHub.setVisibleItems(items.value.map((x) => x.id));
  }

  async function reloadAll() {
    await load();
    await syncVisibleItems();
  }

  onMounted(async () => {
    attachHubHandlers();
    await reloadAll();
  });

  onUnmounted(() => {
    unmounted = true;
    detachHubHandlers();
    clearAllRemovalTimers();
  });

  return { items, loading, error, reloadAll, refreshItem };
}
