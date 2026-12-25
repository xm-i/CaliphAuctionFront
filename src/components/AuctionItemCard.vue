<script setup lang="ts">
import { computed, onUnmounted, ref, watch } from "vue";
import { AuctionStatus, type SearchItemDto } from "@/api/auction";
import LampBidButton from "@/components/home/LampBidButton.vue";
import { soldTo } from "@/components/lamp/sold";
import { useJoin } from "@/components/lamp/join";
import { useAuth } from "@/composables/useAuth";
import { toCdnUrl } from "@/lib/cdn"; // Normalizes relative item image paths to CDN
import { remainingText } from "@/lib/timeText";

/** 商品一覧の1つ。白い円に商品、その下に残り時間と価格と入札ボタン */
const props = defineProps<{
  item: SearchItemDto;
  now: number;
}>();

const emit = defineEmits<{ (e: "refresh", id: number): void }>();

const { user } = useAuth();
const join = useJoin();

const seconds = computed(() =>
  Math.floor((props.item.endTime.getTime() - props.now) / 1000),
);
const isEnded = computed(() => props.item.status === AuctionStatus.Ended);
const isHighest = computed(
  () =>
    user.value?.id != null &&
    user.value.id === props.item.currentHighestBidUserId,
);

const sold = computed(() => soldTo(props.item, isHighest.value));

// 入札が入ったら価格を光らせる
const flashing = ref(false);
let flashTimer: number | undefined;
watch(
  () => props.item.currentPrice,
  (price, old) => {
    if (price <= old) return;
    flashing.value = true;
    window.clearTimeout(flashTimer);
    flashTimer = window.setTimeout(() => (flashing.value = false), 900);
  },
);
onUnmounted(() => window.clearTimeout(flashTimer));
</script>

<template>
  <li class="card" :class="{ ended: isEnded }">
    <router-link
      :to="`/auction/${item.id}`"
      class="photo"
      :class="{ mine: isHighest }"
      tabindex="-1"
      aria-hidden="true"
    >
      <img :src="toCdnUrl(item.thumbnailImageUrl)" alt="" loading="lazy" />
    </router-link>
    <span class="left" :class="{ hot: sold || (!isEnded && seconds < 60) }"
      ><template v-if="isEnded">{{ sold ? "落札" : "終了" }}</template
      ><template v-else>あと{{ remainingText(seconds) }}</template></span
    >
    <router-link :to="`/auction/${item.id}`" class="name">{{
      item.name
    }}</router-link>
    <span class="price" :class="{ flashing }"
      >{{ item.currentPrice.toLocaleString() }}<span class="yen">円</span></span
    >
    <span class="bidder">{{
      sold?.name ??
      (item.currentHighestBidUserName
        ? `${item.currentHighestBidUserName} さん`
        : "")
    }}</span>
    <LampBidButton
      v-if="!isEnded"
      v-slot="{ nextAmount }"
      class="bid"
      :item="item"
      :loading="seconds < 0"
      @join="join"
      @refresh="emit('refresh', $event)"
      ><span class="amount">{{ nextAmount.toLocaleString() }}円で入札</span
      ><span class="cost"
        >{{ item.bidPointCost }}ポイント使います</span
      ></LampBidButton
    >
  </li>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 0;
  text-align: center;
}
.photo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 196px;
  margin-bottom: 12px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #fff;
  transition: box-shadow 0.15s;
}
.photo:hover,
.photo.mine {
  box-shadow: 0 0 0 6px var(--gold);
}
.photo img {
  width: 78%;
  height: 59%;
  object-fit: contain;
  filter: brightness(1.045);
}
/* 入札ボタンがなくなっても、高さを変えない */
.ended {
  padding-bottom: 56px;
}
.ended .photo {
  opacity: 0.6;
}
.left {
  font-size: 19px;
  font-weight: 900;
  line-height: 1.3;
  font-variant-numeric: tabular-nums;
}
.left.hot {
  color: var(--hot);
}
.name {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  /* 1行の名前でも、価格の高さを隣とそろえる */
  min-height: 2.7em;
  max-width: 100%;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.35;
  overflow-wrap: anywhere;
}
.name:hover {
  text-decoration: underline;
}
.price {
  padding: 0 10px;
  border-radius: 14px;
  font-size: 28px;
  font-weight: 900;
  line-height: 1.3;
  letter-spacing: -0.02em;
  transition: background-color 0.5s;
}
.price.flashing {
  background: var(--gold);
  transition: none;
}
.yen {
  font-size: 15px;
}
.bidder {
  overflow: hidden;
  max-width: 100%;
  min-height: 22px;
  margin-bottom: 8px;
  font-size: 14px;
  line-height: 22px;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.bid {
  align-self: center;
  justify-content: center;
}
button.bid {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  max-width: 196px;
  min-height: 56px;
  padding: 6px 8px;
  border-radius: 28px;
  line-height: 1.3;
}
.amount {
  font-size: 16px;
  font-weight: 900;
}
.cost {
  font-size: 12px;
  font-weight: 700;
}
</style>
