import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import VueDevTools from 'vite-plugin-vue-devtools'
import UnoCSS from '@unocss/vite'

export default defineConfig({
  // 注入 Vue、开发调试工具和 UnoCSS 原子化样式能力。
  plugins: [vue(), VueDevTools(), UnoCSS()],
  server: {
    port: 5173,
    // 本地开发时把 /admin-api 转发到后端服务，避免浏览器跨域问题。
    proxy: {
      '/admin-api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true
      },
      '/api': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true
      }
    }
  }
})
