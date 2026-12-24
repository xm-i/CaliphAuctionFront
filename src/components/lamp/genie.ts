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
};

export type GenieLine = { mood: GenieMood; lines: string[] };

/** 魔人の表情とせりふ。何も起きていないときは idle を話す */
export function genieLine(s: GenieSituation, idle: string[]): GenieLine {
  if (s.ended) {
    return s.isHighest
      ? { mood: "smiling", lines: ["おめでとう！", "きみのものだよ"] }
      : { mood: "smiling", lines: ["吸い込んだ！"] };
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
    return { mood: "pray", lines: ["もうすぐ", "吸い込んじゃうよ"] };
  }
  return { mood: "smiling", lines: idle };
}
