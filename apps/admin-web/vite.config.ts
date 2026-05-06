import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import VueDevTools from 'vite-plugin-vue-devtools'
import UnoCSS from '@unocss/vite'

export default defineConfig({
  // 注入 Vue、开发调试工具和 UnoCSS 原子化样式能力。
  plugins: [vue(), VueDevTools(), UnoCSS()],
  server: {
    // 本地开发模式下前端页面端口使用 8011。
    port: 8011,
    // 本地开发时把 /admin-api 转发到后端服务，避免浏览器跨域问题。
    proxy: {
      '/admin-api': {
        // 代理到本地 API 服务端口 8010。
        target: 'http://127.0.0.1:8010',
        changeOrigin: true
      },
      '/api': {
        // 代理到本地 API 服务端口 8010。
        target: 'http://127.0.0.1:8010',
        changeOrigin: true
      }
    }
  }
})
