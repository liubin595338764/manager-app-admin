<template>
  <div class="admin-layout">
    <header class="admin-header">
      <div class="header-brand">
        <h1>App 版本管理后台</h1>
        <p>多平台多渠道版本管理（MVP）</p>
      </div>
      <Button severity="secondary" icon="pi pi-sign-out" label="退出登录" @click="logout" />
    </header>

    <div class="admin-body">
      <aside class="admin-sidebar">
        <Menu :model="menus" class="side-menu" />
      </aside>

      <main class="admin-main">
        <RouterView />
      </main>
    </div>

    <!-- 统一挂载全局确认弹窗和消息提示，供所有子页面复用。 -->
    <ConfirmDialog />
    <Toast position="top-right" />
  </div>
</template>

<script setup lang="ts">
import Button from 'primevue/button'
import ConfirmDialog from 'primevue/confirmdialog'
import Menu from 'primevue/menu'
import Toast from 'primevue/toast'
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { clearAuthToken } from '../utils/auth'

const router = useRouter()

// 侧边栏菜单统一通过路由跳转，便于后续扩展菜单权限控制。
const menus = computed(() => [
  {
    label: '管理功能',
    items: [
      {
        label: 'App 管理',
        icon: 'pi pi-th-large',
        command: () => {
          void router.push('/apps')
        }
      },
      {
        label: '渠道管理',
        icon: 'pi pi-sitemap',
        command: () => {
          void router.push('/channels')
        }
      },
      {
        label: '版本管理',
        icon: 'pi pi-tags',
        command: () => {
          void router.push('/versions')
        }
      }
    ]
  }
])

const logout = async (): Promise<void> => {
  // 退出时清除 token，再回到登录页。
  clearAuthToken()
  await router.push('/login')
}
</script>
