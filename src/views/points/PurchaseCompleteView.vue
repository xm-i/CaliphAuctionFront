<script setup lang="ts">
import { useRouter } from "vue-router";
import { onMounted, computed } from "vue";
import { usePointsPurchaseStore } from "@/stores/pointsPurchase";
import { Button } from "@/components/ui/button";
import SmokeScene from "@/components/lamp/SmokeScene.vue";

const router = useRouter();
const store = usePointsPurchaseStore();
const plan = computed(() => store.purchasedPlan || store.selectedPlan);
const result = computed(() => store.purchaseResult);

onMounted(() => {
  if (!plan.value) {
    router.replace({ name: "mypage" });
  }
});

const backToMypage = () => {
  store.resetAll();
  if (window.opener && window.name === "chargePointsWindow") {
    window.close();
  } else {
    router.replace({ name: "mypage" });
  }
};
</script>

<template>
  <SmokeScene title="購入が完了しました">
    <p class="lead">
      ポイントは即時に反映されています。下記の内容をご確認ください。
    </p>
    <template v-if="plan">
      <h2 class="lamp-h2">購入内容</h2>
      <dl class="lamp-rows">
        <div>
          <dt>プラン</dt>
          <dd>{{ plan.name }}</dd>
        </div>
        <div>
          <dt>ポイント</dt>
          <dd>{{ plan.points.toLocaleString() }}ポイント</dd>
        </div>
        <div>
          <dt>価格</dt>
          <dd>{{ plan.price.toLocaleString() }}円</dd>
        </div>
        <template v-if="result">
          <div>
            <dt>付与ポイント</dt>
            <dd>+{{ result.addedPoints.toLocaleString() }}ポイント</dd>
          </div>
          <div>
            <dt>新しい残高</dt>
            <dd>{{ result.newBalance.toLocaleString() }}ポイント</dd>
          </div>
        </template>
      </dl>
      <p class="after">このウィンドウを閉じるとマイページに戻ります。</p>
    </template>
    <Button size="lg" class="w-full" @click="backToMypage"
      >マイページに戻る</Button
    >
  </SmokeScene>
</template>

<style scoped>
.lead {
  margin: 0 0 24px;
}
.lamp-rows {
  --rows-line: #8fbfae;
}
.after {
  margin: 16px 0 20px;
}
</style>
