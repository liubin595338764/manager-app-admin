# API 接口清单与 Schema 约定

本文档与 `apps/api/src/schema.ts` 保持一致，作为 Swagger UI（`/docs`）之外的可读版接口契约。

## 统一响应结构

所有接口统一返回：

```json
{
  "code": 0,
  "message": "",
  "requestId": "",
  "data": {}
}
```

- `code=0`：成功
- `code!=0`：业务失败（仍使用同一响应包裹）

## 枚举字段

- `platform`：`ios` | `android` | `harmonyos`
- `status(应用/渠道)`：`enabled` | `disabled`
- `status(版本)`：`draft` | `published` | `offline`
- `updateMode`：`appstore` | `market` | `apk` | `web`

## 数据模型（response.data）

### AdminLoginData

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| token | string | JWT token |
| user.id | integer | 管理员 ID |
| user.username | string | 管理员用户名 |

### ManagedApp

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | integer | App 主键 |
| app_name | string | App 名称 |
| app_key | string | App 业务标识 |
| description | string \| null | 描述 |
| status | enabled\|disabled | 状态 |
| created_at | string(date-time) | 创建时间 |
| updated_at | string(date-time) | 更新时间 |

### AppChannel

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | integer | 渠道主键 |
| app_id | integer | App 主键 |
| platform | platform enum | 平台 |
| channel_code | string | 渠道编码 |
| channel_name | string | 渠道名 |
| package_name | string \| null | Android 包名 |
| bundle_id | string \| null | iOS Bundle ID |
| market_url | string \| null | 市场地址 |
| download_url | string \| null | 下载地址 |
| fallback_url | string \| null | 兜底地址 |
| status | enabled\|disabled | 状态 |
| created_at | string(date-time) | 创建时间 |
| updated_at | string(date-time) | 更新时间 |

### AppVersion

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| id | integer | 版本主键 |
| app_id | integer | App 主键 |
| platform | platform enum | 平台 |
| channel_code | string | 渠道编码 |
| version_name | string | 版本号 |
| build_number | integer | 构建号 |
| title | string \| null | 更新标题 |
| release_notes | string \| null | 更新说明 |
| update_mode | updateMode enum | 更新模式 |
| download_url | string \| null | 下载地址 |
| fallback_url | string \| null | 兜底地址 |
| min_supported_build | integer | 最低支持构建号 |
| force_update | boolean \| 0 \| 1 | 强制更新标识 |
| status | draft\|published\|offline | 状态 |
| published_at | string(date-time) \| null | 发布时间 |
| created_at | string(date-time) | 创建时间 |
| updated_at | string(date-time) | 更新时间 |

### VersionCheckData

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| hasUpdate | boolean | 是否有更新 |
| forceUpdate | boolean | 是否强制更新 |
| latestVersion | string | 最新版本号 |
| latestBuild | integer | 最新构建号 |
| platform | platform enum | 命中的平台 |
| channel | string | 命中的渠道 |
| title | string \| null | 更新标题 |
| releaseNotes | string \| null | 更新说明 |
| updateMode | updateMode enum \| null | 更新模式 |
| downloadUrl | string \| null | 下载地址 |
| fallbackUrl | string \| null | 兜底地址 |
| minSupportedBuild | integer | 最低支持构建号 |

## 接口清单

## 管理员登录

### `POST /admin-api/auth/login`
- body

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| username | string | 是 | 管理员用户名 |
| password | string | 是 | 管理员密码 |

- response.data: `AdminLoginData`

## App 管理

### `GET /admin-api/apps`
- query

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| status | enabled\|disabled | 否 | 状态筛选 |
| appKey | string | 否 | appKey 模糊筛选 |
| appName | string | 否 | appName 模糊筛选 |

- response.data

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| items | ManagedApp[] | App 列表 |

### `POST /admin-api/apps`
- body

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| appName | string | 是 | App 名称 |
| appKey | string | 是 | App 标识 |
| description | string | 否 | App 描述 |
| status | enabled\|disabled | 否 | 默认 `enabled` |

- response.data: `ManagedApp`

### `PUT /admin-api/apps/:appId`
- params

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| appId | integer(>=1) | 是 | App 主键 |

- body

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| appName | string | 是 | App 名称 |
| appKey | string | 是 | App 标识 |
| description | string | 否 | App 描述 |

- response.data: `ManagedApp`

### `POST /admin-api/apps/:appId/enable`
- params: `appId`（integer，必填）
- response.data

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| success | boolean | 操作结果 |

### `POST /admin-api/apps/:appId/disable`
- params: `appId`（integer，必填）
- response.data

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| success | boolean | 操作结果 |

## 渠道管理

### `GET /admin-api/apps/:appId/channels`
- params: `appId`（integer，必填）
- query

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| platform | platform enum | 否 | 平台筛选 |
| channelCode | string | 否 | 渠道编码筛选 |
| status | enabled\|disabled | 否 | 状态筛选 |

- response.data

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| items | AppChannel[] | 渠道列表 |

### `POST /admin-api/apps/:appId/channels`
- params: `appId`（integer，必填）
- body

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| platform | platform enum | 是 | 平台 |
| channelCode | string | 是 | 渠道编码 |
| channelName | string | 是 | 渠道名 |
| packageName | string | 否 | Android 包名 |
| bundleId | string | 否 | iOS Bundle ID |
| marketUrl | string | 否 | 应用市场地址 |
| downloadUrl | string | 否 | 下载地址 |
| fallbackUrl | string | 否 | 兜底地址 |
| status | enabled\|disabled | 否 | 默认 `enabled` |

- response.data: `AppChannel`

### `POST /admin-api/apps/:appId/channels/init-default`
- params: `appId`（integer，必填）
- response.data

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| created | integer | 本次新增数量 |
| skipped | integer | 已存在跳过数量 |
| items | AppChannel[] | 初始化后的渠道列表 |

### `PUT /admin-api/channels/:channelId`
- params: `channelId`（integer，必填）
- body

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| channelName | string | 是 | 渠道名 |
| packageName | string | 否 | Android 包名 |
| bundleId | string | 否 | iOS Bundle ID |
| marketUrl | string | 否 | 应用市场地址 |
| downloadUrl | string | 否 | 下载地址 |
| fallbackUrl | string | 否 | 兜底地址 |

- response.data: `AppChannel`

### `POST /admin-api/channels/:channelId/enable`
- params: `channelId`（integer，必填）
- response.data: `{ success: boolean }`

### `POST /admin-api/channels/:channelId/disable`
- params: `channelId`（integer，必填）
- response.data: `{ success: boolean }`

## 版本管理

### `GET /admin-api/apps/:appId/versions`
- params: `appId`（integer，必填）
- query

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| platform | platform enum | 否 | 平台筛选 |
| channelCode | string | 否 | 渠道编码筛选 |
| status | draft\|published\|offline | 否 | 状态筛选 |
| versionName | string | 否 | 版本号筛选 |
| buildNumber | integer(>=1) | 否 | 构建号筛选 |

- response.data

| 字段 | 类型 | 说明 |
| --- | --- | --- |
| items | AppVersion[] | 版本列表 |

### `POST /admin-api/apps/:appId/versions`
- params: `appId`（integer，必填）
- body

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| platform | platform enum | 是 | 平台 |
| channelCode | string | 是 | 渠道编码 |
| versionName | string | 是 | 版本号 |
| buildNumber | integer(>=1) | 是 | 构建号 |
| title | string | 否 | 更新标题 |
| releaseNotes | string | 否 | 更新说明 |
| updateMode | updateMode enum | 是 | 更新模式 |
| downloadUrl | string | 否 | 下载地址（发布时必填） |
| fallbackUrl | string | 否 | 兜底地址 |
| minSupportedBuild | integer(>=0) | 是 | 最低支持构建号 |
| forceUpdate | boolean | 是 | 是否强制更新 |
| status | draft\|published\|offline | 是 | 版本状态 |

- response.data: `AppVersion`

### `PUT /admin-api/versions/:versionId`
- params: `versionId`（integer，必填）
- body

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| versionName | string | 是 | 版本号 |
| buildNumber | integer(>=1) | 是 | 构建号 |
| title | string | 否 | 更新标题 |
| releaseNotes | string | 否 | 更新说明 |
| updateMode | updateMode enum | 是 | 更新模式 |
| downloadUrl | string | 否 | 下载地址（发布时必填） |
| fallbackUrl | string | 否 | 兜底地址 |
| minSupportedBuild | integer(>=0) | 是 | 最低支持构建号 |
| forceUpdate | boolean | 是 | 是否强制更新 |
| status | draft\|published\|offline | 是 | 版本状态 |

- response.data: `AppVersion`

### `POST /admin-api/versions/:versionId/publish`
- params: `versionId`（integer，必填）
- response.data: `{ success: boolean }`

### `POST /admin-api/versions/:versionId/offline`
- params: `versionId`（integer，必填）
- response.data: `{ success: boolean }`

### `DELETE /admin-api/versions/:versionId`
- params: `versionId`（integer，必填）
- response.data: `{ success: boolean }`

## App 版本检查

### `GET /api/app-version/check`
- query

| 字段 | 类型 | 必填 | 说明 |
| --- | --- | --- | --- |
| appKey | string | 是 | App 标识 |
| platform | platform enum | 是 | 平台 |
| currentBuild | integer(>=0) | 是 | 当前构建号 |
| channel | string | 否 | 渠道，默认 `all` |
| currentVersion | string | 否 | 当前版本号 |
| packageName | string | 否 | 包名 |
| deviceBrand | string | 否 | 设备品牌 |
| systemVersion | string | 否 | 系统版本 |

- response.data: `VersionCheckData`
