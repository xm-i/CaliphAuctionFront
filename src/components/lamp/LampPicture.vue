<script setup lang="ts">
import { RouterLink } from "vue-router";
import { toCdnUrl } from "@/lib/cdn";

/** ランプの口にある商品の円。item を null にするとランプへ吸い込まれる */
withDefaults(
  defineProps<{
    item: { id: number; name: string; imageUrl: string } | null;
    to?: string;
    /** 現れるときに、けむりに乗ってくるか、ランプから出てくるか */
    from?: "smoke" | "lamp";
  }>(),
  { to: undefined, from: "smoke" },
);
</script>

<template>
  <Transition :name="`picture-${from}`">
    <component
      :is="to ? RouterLink : 'div'"
      v-if="item"
      :key="item.id"
      :to="to"
      class="picture"
    >
      <img :src="toCdnUrl(item.imageUrl)" :alt="item.name" />
    </component>
  </Transition>
</template>

<style scoped>
.picture {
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
.picture img {
  width: 90%;
  height: 68%;
  object-fit: contain;
  filter: brightness(1.045);
}
.picture-smoke-leave-active,
.picture-lamp-leave-active {
  transition: transform 0.7s cubic-bezier(0.6, 0, 0.9, 0.4);
}
.picture-smoke-leave-to,
.picture-lamp-leave-to,
.picture-lamp-enter-from {
  transform: scale(0.02);
}
.picture-lamp-enter-active {
  transition: transform 0.6s cubic-bezier(0.1, 0.6, 0.4, 1);
}
.picture-smoke-enter-active {
  transition:
    transform 0.7s 0.15s ease-out,
    opacity 0.3s 0.15s;
}
.picture-smoke-enter-from {
  opacity: 0;
  transform: translateX(110%) scale(0.5);
}
</style>
