import axios from 'axios'

// 统一 HTTP 客户端，便于集中处理鉴权、错误提示与重试策略。
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE ?? '/admin-api',
  timeout: 10000
})

http.interceptors.response.use(
  (response) => response,
  (error) => {
    // 这里保留原始错误，页面层按场景决定如何提示。
    return Promise.reject(error)
  }
)
