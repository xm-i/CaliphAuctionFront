import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { createPinia, setActivePinia } from "pinia";
import api from "@/api/client";
import { useTimeSyncStore } from "@/stores/timeSync";

let lastConfig: InternalAxiosRequestConfig | null = null;

function respondWith(status: number, data: unknown) {
  api.defaults.adapter = async (config) => {
    lastConfig = config;
    const response = { data, status, statusText: "", headers: {}, config };
    if (status >= 400) {
      throw new AxiosError("error", undefined, config, null, response);
    }
    return response;
  };
}

describe("api client", () => {
  const originalAdapter = api.defaults.adapter;

  beforeEach(() => {
    setActivePinia(createPinia());
    localStorage.clear();
    lastConfig = null;
  });

  afterEach(() => {
    api.defaults.adapter = originalAdapter;
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("保存済みのトークンを Authorization ヘッダに付ける", async () => {
    localStorage.setItem("auth_token", "token");
    respondWith(200, {});
    await api.get("/");
    expect(lastConfig?.headers.Authorization).toBe("Bearer token");
  });

  it("レスポンス内の ISO 8601 文字列を Date に変換する", async () => {
    respondWith(200, {
      items: [{ name: "a", endTime: "2026-01-01T00:00:00.123Z" }],
    });
    const { data } = await api.get("/");
    expect(data.items[0].name).toBe("a");
    expect(data.items[0].endTime).toEqual(new Date("2026-01-01T00:00:00.123Z"));
  });

  it("サーバ時刻のオフセットをミリ秒まで反映する", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    respondWith(200, { serverTimeUtc: "2026-01-01T00:00:00.900Z" });
    await api.get("/");
    expect(useTimeSyncStore().offsetMs).toBe(900);
  });

  it("401 ではトークンを破棄してサインイン画面へ移動する", async () => {
    const assign = vi
      .spyOn(window.location, "assign")
      .mockImplementation(() => {});
    localStorage.setItem("auth_token", "token");
    respondWith(401, {});
    await expect(api.get("/")).rejects.toThrow();
    expect(localStorage.getItem("auth_token")).toBeNull();
    expect(assign).toHaveBeenCalledWith(
      expect.stringMatching(/^\/signin\?redirect=/),
    );
  });
});
