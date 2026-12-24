<script setup lang="ts">
import { ref, onMounted, computed, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import {
  getPurchaseStatus,
  createPurchase,
  type PurchaseStatusDto,
  type CreatePurchaseRequest,
} from "@/api/purchases";
import { getAuctionItem } from "@/api/auction";
import { useAuth } from "@/composables/useAuth";
import BusyOverlay from "@/components/lamp/BusyOverlay.vue";
import FormField from "@/components/lamp/FormField.vue";
import PageHead from "@/components/lamp/PageHead.vue";
import { Button } from "@/components/ui/button";
import Input from "@/components/ui/input/Input.vue";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectGroup,
  SelectItem,
} from "@/components/ui/select";
import PaymentMethodModal from "@/components/payment/PaymentMethodModal.vue";
import {
  prefectures as prefectureData,
  findPrefecture,
} from "@/constants/prefectures";
import {
  carrierLabel,
  carrierOptions,
  timeSlotLabel,
  timeSlotOptions,
} from "@/constants/delivery";
import { toCdnUrl } from "@/lib/cdn";
import type { DepositResponse } from "@/api/points";

const props = defineProps<{ id: string }>();

const route = useRoute();
const router = useRouter();
const { isAuthenticated } = useAuth();
const auctionId = Number(props.id);

const loading = ref(true);
const submitting = ref(false);
// 決済完了後の購入API処理中表示用
const purchasing = ref(false);
const status = ref<PurchaseStatusDto | null>(null);
const auction = ref<any | null>(null);
const error = ref<string | null>(null);

// form fields
const prefecture = ref("");
const city = ref("");
// バリデーション用エラーメッセージ
const prefectureError = ref<string | null>(null);
const cityError = ref<string | null>(null);
const addressLine1 = ref("");
const addressLine2 = ref("");
const deliveryDate = ref("");
const deliveryTimeSlot = ref<number | null>(null);
const shippingCarrier = ref<number | null>(null);

// 配送日選択範囲 (今日から14日間)
function formatDate(d: Date) {
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}
const today = new Date();
const minDeliveryDate = formatDate(today);
const maxDeliveryDate = formatDate(
  new Date(today.getFullYear(), today.getMonth(), today.getDate() + 13),
);

const depositToken = ref(""); // 決済モーダル完了後にセット
const showPaymentModal = ref(false);

const purchased = computed(() => status.value?.purchased);

onMounted(async () => {
  if (!isAuthenticated.value) {
    router.replace({ name: "signin", query: { redirect: route.fullPath } });
    return;
  }
  try {
    const [a, s] = await Promise.all([
      getAuctionItem(auctionId),
      getPurchaseStatus(auctionId),
    ]);
    auction.value = a;
    status.value = s;
    if (s.purchased) {
      // prefill
      prefecture.value = s.prefecture || "";
      city.value = s.city || "";
      addressLine1.value = s.addressLine1 || "";
      addressLine2.value = s.addressLine2 || "";
      deliveryDate.value = s.deliveryDate || "";
      deliveryTimeSlot.value = s.deliveryTimeSlot;
      shippingCarrier.value = s.shippingCarrier;
      // 範囲外なら丸め込み（過去 → min、遠すぎる未来 → max）
      if (deliveryDate.value) {
        if (deliveryDate.value < minDeliveryDate)
          deliveryDate.value = minDeliveryDate;
        if (deliveryDate.value > maxDeliveryDate)
          deliveryDate.value = maxDeliveryDate;
      }
    }
  } catch (e: any) {
    error.value = "購入情報の取得に失敗しました";
  } finally {
    loading.value = false;
  }
});

// 入力が完了していて決済未実施の状態で"購入"ボタン活性
const canOpenPayment = computed(() => {
  return (
    !purchased.value &&
    prefecture.value &&
    city.value &&
    addressLine1.value &&
    deliveryDate.value &&
    deliveryTimeSlot.value != null &&
    shippingCarrier.value != null &&
    !submitting.value
  );
});

// 依存セレクト制御
const availablePrefectures = computed(() => prefectureData.map((p) => p.name));
const availableCities = computed(() => {
  if (!prefecture.value) return [] as string[];
  return findPrefecture(prefecture.value)?.cities ?? [];
});

watch(prefecture, (newVal, oldVal) => {
  if (newVal !== oldVal) {
    // 都道府県変更時に市区町村リセット
    city.value = "";
    cityError.value = null;
  }
  prefectureError.value = null;
});

watch(city, () => {
  cityError.value = null;
});

function validateAddressSection() {
  if (!prefecture.value) prefectureError.value = "都道府県を選択してください";
  if (!city.value) cityError.value = "市区町村を選択してください";
  return !prefectureError.value && !cityError.value;
}

function openPaymentModal() {
  if (!validateAddressSection()) return;
  if (!canOpenPayment.value) return;
  showPaymentModal.value = true;
}

async function refreshStatus() {
  try {
    status.value = await getPurchaseStatus(auctionId);
  } catch (e: any) {
    // ignore for silent refresh
  }
}

async function onPaymentCompleted(deposit: DepositResponse) {
  // 決済完了後 -> 2秒間のローディングを挟んでから購入API呼び出し
  depositToken.value = deposit.depositToken;
  showPaymentModal.value = false;
  submitting.value = true;
  purchasing.value = true;
  error.value = null;
  try {
    await new Promise((r) => setTimeout(r, 2000));
    const payload: CreatePurchaseRequest = {
      auctionId,
      prefecture: prefecture.value,
      city: city.value,
      addressLine1: addressLine1.value,
      addressLine2: addressLine2.value || "",
      deliveryDate: deliveryDate.value,
      deliveryTimeSlot: deliveryTimeSlot.value!,
      shippingCarrier: shippingCarrier.value!,
      depositToken: deposit.depositToken,
    };
    await createPurchase(payload);
    router.replace({
      name: "auction-purchase-complete",
      params: { id: auctionId },
    });
  } catch (e: any) {
    error.value = "購入処理に失敗しました";
    await refreshStatus();
  } finally {
    submitting.value = false;
    purchasing.value = false;
  }
}

function backToItem() {
  router.replace({ name: "auction-detail", params: { id: auctionId } });
}

async function onPaymentModalClosed() {
  showPaymentModal.value = false;
  // モーダルクローズ後に最新状況を取得
  await refreshStatus();
}
</script>

<template>
  <PageHead title="落札商品購入">
    <template v-if="auction" #figure>
      <span class="picture"
        ><img :src="toCdnUrl(auction.imageUrl)" alt=""
      /></span>
    </template>
    <p v-if="auction" class="item">
      <span>#{{ auction.id }}</span> {{ auction.name }}
    </p>
    <p v-if="auction">
      落札価格: {{ (auction.currentPrice || 0).toLocaleString() }}円
    </p>
    <p v-if="loading">読み込み中…</p>
    <p v-if="error" class="failed" role="alert">{{ error }}</p>
  </PageHead>
  <section class="lamp-section">
    <div v-if="purchased && status" class="lamp-inner purchased">
      <h2 class="lamp-h2">購入済み情報</h2>
      <dl class="lamp-rows">
        <div>
          <dt>配送業者</dt>
          <dd>{{ carrierLabel(status.shippingCarrier) }}</dd>
        </div>
        <div>
          <dt>お届け日</dt>
          <dd>{{ status.deliveryDate }}</dd>
        </div>
        <div>
          <dt>時間帯</dt>
          <dd>{{ timeSlotLabel(status.deliveryTimeSlot) }}</dd>
        </div>
        <div>
          <dt>お届け先</dt>
          <dd>
            {{ status.prefecture }} {{ status.city }} {{ status.addressLine1 }}
            {{ status.addressLine2 }}
          </dd>
        </div>
      </dl>
      <Button variant="outline" class="mt-6" @click="backToItem">戻る</Button>
    </div>
    <div v-else-if="!loading" class="lamp-inner">
      <h2 class="lamp-h2">配送先情報</h2>
      <div class="fields">
        <FormField v-slot="{ field }" label="都道府県" :error="prefectureError">
          <Select v-model="prefecture">
            <SelectTrigger v-bind="field">
              <SelectValue placeholder="選択してください" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem
                  v-for="p in availablePrefectures"
                  :key="p"
                  :value="p"
                  >{{ p }}</SelectItem
                >
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormField>
        <FormField v-slot="{ field }" label="市区町村" :error="cityError">
          <Select v-model="city" :disabled="!prefecture">
            <SelectTrigger v-bind="field">
              <SelectValue
                :placeholder="
                  prefecture ? '選択してください' : '先に都道府県を選択'
                "
              />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem v-for="c in availableCities" :key="c" :value="c">{{
                  c
                }}</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormField>

        <FormField v-slot="{ field }" label="住所１" class="wide">
          <Input v-model="addressLine1" v-bind="field" type="text" />
        </FormField>
        <FormField v-slot="{ field }" label="住所２ (任意)" class="wide">
          <Input v-model="addressLine2" v-bind="field" type="text" />
        </FormField>
        <FormField v-slot="{ field }" label="お届け日" class="wide">
          <Input
            v-model="deliveryDate"
            v-bind="field"
            type="date"
            :min="minDeliveryDate"
            :max="maxDeliveryDate"
          />
          <p class="hint">
            選択可能期間: {{ minDeliveryDate }} 〜 {{ maxDeliveryDate }}
          </p>
        </FormField>
        <FormField v-slot="{ field }" label="時間帯コード">
          <Select v-model="deliveryTimeSlot">
            <SelectTrigger v-bind="field">
              <SelectValue placeholder="選択してください" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem
                  v-for="opt in timeSlotOptions"
                  :key="opt.value"
                  :value="String(opt.value)"
                  >{{ opt.label }}</SelectItem
                >
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormField>
        <FormField v-slot="{ field }" label="配送業者コード">
          <Select v-model="shippingCarrier">
            <SelectTrigger v-bind="field">
              <SelectValue placeholder="選択してください" />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem
                  v-for="opt in carrierOptions"
                  :key="opt.value"
                  :value="String(opt.value)"
                  >{{ opt.label }}</SelectItem
                >
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormField>
      </div>
      <div class="actions">
        <Button size="lg" :disabled="!canOpenPayment" @click="openPaymentModal">
          {{ submitting ? "実行中..." : "決済方法を選択して購入" }}
        </Button>
        <Button variant="outline" @click="backToItem">戻る</Button>
      </div>
    </div>
  </section>
  <PaymentMethodModal
    :open="showPaymentModal"
    :amount="auction?.currentPrice || 0"
    @close="onPaymentModalClosed"
    @completed="onPaymentCompleted"
  >
    <dl v-if="auction" class="lamp-rows">
      <div>
        <dt class="modal-item">#{{ auction.id }} {{ auction.name }}</dt>
        <dd>落札価格: {{ (auction.currentPrice || 0).toLocaleString() }}円</dd>
      </div>
    </dl>
  </PaymentMethodModal>
  <BusyOverlay v-if="purchasing" title="購入処理中...">
    しばらくそのままでお待ちください
  </BusyOverlay>
</template>

<style scoped>
.picture {
  position: relative;
  z-index: 1;
  flex: none;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 190px;
  height: 190px;
  margin: 0 56px -34px 0;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 8px var(--gold);
}
.picture img {
  width: 78%;
  height: 60%;
  object-fit: contain;
  filter: brightness(1.045);
}
.item {
  padding-right: 280px;
  font-size: 20px;
  font-weight: 900;
  line-height: 1.5;
  overflow-wrap: anywhere;
}
.failed {
  color: var(--hot);
  font-weight: 700;
}
.purchased .lamp-rows {
  max-width: 820px;
}
.fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 20px 24px;
  max-width: 820px;
  padding-top: 22px;
  border-top: 2px solid var(--ink);
}
.wide {
  grid-column: 1 / -1;
}
.hint {
  margin: 0;
  font-size: 15px;
}
.actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 14px;
  margin-top: 32px;
}
.modal-item {
  flex: 1 1 200px;
  font-weight: 700;
  overflow-wrap: anywhere;
}
@media (max-width: 999px) {
  .picture {
    width: 112px;
    height: 112px;
    margin: 0 8px -18px 0;
    box-shadow: 0 0 0 6px var(--gold);
  }
  .item {
    padding: 10px 0 0;
    font-size: 18px;
  }
}
@media (max-width: 699px) {
  .fields {
    grid-template-columns: minmax(0, 1fr);
  }
  .actions > * {
    width: 100%;
  }
}
</style>
