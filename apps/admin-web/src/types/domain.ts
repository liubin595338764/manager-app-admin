export type Platform = 'ios' | 'android' | 'harmonyos'
export type EnableStatus = 'enabled' | 'disabled'
export type VersionStatus = 'draft' | 'published' | 'offline'
export type UpdateMode = 'appstore' | 'market' | 'apk' | 'web'

export interface AdminLoginResult {
  token: string
  user: {
    id: number
    username: string
  }
}

export interface ManagedApp {
  id: number
  app_name: string
  app_key: string
  description: string | null
  status: EnableStatus
  created_at: string
  updated_at: string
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
  created_at: string
  updated_at: string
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
  force_update: boolean | number
  status: VersionStatus
  published_at: string | null
  created_at: string
  updated_at: string
}
