export type TimePart = { value: string; unit: string };

/**
 * 残り時間を、数字と単位の組に分ける。
 * 1時間以上は「1時間5分」、10分以上は「25分」、1分以上は「3分08秒」、それ未満は「18秒」。
 */
export function remainingParts(totalSeconds: number): TimePart[] {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) {
    return [
      { value: String(h), unit: "時間" },
      { value: String(m), unit: "分" },
    ];
  }
  if (m >= 10) return [{ value: String(m), unit: "分" }];
  if (m > 0) {
    return [
      { value: String(m), unit: "分" },
      { value: String(s).padStart(2, "0"), unit: "秒" },
    ];
  }
  return [{ value: String(s), unit: "秒" }];
}

export function remainingText(totalSeconds: number): string {
  return remainingParts(totalSeconds)
    .map((p) => p.value + p.unit)
    .join("");
}

/** 「たった今」「19秒前」「3分前」「2時間前」 */
export function agoText(elapsedSeconds: number): string {
  const seconds = Math.max(0, Math.floor(elapsedSeconds));
  if (seconds < 2) return "たった今";
  if (seconds < 60) return `${seconds}秒前`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}分前`;
  return `${Math.floor(seconds / 3600)}時間前`;
}

/** 入札の時刻。1日以内は「3分前」、それより前は「12/24 3:27」 */
export function bidTimeText(time: Date, nowMs: number): string {
  const elapsed = (nowMs - time.getTime()) / 1000;
  if (elapsed < 86400) return agoText(elapsed);
  return shortDateTime(time);
}

/** 「12/24 3:27」 */
export function shortDateTime(time: Date): string {
  const minutes = String(time.getMinutes()).padStart(2, "0");
  return `${time.getMonth() + 1}/${time.getDate()} ${time.getHours()}:${minutes}`;
}
