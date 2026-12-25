<script setup lang="ts">
import { computed } from "vue";
import type { SearchItemDto } from "@/api/auction";
import LampPicture from "@/components/lamp/LampPicture.vue";
import type { Sold } from "@/components/lamp/sold";

/** つぎに終わる商品 */
const props = defineProps<{
  lead: SearchItemDto | null;
  sold: Sold | null;
}>();

const shown = computed(() =>
  props.lead
    ? {
        id: props.lead.id,
        name: props.lead.name,
        imageUrl: props.lead.thumbnailImageUrl,
      }
    : null,
);
</script>

<template>
  <LampPicture
    :item="shown"
    :to="shown ? `/auction/${shown.id}` : undefined"
    :sold="sold"
  />
</template>
