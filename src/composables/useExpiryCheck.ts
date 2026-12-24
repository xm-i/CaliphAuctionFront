import { watch, type Ref } from "vue";
import { AuctionStatus, type SearchItemDto } from "@/api/auction";

/** 残り時間がなくなった商品について、終了したのか延長されたのかを1回ずつ確かめる */
export function useExpiryCheck(
  items: Ref<SearchItemDto[]>,
  now: Ref<number>,
  refresh: (id: number) => void,
) {
  const checkedEndTimes = new Map<number, number>();
  watch(now, (ms) => {
    for (const item of items.value) {
      const end = item.endTime.getTime();
      if (item.status === AuctionStatus.Ended || ms - end < 1000) continue;
      if (checkedEndTimes.get(item.id) === end) continue;
      checkedEndTimes.set(item.id, end);
      refresh(item.id);
    }
  });
}
