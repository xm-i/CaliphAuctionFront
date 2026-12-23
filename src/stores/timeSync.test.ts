import { beforeEach, describe, expect, it } from "vitest";
import { createPinia, setActivePinia } from "pinia";
import { useTimeSyncStore } from "@/stores/timeSync";

describe("timeSync", () => {
  beforeEach(() => {
    setActivePinia(createPinia());
  });

  it("最初の観測値はそのまま採用する", () => {
    const store = useTimeSyncStore();
    store.updateOffset(1000);
    expect(store.offsetMs).toBe(1000);
  });

  it("2 回目以降は指数移動平均で平滑化する", () => {
    const store = useTimeSyncStore();
    store.updateOffset(1000);
    store.updateOffset(2000);
    expect(store.offsetMs).toBeCloseTo(1200);
  });

  it("数値でない観測値は無視する", () => {
    const store = useTimeSyncStore();
    store.updateOffset(Number.NaN);
    expect(store.offsetMs).toBe(0);
    expect(store.samples).toBe(0);
  });
});
