<template>
  <Card class="login-card">
    <template #title>登录</template>
    <template #content>
      <form class="login-form" @submit.prevent="onSubmit">
        <div class="field-group">
          <label for="username">用户名</label>
          <InputText id="username" v-model.trim="username" placeholder="请输入用户名" />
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

        <Message v-if="errorText" severity="error" size="small" variant="simple">{{ errorText }}</Message>
      </form>
    </template>
  </Card>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import Button from 'primevue/button'
import Card from 'primevue/card'
import InputText from 'primevue/inputtext'
import Message from 'primevue/message'
import Password from 'primevue/password'
import { http } from '../api/http'

// 登录页预置最小交互，后续可以扩展 token 持久化与路由守卫。
const username = ref('admin')
const password = ref('admin123')
const loading = ref(false)
const errorText = ref('')
// 使用路由实例在登录成功后跳转到首页。
const router = useRouter()

// 定义登录接口的响应类型，便于在页面层做业务码判断。
interface LoginResponse {
  code: number
  message: string
  requestId: string
  data: {
    token: string
    user: {
      id: number
      username: string
    }
  }
}

const onSubmit = async (): Promise<void> => {
  loading.value = true
  errorText.value = ''

  try {
    const response = await http.post<LoginResponse>('/auth/login', {
      username: username.value,
      password: password.value
    })

    // 该后端约定始终返回 200，需要以 code 字段判断业务是否成功。
    if (response.data.code !== 0) {
      errorText.value = response.data.message || '登录失败，请检查账号密码。'
      return
    }

    // 登录成功后先持久化 token，再跳转到首页。
    localStorage.setItem('admin_token', response.data.data.token)
    await router.push('/')
  } catch {
    errorText.value = '登录失败，请检查账号密码或后端服务状态。'
  } finally {
    loading.value = false
  }
}
</script>
