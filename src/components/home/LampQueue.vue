<script setup lang="ts">
import type { SearchItemDto } from "@/api/auction";
import { AuctionStatus } from "@/api/auction";
import { soldTo } from "@/components/lamp/sold";
import { useAuth } from "@/composables/useAuth";
import { toCdnUrl } from "@/lib/cdn";
import { remainingText } from "@/lib/timeText";
import LampBidButton from "./LampBidButton.vue";

export type QueueSlot = { x: number; y: number; width: number };

/** けむりの上に並ぶ商品。slots[0] がランプにいちばん近い */
const props = defineProps<{
  items: SearchItemDto[];
  slots: QueueSlot[];
  now: number;
}>();

const emit = defineEmits<{
  (e: "join"): void;
  (e: "refresh", id: number): void;
}>();

const { user } = useAuth();

function seconds(item: SearchItemDto) {
  return Math.floor((item.endTime.getTime() - props.now) / 1000);
}
function isHighest(item: SearchItemDto) {
  return (
    user.value?.id != null && user.value.id === item.currentHighestBidUserId
  );
}
function isEnded(item: SearchItemDto) {
  return item.status === AuctionStatus.Ended;
}
</script>

<template>
  <TransitionGroup tag="ol" name="smoke" class="queue">
    <li
      v-for="(item, i) in items.slice(0, slots.length)"
      :key="item.id"
      class="item"
      :style="{
        width: slots[i].width + 'px',
        transform: `translate(${slots[i].x}px, ${slots[i].y}px)`,
      }"
    >
      <router-link
        :to="`/auction/${item.id}`"
        class="photo"
        :class="{ mine: isHighest(item) }"
        tabindex="-1"
        aria-hidden="true"
      >
        <img :src="toCdnUrl(item.thumbnailImageUrl)" alt="" />
      </router-link>
      <div class="text">
        <span
          class="left"
          :class="{
            hot: soldTo(item, false) || (!isEnded(item) && seconds(item) < 60),
          }"
          ><template v-if="isEnded(item)">{{
            soldTo(item, false) ? "落札" : "終了"
          }}</template
          ><template v-else
            ><span class="until">あと</span
            >{{ remainingText(seconds(item)) }}</template
          ></span
        >
        <router-link :to="`/auction/${item.id}`" class="name">{{
          item.name
        }}</router-link>
        <span class="price"
          >{{ item.currentPrice.toLocaleString()
          }}<span class="yen">円</span></span
        >
        <LampBidButton
          :item="item"
          :loading="seconds(item) < 0"
          @join="emit('join')"
          @refresh="emit('refresh', $event)"
        />
      </div>
    </li>
  </TransitionGroup>
</template>

<style scoped>
.queue {
  position: absolute;
  inset: 0;
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;
}
.item {
  position: absolute;
  left: 0;
  top: 0;
  display: flex;
  align-items: center;
  gap: 12px;
  height: var(--row, 168px);
  pointer-events: auto;
  transition:
    transform 0.9s ease-in-out,
    opacity 0.4s;
}
.smoke-enter-from,
.smoke-leave-to {
  opacity: 0;
}
.photo {
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: var(--photo, 138px);
  height: var(--photo, 138px);
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 5px #fff;
}
.photo.mine {
  box-shadow: 0 0 0 5px var(--gold);
}
.photo img {
  width: 78%;
  height: 59%;
  object-fit: contain;
  filter: brightness(1.045);
}
.text {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.left {
  font-size: var(--left-size, 18px);
  font-weight: 900;
  line-height: 1.25;
  white-space: nowrap;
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
  font-size: var(--name-size, 13px);
  font-weight: 700;
  line-height: 1.35;
}
.name:hover {
  text-decoration: underline;
}
.price {
  font-size: 24px;
  font-weight: 900;
  line-height: 1.2;
  white-space: nowrap;
}
.yen {
  font-size: 14px;
}
</style>
