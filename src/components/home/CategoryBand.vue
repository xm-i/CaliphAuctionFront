<script setup lang="ts">
import { onMounted, ref } from "vue";
import { getCategories, type CategoryDto } from "@/api/auction";
import lampImage from "@/assets/home/lamp.png";
import { toCdnUrl } from "@/lib/cdn";

// カテゴリの顔にする商品写真
const CATEGORY_PHOTOS: Record<number, string> = {
  1: "/images/iphone16e.jpg",
  2: "/images/apple-imac-24-retina-4.5k-mqrt3j.jpg",
  3: "/images/dysonv8.jpg",
  4: "/images/classic-mini-sfc.jpg",
  5: "/images/apple-watch-se-3-gps-40mm-meh54j.jpg",
};

const categories = ref<CategoryDto[]>([]);

onMounted(async () => {
  try {
    categories.value = await getCategories();
  } catch {
    // 一覧へのリンクは残るので、カテゴリだけ出さない
  }
});

function photo(category: CategoryDto) {
  const path = CATEGORY_PHOTOS[category.id];
  return path ? toCdnUrl(path) : lampImage;
}
</script>

<template>
  <section class="band">
    <div class="inner">
      <div class="head">
        <h2>なにを呼び出す？</h2>
        <router-link to="/search" class="all"
          >開催中の商品をぜんぶ見る</router-link
        >
      </div>
      <ul>
        <li v-for="c in categories" :key="c.id">
          <router-link :to="`/search?categoryId=${c.id}`">
            <span class="photo"
              ><img :src="photo(c)" alt="" loading="lazy"
            /></span>
            <span class="label"
              ><template v-for="(word, i) in c.name.split('・')" :key="i"
                ><template v-if="i > 0">・<wbr /></template>{{ word }}</template
              ></span
            >
          </router-link>
        </li>
      </ul>
    </div>
  </section>
</template>

<style scoped>
.band {
  position: relative;
  padding: 44px clamp(16px, 2.4vw, 32px) 48px;
  background: var(--smoke);
}
.inner {
  max-width: 1296px;
  margin: 0 auto;
}
.head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 4px 24px;
  padding-bottom: 26px;
}
h2 {
  margin: 0;
  color: inherit;
  font-size: clamp(28px, 7.4vw, 36px);
  font-weight: 900;
  line-height: 1.35;
}
.all {
  font-size: 17px;
  font-weight: 700;
  line-height: 44px;
  text-decoration: underline;
  white-space: nowrap;
}
ul {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 26px 20px;
  margin: 0;
  padding: 0;
  list-style: none;
}
li {
  flex: 1 1 190px;
  min-width: 0;
}
a:not(.all) {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  font-size: 18px;
  font-weight: 900;
  line-height: 1.35;
  text-align: center;
}
.label {
  word-break: keep-all;
}
.photo {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 190px;
  max-width: 100%;
  aspect-ratio: 1;
  overflow: hidden;
  border-radius: 50%;
  background: #fff;
  transition: box-shadow 0.15s;
}
.photo img {
  width: 78%;
  height: 59%;
  object-fit: contain;
  filter: brightness(1.045);
}
a:hover .photo,
a:focus-visible .photo {
  box-shadow: 0 0 0 7px var(--gold);
}
@media (min-width: 700px) and (max-width: 1099px) {
  li {
    flex: 1 1 0;
  }
  a:not(.all) {
    font-size: 16px;
  }
}
@media (max-width: 699px) {
  ul {
    gap: 22px 12px;
  }
  /* 3つと2つの2段 */
  li {
    flex: 0 1 calc((100% - 24px) / 3);
  }
  a:not(.all) {
    gap: 9px;
    font-size: 13px;
  }
}
</style>
