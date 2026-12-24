<script setup lang="ts">
import { ref, onMounted } from "vue";
import PageHead from "@/components/lamp/PageHead.vue";
import { getWonItems } from "@/api/me";
import type { SearchItemDto } from "@/api/auction";
import WonItemMiniCard from "@/components/WonItemMiniCard.vue";

const items = ref<SearchItemDto[]>([]);
const loading = ref(false);
const error = ref<string | null>(null);

async function loadAll() {
  loading.value = true;
  error.value = null;
  try {
    const res = await getWonItems();
    items.value = res.items;
  } catch (e) {
    error.value = "取得に失敗しました";
  } finally {
    loading.value = false;
  }
}

onMounted(loadAll);
</script>

<template>
  <PageHead title="落札商品一覧">
    <p>過去に落札した商品です。履歴は最新順で表示します。</p>
  </PageHead>
  <section class="lamp-section list">
    <div class="lamp-inner">
      <div class="toolbar">
        <router-link :to="{ name: 'mypage' }" class="lamp-link"
          >マイページへ戻る</router-link
        >
        <span><strong>購入済</strong>：購入手続き完了</span>
      </div>
      <p v-if="loading" class="message">読み込み中...</p>
      <p v-else-if="error" class="message failed" role="alert">{{ error }}</p>
      <p v-else-if="!items.length" class="message">落札商品はありません。</p>
      <ul v-else>
        <WonItemMiniCard v-for="it in items" :key="it.id" :item="it" />
      </ul>
    </div>
  </section>
</template>

<style scoped>
.list {
  padding-top: 20px;
}
.toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0 24px;
  margin-bottom: 14px;
}
ul {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 420px), 1fr));
  gap: 0 48px;
  margin: 0;
  padding: 0;
  border-top: 2px solid var(--ink);
  list-style: none;
}
.message {
  margin: 0;
  padding: 28px 0;
  font-size: 18px;
  font-weight: 700;
}
.failed {
  color: var(--hot);
}
</style>
