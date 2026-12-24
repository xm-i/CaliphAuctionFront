<script setup lang="ts">
import { useAuth } from "@/composables/useAuth";
import type { RecentBid } from "@/composables/useRecentBids";
import { toCdnUrl } from "@/lib/cdn";
import { agoText } from "@/lib/timeText";

defineProps<{ bids: RecentBid[]; now: number }>();

const { user } = useAuth();

function isMine(bid: RecentBid) {
  return user.value?.id != null && user.value.id === bid.userId;
}
</script>

<template>
  <div>
    <h2>いま入札した人</h2>
    <ul>
      <li v-for="bid in bids" :key="bid.key" :class="{ mine: isMine(bid) }">
        <router-link :to="`/auction/${bid.itemId}`">
          <img :src="toCdnUrl(bid.thumbnailImageUrl)" alt="" loading="lazy" />
          <span class="who">
            <strong>{{
              isMine(bid) ? "あなた" : `${bid.userName} さん`
            }}</strong>
            <span class="item">{{ bid.itemName }}</span>
          </span>
          <span class="price"
            >{{ bid.price.toLocaleString() }}<span class="yen">円</span></span
          >
          <span class="ago">{{ agoText((now - bid.time) / 1000) }}</span>
        </router-link>
      </li>
      <li v-if="bids.length === 0" class="empty">まだ入札がありません</li>
    </ul>
  </div>
</template>

<style scoped>
h2 {
  margin: 0 0 14px;
  color: inherit;
  font-size: 24px;
  font-weight: 900;
  line-height: 1.35;
}
ul {
  margin: 0;
  padding: 0;
  border-top: 2px solid var(--ink);
  list-style: none;
}
li {
  border-bottom: 1px solid var(--line);
}
li.mine {
  background: var(--gold-pale);
}
.empty {
  padding: 16px 0;
}
a {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 58px;
  padding-right: 10px;
}
a:hover .item {
  text-decoration: underline;
}
img {
  flex: none;
  width: 64px;
  height: 48px;
  object-fit: contain;
  filter: brightness(1.02);
  mix-blend-mode: multiply;
}
.who {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  line-height: 1.4;
}
strong,
.item {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
strong {
  font-weight: 900;
}
.item {
  font-size: 14px;
}
.price {
  font-size: 24px;
  font-weight: 900;
  white-space: nowrap;
}
.yen {
  font-size: 14px;
}
.ago {
  flex: none;
  width: 74px;
  font-size: 14px;
  text-align: right;
  white-space: nowrap;
}
@media (max-width: 699px) {
  a {
    gap: 10px;
    padding-right: 4px;
  }
  img {
    width: 52px;
    height: 40px;
  }
  .price {
    font-size: 20px;
  }
  .ago {
    width: 58px;
    font-size: 13px;
  }
}
</style>
