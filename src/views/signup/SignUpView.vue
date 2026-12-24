<script lang="ts" setup>
import Input from "@/components/ui/input/Input.vue";
import Button from "@/components/ui/button/Button.vue";
import FormField from "@/components/lamp/FormField.vue";
import SmokeScene from "@/components/lamp/SmokeScene.vue";
import TermsCheck from "@/components/lamp/TermsCheck.vue";
import { useRouter } from "vue-router";
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";
import { register } from "@/api/auth";
import { useAuth } from "@/composables/useAuth";
import { watchEffect } from "vue";

const router = useRouter();
const { isAuthenticated, user } = useAuth();

// 仮登録状態でない場合はログインページに遷移
watchEffect(() => {
  if (!isAuthenticated.value || (user.value && !user.value.isPreRegistered)) {
    router.replace("/signin");
  }
});

const schema = toTypedSchema(
  z
    .object({
      email: z
        .string()
        .email({ message: "メールアドレスの形式が正しくありません" }),
      password: z.string().min(8, { message: "8文字以上で入力してください" }),
      passwordConfirm: z
        .string()
        .min(8, { message: "8文字以上で入力してください" }),
      termsAccepted: z
        .boolean()
        .refine((v) => v === true, { message: "利用規約に同意してください" }),
    })
    .refine((d) => d.password === d.passwordConfirm, {
      message: "パスワードが一致しません",
      path: ["passwordConfirm"],
    }),
);

const { defineField, handleSubmit, errors, meta, isSubmitting } = useForm({
  validationSchema: schema,
  initialValues: {
    email: "",
    password: "",
    passwordConfirm: "",
    termsAccepted: false,
  },
});

const [email, emailProps] = defineField("email");
const [password, passwordProps] = defineField("password");
const [passwordConfirm, passwordConfirmProps] = defineField("passwordConfirm");
const [termsAccepted, termsAcceptedProps] = defineField("termsAccepted");

const onSubmit = handleSubmit(async (values) => {
  await register({
    email: values.email,
    password: values.password,
  });
  router.replace({ name: "signup-success" });
});
</script>

<template>
  <SmokeScene title="会員登録">
    <form @submit.prevent="onSubmit">
      <p>普段お使いのメールアドレスやパスワードは入力しないでください。</p>
      <FormField
        v-slot="{ field }"
        label="メールアドレス"
        :error="errors.email"
      >
        <Input
          v-model="email"
          v-bind="{ ...emailProps, ...field }"
          placeholder="mail@example.com"
        />
      </FormField>
      <FormField v-slot="{ field }" label="パスワード" :error="errors.password">
        <Input
          v-model="password"
          v-bind="{ ...passwordProps, ...field }"
          placeholder="p@ssw0rd!"
          type="password"
        />
      </FormField>
      <FormField
        v-slot="{ field }"
        label="パスワード確認"
        :error="errors.passwordConfirm"
      >
        <Input
          v-model="passwordConfirm"
          v-bind="{ ...passwordConfirmProps, ...field }"
          placeholder="p@ssw0rd!"
          type="password"
        />
      </FormField>
      <TermsCheck
        v-model="termsAccepted"
        v-bind="termsAcceptedProps"
        :error="errors.termsAccepted"
      />
      <Button type="submit" size="lg" :disabled="isSubmitting || !meta.valid">
        {{ isSubmitting ? "登録中..." : "登録" }}
      </Button>
    </form>
    <div class="other">
      <p>アカウントをお持ちの場合</p>
      <Button as-child variant="secondary">
        <router-link to="/signin">ログイン</router-link>
      </Button>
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
</style>
