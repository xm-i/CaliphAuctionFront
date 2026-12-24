<script setup lang="ts">
const links = [
  { to: "/search", label: "すべてのカテゴリ" },
  { to: "/about/what-is", label: "カリフオークションとは" },
  { to: "/about/company", label: "会社概要" },
  { to: "/about/careers", label: "採用情報" },
  { to: "/about/news", label: "お知らせ" },
  { to: "/about/shipping", label: "配送について" },
  { to: "/about/safety", label: "安心・安全への取り組み" },
  { to: "/about/system-requirements", label: "動作環境" },
  { to: "/about/support", label: "お客様サポート" },
  { to: "/about/privacy", label: "プライバシーポリシー" },
  { to: "/about/terms", label: "利用規約" },
];
</script>

<template>
  <footer>
    <div class="inner">
      <nav aria-label="サイトの案内">
        <router-link v-for="l in links" :key="l.to" :to="l.to">{{
          l.label
        }}</router-link>
      </nav>
      <div class="maker">
        <a href="https://github.com/xm-i" target="_blank" rel="noopener"
          >&copy; 2025 nakamori</a
        >
        <a href="https://www.xm-i.net/" target="_blank" rel="noopener"
          >他製品（xm-i.net）</a
        >
        <a
          href="https://github.com/xm-i/CaliphAuctionFront"
          target="_blank"
          rel="noopener"
          >GitHub</a
        >
      </div>
    </div>
  </footer>
</template>

<style scoped>
footer {
  padding: 20px clamp(16px, 2.4vw, 32px) 28px;
  border-top: 2px solid var(--ink);
  background: #fff;
  font-size: 15px;
  font-weight: 500;
}
.inner {
  max-width: 1296px;
  margin: 0 auto;
}
nav,
.maker {
  display: flex;
  flex-wrap: wrap;
  gap: 0 18px;
}
nav {
  margin-bottom: 8px;
}
a {
  line-height: 40px;
}
a:hover {
  text-decoration: underline;
}
</style>
