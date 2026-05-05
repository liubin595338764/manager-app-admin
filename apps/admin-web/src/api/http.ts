import axios, { AxiosError } from 'axios'
import { clearAuthToken, getAuthToken } from '../utils/auth'

export interface ApiEnvelope<T> {
  code: number
  message: string
  requestId: string
  data: T
}

export class ApiBusinessError extends Error {
  constructor (
    public readonly code: number,
    message: string
  ) {
    super(message)
  }
}

// 统一 HTTP 客户端，集中处理 token 注入与异常兜底。
export const http = axios.create({
  baseURL: import.meta.env.VITE_API_BASE ?? '/admin-api',
  timeout: 10000
})

http.interceptors.request.use((config) => {
  const token = getAuthToken()

  // 所有管理端接口自动附带 Bearer token，避免页面层重复传参。
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

http.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    // 后端 token 失效会返回 401，这里统一清理本地登录态。
    if (error.response?.status === 401) {
      clearAuthToken()
    }

    return Promise.reject(error)
  }
)

// 按后端约定解包统一响应结构，并把业务错误转换成异常。
export async function requestApi<T> (request: Promise<{ data: ApiEnvelope<T> }>): Promise<T> {
  const response = await request

  if (response.data.code !== 0) {
    throw new ApiBusinessError(response.data.code, response.data.message || '请求失败')
  }

  return response.data.data
}
