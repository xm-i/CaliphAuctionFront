<script setup lang="ts">
import { computed } from "vue";
import { AuctionStatus, type SearchItemDto } from "@/api/auction";
import LampPicture from "@/components/lamp/LampPicture.vue";

/** つぎに終わる商品。終了するとランプへ吸い込まれる */
const props = defineProps<{ lead: SearchItemDto | null }>();

const shown = computed(() =>
  props.lead && props.lead.status !== AuctionStatus.Ended
    ? {
        id: props.lead.id,
        name: props.lead.name,
        imageUrl: props.lead.thumbnailImageUrl,
      }
    : null,
);
</script>

<template>
  <LampPicture :item="shown" :to="shown ? `/auction/${shown.id}` : undefined" />
</template>
