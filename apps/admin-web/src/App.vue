<template>
  <div class="app-shell">
    <header class="topbar">
      <h1>Manager Admin</h1>
      <Menubar :model="menuItems" class="main-menu" />
    </header>
    <main class="main-content">
      <RouterView />
    </main>
  </div>
</template>

<script setup lang="ts">
import Menubar from 'primevue/menubar'
import { computed } from 'vue'
import { useRouter } from 'vue-router'

// 顶部菜单通过路由跳转，保持页面导航入口统一。
const router = useRouter()

const menuItems = computed(() => [
  {
    label: '首页',
    icon: 'pi pi-home',
    command: () => {
      void router.push('/')
    }
  },
  {
    label: '登录',
    icon: 'pi pi-sign-in',
    command: () => {
      void router.push('/login')
    }
  }
])
</script>
