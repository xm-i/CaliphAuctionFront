import { onMounted, onUnmounted, ref } from "vue";
import { useTimeSyncStore } from "@/stores/timeSync";

/** サーバー時刻に合わせた現在時刻（ミリ秒）。1秒ごとに進む */
export function useServerNow() {
  const timeSyncStore = useTimeSyncStore();
  const now = ref(timeSyncStore.approxNow);
  let timer: number | null = null;

  function tick() {
    now.value = Date.now() + timeSyncStore.offsetMs;
  }

  onMounted(() => {
    tick();
    timer = window.setInterval(tick, 1000);
  });
  onUnmounted(() => {
    if (timer) window.clearInterval(timer);
  });

  return now;
}
