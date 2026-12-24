<script setup lang="ts">
import { computed } from "vue";
import { AuctionStatus, type SearchItemDto } from "@/api/auction";
import { toCdnUrl } from "@/lib/cdn";

/** ランプの口にある商品。終了するとランプへ吸い込まれる */
const props = defineProps<{ lead: SearchItemDto | null }>();

const shown = computed(() =>
  props.lead && props.lead.status !== AuctionStatus.Ended ? props.lead : null,
);
</script>

<template>
  <Transition name="suck">
    <router-link
      v-if="shown"
      :key="shown.id"
      :to="`/auction/${shown.id}`"
      class="lead"
    >
      <img :src="toCdnUrl(shown.thumbnailImageUrl)" :alt="shown.name" />
    </router-link>
  </Transition>
</template>

<style scoped>
.lead {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 var(--lead-ring, 9px) var(--gold);
  /* ランプの口に向かって縮む */
  transform-origin: -2% 44%;
}
.lead img {
  width: 90%;
  height: 68%;
  object-fit: contain;
  filter: brightness(1.045);
}
.suck-leave-active {
  transition: transform 0.7s cubic-bezier(0.6, 0, 0.9, 0.4);
}
.suck-leave-to {
  transform: scale(0.02);
}
.suck-enter-active {
  transition:
    transform 0.7s 0.15s ease-out,
    opacity 0.3s 0.15s;
}
.suck-enter-from {
  opacity: 0;
  transform: translateX(110%) scale(0.5);
}
</style>
