<script setup lang="ts">
import { searchAuctions, type SearchResponse } from "@/api/auction";
import AuctionItemCard from "@/components/AuctionItemCard.vue";
import { useRealtimeAuctionItems } from "@/composables/useRealtimeAuctionItems";

const props = withDefaults(
  defineProps<{
    fetchFn?: () => Promise<SearchResponse>;
    maxCount?: number | null;
    gridClass?: string;
    emptyMessage?: string | null;
  }>(),
  {
    fetchFn: () => searchAuctions(),
    maxCount: null,
    gridClass:
      "grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6",
    emptyMessage: "商品が見つかりませんでした",
  }
);

const { items, loading, error, reloadAll, refreshItem } =
  useRealtimeAuctionItems({
    fetchFn: () => props.fetchFn(),
    maxCount: () => props.maxCount,
  });

async function onRefresh(id: number) {
  await refreshItem(id);
}

defineExpose({ reload: reloadAll });
</script>

<template>
  <div class="space-y-4">
    <div class="flex items-center justify-end gap-4">
      <button
        type="button"
        @click="reloadAll"
        class="inline-flex items-center gap-1 rounded-md border border-border/60 bg-background/60 px-2.5 py-1.5 text-xs sm:text-sm font-medium hover:bg-accent/50 hover:text-accent-foreground transition focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:opacity-50 disabled:pointer-events-none"
        :disabled="loading"
        aria-label="再読み込み"
      >
        <svg
          class="w-4 h-4"
          :class="loading ? 'animate-spin' : ''"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <polyline points="23 4 23 10 17 10" />
          <polyline points="1 20 1 14 7 14" />
          <path d="M3.51 9a9 9 0 0114.85-3.36L23 10" />
          <path d="M20.49 15a9 9 0 01-14.85 3.36L1 14" />
        </svg>
        <span class="hidden sm:inline" v-if="!loading">再読み込み</span>
        <span class="hidden sm:inline" v-else>更新中…</span>
      </button>
    </div>
    <div v-if="loading" class="text-center text-muted-foreground">
      読み込み中...
    </div>
    <div v-else-if="error" class="text-center text-red-500">{{ error }}</div>
    <div v-else>
      <div :class="props.gridClass" v-auto-animate>
        <AuctionItemCard
          v-for="item in items"
          :key="item.id"
          :item="item"
          @refresh="onRefresh(item.id)"
        />
      </div>
      <div
        v-if="!items.length && props.emptyMessage"
        class="text-center text-muted-foreground py-8"
      >
        {{ props.emptyMessage }}
      </div>
    </div>
  </div>
</template>
