<script setup lang="ts">
import { useEventListener } from "@vueuse/core";
import { onMounted, ref, provide } from "vue";
import type { GenieMood } from "@/components/lamp/genie";
import PageHead from "@/components/lamp/PageHead.vue";

interface SectionMeta {
  id: string;
  title: string;
}

const props = defineProps<{
  title: string;
  description?: string;
  enableToc?: boolean;
  /** 見出しに立つ魔人の表情 */
  mood?: GenieMood;
}>();
const enableToc = props.enableToc !== false;

const sections = ref<SectionMeta[]>([]);
const activeId = ref<string>("");

// Provide a register function for child sections
provide("aboutSectionsRegister", (meta: SectionMeta) => {
  if (!sections.value.find((s) => s.id === meta.id)) {
    sections.value.push(meta);
  }
});

// いま読んでいる項目。上から4割の線をこえた最後の項目を選ぶ
function updateActive() {
  if (!enableToc) return;
  const page = document.documentElement;
  const atBottom = window.innerHeight + window.scrollY >= page.scrollHeight - 2;
  const line = atBottom ? window.innerHeight : window.innerHeight * 0.4;
  const passed = sections.value.filter(
    ({ id }) =>
      (document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <
      line,
  );
  activeId.value = passed[passed.length - 1]?.id ?? "";
}

useEventListener(window, ["scroll", "resize"], updateActive, { passive: true });
onMounted(updateActive);
</script>

<template>
  <PageHead :title="props.title" :mood="props.mood">
    <p v-if="props.description">{{ props.description }}</p>
  </PageHead>
  <div class="lamp-section">
    <div class="lamp-inner columns">
      <article><slot /></article>
      <aside v-if="enableToc && sections.length > 3">
        <nav aria-label="ページ内目次">
          <p>目次</p>
          <ul>
            <li v-for="s in sections" :key="s.id">
              <a :href="`#${s.id}`" :class="{ active: activeId === s.id }">{{
                s.title
              }}</a>
            </li>
          </ul>
        </nav>
      </aside>
    </div>
  </div>
</template>

<style scoped>
.columns {
  display: flex;
  align-items: flex-start;
  gap: 72px;
}
article {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 48px;
  min-width: 0;
  max-width: 860px;
}
aside {
  display: none;
}
nav {
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  border-top: 2px solid var(--ink);
}
nav p {
  margin: 0;
  padding: 10px 4px;
  font-weight: 900;
}
nav ul {
  margin: 0;
  padding: 0;
  list-style: none;
}
nav a {
  display: block;
  padding: 9px 12px 9px 4px;
  border-top: 1px solid var(--line);
  font-size: 15px;
  line-height: 1.5;
}
nav a:hover {
  text-decoration: underline;
}
nav a.active {
  padding-left: 12px;
  background: var(--smoke);
  font-weight: 700;
}
@media (min-width: 1000px) {
  aside {
    position: sticky;
    top: 24px;
    display: block;
    flex: none;
    width: 290px;
    margin-left: auto;
  }
}
@media (max-width: 699px) {
  article {
    gap: 36px;
  }
}

/* 本文。各ページは見た目のクラスを持たず、ここでそろえる */
article {
  line-height: 1.85;
}
article :deep(p) {
  margin: 0;
}
article :deep(h3) {
  margin: 0 0 8px;
  color: inherit;
  font-size: 18px;
  font-weight: 900;
  line-height: 1.5;
}
article :deep(strong) {
  font-weight: 900;
}
article :deep(ul),
article :deep(ol) {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 0;
  padding-left: 1.5em;
}
article :deep(ul) {
  list-style: disc;
}
article :deep(ol) {
  list-style: decimal;
}
article :deep(li ul) {
  margin-top: 6px;
}
article :deep(li::marker) {
  color: var(--smoke-shadow);
  font-weight: 900;
}
article :deep(.note) {
  font-size: 14px;
  line-height: 1.7;
}
article :deep(.two) {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
  gap: 24px 32px;
}
article :deep(.hint) {
  padding: 18px 22px 20px;
  border-radius: 22px;
  background: var(--gold-pale);
}
article :deep(.hint > p) {
  margin-bottom: 8px;
  font-weight: 900;
}
article :deep(.table) {
  overflow-x: auto;
}
article :deep(table) {
  width: 100%;
  border-top: 2px solid var(--ink);
  border-collapse: collapse;
  text-align: left;
}
article :deep(:is(th, td)) {
  padding: 11px 12px 11px 4px;
  border-bottom: 1px solid var(--line);
  vertical-align: top;
}
article :deep(th) {
  font-weight: 900;
  white-space: nowrap;
}
article :deep(thead th) {
  background: var(--smoke);
  padding-left: 12px;
}
article :deep(thead + tbody td) {
  padding-left: 12px;
}
/* 短い項目名を途中で折り返さない */
article :deep(td:first-child) {
  min-width: 7em;
}
article :deep(ul.list) {
  gap: 0;
  padding: 0;
  border-top: 2px solid var(--ink);
  list-style: none;
}
article :deep(ul.list > li) {
  padding: 14px 4px 16px;
  border-bottom: 1px solid var(--line);
}
article :deep(ul.list h3),
article :deep(ul.list p) {
  margin: 0;
}
article :deep(a) {
  font-weight: 700;
  text-decoration: underline;
  overflow-wrap: anywhere;
}
article :deep(.faq) {
  border-top: 2px solid var(--ink);
}
article :deep(details) {
  border-bottom: 1px solid var(--line);
}
article :deep(summary) {
  padding: 14px 4px;
  font-weight: 900;
  cursor: pointer;
}
article :deep(details p) {
  padding: 0 4px 18px 22px;
}
</style>
