<script lang="ts" setup>
import Input from "@/components/ui/input/Input.vue";
import Button from "@/components/ui/button/Button.vue";
import FormField from "@/components/lamp/FormField.vue";
import SmokeScene from "@/components/lamp/SmokeScene.vue";
import { useJoin } from "@/components/lamp/join";
import { useRouter, useRoute } from "vue-router";
import { useAuth } from "@/composables/useAuth";
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

const router = useRouter();
const route = useRoute();
const { login, loading, error } = useAuth();
const join = useJoin();

const schema = toTypedSchema(
  z.object({
    email: z
      .string()
      .email({ message: "メールアドレスの形式が正しくありません" }),
    password: z.string().min(8, { message: "8文字以上で入力してください" }),
  }),
);

const { handleSubmit, errors, defineField, meta } = useForm({
  validationSchema: schema,
  initialValues: { email: "", password: "" },
});

const [email, emailProps] = defineField("email");
const [password, passwordProps] = defineField("password");

const onSubmit = handleSubmit(async (values) => {
  await login(values);
  const redirect = (route.query.redirect as string) || { name: "home" };
  router.replace(redirect);
});
</script>

<template>
  <SmokeScene title="ログイン">
    <form @submit.prevent="onSubmit">
      <FormField
        v-slot="{ field }"
        label="メールアドレス"
        :error="errors.email"
      >
        <Input
          v-model="email"
          v-bind="{ ...emailProps, ...field }"
          autocomplete="email"
          placeholder="mail@example.com"
        />
      </FormField>
      <FormField v-slot="{ field }" label="パスワード" :error="errors.password">
        <Input
          v-model="password"
          v-bind="{ ...passwordProps, ...field }"
          placeholder="p@ssw0rd!"
          type="password"
          autocomplete="current-password"
        />
      </FormField>
      <p>
        <router-link to="/about/terms" target="_blank" class="lamp-link"
          >利用規約</router-link
        >および<router-link
          to="/about/privacy"
          target="_blank"
          class="lamp-link"
          >プライバシーポリシー</router-link
        >に同意の上、ログインへお進みください。
      </p>
      <p v-if="error" class="failed" role="alert">{{ error }}</p>
      <Button type="submit" size="lg" :disabled="loading || !meta.valid">
        {{ loading ? "処理中..." : "ログイン" }}
      </Button>
      <p class="trouble">ログインできない場合</p>
    </form>
    <div class="other">
      <p>アカウントをお持ちでないですか？</p>
      <Button variant="secondary" @click="join">会員登録</Button>
    </div>
  </SmokeScene>
</template>

<style scoped>
form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}
p {
  margin: 0;
  word-break: auto-phrase;
}
.other {
  margin-top: 32px;
  padding-top: 24px;
  border-top: 2px solid var(--ink);
}
.other p {
  margin-bottom: 10px;
  font-weight: 700;
}
.failed {
  color: var(--hot);
  font-weight: 700;
}
.trouble {
  font-size: 15px;
  text-align: right;
}
</style>
