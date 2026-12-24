<script setup lang="ts">
import { useRouter } from "vue-router";
import SmokeScene from "@/components/lamp/SmokeScene.vue";
import { Button } from "@/components/ui/button";
import { carrierLabel, timeSlotLabel } from "@/constants/delivery";
import { ref, onMounted } from "vue";
import { getPurchaseStatus } from "@/api/purchases";

const props = defineProps<{ id: string }>();

const router = useRouter();
const auctionId = Number(props.id);
const loading = ref(true);
const status = ref<any | null>(null);
const error = ref<string | null>(null);

onMounted(async () => {
  try {
    status.value = await getPurchaseStatus(auctionId);
  } catch (e: any) {
    error.value = "購入結果の取得に失敗しました";
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <SmokeScene title="購入が完了しました">
    <p v-if="loading" class="message">読み込み中…</p>
    <template v-else>
      <p v-if="error" class="message failed" role="alert">{{ error }}</p>
      <dl v-else class="lamp-rows">
        <div>
          <dt>オークションID</dt>
          <dd>{{ auctionId }}</dd>
        </div>
        <div>
          <dt>お届け日</dt>
          <dd>{{ status?.deliveryDate }}</dd>
        </div>
        <div>
          <dt>時間帯</dt>
          <dd>{{ timeSlotLabel(status?.deliveryTimeSlot) }}</dd>
        </div>
        <div>
          <dt>配送業者</dt>
          <dd>{{ carrierLabel(status?.shippingCarrier) }}</dd>
        </div>
        <div>
          <dt>住所</dt>
          <dd>
            {{ status?.prefecture }} {{ status?.city }}
            {{ status?.addressLine1 }} {{ status?.addressLine2 }}
          </dd>
        </div>
      </dl>
      <div class="actions">
        <Button @click="() => router.replace({ name: 'mypage-won' })"
          >落札履歴へ</Button
        >
        <Button
          variant="secondary"
          @click="
            () =>
              router.replace({
                name: 'auction-detail',
                params: { id: auctionId },
              })
          "
          >商品へ戻る</Button
        >
      </div>
    </template>
  </SmokeScene>
</template>

<style scoped>
.lamp-rows {
  --rows-line: #8fbfae;
}
.message {
  margin: 0;
  font-weight: 700;
}
.failed {
  color: var(--hot);
}
.actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 28px;
}
</style>
