<script setup lang="ts">
import { computed, ref } from "vue";
import type { BidHistoryDto } from "@/api/auction";
import { useAuth } from "@/composables/useAuth";
import { bidTimeText } from "@/lib/timeText";

const FIRST_ROWS = 8;

const props = defineProps<{
  bids: BidHistoryDto[];
  /** これまでの入札の回数。bids は新しいものだけ */
  count: number;
  now: number;
}>();

const { user } = useAuth();
const expanded = ref(false);
const shown = computed(() =>
  expanded.value ? props.bids : props.bids.slice(0, FIRST_ROWS),
);

function isMine(bid: BidHistoryDto) {
  return user.value?.id != null && user.value.id === bid.userId;
}
function fullTime(time: Date) {
  return new Date(time).toLocaleString("ja-JP", { hour12: false });
}
</script>

<template>
  <div>
    <h2>
      入札履歴<span v-if="count > 0" class="count"
        >{{ count.toLocaleString() }}回</span
      >
    </h2>
    <ul>
      <li
        v-for="bid in shown"
        :key="bid.bidAmount"
        :class="{ mine: isMine(bid) }"
      >
        <strong>{{ isMine(bid) ? "あなた" : `${bid.username} さん` }}</strong>
        <span class="price"
          >{{ bid.bidAmount.toLocaleString() }}<span class="yen">円</span></span
        >
        <time
          :datetime="new Date(bid.bidTime).toISOString()"
          :title="fullTime(bid.bidTime)"
          >{{ bidTimeText(new Date(bid.bidTime), now) }}</time
        >
      </li>
      <li v-if="bids.length === 0">まだ入札がありません</li>
    </ul>
    <button
      v-if="!expanded && bids.length > FIRST_ROWS"
      type="button"
      @click="expanded = true"
    >
      もっと見る
    </button>
  </div>
</template>

<style scoped>
h2 {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin: 0 0 14px;
  color: inherit;
  font-size: 24px;
  font-weight: 900;
  line-height: 1.35;
}
.count {
  font-size: 16px;
  font-weight: 700;
}
ul {
  margin: 0;
  padding: 0;
  border-top: 2px solid var(--ink);
  list-style: none;
}
li {
  display: flex;
  align-items: center;
  gap: 14px;
  min-height: 52px;
  padding: 0 10px 0 4px;
  border-bottom: 1px solid var(--line);
}
li.mine {
  background: var(--gold-pale);
}
strong {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-weight: 900;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.price {
  font-size: 22px;
  font-weight: 900;
  white-space: nowrap;
}
.yen {
  font-size: 14px;
}
time {
  flex: none;
  width: 88px;
  font-size: 14px;
  text-align: right;
  white-space: nowrap;
}
@media (max-width: 699px) {
  li {
    gap: 10px;
    padding-right: 4px;
  }
  .price {
    font-size: 20px;
  }
  time {
    width: 72px;
  }
}
button {
  min-height: 44px;
  font-weight: 700;
  text-decoration: underline;
}
</style>
