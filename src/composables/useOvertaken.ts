import { ref, watch } from "vue";

/** 自分が最高入札者だった商品で、ほかの人に抜かれたか。商品が変わると元に戻る */
export function useOvertaken(
  itemId: () => number | undefined,
  isHighest: () => boolean,
) {
  const overtaken = ref(false);
  watch([itemId, isHighest], ([id, highest], [oldId, wasHighest]) => {
    overtaken.value =
      id === oldId && !highest && (wasHighest || overtaken.value);
  });
  return overtaken;
}
