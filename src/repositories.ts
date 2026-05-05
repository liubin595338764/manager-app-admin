import { executeInsert, executeSql, queryMany, queryOne } from './db'
import type { SqlValue } from './db'
import type { AdminUser, AppChannel, AppVersion, EnableStatus, ManagedApp, Platform, UpdateMode, VersionStatus } from './domain'

export async function findAdminByUsername (username: string): Promise<AdminUser | null> {
  return queryOne<AdminUser>(
    'SELECT id, username, password_hash, status FROM admin_user WHERE username = ? LIMIT 1',
    [username]
  )
}

export async function listApps (filters: { status?: EnableStatus, appKey?: string, appName?: string }): Promise<ManagedApp[]> {
  const where: string[] = []
  const params: SqlValue[] = []

  if (filters.status) {
    where.push('status = ?')
    params.push(filters.status)
  }

  if (filters.appKey) {
    where.push('app_key = ?')
    params.push(filters.appKey)
  }

  if (filters.appName) {
    where.push('app_name LIKE ?')
    params.push(`%${filters.appName}%`)
  }

  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : ''
  return queryMany<ManagedApp>(
    `SELECT id, app_name, app_key, description, status, created_at, updated_at FROM app ${whereSql} ORDER BY id DESC`,
    params
  )
}

export async function findAppById (id: number): Promise<ManagedApp | null> {
  return queryOne<ManagedApp>(
    'SELECT id, app_name, app_key, description, status, created_at, updated_at FROM app WHERE id = ? LIMIT 1',
    [id]
  )
}

export async function findAppByKey (appKey: string): Promise<ManagedApp | null> {
  return queryOne<ManagedApp>(
    'SELECT id, app_name, app_key, description, status, created_at, updated_at FROM app WHERE app_key = ? LIMIT 1',
    [appKey]
  )
}

export async function createApp (payload: { appName: string, appKey: string, description?: string, status: EnableStatus }): Promise<number> {
  return executeInsert(
    `INSERT INTO app (app_name, app_key, description, status, created_at, updated_at)
     VALUES (?, ?, ?, ?, NOW(), NOW())`,
    [payload.appName, payload.appKey, payload.description ?? null, payload.status]
  )
}

export async function updateApp (id: number, payload: { appName: string, appKey: string, description?: string }): Promise<void> {
  await executeSql(
    `UPDATE app SET app_name = ?, app_key = ?, description = ?, updated_at = NOW() WHERE id = ?`,
    [payload.appName, payload.appKey, payload.description ?? null, id]
  )
}

export async function updateAppStatus (id: number, status: EnableStatus): Promise<void> {
  await executeSql('UPDATE app SET status = ?, updated_at = NOW() WHERE id = ?', [status, id])
}

export async function listChannels (filters: { appId: number, platform?: Platform, channelCode?: string, status?: EnableStatus }): Promise<AppChannel[]> {
  const where = ['app_id = ?']
  const params: SqlValue[] = [filters.appId]

  if (filters.platform) {
    where.push('platform = ?')
    params.push(filters.platform)
  }

  if (filters.channelCode) {
    where.push('channel_code = ?')
    params.push(filters.channelCode)
  }

  if (filters.status) {
    where.push('status = ?')
    params.push(filters.status)
  }

  return queryMany<AppChannel>(
    `SELECT id, app_id, platform, channel_code, channel_name, package_name, bundle_id, market_url,
            download_url, fallback_url, status, created_at, updated_at
     FROM app_channel
     WHERE ${where.join(' AND ')}
     ORDER BY id DESC`,
    params
  )
}

export async function findChannelById (id: number): Promise<AppChannel | null> {
  return queryOne<AppChannel>(
    `SELECT id, app_id, platform, channel_code, channel_name, package_name, bundle_id, market_url,
            download_url, fallback_url, status, created_at, updated_at
     FROM app_channel
     WHERE id = ?
     LIMIT 1`,
    [id]
  )
}

export async function findChannelByKey (appId: number, platform: Platform, channelCode: string): Promise<AppChannel | null> {
  return queryOne<AppChannel>(
    `SELECT id, app_id, platform, channel_code, channel_name, package_name, bundle_id, market_url,
            download_url, fallback_url, status, created_at, updated_at
     FROM app_channel
     WHERE app_id = ? AND platform = ? AND channel_code = ?
     LIMIT 1`,
    [appId, platform, channelCode]
  )
}

export async function createChannel (payload: {
  appId: number
  platform: Platform
  channelCode: string
  channelName: string
  packageName?: string
  bundleId?: string
  marketUrl?: string
  downloadUrl?: string
  fallbackUrl?: string
  status: EnableStatus
}): Promise<number> {
  return executeInsert(
    `INSERT INTO app_channel (
       app_id, platform, channel_code, channel_name, package_name, bundle_id, market_url,
       download_url, fallback_url, status, created_at, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
    [
      payload.appId,
      payload.platform,
      payload.channelCode,
      payload.channelName,
      payload.packageName ?? null,
      payload.bundleId ?? null,
      payload.marketUrl ?? null,
      payload.downloadUrl ?? null,
      payload.fallbackUrl ?? null,
      payload.status
    ]
  )
}

export async function updateChannel (id: number, payload: {
  channelName: string
  packageName?: string
  bundleId?: string
  marketUrl?: string
  downloadUrl?: string
  fallbackUrl?: string
}): Promise<void> {
  await executeSql(
    `UPDATE app_channel
     SET channel_name = ?, package_name = ?, bundle_id = ?, market_url = ?, download_url = ?, fallback_url = ?, updated_at = NOW()
     WHERE id = ?`,
    [
      payload.channelName,
      payload.packageName ?? null,
      payload.bundleId ?? null,
      payload.marketUrl ?? null,
      payload.downloadUrl ?? null,
      payload.fallbackUrl ?? null,
      id
    ]
  )
}

export async function updateChannelStatus (id: number, status: EnableStatus): Promise<void> {
  await executeSql('UPDATE app_channel SET status = ?, updated_at = NOW() WHERE id = ?', [status, id])
}

export async function listVersions (filters: {
  appId: number
  platform?: Platform
  channelCode?: string
  status?: VersionStatus
  versionName?: string
  buildNumber?: number
}): Promise<AppVersion[]> {
  const where = ['app_id = ?']
  const params: SqlValue[] = [filters.appId]

  if (filters.platform) {
    where.push('platform = ?')
    params.push(filters.platform)
  }

  if (filters.channelCode) {
    where.push('channel_code = ?')
    params.push(filters.channelCode)
  }

  if (filters.status) {
    where.push('status = ?')
    params.push(filters.status)
  }

  if (filters.versionName) {
    where.push('version_name LIKE ?')
    params.push(`%${filters.versionName}%`)
  }

  if (filters.buildNumber !== undefined) {
    where.push('build_number = ?')
    params.push(filters.buildNumber)
  }

  return queryMany<AppVersion>(
    `SELECT id, app_id, platform, channel_code, version_name, build_number, title, release_notes,
            update_mode, download_url, fallback_url, min_supported_build, force_update, status,
            published_at, created_at, updated_at
     FROM app_version
     WHERE ${where.join(' AND ')}
     ORDER BY build_number DESC, id DESC`,
    params
  )
}

export async function findVersionById (id: number): Promise<AppVersion | null> {
  return queryOne<AppVersion>(
    `SELECT id, app_id, platform, channel_code, version_name, build_number, title, release_notes,
            update_mode, download_url, fallback_url, min_supported_build, force_update, status,
            published_at, created_at, updated_at
     FROM app_version
     WHERE id = ?
     LIMIT 1`,
    [id]
  )
}

export async function findLatestPublishedVersion (appId: number, platform: Platform, channelCode: string): Promise<AppVersion | null> {
  return queryOne<AppVersion>(
    `SELECT id, app_id, platform, channel_code, version_name, build_number, title, release_notes,
            update_mode, download_url, fallback_url, min_supported_build, force_update, status,
            published_at, created_at, updated_at
     FROM app_version
     WHERE app_id = ? AND platform = ? AND channel_code = ? AND status = 'published'
     ORDER BY build_number DESC, id DESC
     LIMIT 1`,
    [appId, platform, channelCode]
  )
}

export async function createVersion (payload: {
  appId: number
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
}): Promise<number> {
  return executeInsert(
    `INSERT INTO app_version (
       app_id, platform, channel_code, version_name, build_number, title, release_notes,
       update_mode, download_url, fallback_url, min_supported_build, force_update, status,
       published_at, created_at, updated_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CASE WHEN ? = 'published' THEN NOW() ELSE NULL END, NOW(), NOW())`,
    [
      payload.appId,
      payload.platform,
      payload.channelCode,
      payload.versionName,
      payload.buildNumber,
      payload.title ?? null,
      payload.releaseNotes ?? null,
      payload.updateMode,
      payload.downloadUrl ?? null,
      payload.fallbackUrl ?? null,
      payload.minSupportedBuild,
      payload.forceUpdate ? 1 : 0,
      payload.status,
      payload.status
    ]
  )
}

export async function updateVersion (id: number, payload: {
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
}): Promise<void> {
  await executeSql(
    `UPDATE app_version
     SET version_name = ?, build_number = ?, title = ?, release_notes = ?, update_mode = ?,
         download_url = ?, fallback_url = ?, min_supported_build = ?, force_update = ?, status = ?,
         published_at = CASE WHEN ? = 'published' THEN COALESCE(published_at, NOW()) ELSE published_at END,
         updated_at = NOW()
     WHERE id = ?`,
    [
      payload.versionName,
      payload.buildNumber,
      payload.title ?? null,
      payload.releaseNotes ?? null,
      payload.updateMode,
      payload.downloadUrl ?? null,
      payload.fallbackUrl ?? null,
      payload.minSupportedBuild,
      payload.forceUpdate ? 1 : 0,
      payload.status,
      payload.status,
      id
    ]
  )
}

export async function publishVersion (id: number): Promise<void> {
  await executeSql("UPDATE app_version SET status = 'published', published_at = NOW(), updated_at = NOW() WHERE id = ?", [id])
}

export async function offlineVersion (id: number): Promise<void> {
  await executeSql("UPDATE app_version SET status = 'offline', updated_at = NOW() WHERE id = ?", [id])
}

export async function deleteVersion (id: number): Promise<void> {
  await executeSql('DELETE FROM app_version WHERE id = ?', [id])
}

export async function createVersionCheckLog (payload: {
  appId: number | null
  appKey: string
  platform: string
  channelCode: string
  currentVersion?: string
  currentBuild: number
  latestVersion: string
  latestBuild: number
  hasUpdate: boolean
  forceUpdate: boolean
  updateMode?: string | null
  packageName?: string
  deviceBrand?: string
  systemVersion?: string
  ip?: string
  userAgent?: string
}): Promise<void> {
  await executeSql(
    `INSERT INTO version_check_log (
       app_id, app_key, platform, channel_code, current_version, current_build, latest_version,
       latest_build, has_update, force_update, update_mode, package_name, device_brand,
       system_version, ip, user_agent, created_at
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())`,
    [
      payload.appId,
      payload.appKey,
      payload.platform,
      payload.channelCode,
      payload.currentVersion ?? null,
      payload.currentBuild,
      payload.latestVersion,
      payload.latestBuild,
      payload.hasUpdate ? 1 : 0,
      payload.forceUpdate ? 1 : 0,
      payload.updateMode ?? null,
      payload.packageName ?? null,
      payload.deviceBrand ?? null,
      payload.systemVersion ?? null,
      payload.ip ?? null,
      payload.userAgent ?? null
    ]
  )
}
