import { enableStatuses, platforms, updateModes, versionStatuses } from './domain'

type JsonSchema = Record<string, unknown>

// 标准时间字段统一使用 ISO 8601 字符串，便于前后端和 Swagger 一致展示。
const isoDateTimeSchema: JsonSchema = {
  type: 'string',
  format: 'date-time',
  description: 'ISO 8601 时间字符串'
}

// 数据库中部分字段允许 null，这里统一复用该定义避免重复。
const nullableStringSchema: JsonSchema = {
  anyOf: [
    { type: 'string' },
    { type: 'null' }
  ]
}

export function apiResponseSchema (dataSchema: JsonSchema): JsonSchema {
  return {
    type: 'object',
    required: ['code', 'message', 'requestId', 'data'],
    properties: {
      code: { type: 'number', description: '业务状态码，0 表示成功，非 0 表示业务错误' },
      message: { type: 'string', description: '业务消息' },
      requestId: { type: 'string', description: '请求追踪 ID' },
      data: dataSchema
    }
  }
}

export const authSecurity = [{ bearerAuth: [] }]

export const emptyDataSchema: JsonSchema = {
  type: 'object',
  additionalProperties: true,
  description: '空对象或业务错误时的兜底数据结构'
}

export const successSchema: JsonSchema = {
  type: 'object',
  required: ['success'],
  properties: {
    success: { type: 'boolean', description: '操作是否成功' }
  }
}

export const appIdParamsSchema: JsonSchema = {
  type: 'object',
  required: ['appId'],
  properties: {
    appId: { type: 'integer', minimum: 1, description: 'App 主键 ID' }
  }
}

export const channelIdParamsSchema: JsonSchema = {
  type: 'object',
  required: ['channelId'],
  properties: {
    channelId: { type: 'integer', minimum: 1, description: '渠道主键 ID' }
  }
}

export const versionIdParamsSchema: JsonSchema = {
  type: 'object',
  required: ['versionId'],
  properties: {
    versionId: { type: 'integer', minimum: 1, description: '版本主键 ID' }
  }
}

export const appListQuerySchema: JsonSchema = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: [...enableStatuses], description: '状态筛选' },
    appKey: { type: 'string', description: '按 appKey 模糊筛选' },
    appName: { type: 'string', description: '按 appName 模糊筛选' }
  }
}

export const channelListQuerySchema: JsonSchema = {
  type: 'object',
  properties: {
    platform: { type: 'string', enum: [...platforms], description: '平台筛选' },
    channelCode: { type: 'string', description: '渠道编码筛选' },
    status: { type: 'string', enum: [...enableStatuses], description: '状态筛选' }
  }
}

export const versionListQuerySchema: JsonSchema = {
  type: 'object',
  properties: {
    platform: { type: 'string', enum: [...platforms], description: '平台筛选' },
    channelCode: { type: 'string', description: '渠道编码筛选' },
    status: { type: 'string', enum: [...versionStatuses], description: '版本状态筛选' },
    versionName: { type: 'string', description: '版本号筛选' },
    buildNumber: { type: 'integer', minimum: 1, description: '构建号筛选' }
  }
}

export const appVersionCheckQuerySchema: JsonSchema = {
  type: 'object',
  required: ['appKey', 'platform', 'currentBuild'],
  properties: {
    appKey: { type: 'string', description: '业务 App 唯一标识' },
    platform: { type: 'string', enum: [...platforms], description: '平台' },
    currentBuild: { type: 'integer', minimum: 0, description: '当前安装包构建号' },
    channel: { type: 'string', description: '渠道编码，默认 all' },
    currentVersion: { type: 'string', description: '当前版本号' },
    packageName: { type: 'string', description: '包名' },
    deviceBrand: { type: 'string', description: '设备品牌' },
    systemVersion: { type: 'string', description: '系统版本' }
  }
}

export const adminLoginBodySchema: JsonSchema = {
  type: 'object',
  required: ['username', 'password'],
  properties: {
    username: { type: 'string', minLength: 1, description: '管理员用户名' },
    password: { type: 'string', minLength: 1, description: '管理员密码' }
  }
}

export const createAppBodySchema: JsonSchema = {
  type: 'object',
  required: ['appName', 'appKey'],
  properties: {
    appName: { type: 'string', minLength: 1, description: 'App 名称' },
    appKey: { type: 'string', minLength: 1, description: 'App 唯一标识' },
    description: { type: 'string', description: 'App 描述' },
    status: { type: 'string', enum: [...enableStatuses], default: 'enabled', description: 'App 状态，默认 enabled' }
  }
}

export const updateAppBodySchema: JsonSchema = {
  type: 'object',
  required: ['appName', 'appKey'],
  properties: {
    appName: { type: 'string', minLength: 1, description: 'App 名称' },
    appKey: { type: 'string', minLength: 1, description: 'App 唯一标识' },
    description: { type: 'string', description: 'App 描述' }
  }
}

export const createChannelBodySchema: JsonSchema = {
  type: 'object',
  required: ['platform', 'channelCode', 'channelName'],
  properties: {
    platform: { type: 'string', enum: [...platforms], description: '平台' },
    channelCode: { type: 'string', minLength: 1, description: '渠道编码' },
    channelName: { type: 'string', minLength: 1, description: '渠道名称' },
    packageName: { type: 'string', description: 'Android 包名' },
    bundleId: { type: 'string', description: 'iOS Bundle ID' },
    marketUrl: { type: 'string', description: '应用市场地址' },
    downloadUrl: { type: 'string', description: '下载地址' },
    fallbackUrl: { type: 'string', description: '兜底跳转地址' },
    status: { type: 'string', enum: [...enableStatuses], default: 'enabled', description: '渠道状态，默认 enabled' }
  }
}

export const updateChannelBodySchema: JsonSchema = {
  type: 'object',
  required: ['channelName'],
  properties: {
    channelName: { type: 'string', minLength: 1, description: '渠道名称' },
    packageName: { type: 'string', description: 'Android 包名' },
    bundleId: { type: 'string', description: 'iOS Bundle ID' },
    marketUrl: { type: 'string', description: '应用市场地址' },
    downloadUrl: { type: 'string', description: '下载地址' },
    fallbackUrl: { type: 'string', description: '兜底跳转地址' }
  }
}

export const createVersionBodySchema: JsonSchema = {
  type: 'object',
  required: ['platform', 'channelCode', 'versionName', 'buildNumber', 'updateMode', 'minSupportedBuild', 'forceUpdate', 'status'],
  properties: {
    platform: { type: 'string', enum: [...platforms], description: '平台' },
    channelCode: { type: 'string', minLength: 1, description: '渠道编码' },
    versionName: { type: 'string', minLength: 1, description: '版本号，例如 1.0.0' },
    buildNumber: { type: 'integer', minimum: 1, description: '构建号，必须大于 0' },
    title: { type: 'string', description: '更新标题' },
    releaseNotes: { type: 'string', description: '更新说明' },
    updateMode: { type: 'string', enum: [...updateModes], description: '更新模式' },
    downloadUrl: { type: 'string', description: '下载地址，发布版本时必填' },
    fallbackUrl: { type: 'string', description: '兜底跳转地址' },
    minSupportedBuild: { type: 'integer', minimum: 0, description: '最低支持构建号，不可大于 buildNumber' },
    forceUpdate: { type: 'boolean', description: '是否强制更新' },
    status: { type: 'string', enum: [...versionStatuses], description: '版本状态' }
  }
}

export const updateVersionBodySchema: JsonSchema = {
  type: 'object',
  required: ['versionName', 'buildNumber', 'updateMode', 'minSupportedBuild', 'forceUpdate', 'status'],
  properties: {
    versionName: { type: 'string', minLength: 1, description: '版本号，例如 1.0.0' },
    buildNumber: { type: 'integer', minimum: 1, description: '构建号，必须大于 0' },
    title: { type: 'string', description: '更新标题' },
    releaseNotes: { type: 'string', description: '更新说明' },
    updateMode: { type: 'string', enum: [...updateModes], description: '更新模式' },
    downloadUrl: { type: 'string', description: '下载地址，发布版本时必填' },
    fallbackUrl: { type: 'string', description: '兜底跳转地址' },
    minSupportedBuild: { type: 'integer', minimum: 0, description: '最低支持构建号，不可大于 buildNumber' },
    forceUpdate: { type: 'boolean', description: '是否强制更新' },
    status: { type: 'string', enum: [...versionStatuses], description: '版本状态' }
  }
}

export const adminUserSchema: JsonSchema = {
  type: 'object',
  required: ['id', 'username'],
  properties: {
    id: { type: 'integer' },
    username: { type: 'string' }
  }
}

export const managedAppSchema: JsonSchema = {
  type: 'object',
  required: ['id', 'app_name', 'app_key', 'description', 'status', 'created_at', 'updated_at'],
  properties: {
    id: { type: 'integer' },
    app_name: { type: 'string' },
    app_key: { type: 'string' },
    description: nullableStringSchema,
    status: { type: 'string', enum: [...enableStatuses] },
    created_at: isoDateTimeSchema,
    updated_at: isoDateTimeSchema
  }
}

export const appChannelSchema: JsonSchema = {
  type: 'object',
  required: [
    'id',
    'app_id',
    'platform',
    'channel_code',
    'channel_name',
    'package_name',
    'bundle_id',
    'market_url',
    'download_url',
    'fallback_url',
    'status',
    'created_at',
    'updated_at'
  ],
  properties: {
    id: { type: 'integer' },
    app_id: { type: 'integer' },
    platform: { type: 'string', enum: [...platforms] },
    channel_code: { type: 'string' },
    channel_name: { type: 'string' },
    package_name: nullableStringSchema,
    bundle_id: nullableStringSchema,
    market_url: nullableStringSchema,
    download_url: nullableStringSchema,
    fallback_url: nullableStringSchema,
    status: { type: 'string', enum: [...enableStatuses] },
    created_at: isoDateTimeSchema,
    updated_at: isoDateTimeSchema
  }
}

export const appVersionSchema: JsonSchema = {
  type: 'object',
  required: [
    'id',
    'app_id',
    'platform',
    'channel_code',
    'version_name',
    'build_number',
    'title',
    'release_notes',
    'update_mode',
    'download_url',
    'fallback_url',
    'min_supported_build',
    'force_update',
    'status',
    'published_at',
    'created_at',
    'updated_at'
  ],
  properties: {
    id: { type: 'integer' },
    app_id: { type: 'integer' },
    platform: { type: 'string', enum: [...platforms] },
    channel_code: { type: 'string' },
    version_name: { type: 'string' },
    build_number: { type: 'integer' },
    title: nullableStringSchema,
    release_notes: nullableStringSchema,
    update_mode: { type: 'string', enum: [...updateModes] },
    download_url: nullableStringSchema,
    fallback_url: nullableStringSchema,
    min_supported_build: { type: 'integer' },
    // force_update 在部分数据库驱动下可能是 0/1，这里兼容 boolean 与整数。
    force_update: {
      anyOf: [
        { type: 'boolean' },
        { type: 'integer', enum: [0, 1] }
      ]
    },
    status: { type: 'string', enum: [...versionStatuses] },
    published_at: {
      anyOf: [
        isoDateTimeSchema,
        { type: 'null' }
      ]
    },
    created_at: isoDateTimeSchema,
    updated_at: isoDateTimeSchema
  }
}

export const adminLoginDataSchema: JsonSchema = {
  type: 'object',
  properties: {
    token: { type: 'string', description: 'JWT 访问令牌' },
    user: adminUserSchema
  }
}

export const appListDataSchema: JsonSchema = {
  type: 'object',
  properties: {
    items: { type: 'array', items: managedAppSchema }
  }
}

export const appMutationDataSchema: JsonSchema = {
  type: 'object',
  properties: managedAppSchema.properties as Record<string, unknown>
}

export const channelListDataSchema: JsonSchema = {
  type: 'object',
  properties: {
    items: { type: 'array', items: appChannelSchema }
  }
}

export const channelMutationDataSchema: JsonSchema = {
  type: 'object',
  properties: appChannelSchema.properties as Record<string, unknown>
}

export const initDefaultChannelsDataSchema: JsonSchema = {
  type: 'object',
  properties: {
    created: { type: 'integer', description: '本次新增的默认渠道数量' },
    skipped: { type: 'integer', description: '已存在而跳过的默认渠道数量' },
    items: { type: 'array', items: appChannelSchema }
  }
}

export const versionListDataSchema: JsonSchema = {
  type: 'object',
  properties: {
    items: { type: 'array', items: appVersionSchema }
  }
}

export const versionMutationDataSchema: JsonSchema = {
  type: 'object',
  properties: appVersionSchema.properties as Record<string, unknown>
}

export const appVersionCheckDataSchema: JsonSchema = {
  type: 'object',
  properties: {
    hasUpdate: { type: 'boolean', description: '是否存在更新' },
    forceUpdate: { type: 'boolean', description: '是否强制更新' },
    latestVersion: { type: 'string', description: '最新版本号' },
    latestBuild: { type: 'integer', description: '最新构建号' },
    platform: { type: 'string', enum: [...platforms], description: '命中的平台' },
    channel: { type: 'string', description: '命中的渠道' },
    title: nullableStringSchema,
    releaseNotes: nullableStringSchema,
    updateMode: {
      anyOf: [
        { type: 'string', enum: [...updateModes] },
        { type: 'null' }
      ]
    },
    downloadUrl: nullableStringSchema,
    fallbackUrl: nullableStringSchema,
    minSupportedBuild: { type: 'integer', minimum: 0, description: '最低支持构建号' }
  }
}
