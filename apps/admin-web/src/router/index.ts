import { createRouter, createWebHistory } from 'vue-router'
import AdminLayout from '../layouts/AdminLayout.vue'
import AppsView from '../views/AppsView.vue'
import ChannelsView from '../views/ChannelsView.vue'
import LoginView from '../views/LoginView.vue'
import VersionsView from '../views/VersionsView.vue'
import { getAuthToken } from '../utils/auth'

// 管理端路由，除登录页外统一挂在后台布局下。
export const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
      meta: {
        requiresAuth: false
      }
    },
    {
      path: '/',
      component: AdminLayout,
      meta: {
        requiresAuth: true
      },
      children: [
        {
          path: '',
          redirect: '/apps'
        },
        {
          path: 'apps',
          name: 'apps',
          component: AppsView
        },
        {
          path: 'channels',
          name: 'channels',
          component: ChannelsView
        },
        {
          path: 'versions',
          name: 'versions',
          component: VersionsView
        }
      ]
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/apps'
    }
  ]
})

router.beforeEach((to) => {
  const token = getAuthToken()
  const requiresAuth = to.matched.some((record) => record.meta.requiresAuth)

  // 未登录访问受保护页面时，强制跳登录并记录回跳路径。
  if (requiresAuth && !token) {
    return {
      path: '/login',
      query: {
        redirect: to.fullPath
      }
    }
  }

  // 已登录访问登录页时，直接进入后台首页。
  if (to.path === '/login' && token) {
    return '/apps'
  }

  return true
})
