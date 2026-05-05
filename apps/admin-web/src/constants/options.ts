import type { EnableStatus, Platform, UpdateMode, VersionStatus } from '../types/domain'

// 平台下拉选项，保持与后端枚举一致。
export const platformOptions: Array<{ label: string, value: Platform }> = [
  { label: 'iOS', value: 'ios' },
  { label: 'Android', value: 'android' },
  { label: 'HarmonyOS', value: 'harmonyos' }
]

// 启用状态选项，供 App 和渠道复用。
export const enableStatusOptions: Array<{ label: string, value: EnableStatus }> = [
  { label: '启用', value: 'enabled' },
  { label: '禁用', value: 'disabled' }
]

// 版本状态选项。
export const versionStatusOptions: Array<{ label: string, value: VersionStatus }> = [
  { label: '草稿', value: 'draft' },
  { label: '已发布', value: 'published' },
  { label: '已下线', value: 'offline' }
]

// 更新方式选项。
export const updateModeOptions: Array<{ label: string, value: UpdateMode }> = [
  { label: 'App Store', value: 'appstore' },
  { label: '应用市场', value: 'market' },
  { label: 'APK 下载', value: 'apk' },
  { label: 'H5 页面', value: 'web' }
]
