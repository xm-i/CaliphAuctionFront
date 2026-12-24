<script setup lang="ts">
import { inject, onMounted } from "vue";

const props = defineProps<{ title?: string; id?: string }>();
const register = inject<(meta: { id: string; title: string }) => void>(
  "aboutSectionsRegister",
  () => {},
);

const sectionId =
  props.id ||
  (props.title
    ? props.title
        .toLowerCase()
        .replace(/[^a-z0-9一-龯ぁ-んァ-ヶー]/gi, "-")
        .replace(/--+/g, "-")
        .replace(/^-|-$/g, "")
    : "");

onMounted(() => {
  if (props.title && sectionId) {
    register({ id: sectionId, title: props.title });
  }
});
</script>

<template>
  <section :id="sectionId" data-about-section>
    <h2 v-if="title" class="lamp-h2">{{ title }}</h2>
    <div class="body"><slot /></div>
  </section>
</template>

<style scoped>
section {
  scroll-margin-top: 24px;
}
.body {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
