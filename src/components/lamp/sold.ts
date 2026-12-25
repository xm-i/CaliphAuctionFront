import { AuctionStatus, type SearchItemDto } from "@/api/auction";

export type Sold = { name: string; price: number };

/** だれがいくらで落札したか。終わっていないか、入札がなければ null */
export function soldTo(
  item: Pick<
    SearchItemDto,
    "status" | "currentHighestBidUserName" | "currentPrice"
  >,
  isMine: boolean,
): Sold | null {
  if (item.status !== AuctionStatus.Ended || !item.currentHighestBidUserName) {
    return null;
  }
  return {
    name: isMine ? "あなた" : `${item.currentHighestBidUserName} さん`,
    price: item.currentPrice,
  };
}
