<script setup lang="ts">
import { getBiddingItems } from "@/api/me";
import AuctionItemRealtimeGrid from "@/components/AuctionItemRealtimeGrid.vue";
import PageHead from "@/components/lamp/PageHead.vue";

// すべて取得 (limit なし)。API が大量件数になる場合は後でページング実装。
async function fetchAllBidding() {
  return await getBiddingItems();
}
</script>

<template>
  <PageHead title="入札中一覧">
    <p>リアルタイムで更新されます。ブラウザを閉じると購読は解除されます。</p>
  </PageHead>
  <section class="lamp-section mint list">
    <AuctionItemRealtimeGrid
      class="lamp-inner"
      :fetch-fn="fetchAllBidding"
      :max-count="6"
      empty-message="現在入札中の商品はありません。"
    >
      <router-link :to="{ name: 'mypage' }" class="lamp-link"
        >マイページへ戻る</router-link
      >
    </AuctionItemRealtimeGrid>
  </section>
</template>

<style scoped>
.list {
  padding-top: 0;
}
</style>
