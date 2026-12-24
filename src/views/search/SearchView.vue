<script setup lang="ts">
import AuctionItemRealtimeGrid from "@/components/AuctionItemRealtimeGrid.vue";
import {
  searchAuctions,
  type SearchResponse,
  getCategories,
  type CategoryDto,
} from "@/api/auction";
import { useRoute } from "vue-router";
import { ref, watch, computed, onMounted } from "vue";
import PageHead from "@/components/lamp/PageHead.vue";

const route = useRoute();
const total = ref<number | null>(null);
const categories = ref<CategoryDto[]>([]);
const loadingCategories = ref(false);
const categoryError = ref<string | null>(null);

async function fetchAll(): Promise<SearchResponse> {
  const categoryId = route.query.categoryId as string | undefined;
  const res = await searchAuctions({
    categoryId: categoryId ? Number(categoryId) : undefined,
    limit: 100,
  });
  total.value = res.items.length;
  return res;
}

const gridRef = ref<InstanceType<typeof AuctionItemRealtimeGrid> | null>(null);

const categoryId = computed(() => route.query.categoryId as string | undefined);
const isKnownCategory = computed(() =>
  categories.value.some((c) => c.id === Number(categoryId.value)),
);

async function loadCategories() {
  loadingCategories.value = true;
  categoryError.value = null;
  try {
    categories.value = await getCategories();
  } catch {
    categoryError.value = "カテゴリ取得失敗";
  } finally {
    loadingCategories.value = false;
  }
}

watch(
  () => route.query.categoryId,
  () => gridRef.value?.reload(),
);

onMounted(loadCategories);
</script>

<template>
  <PageHead title="検索">
    <p>カテゴリで商品を探索できます。</p>
    <nav aria-label="カテゴリ">
      <router-link to="/search" :class="{ active: !categoryId }"
        >すべてのカテゴリ</router-link
      >
      <router-link
        v-for="c in categories"
        :key="c.id"
        :to="`/search?categoryId=${c.id}`"
        :class="{ active: categoryId === String(c.id) }"
        :aria-current="categoryId === String(c.id) ? 'page' : undefined"
        >{{ c.name
        }}<span class="count">{{ c.activeItemCount }}</span></router-link
      >
      <span v-if="loadingCategories" class="state">読み込み中…</span>
      <span v-else-if="categoryError" class="state">{{ categoryError }}</span>
      <span v-else-if="categoryId && !isKnownCategory" class="state"
        >カテゴリ不明</span
      >
    </nav>
  </PageHead>
  <section class="lamp-section mint list">
    <AuctionItemRealtimeGrid
      ref="gridRef"
      class="lamp-inner"
      :fetch-fn="fetchAll"
      empty-message="商品がありません。"
    >
      <strong v-if="total !== null" class="total">{{ total }} 件</strong>
    </AuctionItemRealtimeGrid>
  </section>
</template>

<style scoped>
nav {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 14px;
}
nav a {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 6px 18px;
  border: 2px solid var(--ink);
  border-radius: 22px;
  font-weight: 700;
  line-height: 1.3;
}
nav a:hover {
  background: #fff;
}
nav a.active {
  background: var(--ink);
  color: #fff;
}
.count {
  font-size: 14px;
}
.state {
  align-self: center;
  font-weight: 700;
}
.list {
  padding-top: 0;
}
.total {
  font-size: 20px;
  font-weight: 900;
}
@media (max-width: 699px) {
  nav {
    gap: 8px;
  }
  nav a {
    padding: 6px 14px;
    font-size: 15px;
  }
}
</style>
