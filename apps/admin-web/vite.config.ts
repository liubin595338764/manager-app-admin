import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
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
