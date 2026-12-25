/** 元値から何%安いか。安くなっていなければ 0 */
export function savingsPercent(
  originalPrice: number,
  currentPrice: number,
): number {
  if (originalPrice <= 0) return 0;
  return Math.max(
    0,
    Math.floor(((originalPrice - currentPrice) / originalPrice) * 100),
  );
}
