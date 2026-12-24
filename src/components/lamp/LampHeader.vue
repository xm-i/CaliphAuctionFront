<script setup lang="ts">
import { watch } from "vue";
import { useRoute } from "vue-router";
import { useAuth } from "@/composables/useAuth";
import { usePointsBalanceStore } from "@/stores/pointsBalance";

const emit = defineEmits<{ (e: "join"): void }>();

const route = useRoute();
const { isAuthenticated, user } = useAuth();
const pointsStore = usePointsBalanceStore();

watch(
  [isAuthenticated, () => route.path],
  () => pointsStore.updateBalanceFromApi(),
  { immediate: true },
);
</script>

<template>
  <header>
    <div class="inner">
      <router-link to="/" class="logo">カリフオークション</router-link>
      <nav v-if="!isAuthenticated" aria-label="メニュー">
        <router-link to="/search" class="link wide-only"
          >すべてのカテゴリ</router-link
        >
        <router-link to="/signin" class="link">ログイン</router-link>
        <button type="button" class="pill" @click="emit('join')">
          新規登録
        </button>
      </nav>
      <nav v-else aria-label="メニュー">
        <router-link to="/search" class="link wide-only"
          >すべてのカテゴリ</router-link
        >
        <span v-if="pointsStore.balance != null" class="points"
          ><span class="rest">残り</span>
          <strong>{{ pointsStore.balance.toLocaleString() }}</strong>
          ポイント</span
        >
        <router-link to="/mypage/charge" class="link">買い足す</router-link>
        <router-link v-if="user?.isPreRegistered" to="/signup" class="link"
          >本登録</router-link
        >
        <router-link to="/mypage" class="link">マイページ</router-link>
      </nav>
    </div>
  </header>
</template>

<style scoped>
header {
  padding: 0 clamp(16px, 2.4vw, 32px);
}
.inner,
nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}
.inner {
  justify-content: space-between;
  gap: 0 28px;
  min-height: 72px;
  max-width: 1296px;
  margin: 0 auto;
  font-weight: 700;
}
nav {
  gap: 0 22px;
}
.logo {
  font-size: 24px;
  font-weight: 900;
  line-height: 44px;
  white-space: nowrap;
}
.link {
  line-height: 44px;
  text-decoration: underline;
}
.pill {
  min-height: 44px;
  padding: 4px 24px;
  border-radius: 22px;
  background: var(--ink);
  color: #fff;
  font-weight: 700;
}
.pill:hover {
  background: var(--ink-hover);
}
.points strong {
  font-size: 20px;
  font-weight: 900;
}
/* せまい画面ではフッターから開く */
@media (max-width: 899px) {
  .wide-only {
    display: none;
  }
}
@media (max-width: 699px) {
  .inner {
    min-height: 60px;
    gap: 0 8px;
  }
  .logo {
    font-size: 18px;
  }
  nav {
    gap: 0 12px;
    font-size: 15px;
  }
  .pill {
    padding: 4px 14px;
  }
  .points strong {
    font-size: 18px;
  }
}
@media (max-width: 429px) {
  .logo {
    font-size: 17px;
  }
  nav {
    gap: 0 10px;
    font-size: 14px;
  }
  .pill {
    padding: 4px 12px;
  }
  .rest {
    display: none;
  }
}
</style>
