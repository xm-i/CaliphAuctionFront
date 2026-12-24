import { computed, ref } from "vue";
import { AuctionStatus, placeBid } from "@/api/auction";
import { useAuth } from "@/composables/useAuth";
import { usePointsBalanceStore } from "@/stores/pointsBalance";

export type BidTarget = {
  auctionItemId: number;
  currentPrice: number;
  bidIncrement: number;
  bidPointCost: number;
  highestBidUserId: number | null;
  status: AuctionStatus;
  /** 最新の状態を確認している間は true（入札できない） */
  loading: boolean;
  disabled?: boolean;
};

export type BidState =
  | "ended"
  | "loading"
  | "guest"
  | "highest"
  | "placing"
  | "insufficient"
  | "ready";

export type BidHooks = {
  /** 未ログインで押されたとき */
  onGuest?: () => void;
  onBefore?: () => void;
  onPlaced?: () => void;
  onFailed?: () => void;
};

/** 入札ボタンの状態と、押したときの処理 */
export function usePlaceBid(target: () => BidTarget, hooks: BidHooks = {}) {
  const placing = ref(false);
  const pointsBalanceStore = usePointsBalanceStore();
  const { isAuthenticated, user } = useAuth();

  const nextAmount = computed(
    () => target().currentPrice + target().bidIncrement,
  );
  const insufficientBalance = computed(
    () =>
      pointsBalanceStore.balance != null &&
      pointsBalanceStore.balance < target().bidPointCost,
  );
  const isSelfHighest = computed(
    () =>
      user.value?.id != null &&
      target().highestBidUserId != null &&
      user.value.id === target().highestBidUserId,
  );

  const state = computed<BidState>(() => {
    if (target().status === AuctionStatus.Ended) return "ended";
    if (target().loading) return "loading";
    if (!isAuthenticated.value) return "guest";
    if (isSelfHighest.value) return "highest";
    if (placing.value) return "placing";
    if (insufficientBalance.value) return "insufficient";
    return "ready";
  });

  async function place() {
    if (state.value === "guest") {
      hooks.onGuest?.();
      return;
    }
    if (state.value !== "ready" || target().disabled) return;

    hooks.onBefore?.();
    placing.value = true;
    try {
      await placeBid({
        auctionItemId: target().auctionItemId,
        bidAmount: nextAmount.value,
      });
      hooks.onPlaced?.();
      void pointsBalanceStore.updateBalanceFromApi();
    } catch {
      hooks.onFailed?.();
    } finally {
      placing.value = false;
    }
  }

  return { state, nextAmount, insufficientBalance, place };
}
