<template>
  <div class="login-page">
    <Card class="login-card">
      <template #title>管理员登录</template>
      <template #content>
        <form class="login-form" @submit.prevent="onSubmit">
          <div class="field-group">
            <label for="username">用户名</label>
            <InputText
              id="username"
              v-model.trim="username"
              placeholder="请输入用户名"
            />
          </div>

          <div class="field-group">
            <label for="password">密码</label>
            <Password
              id="password"
              v-model="password"
              placeholder="请输入密码"
              :feedback="false"
              toggle-mask
              fluid
            />
          </div>

          <Button
            type="submit"
            :label="loading ? '登录中...' : '登录'"
            :loading="loading"
            icon="pi pi-sign-in"
          />

          <Message
            v-if="errorText"
            severity="error"
            size="small"
            variant="simple"
            >{{ errorText }}</Message
          >
        </form>
      </template>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import Button from "primevue/button";
import Card from "primevue/card";
import InputText from "primevue/inputtext";
import Message from "primevue/message";
import Password from "primevue/password";
import { loginAdmin } from "../api/admin";
import { ApiBusinessError } from "../api/http";
import { setAuthToken } from "../utils/auth";

const router = useRouter();
const route = useRoute();

const username = ref(""); // admin
const password = ref(""); // admin123
const loading = ref(false);
const errorText = ref("");

// 登录后优先跳回用户原本想访问的页面。
const redirectPath = computed(() =>
  typeof route.query.redirect === "string" ? route.query.redirect : "/apps",
);

const onSubmit = async (): Promise<void> => {
  loading.value = true;
  errorText.value = "";

  try {
    const data = await loginAdmin({
      username: username.value,
      password: password.value,
    });

    // 登录成功后持久化 token，再跳转到受保护页面。
    setAuthToken(data.token);
    await router.push(redirectPath.value);
  } catch (error) {
    if (error instanceof ApiBusinessError) {
      errorText.value = error.message || "账号或密码错误";
    } else {
      errorText.value = "登录失败，请检查网络或后端服务状态。";
    }
  } finally {
    loading.value = false;
  }
};
</script>
