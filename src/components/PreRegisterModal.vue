<script setup lang="ts">
import { RouterLink } from "vue-router";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import Input from "@/components/ui/input/Input.vue";
import FormField from "@/components/lamp/FormField.vue";
import TermsCheck from "@/components/lamp/TermsCheck.vue";
import { preRegister } from "@/api/auth";
import { useAuthStore } from "@/stores/auth";
import { useForm } from "vee-validate";
import { toTypedSchema } from "@vee-validate/zod";
import { z } from "zod";

const props = defineProps<{ open: boolean }>();
const emit = defineEmits<{
  (e: "update:open", value: boolean): void;
  (e: "registered"): void;
}>();

const authStore = useAuthStore();

const schema = toTypedSchema(
  z.object({
    username: z
      .string()
      .min(3, { message: "3文字以上で入力してください" })
      .max(50, { message: "50文字以下で入力してください" }),
    termsAccepted: z
      .boolean()
      .refine((v) => v === true, { message: "利用規約に同意してください" }),
  }),
);

const { defineField, handleSubmit, errors, meta, isSubmitting, resetForm } =
  useForm({
    validationSchema: schema,
    initialValues: {
      username: "",
      termsAccepted: false,
    },
  });

const [username, usernameProps] = defineField("username");
const [termsAccepted, termsAcceptedProps] = defineField("termsAccepted");

const onSubmit = handleSubmit(async (values) => {
  try {
    const res = await preRegister({ username: values.username });
    // Auto-login with returned credentials
    await authStore.login({
      userId: res.userId,
      password: res.password,
    });
    emit("update:open", false);
    emit("registered");
  } catch (e: any) {
    // Error is handled by the store's login method
  }
});

function onOpenChange(value: boolean) {
  if (!value) {
    resetForm();
  }
  emit("update:open", value);
}
</script>

<template>
  <AlertDialog :open="props.open" @update:open="onOpenChange">
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>仮会員登録</AlertDialogTitle>
        <AlertDialogDescription>
          ユーザー名を入力して仮会員登録を行ってください。
        </AlertDialogDescription>
      </AlertDialogHeader>

      <form class="flex flex-col gap-4" @submit.prevent="onSubmit">
        <FormField
          v-slot="{ field }"
          label="ユーザー名"
          :error="errors.username"
        >
          <Input
            v-model="username"
            v-bind="{ ...usernameProps, ...field }"
            placeholder="ユーザー名を入力"
            :disabled="isSubmitting"
          />
        </FormField>
        <TermsCheck
          v-model="termsAccepted"
          v-bind="termsAcceptedProps"
          :error="errors.termsAccepted"
          :disabled="isSubmitting"
        />
        <Button type="submit" size="lg" :disabled="isSubmitting || !meta.valid">
          {{ isSubmitting ? "登録中..." : "登録" }}
        </Button>
      </form>

      <p>
        すでにアカウントをお持ちの方は<RouterLink
          to="/signin"
          class="font-bold underline"
          @click="onOpenChange(false)"
          >ログイン</RouterLink
        >してください。
      </p>

      <AlertDialogFooter>
        <AlertDialogCancel :disabled="isSubmitting">閉じる</AlertDialogCancel>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>
</template>
