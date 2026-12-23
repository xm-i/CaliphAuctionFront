import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { IRetryPolicy } from "@microsoft/signalr";

const hub = vi.hoisted(() => {
  const fake = {
    state: "Disconnected",
    startFailures: 0,
    startCount: 0,
    invoked: [] as unknown[][],
    messageHandlers: new Map<string, (arg: unknown) => void>(),
    retryPolicy: null as unknown,
    reconnecting: () => {},
    reconnected: () => {},
    closed: () => {},
    connection: {
      get state() {
        return fake.state;
      },
      on: (name: string, cb: (arg: unknown) => void) =>
        fake.messageHandlers.set(name, cb),
      onreconnecting: (cb: () => void) => (fake.reconnecting = cb),
      onreconnected: (cb: () => void) => (fake.reconnected = cb),
      onclose: (cb: () => void) => (fake.closed = cb),
      start: async () => {
        fake.startCount++;
        if (fake.startFailures > 0) {
          fake.startFailures--;
          throw new Error("connection failed");
        }
        fake.state = "Connected";
      },
      stop: async () => {
        fake.state = "Disconnected";
        fake.closed();
      },
      invoke: async (...args: unknown[]) => {
        if (fake.state !== "Connected") throw new Error("not connected");
        fake.invoked.push(args);
      },
    },
  };
  return fake;
});

vi.mock("@microsoft/signalr", () => ({
  HttpTransportType: { WebSockets: 1 },
  HubConnectionState: { Connected: "Connected" },
  HubConnectionBuilder: class {
    withUrl() {
      return this;
    }
    withAutomaticReconnect(policy: unknown) {
      hub.retryPolicy = policy;
      return this;
    }
    build() {
      return hub.connection;
    }
  },
}));

describe("auctionHub", () => {
  let auctionHub: (typeof import("@/realtime/auctionHub"))["auctionHub"];
  let states: string[];
  let resync: ReturnType<typeof vi.fn<() => void>>;

  beforeEach(async () => {
    vi.useFakeTimers();
    vi.resetModules();
    Object.assign(hub, {
      state: "Disconnected",
      startFailures: 0,
      startCount: 0,
      invoked: [],
    });
    ({ auctionHub } = await import("@/realtime/auctionHub"));
    states = [];
    resync = vi.fn<() => void>();
    auctionHub.onStateChange((s) => states.push(s));
    auctionHub.onResync(resync);
  });

  afterEach(async () => {
    await auctionHub.stop();
    vi.useRealTimers();
  });

  it("接続は 1 本だけ作り、接続前に指定した最新の一覧を購読する", async () => {
    void auctionHub.setVisibleItems([1, 2]);
    void auctionHub.setVisibleItems([2, 3]);
    await vi.advanceTimersByTimeAsync(0);
    expect(hub.startCount).toBe(1);
    expect(hub.invoked).toEqual([["SetVisibleItems", [2, 3]]]);
    expect(resync).not.toHaveBeenCalled();
  });

  it("初回の接続に失敗しても、つながるまで試し続ける", async () => {
    hub.startFailures = 10;
    await auctionHub.subscribeItem(1);
    await vi.advanceTimersByTimeAsync(120_000);
    expect(hub.startCount).toBe(11);
    expect(hub.invoked).toEqual([["SetVisibleItems", [1]]]);
    expect(resync).toHaveBeenCalledOnce();
  });

  it("自動再接続は回数の上限なく続ける", async () => {
    await auctionHub.subscribeItem(1);
    const policy = hub.retryPolicy as IRetryPolicy;
    const delay = (previousRetryCount: number) =>
      policy.nextRetryDelayInMilliseconds({
        previousRetryCount,
        elapsedMilliseconds: 0,
        retryReason: new Error(),
      });
    expect([0, 1, 2, 3].map(delay)).toEqual([0, 2_000, 5_000, 10_000]);
    expect(delay(1_000)).toBe(10_000);
  });

  it("再接続すると、切断中の変更を含めて購読し直してから再取得を促す", async () => {
    await auctionHub.setVisibleItems([1, 2]);
    await vi.advanceTimersByTimeAsync(0);

    hub.state = "Reconnecting";
    hub.reconnecting();
    await auctionHub.setVisibleItems([3]);
    hub.invoked = [];
    resync.mockImplementation(() =>
      expect(hub.invoked).toEqual([["SetVisibleItems", [3]]])
    );
    hub.state = "Connected";
    hub.reconnected();
    await vi.advanceTimersByTimeAsync(0);

    expect(states).toEqual(["connected", "reconnecting", "connected"]);
    expect(resync).toHaveBeenCalledOnce();
  });

  it("接続が閉じられたら、間隔を空けて接続し直す", async () => {
    await auctionHub.subscribeItem(1);
    await vi.advanceTimersByTimeAsync(0);

    hub.state = "Disconnected";
    hub.closed();
    await vi.advanceTimersByTimeAsync(1_999);
    expect(hub.startCount).toBe(1);
    await vi.advanceTimersByTimeAsync(1);

    expect(hub.startCount).toBe(2);
    expect(states).toEqual(["connected", "reconnecting", "connected"]);
    expect(resync).toHaveBeenCalledOnce();
  });

  it("stop した後は接続し直さない", async () => {
    await auctionHub.subscribeItem(1);
    await vi.advanceTimersByTimeAsync(0);
    await auctionHub.stop();
    await vi.advanceTimersByTimeAsync(60_000);
    expect(hub.startCount).toBe(1);
    expect(states).toEqual(["connected", "disconnected"]);
  });

  it("受信した更新を登録中のハンドラだけに渡す", async () => {
    const handler = vi.fn();
    const unbind = auctionHub.onBidUpdate(handler);
    await auctionHub.subscribeItem(1);
    hub.messageHandlers.get("ReceiveBidUpdate")?.({ auctionItemId: 1 });
    unbind();
    hub.messageHandlers.get("ReceiveBidUpdate")?.({ auctionItemId: 1 });
    expect(handler).toHaveBeenCalledOnce();
  });
});
