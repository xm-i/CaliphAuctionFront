import { AuctionStatus } from "@/api/auction";
import * as signalR from "@microsoft/signalr";

export type BidUpdateDto = {
  auctionItemId: number;
  currentPrice: number;
  endTime: string;
  bidTime: string;
  bidId: number;
  currentHighestBidUserId: number;
  currentHighestBidUserName: string;
};

type Handler = (u: BidUpdateDto) => void;
export type AuctionClosedDto = {
  auctionItemId: number;
  finalPrice: number;
  endTime: string;
  status: AuctionStatus;
  winnerUserId: number;
};
type ClosedHandler = (c: AuctionClosedDto) => void;
type ConnectionState = "connected" | "disconnected" | "reconnecting";

const RETRY_DELAYS_MS = [0, 2_000, 5_000, 10_000];

function retryDelayMs(retryCount: number): number {
  return RETRY_DELAYS_MS[Math.min(retryCount, RETRY_DELAYS_MS.length - 1)];
}

class AuctionHubClient {
  private connection: signalR.HubConnection | null = null;
  private handlers = new Set<Handler>();
  private closedHandlers = new Set<ClosedHandler>();
  private resyncHandlers = new Set<() => void>();
  private stateListeners = new Set<(state: ConnectionState) => void>();
  // 購読したいアイテム。未接続の間も更新し、接続するたびにサーバへ送り直す
  private joined = new Set<number>();

  onStateChange(cb: (state: ConnectionState) => void) {
    this.stateListeners.add(cb);
    return () => this.stateListeners.delete(cb);
  }

  onBidUpdate(handler: Handler) {
    this.handlers.add(handler);
    return () => this.handlers.delete(handler);
  }

  onAuctionClosed(handler: ClosedHandler) {
    this.closedHandlers.add(handler);
    return () => this.closedHandlers.delete(handler);
  }

  /**
   * 切断や接続失敗から復旧し、購読を再開した後に呼ばれる。
   * 途切れていた間の更新は届かないため、表示中のデータを取り直すこと。
   */
  onResync(handler: () => void) {
    this.resyncHandlers.add(handler);
    return () => this.resyncHandlers.delete(handler);
  }

  async subscribeItem(id: number) {
    this.joined.add(id);
    await this.send("SubscribeItem", id);
  }

  async unsubscribeItem(id: number) {
    this.joined.delete(id);
    if (!this.connection) return;
    await this.send("UnsubscribeItem", id);
  }

  async setVisibleItems(ids: number[]) {
    this.joined = new Set(ids);
    await this.send("SetVisibleItems", ids);
  }

  async stop() {
    const connection = this.connection;
    this.connection = null;
    this.joined.clear();
    await connection?.stop();
  }

  private notify(state: ConnectionState) {
    for (const l of this.stateListeners) l(state);
  }

  private buildBaseUrl() {
    const base = import.meta.env.VITE_API_BASE_URL || "";
    return base.replace(/\/api\/?$/, "");
  }

  /** 接続済みなら送信する。未接続なら接続を始め、接続時の再購読に任せる */
  private async send(method: string, arg: number | number[]) {
    if (!this.connection) {
      this.connection = this.buildConnection();
      void this.start(this.connection);
      return;
    }
    if (this.connection.state !== signalR.HubConnectionState.Connected) return;
    try {
      await this.connection.invoke(method, arg);
    } catch (e) {
      console.warn(`[auctionHub] ${method} に失敗しました`, e);
    }
  }

  private buildConnection() {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${this.buildBaseUrl()}/auctionHub`, {
        transport: signalR.HttpTransportType.WebSockets,
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: (ctx) =>
          retryDelayMs(ctx.previousRetryCount),
      })
      .build();

    connection.on("ReceiveBidUpdate", (u: BidUpdateDto) => {
      for (const h of this.handlers) h(u);
    });
    connection.on("ReceiveAuctionClosed", (c: AuctionClosedDto) => {
      for (const h of this.closedHandlers) h(c);
    });

    connection.onreconnecting(() => this.notify("reconnecting"));
    connection.onreconnected(() => this.handleConnected(connection, true));
    connection.onclose(() => {
      if (this.connection !== connection) {
        this.notify("disconnected");
        return;
      }
      this.notify("reconnecting");
      void this.start(connection, true);
    });
    return connection;
  }

  /** 接続できるまで間隔を空けて試し続ける。自動再接続は初回の接続失敗を対象にしない */
  private async start(connection: signalR.HubConnection, recovering = false) {
    for (let attempt = recovering ? 1 : 0; ; attempt++) {
      await new Promise((r) => setTimeout(r, retryDelayMs(attempt)));
      if (this.connection !== connection) return;
      try {
        await connection.start();
      } catch {
        continue;
      }
      await this.handleConnected(connection, attempt > 0);
      return;
    }
  }

  private async handleConnected(
    connection: signalR.HubConnection,
    resync: boolean
  ) {
    this.notify("connected");
    try {
      await connection.invoke("SetVisibleItems", Array.from(this.joined));
    } catch (e) {
      console.warn("[auctionHub] 再購読に失敗しました", e);
    }
    if (resync) {
      for (const h of this.resyncHandlers) h();
    }
  }
}

export const auctionHub = new AuctionHubClient();
