import { describe, expect, it } from "vitest";
import { toCdnUrl } from "@/lib/cdn";

describe("toCdnUrl", () => {
  it("相対パスに CDN のオリジンを付ける", () => {
    expect(toCdnUrl("/images/a.jpg")).toBe(
      "https://cdn.caliphauction.com/images/a.jpg",
    );
    expect(toCdnUrl("images/a.jpg")).toBe(
      "https://cdn.caliphauction.com/images/a.jpg",
    );
  });

  it("絶対 URL はそのまま返す", () => {
    expect(toCdnUrl("https://example.com/a.jpg")).toBe(
      "https://example.com/a.jpg",
    );
  });

  it("空の値は空文字にする", () => {
    expect(toCdnUrl(null)).toBe("");
    expect(toCdnUrl(undefined)).toBe("");
  });
});
