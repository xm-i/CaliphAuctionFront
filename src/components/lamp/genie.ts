import bow from "@/assets/home/genie-bow.webp";
import normal from "@/assets/home/genie-normal.webp";
import pray from "@/assets/home/genie-pray.webp";
import smiling from "@/assets/home/genie-smiling.webp";

export type GenieMood = "smiling" | "normal" | "pray" | "bow";

/** マスコット画像の余白を切り落としたもの */
export const GENIE_IMAGES: Record<GenieMood, string> = {
  smiling,
  normal,
  pray,
  bow,
};

export type GenieSituation = {
  remainingSeconds: number;
  ended: boolean;
  isHighest: boolean;
  /** 自分が最高入札者だったが、ほかの人に抜かれた */
  overtaken: boolean;
  /** 最高入札者。終了後は落札者 */
  bidderName: string | null;
  price: number;
};

export type GenieLine = { mood: GenieMood; lines: string[] };

/** 魔人の表情とせりふ */
export function genieLine(s: GenieSituation): GenieLine {
  const price = `${s.price.toLocaleString()}円`;
  if (s.ended) {
    if (s.isHighest) {
      return { mood: "smiling", lines: ["おめでとう！", "きみのものだよ"] };
    }
    return s.bidderName
      ? {
          mood: "smiling",
          lines: [`${s.bidderName} さん、`, "おみごと！"],
        }
      : { mood: "normal", lines: ["だれも入札", "しなかったよ"] };
  }
  if (s.isHighest) {
    return {
      mood: "smiling",
      lines: ["いまは、きみが1位。", "このまま待ってみる？"],
    };
  }
  if (s.overtaken)
    return { mood: "normal", lines: ["あっ、", "抜かれちゃった！"] };
  if (s.remainingSeconds <= 10) {
    return { mood: "pray", lines: ["もうすぐ", "決まっちゃうよ"] };
  }
  return {
    mood: "smiling",
    lines: s.bidderName
      ? ["このままなら", `${s.bidderName} さんが`, `${price}で落札だよ`]
      : ["まだだれも", "入札していないよ"],
  };
}
