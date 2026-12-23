import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getJwtExpirationMs, isJwtValid } from "@/lib/jwt";

const NOW = new Date("2026-01-01T00:00:00Z");

function tokenWith(payload: object): string {
  const encoded = btoa(JSON.stringify(payload))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
  return `header.${encoded}.signature`;
}

function tokenExpiringIn(seconds: number): string {
  return tokenWith({ exp: NOW.getTime() / 1000 + seconds });
}

describe("jwt", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("有効期限をミリ秒で返す", () => {
    expect(getJwtExpirationMs(tokenExpiringIn(60))).toBe(
      NOW.getTime() + 60_000,
    );
  });

  it("期限まで余裕があれば有効とみなす", () => {
    expect(isJwtValid(tokenExpiringIn(31))).toBe(true);
  });

  it("期限切れと、期限まで 30 秒以内のトークンは無効とみなす", () => {
    expect(isJwtValid(tokenExpiringIn(30))).toBe(false);
    expect(isJwtValid(tokenExpiringIn(-1))).toBe(false);
  });

  it("形式が不正なトークンや exp のないトークンは無効とみなす", () => {
    expect(isJwtValid("")).toBe(false);
    expect(isJwtValid("not-a-jwt")).toBe(false);
    expect(isJwtValid(tokenWith({ sub: "1" }))).toBe(false);
  });
});
