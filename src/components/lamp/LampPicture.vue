<script setup lang="ts">
import { RouterLink } from "vue-router";
import { toCdnUrl } from "@/lib/cdn";
import type { Sold } from "@/components/lamp/sold";

/** ランプの口にある商品の円。落札されたら、だれがいくらで落札したかを重ねる */
defineProps<{
  item: { id: number; name: string; imageUrl: string } | null;
  to?: string;
  sold?: Sold | null;
}>();
</script>

<template>
  <Transition name="picture">
    <component
      :is="to ? RouterLink : 'div'"
      v-if="item"
      :key="item.id"
      :to="to"
      class="picture"
    >
      <span class="photo"
        ><img :src="toCdnUrl(item.imageUrl)" :alt="item.name"
      /></span>
      <span v-if="sold" class="sold">
        <span class="who">{{ sold.name }}</span>
        <span class="price"
          >{{ sold.price.toLocaleString()
          }}<span class="unit">円で落札</span></span
        >
      </span>
    </component>
  </Transition>
</template>

<style scoped>
.picture {
  position: absolute;
  inset: 0;
}
.photo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 var(--lead-ring, 9px) var(--gold);
}
.photo img {
  width: 90%;
  height: 68%;
  object-fit: contain;
  filter: brightness(1.045);
}
.sold {
  position: absolute;
  left: 50%;
  bottom: -4%;
  display: flex;
  flex-direction: column;
  align-items: center;
  min-width: 78%;
  max-width: 116%;
  padding: 8px 20px 10px;
  border-radius: 20px;
  background: var(--hot);
  color: #fff;
  font-weight: 900;
  line-height: 1.2;
  white-space: nowrap;
  transform: translateX(-50%) rotate(-4deg);
  animation: stamp 0.35s cubic-bezier(0.2, 1.4, 0.5, 1);
}
.who {
  overflow: hidden;
  max-width: 100%;
  font-size: var(--sold-who, 18px);
  text-overflow: ellipsis;
}
.price {
  font-size: var(--sold-price, 38px);
  letter-spacing: -0.03em;
}
.unit {
  font-size: 0.55em;
  letter-spacing: 0;
}
@keyframes stamp {
  from {
    opacity: 0;
    transform: translateX(-50%) rotate(-4deg) scale(1.7);
  }
}
.picture-leave-active {
  transition:
    transform 0.4s ease-in,
    opacity 0.4s;
}
.picture-leave-to {
  opacity: 0;
  transform: translateY(-24px);
}
.picture-enter-active {
  transition:
    transform 0.7s 0.3s ease-out,
    opacity 0.3s 0.3s;
}
.picture-enter-from {
  opacity: 0;
  transform: translateX(110%) scale(0.5);
}
</style>
