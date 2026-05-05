import type { FastifyInstance } from 'fastify'
import { ApiError } from './http'
import type { EnableStatus, Platform, UpdateMode, VersionCheckResponse, VersionStatus } from './domain'
import {
  createApp,
  createChannel,
  createVersion,
  createVersionCheckLog,
  deleteVersion,
  findAdminByUsername,
  findAppById,
  findAppByKey,
  findChannelById,
  findChannelByKey,
  findLatestPublishedVersion,
  findVersionById,
  listApps,
  listChannels,
  listVersions,
  offlineVersion,
  publishVersion,
  updateApp,
  updateAppStatus,
  updateChannel,
  updateChannelStatus,
  updateVersion
} from './repositories'

export async function loginAdmin (fastify: FastifyInstance, payload: { username: string, password: string }) {
  const admin = await findAdminByUsername(payload.username)

  if (!admin || admin.password_hash !== payload.password) {
    throw new ApiError(40101, '账号或密码错误')
  }

  if (admin.status !== 'enabled') {
    throw new ApiError(40301, '管理员账号已禁用')
  }

  return {
    token: fastify.jwt.sign({ adminId: admin.id, username: admin.username }),
    user: {
      id: admin.id,
      username: admin.username
    }
  }
}

export async function createManagedApp (payload: { appName: string, appKey: string, description?: string, status: EnableStatus }) {
  const exists = await findAppByKey(payload.appKey)
  if (exists) {
    throw new ApiError(40001, 'appKey 已存在')
  }

  const id = await createApp(payload)
  return findAppById(id)
}

export async function updateManagedApp (id: number, payload: { appName: string, appKey: string, description?: string }) {
  const current = await findAppById(id)
  if (!current) {
    throw new ApiError(40401, 'App 不存在')
  }

  const exists = await findAppByKey(payload.appKey)
  if (exists && exists.id !== id) {
    throw new ApiError(40001, 'appKey 已存在')
  }

  await updateApp(id, payload)
  return findAppById(id)
}

export async function changeAppStatus (id: number, status: EnableStatus): Promise<void> {
  const current = await findAppById(id)
  if (!current) {
    throw new ApiError(40401, 'App 不存在')
  }

  await updateAppStatus(id, status)
}

export async function listManagedApps (filters: { status?: EnableStatus, appKey?: string, appName?: string }) {
  return listApps(filters)
}

export async function createManagedChannel (payload: {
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
}) {
  await ensureAppExists(payload.appId)

  const exists = await findChannelByKey(payload.appId, payload.platform, payload.channelCode)
  if (exists) {
    throw new ApiError(40001, '同一 App + 平台 + 渠道已存在')
  }

  const id = await createChannel(payload)
  return findChannelById(id)
}

export async function updateManagedChannel (id: number, payload: {
  channelName: string
  packageName?: string
  bundleId?: string
  marketUrl?: string
  downloadUrl?: string
  fallbackUrl?: string
}) {
  const current = await findChannelById(id)
  if (!current) {
    throw new ApiError(40401, '渠道不存在')
  }

  await updateChannel(id, payload)
  return findChannelById(id)
}

export async function changeChannelStatus (id: number, status: EnableStatus): Promise<void> {
  const current = await findChannelById(id)
  if (!current) {
    throw new ApiError(40401, '渠道不存在')
  }

  await updateChannelStatus(id, status)
}

export async function listManagedChannels (filters: { appId: number, platform?: Platform, channelCode?: string, status?: EnableStatus }) {
  await ensureAppExists(filters.appId)
  return listChannels(filters)
}

export async function initDefaultChannelsForApp (appId: number) {
  // 初始化前先校验 App 是否存在，避免创建无效的孤立渠道数据。
  await ensureAppExists(appId)

  const defaults: Array<{ platform: Platform, channelCode: string, channelName: string }> = [
    { platform: 'ios', channelCode: 'appstore', channelName: 'App Store' },
    { platform: 'android', channelCode: 'all', channelName: 'Android 通用渠道' },
    { platform: 'android', channelCode: 'huawei', channelName: '华为应用市场' },
    { platform: 'android', channelCode: 'xiaomi', channelName: '小米应用商店' },
    { platform: 'android', channelCode: 'oppo', channelName: 'OPPO 软件商店' },
    { platform: 'android', channelCode: 'vivo', channelName: 'vivo 应用商店' },
    { platform: 'android', channelCode: 'yingyongbao', channelName: '应用宝' },
    { platform: 'android', channelCode: 'official', channelName: '官网渠道' },
    { platform: 'harmonyos', channelCode: 'huawei', channelName: '华为应用市场（鸿蒙）' }
  ]

  let created = 0
  let skipped = 0

  for (const channel of defaults) {
    const exists = await findChannelByKey(appId, channel.platform, channel.channelCode)

    // 已存在的默认渠道不重复创建，确保接口可幂等重试。
    if (exists) {
      skipped += 1
      continue
    }

    await createChannel({
      appId,
      platform: channel.platform,
      channelCode: channel.channelCode,
      channelName: channel.channelName,
      status: 'enabled'
    })
    created += 1
  }

  return {
    created,
    skipped,
    // 返回最新渠道列表，方便前端初始化后直接刷新展示。
    items: await listChannels({ appId })
  }
}

export async function createManagedVersion (payload: VersionMutationPayload & { appId: number, platform: Platform, channelCode: string }) {
  await ensureAppExists(payload.appId)
  validateVersionPayload(payload)

  const exists = await listVersions({
    appId: payload.appId,
    platform: payload.platform,
    channelCode: payload.channelCode,
    buildNumber: payload.buildNumber
  })

  if (exists.length > 0) {
    throw new ApiError(40001, '同一 App + 平台 + 渠道下 buildNumber 不能重复')
  }

  const id = await createVersion(payload)
  return findVersionById(id)
}

export async function updateManagedVersion (id: number, payload: VersionMutationPayload) {
  const current = await findVersionById(id)
  if (!current) {
    throw new ApiError(40401, '版本不存在')
  }

  validateVersionPayload(payload)

  const exists = await listVersions({
    appId: current.app_id,
    platform: current.platform,
    channelCode: current.channel_code,
    buildNumber: payload.buildNumber
  })

  if (exists.some((item) => item.id !== id)) {
    throw new ApiError(40001, '同一 App + 平台 + 渠道下 buildNumber 不能重复')
  }

  await updateVersion(id, payload)
  return findVersionById(id)
}

export async function publishManagedVersion (id: number): Promise<void> {
  const current = await findVersionById(id)
  if (!current) {
    throw new ApiError(40401, '版本不存在')
  }

  if (!current.download_url) {
    throw new ApiError(40001, '发布版本前必须配置 downloadUrl')
  }

  await publishVersion(id)
}

export async function offlineManagedVersion (id: number): Promise<void> {
  const current = await findVersionById(id)
  if (!current) {
    throw new ApiError(40401, '版本不存在')
  }

  await offlineVersion(id)
}

export async function deleteManagedVersion (id: number): Promise<void> {
  const current = await findVersionById(id)
  if (!current) {
    throw new ApiError(40401, '版本不存在')
  }

  if (current.status === 'published') {
    throw new ApiError(40001, '已发布版本不能直接删除，请先下线')
  }

  await deleteVersion(id)
}

export async function listManagedVersions (filters: {
  appId: number
  platform?: Platform
  channelCode?: string
  status?: VersionStatus
  versionName?: string
  buildNumber?: number
}) {
  await ensureAppExists(filters.appId)
  return listVersions(filters)
}

export async function checkVersion (payload: {
  appKey: string
  platform: Platform
  channel: string
  currentVersion?: string
  currentBuild: number
  packageName?: string
  deviceBrand?: string
  systemVersion?: string
  ip?: string
  userAgent?: string
}): Promise<VersionCheckResponse> {
  const app = await findAppByKey(payload.appKey)

  if (!app || app.status !== 'enabled') {
    const result = noUpdate(payload.platform, payload.channel, payload.currentVersion, payload.currentBuild)
    await writeCheckLog(payload, null, result)
    return result
  }

  let latest = await findLatestPublishedVersion(app.id, payload.platform, payload.channel)

  // 渠道专属版本不存在时，回退到 all，保证多渠道维护成本可控。
  if (!latest && payload.channel !== 'all') {
    latest = await findLatestPublishedVersion(app.id, payload.platform, 'all')
  }

  if (!latest) {
    const result = noUpdate(payload.platform, payload.channel, payload.currentVersion, payload.currentBuild)
    await writeCheckLog(payload, app.id, result)
    return result
  }

  const hasUpdate = payload.currentBuild < latest.build_number
  const forceUpdate = hasUpdate && (Boolean(latest.force_update) || payload.currentBuild < latest.min_supported_build)

  const result: VersionCheckResponse = {
    hasUpdate,
    forceUpdate,
    latestVersion: latest.version_name,
    latestBuild: latest.build_number,
    platform: latest.platform,
    channel: latest.channel_code,
    title: hasUpdate ? latest.title : null,
    releaseNotes: hasUpdate ? latest.release_notes : null,
    updateMode: hasUpdate ? latest.update_mode : null,
    downloadUrl: hasUpdate ? latest.download_url : null,
    fallbackUrl: hasUpdate ? latest.fallback_url : null,
    minSupportedBuild: latest.min_supported_build
  }

  await writeCheckLog(payload, app.id, result)
  return result
}

interface VersionMutationPayload {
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

async function ensureAppExists (appId: number): Promise<void> {
  const app = await findAppById(appId)
  if (!app) {
    throw new ApiError(40401, 'App 不存在')
  }
}

function validateVersionPayload (payload: VersionMutationPayload): void {
  if (!Number.isInteger(payload.buildNumber) || payload.buildNumber <= 0) {
    throw new ApiError(40001, 'buildNumber 必须是大于 0 的整数')
  }

  if (!Number.isInteger(payload.minSupportedBuild) || payload.minSupportedBuild < 0) {
    throw new ApiError(40001, 'minSupportedBuild 必须是大于等于 0 的整数')
  }

  if (payload.minSupportedBuild > payload.buildNumber) {
    throw new ApiError(40001, 'minSupportedBuild 不能大于 buildNumber')
  }

  if (payload.status === 'published' && !payload.downloadUrl) {
    throw new ApiError(40001, '发布版本必须配置 downloadUrl')
  }
}

function noUpdate (platform: Platform, channel: string, currentVersion: string | undefined, currentBuild: number): VersionCheckResponse {
  return {
    hasUpdate: false,
    forceUpdate: false,
    latestVersion: currentVersion || '0.0.0',
    latestBuild: currentBuild,
    platform,
    channel,
    title: null,
    releaseNotes: null,
    updateMode: null,
    downloadUrl: null,
    fallbackUrl: null,
    minSupportedBuild: currentBuild
  }
}

async function writeCheckLog (payload: {
  appKey: string
  platform: Platform
  channel: string
  currentVersion?: string
  currentBuild: number
  packageName?: string
  deviceBrand?: string
  systemVersion?: string
  ip?: string
  userAgent?: string
}, appId: number | null, result: VersionCheckResponse): Promise<void> {
  await createVersionCheckLog({
    appId,
    appKey: payload.appKey,
    platform: payload.platform,
    channelCode: payload.channel,
    currentVersion: payload.currentVersion,
    currentBuild: payload.currentBuild,
    latestVersion: result.latestVersion,
    latestBuild: result.latestBuild,
    hasUpdate: result.hasUpdate,
    forceUpdate: result.forceUpdate,
    updateMode: result.updateMode,
    packageName: payload.packageName,
    deviceBrand: payload.deviceBrand,
    systemVersion: payload.systemVersion,
    ip: payload.ip,
    userAgent: payload.userAgent
  })
}
