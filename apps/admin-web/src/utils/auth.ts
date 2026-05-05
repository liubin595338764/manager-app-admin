const TOKEN_KEY = 'admin_token'

// 统一读取 token，避免页面直接依赖 localStorage 细节。
export function getAuthToken (): string {
  return localStorage.getItem(TOKEN_KEY) ?? ''
}

// 登录成功后统一写入 token。
export function setAuthToken (token: string): void {
  localStorage.setItem(TOKEN_KEY, token)
}

// 退出登录或鉴权失败时清理 token。
export function clearAuthToken (): void {
  localStorage.removeItem(TOKEN_KEY)
}
