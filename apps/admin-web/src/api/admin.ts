import { http, requestApi } from './http'
import type { AdminLoginResult, AppChannel, AppVersion, EnableStatus, ManagedApp, Platform, UpdateMode, VersionStatus } from '../types/domain'

export interface AppFilters {
  status?: EnableStatus
  appKey?: string
  appName?: string
}

export interface ChannelFilters {
  appId: number
  platform?: Platform
  channelCode?: string
  status?: EnableStatus
}

export interface VersionFilters {
  appId: number
  platform?: Platform
  channelCode?: string
  status?: VersionStatus
  versionName?: string
  buildNumber?: number
}

export interface VersionPayload {
  platform: Platform
  channelCode: string
  versionName: string
  buildNumber: number
  title?: string
  releaseNotes?: string
  updateMode: UpdateMode
  downloadUrl?: string
  fallbackUrl?: string
  minSupportedBuild: number
  forceUpdate: boolean
  status: VersionStatus
}

// 管理员登录接口。
export async function loginAdmin (payload: { username: string, password: string }): Promise<AdminLoginResult> {
  return requestApi(http.post('/auth/login', payload))
}

// App 列表查询。
export async function getApps (filters: AppFilters = {}): Promise<ManagedApp[]> {
  const data = await requestApi<{ items: ManagedApp[] }>(http.get('/apps', { params: filters }))
  return data.items
}

// 新增 App。
export async function createApp (payload: {
  appName: string
  appKey: string
  description?: string
  status: EnableStatus
}): Promise<ManagedApp> {
  return requestApi(http.post('/apps', payload))
}

// 编辑 App。
export async function updateApp (appId: number, payload: {
  appName: string
  appKey: string
  description?: string
}): Promise<ManagedApp> {
  return requestApi(http.put(`/apps/${appId}`, payload))
}

// App 启用禁用。
export async function toggleAppStatus (appId: number, status: EnableStatus): Promise<void> {
  const action = status === 'enabled' ? 'enable' : 'disable'
  await requestApi(http.post(`/apps/${appId}/${action}`))
}

// 渠道列表查询。
export async function getChannels (filters: ChannelFilters): Promise<AppChannel[]> {
  const { appId, ...params } = filters
  const data = await requestApi<{ items: AppChannel[] }>(http.get(`/apps/${appId}/channels`, { params }))
  return data.items
}

// 初始化默认渠道。
export async function initDefaultChannels (appId: number): Promise<{ created: number, skipped: number, items: AppChannel[] }> {
  return requestApi(http.post(`/apps/${appId}/channels/init-default`))
}

// 新增渠道。
export async function createChannel (appId: number, payload: {
  platform: Platform
  channelCode: string
  channelName: string
  packageName?: string
  bundleId?: string
  marketUrl?: string
  downloadUrl?: string
  fallbackUrl?: string
  status: EnableStatus
}): Promise<AppChannel> {
  return requestApi(http.post(`/apps/${appId}/channels`, payload))
}

// 编辑渠道。
export async function updateChannel (channelId: number, payload: {
  channelName: string
  packageName?: string
  bundleId?: string
  marketUrl?: string
  downloadUrl?: string
  fallbackUrl?: string
}): Promise<AppChannel> {
  return requestApi(http.put(`/channels/${channelId}`, payload))
}

// 渠道启用禁用。
export async function toggleChannelStatus (channelId: number, status: EnableStatus): Promise<void> {
  const action = status === 'enabled' ? 'enable' : 'disable'
  await requestApi(http.post(`/channels/${channelId}/${action}`))
}

// 版本列表查询。
export async function getVersions (filters: VersionFilters): Promise<AppVersion[]> {
  const { appId, ...params } = filters
  const data = await requestApi<{ items: AppVersion[] }>(http.get(`/apps/${appId}/versions`, { params }))
  return data.items
}

// 新增版本。
export async function createVersion (appId: number, payload: VersionPayload): Promise<AppVersion> {
  return requestApi(http.post(`/apps/${appId}/versions`, payload))
}

// 编辑版本。
export async function updateVersion (versionId: number, payload: Omit<VersionPayload, 'platform' | 'channelCode'>): Promise<AppVersion> {
  return requestApi(http.put(`/versions/${versionId}`, payload))
}

// 发布版本。
export async function publishVersion (versionId: number): Promise<void> {
  await requestApi(http.post(`/versions/${versionId}/publish`))
}

// 下线版本。
export async function offlineVersion (versionId: number): Promise<void> {
  await requestApi(http.post(`/versions/${versionId}/offline`))
}

// 删除版本。
export async function deleteVersion (versionId: number): Promise<void> {
  await requestApi(http.delete(`/versions/${versionId}`))
}
