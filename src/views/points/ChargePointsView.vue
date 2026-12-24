<script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import { Button } from "@/components/ui/button";
import {
  getPointPlans,
  type PointPlanDto,
  purchasePoints,
  type DepositResponse,
} from "@/api/points";
import { Check } from "lucide-vue-next";
import BusyOverlay from "@/components/lamp/BusyOverlay.vue";
import PageHead from "@/components/lamp/PageHead.vue";
import PaymentMethodModal from "@/components/payment/PaymentMethodModal.vue";
import { usePointsPurchaseStore } from "@/stores/pointsPurchase";
import { usePointsBalanceStore } from "@/stores/pointsBalance";

const router = useRouter();
const isPopup = ref(false);

const loading = ref<boolean>(false);
const error = ref<string | null>(null);
const plans = ref<PointPlanDto[]>([]);
const selecting = ref<number | null>(null);
const showPaymentModal = ref(false);
const purchasing = ref(false);
const purchaseError = ref<string | null>(null);
const deposit = ref<DepositResponse | null>(null);

const fetchPlans = async () => {
  loading.value = true;
  error.value = null;
  try {
    const data = await getPointPlans();
    plans.value = data.sort((a, b) => a.price - b.price);
  } catch (e: any) {
    error.value = "取得に失敗しました";
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  isPopup.value = !!window.opener && window.name === "chargePointsWindow";
  fetchPlans();
});

const closeOrBack = () => {
  if (isPopup.value) {
    window.close();
  } else {
    router.push({ name: "mypage" });
  }
};

const selectPlan = (id: number) => {
  selecting.value = id;
};

const store = usePointsPurchaseStore();
const balanceStore = usePointsBalanceStore();

const selectedPlan = computed(
  () => plans.value.find((p) => p.id === selecting.value) || null,
);

function discountPercent(plan: PointPlanDto) {
  return Math.round((1 - plan.price / plan.points) * 100);
}

function proceed() {
  if (!selectedPlan.value) return;
  store.selectPlan(selectedPlan.value);
  showPaymentModal.value = true;
}

async function onPaymentCompleted(d: DepositResponse) {
  deposit.value = d;
  showPaymentModal.value = false;
  if (!selectedPlan.value) return;
  purchasing.value = true;
  purchaseError.value = null;
  try {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const res = await purchasePoints({
      depositToken: d.depositToken,
      pointPlanId: selectedPlan.value.id,
    });
    store.setDeposit(d);
    store.setPurchaseResult(res);
    await balanceStore.updateBalanceFromApi();
    router.replace({ name: "points-complete" });
  } catch (e: any) {
    purchaseError.value = "ポイント購入処理に失敗しました";
  } finally {
    purchasing.value = false;
  }
}

async function onPaymentModalClosed() {
  showPaymentModal.value = false;
}
</script>

<template>
  <div class="close">
    <button type="button" class="lamp-link" @click="closeOrBack">閉じる</button>
  </div>
  <PageHead title="ポイント購入">
    <p>
      ご希望のポイントパックを選び、次へ進んで支払い方法を選択します。価格は税込表示です。
    </p>
  </PageHead>
  <section class="lamp-section">
    <div class="lamp-inner columns">
      <div class="plans">
        <h2 class="lamp-h2">ポイントプランを選択</h2>
        <p v-if="loading" class="message">読み込み中…</p>
        <p v-else-if="error" class="message failed" role="alert">{{ error }}</p>
        <p v-else-if="!plans.length" class="message">
          利用可能なプランがありません。
        </p>
        <ul v-else>
          <li v-for="plan in plans" :key="plan.id">
            <button
              type="button"
              class="plan"
              :aria-pressed="selecting === plan.id"
              @click="selectPlan(plan.id)"
            >
              <span class="what">
                <span class="name"
                  >{{ plan.name
                  }}<span v-if="plan.price < plan.points" class="bonus"
                    >BONUS</span
                  ></span
                >
                <span class="points"
                  >{{ plan.points.toLocaleString()
                  }}<span class="unit">ポイント</span></span
                >
              </span>
              <span class="cost">
                <span class="price"
                  >{{ plan.price.toLocaleString()
                  }}<span class="unit">円</span></span
                >
                <span v-if="plan.price < plan.points" class="off"
                  >{{ discountPercent(plan) }}% OFF 相当</span
                >
                <span class="rate"
                  >{{ (plan.price / plan.points).toFixed(2) }} 円 / pt</span
                >
              </span>
              <span class="chosen"
                ><Check aria-hidden="true" /><span>選択中</span></span
              >
            </button>
          </li>
        </ul>
      </div>
      <div class="next">
        <Button
          size="lg"
          class="w-full"
          :disabled="!selecting || loading || !!error"
          @click="proceed"
        >
          選択したプランで進む
        </Button>
        <Button variant="outline" class="w-full" @click="closeOrBack"
          >キャンセル</Button
        >
        <p v-if="purchaseError" class="failed" role="alert">
          {{ purchaseError }}
        </p>
        <div class="notes">
          <p>
            ご購入いただいたポイントは即時反映され、入札やサービス利用にお使いいただけます。
          </p>
          <p>
            購入後の返金・キャンセルは承れませんので、金額をよくご確認ください。
          </p>
          <p>不明点がある場合は、購入前にサポートまでお問い合わせください。</p>
        </div>
      </div>
    </div>
  </section>
  <PaymentMethodModal
    :open="showPaymentModal"
    :amount="selectedPlan?.price || 0"
    @completed="onPaymentCompleted"
    @close="onPaymentModalClosed"
  >
    <dl v-if="selectedPlan" class="lamp-rows">
      <div>
        <dt>{{ selectedPlan.name }}</dt>
        <dd>{{ selectedPlan.price.toLocaleString() }}円</dd>
      </div>
      <div>
        <dt>ポイント</dt>
        <dd>{{ selectedPlan.points.toLocaleString() }}ポイント</dd>
      </div>
      <div v-if="selectedPlan.price < selectedPlan.points">
        <dt>お得度</dt>
        <dd>{{ discountPercent(selectedPlan) }}% OFF 相当</dd>
      </div>
    </dl>
  </PaymentMethodModal>
  <BusyOverlay v-if="purchasing" title="購入処理中...">
    しばらくそのままでお待ちください
  </BusyOverlay>
</template>

<style scoped>
.close {
  display: flex;
  justify-content: flex-end;
  max-width: 1360px;
  width: 100%;
  margin: 0 auto;
  padding: 8px clamp(16px, 2.4vw, 32px) 0;
}
.columns {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 32px 72px;
}
.plans {
  flex: 1.7 1 480px;
  min-width: 0;
}
.next {
  flex: 1 1 320px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
ul {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin: 0;
  padding: 0;
  list-style: none;
}
.plan {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  min-height: 92px;
  padding: 10px 22px;
  border: 2px solid var(--ink);
  border-radius: 26px;
  background: #fff;
  text-align: left;
}
.plan:hover {
  background: var(--gold-pale);
}
.plan[aria-pressed="true"] {
  background: var(--gold);
}
.what,
.cost {
  display: flex;
  flex-direction: column;
}
.what {
  flex: 1;
  min-width: 0;
}
.name {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 2px 10px;
  font-size: 15px;
  font-weight: 700;
}
.bonus {
  padding: 0 10px;
  border-radius: 11px;
  background: var(--ink);
  color: #fff;
  font-size: 12px;
  line-height: 22px;
}
.points {
  font-size: 30px;
  font-weight: 900;
  line-height: 1.25;
  letter-spacing: -0.02em;
}
.unit {
  font-size: 15px;
  letter-spacing: 0;
}
.cost {
  align-items: flex-end;
  line-height: 1.35;
}
.price {
  font-size: 22px;
  font-weight: 900;
}
.off {
  color: var(--hot);
  font-size: 15px;
  font-weight: 900;
}
.rate {
  font-size: 13px;
}
.chosen {
  flex: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 44px;
  font-size: 13px;
  font-weight: 900;
  line-height: 1.4;
}
.chosen svg {
  width: 28px;
  height: 28px;
  padding: 4px;
  border: 2px solid var(--ink);
  border-radius: 50%;
  color: transparent;
  stroke-width: 4;
}
.chosen span {
  visibility: hidden;
}
.plan[aria-pressed="true"] .chosen svg {
  background: var(--ink);
  color: #fff;
}
.plan[aria-pressed="true"] .chosen span {
  visibility: visible;
}
.notes {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 2px solid var(--ink);
  font-size: 15px;
}
.notes p {
  margin: 0 0 8px;
}
.message {
  margin: 0;
  padding: 18px 0;
  font-weight: 700;
}
.failed {
  margin: 0;
  color: var(--hot);
  font-weight: 700;
}
@media (max-width: 699px) {
  .plans,
  .next {
    flex-basis: 100%;
  }
  .plan {
    gap: 8px;
    padding: 10px 14px 10px 18px;
  }
  .points {
    font-size: 26px;
  }
}
</style>
