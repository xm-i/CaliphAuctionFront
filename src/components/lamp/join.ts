import { inject, type InjectionKey } from "vue";

export const joinKey: InjectionKey<() => void> = Symbol("join");

/** 新規登録の画面を開く関数。LampLayout が用意する */
export function useJoin() {
  return inject(joinKey, () => {});
}
