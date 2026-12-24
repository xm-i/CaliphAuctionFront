<script setup lang="ts">
import type { SearchItemDto } from "@/api/auction";
import { toCdnUrl } from "@/lib/cdn";

/** 落札した商品の1行 */
defineProps<{ item: SearchItemDto }>();
</script>

<template>
  <li>
    <router-link :to="`/auction/${item.id}`">
      <span class="photo"
        ><img :src="toCdnUrl(item.thumbnailImageUrl)" alt="" loading="lazy"
      /></span>
      <span class="name">{{ item.name }}</span>
      <span class="result">
        <span class="price"
          >{{ item.currentPrice.toLocaleString()
          }}<span class="yen">円</span></span
        >
        <span class="state" :class="{ purchased: item.purchased }">{{
          item.purchased ? "購入済" : "獲得"
        }}</span>
      </span>
    </router-link>
  </li>
</template>

<style scoped>
li {
  min-width: 0;
  border-bottom: 1px solid var(--line);
}
a {
  display: flex;
  align-items: center;
  gap: 16px;
  min-height: 96px;
  padding: 10px 4px;
}
.photo {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: #fff;
  box-shadow: inset 0 0 0 3px var(--smoke);
}
.photo img {
  width: 70%;
  height: 56%;
  object-fit: contain;
}
.name {
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-width: 0;
  font-weight: 700;
  line-height: 1.45;
  overflow-wrap: anywhere;
}
a:hover .name {
  text-decoration: underline;
}
.result {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}
.price {
  font-size: 22px;
  font-weight: 900;
  line-height: 1.3;
  white-space: nowrap;
}
.yen {
  font-size: 14px;
}
.state {
  padding: 0 12px;
  border-radius: 13px;
  background: var(--gold);
  font-size: 14px;
  font-weight: 700;
  line-height: 26px;
}
.state.purchased {
  background: var(--smoke);
}
</style>
