export const platforms = ['ios', 'android', 'harmonyos'] as const
export type Platform = typeof platforms[number]

export const enableStatuses = ['enabled', 'disabled'] as const
export type EnableStatus = typeof enableStatuses[number]

export const updateModes = ['appstore', 'market', 'apk', 'web'] as const
export type UpdateMode = typeof updateModes[number]

export const versionStatuses = ['draft', 'published', 'offline'] as const
export type VersionStatus = typeof versionStatuses[number]

export interface AdminUser {
  id: number
  username: string
  password_hash: string
  status: EnableStatus
}

export interface ManagedApp {
  id: number
  app_name: string
  app_key: string
  description: string | null
  status: EnableStatus
  created_at: Date
  updated_at: Date
}

export interface AppChannel {
  id: number
  app_id: number
  platform: Platform
  channel_code: string
  channel_name: string
  package_name: string | null
  bundle_id: string | null
  market_url: string | null
  download_url: string | null
  fallback_url: string | null
  status: EnableStatus
  created_at: Date
  updated_at: Date
}

export interface AppVersion {
  id: number
  app_id: number
  platform: Platform
  channel_code: string
  version_name: string
  build_number: number
  title: string | null
  release_notes: string | null
  update_mode: UpdateMode
  download_url: string | null
  fallback_url: string | null
  min_supported_build: number
  force_update: number | boolean
  status: VersionStatus
  published_at: Date | null
  created_at: Date
  updated_at: Date
}

export interface VersionCheckResponse {
  hasUpdate: boolean
  forceUpdate: boolean
  latestVersion: string
  latestBuild: number
  platform: Platform
  channel: string
  title: string | null
  releaseNotes: string | null
  updateMode: UpdateMode | null
  downloadUrl: string | null
  fallbackUrl: string | null
  minSupportedBuild: number
}
