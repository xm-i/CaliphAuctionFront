<script setup lang="ts">
import { computed } from "vue";
import { AuctionStatus, type AuctionDetailDto } from "@/api/auction";
import { shortDateTime } from "@/lib/timeText";

/** 商品の説明と、価格や入札の条件 */
const props = defineProps<{ item: AuctionDetailDto }>();

// 登録データの改行は「\n」という文字のまま入っている
const description = computed(() =>
  (props.item.description ?? "").replace(/\\n/gi, "\n").trim(),
);

const rows = computed(() => {
  const i = props.item;
  const yen = (n: number) => `${n.toLocaleString()}円`;
  return [
    { label: "元値", value: yen(i.originalPrice) },
    { label: "開始価格", value: yen(i.startingBid) },
    { label: "1回の入札で上がる金額", value: yen(i.bidIncrement) },
    {
      label: "1回の入札で使うポイント",
      value: `${i.bidPointCost.toLocaleString()}ポイント`,
    },
    {
      label: i.status === AuctionStatus.Ended ? "終了" : "終了予定",
      value: shortDateTime(new Date(i.endTime)),
    },
  ];
});
</script>

<template>
  <div>
    <h2>商品の説明</h2>
    <p v-if="description" class="description">{{ description }}</p>
    <dl>
      <div v-for="row in rows" :key="row.label">
        <dt>{{ row.label }}</dt>
        <dd>{{ row.value }}</dd>
      </div>
    </dl>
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
.description {
  margin: 0 0 28px;
  line-height: 1.85;
  white-space: pre-line;
  overflow-wrap: anywhere;
}
dl {
  margin: 0;
  border-top: 2px solid var(--ink);
}
dl div {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0 16px;
  padding: 11px 4px;
  border-bottom: 1px solid var(--line);
}
dd {
  margin: 0;
  font-size: 18px;
  font-weight: 900;
}
</style>
