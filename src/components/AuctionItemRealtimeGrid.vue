<script setup lang="ts">
import { searchAuctions, type SearchResponse } from "@/api/auction";
import AuctionItemCard from "@/components/AuctionItemCard.vue";
import { GENIE_IMAGES } from "@/components/lamp/genie";
import { useExpiryCheck } from "@/composables/useExpiryCheck";
import { useRealtimeAuctionItems } from "@/composables/useRealtimeAuctionItems";
import { useServerNow } from "@/composables/useServerNow";

const props = withDefaults(
  defineProps<{
    fetchFn?: () => Promise<SearchResponse>;
    maxCount?: number | null;
    emptyMessage?: string | null;
  }>(),
  {
    fetchFn: () => searchAuctions(),
    maxCount: null,
    emptyMessage: "商品が見つかりませんでした",
  },
);

const { items, loading, error, reloadAll, refreshItem } =
  useRealtimeAuctionItems({
    fetchFn: () => props.fetchFn(),
    maxCount: () => props.maxCount,
  });

const now = useServerNow();

async function onRefresh(id: number) {
  try {
    await refreshItem(id);
  } catch {
    // 失敗の通知は API クライアントが出す
  }
}
useExpiryCheck(items, now, onRefresh);

defineExpose({ reload: reloadAll });
</script>

<template>
  <div>
    <div class="toolbar">
      <div><slot /></div>
      <button
        type="button"
        class="lamp-link"
        :disabled="loading"
        @click="reloadAll"
      >
        {{ loading ? "更新中…" : "再読み込み" }}
      </button>
    </div>
    <p v-if="error" class="message failed" role="alert">{{ error }}</p>
    <p v-else-if="loading && !items.length" class="message">読み込み中...</p>
    <template v-else>
      <ul v-auto-animate :class="{ loading }">
        <AuctionItemCard
          v-for="item in items"
          :key="item.id"
          :item="item"
          :now="now"
          @refresh="onRefresh(item.id)"
        />
      </ul>
      <p v-if="!items.length && props.emptyMessage" class="message">
        <img :src="GENIE_IMAGES.normal" alt="" />
        {{ props.emptyMessage }}
      </p>
    </template>
  </div>
</template>

<style scoped>
.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  min-height: 44px;
  margin-bottom: 14px;
}
.toolbar button {
  flex: none;
}
.toolbar button:disabled {
  opacity: 0.6;
}
ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(204px, 1fr));
  gap: 40px 24px;
  margin: 0;
  padding: 6px 0 0;
  list-style: none;
}
ul.loading {
  opacity: 0.5;
}
.message {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  margin: 0;
  padding: 28px 0;
  font-size: 18px;
  font-weight: 700;
}
.message img {
  height: 150px;
}
.failed {
  color: var(--hot);
}
@media (max-width: 699px) {
  ul {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 34px 16px;
  }
}
</style>
