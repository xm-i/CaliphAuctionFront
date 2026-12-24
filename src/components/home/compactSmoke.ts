export type CompactSmoke = {
  width: number;
  margin: number;
  rows: number;
  /** 上端からいちばん上の段まで */
  top: number;
  row: number;
  gap: number;
};

const ENTRY = 132; // 上の帯からおりてくる部分の幅
const TURN = 58; // 折り返しの幅
const R = 46; // 折り返しの外側の角丸
const TAIL = 2000; // 最後の段が画面の外へ流れる長さ

/**
 * スマホ用のけむりの形。上から入り、右→左、左→右と折り返しながら下り、
 * 最後の段は進む向きのまま画面の外へ抜ける。部品はすべて時計回りで描く
 */
export function compactSmokePath(s: CompactSmoke): string {
  const left = s.margin;
  const right = s.width - s.margin;
  const out = [rect(right - ENTRY, 0, ENTRY, s.top + s.row / 2)];

  for (let i = 0; i < s.rows; i++) {
    const y = s.top + i * (s.row + s.gap);
    const last = i === s.rows - 1;
    const toLeft = i % 2 === 0; // この段の流れる向き
    const x1 = last && toLeft ? left - TAIL : left;
    const x2 = last && !toLeft ? right + TAIL : right;

    // 流れの出口側は下の段へ、入口側は上の段へつながるので、反対側の角だけ丸める
    const tl = toLeft ? R : 0;
    const bl = toLeft ? 0 : R;
    const tr = toLeft ? 0 : R;
    const br = toLeft ? R : 0;
    out.push(roundedRect(x1, y, x2 - x1, s.row, tl, tr, br, bl));

    if (!last) {
      const top = y + s.row;
      const g = s.gap / 2;
      if (toLeft) {
        const x = left + TURN;
        out.push(rect(left, top - 1, TURN, s.gap + 2));
        out.push(
          `M ${x} ${top} H ${x + g} A ${g} ${g} 0 0 0 ${x} ${top + g} A ${g} ${g} 0 0 0 ${x + g} ${top + s.gap} H ${x} Z`,
        );
      } else {
        const x = right - TURN;
        out.push(rect(x, top - 1, TURN, s.gap + 2));
        out.push(
          `M ${x} ${top} V ${top + s.gap} H ${x - g} A ${g} ${g} 0 0 0 ${x} ${top + g} A ${g} ${g} 0 0 0 ${x - g} ${top} Z`,
        );
      }
    }
  }
  return out.join(" ");
}

function rect(x: number, y: number, w: number, h: number) {
  return `M ${x} ${y} h ${w} v ${h} h ${-w} Z`;
}

function roundedRect(
  x: number,
  y: number,
  w: number,
  h: number,
  tl: number,
  tr: number,
  br: number,
  bl: number,
) {
  return [
    `M ${x + tl} ${y} H ${x + w - tr}`,
    `A ${tr} ${tr} 0 0 1 ${x + w} ${y + tr} V ${y + h - br}`,
    `A ${br} ${br} 0 0 1 ${x + w - br} ${y + h} H ${x + bl}`,
    `A ${bl} ${bl} 0 0 1 ${x} ${y + h - bl} V ${y + tl}`,
    `A ${tl} ${tl} 0 0 1 ${x + tl} ${y} Z`,
  ].join(" ");
}
