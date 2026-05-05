# App 版本管理后台系统最小可用方案（支持多渠道 Channel）

## 目标

实现一个最简单可上线的 App 版本管理后台系统。你的 App 使用 Flutter 开发，并且会同时在多个渠道推广，例如：

```text
iOS：App Store
鸿蒙 / 华为：华为应用市场 / AppGallery
Android：小米、OPPO、vivo、应用宝、官网等
```

所以第一版不能只按 `platform` 管理版本，而应该按下面几个维度管理：

```text
App + 平台 platform + 渠道 channel + 版本 buildNumber
```

核心目标：

1. 后台可以维护不同平台、不同渠道的版本信息。
2. Flutter App 启动时可以带上当前平台和渠道请求版本检查接口。
3. 服务端可以按渠道返回不同的最新版本、下载地址、应用市场地址和强制更新策略。
4. 后台可以控制普通更新、强制更新、最低支持版本。
5. 系统保持足够简单，不引入灰度、审批流、复杂权限和 APK 上传。

---

# 一、最简单版本需要什么

最小可用版本，也就是 MVP，建议做以下功能。

## 1. 后台管理端

后台管理端负责让运营、产品或开发人员维护 App、渠道和版本信息。

最简单需要这些页面：

| 页面 | 作用 |
|---|---|
| 登录页 | 管理员登录 |
| App 列表 | 管理多个 App，例如用户端、商家端、骑手端 |
| 渠道列表 | 管理 App Store、华为、小米、OPPO、vivo 等渠道 |
| 版本列表 | 查看某个 App 在不同平台、不同渠道下的版本 |
| 新增版本 | 录入版本号、Build、渠道、更新说明、下载地址等 |
| 编辑版本 | 修改更新说明、下载地址、强制更新等 |
| 发布 / 下线版本 | 控制某个版本是否对客户端可见 |

---

## 2. App 版本检查接口

Flutter App 启动时或进入首页时，请求后台接口：

```http
GET /api/app-version/check
```

客户端传这些参数：

```json
{
  "appKey": "user_app",
  "platform": "android",
  "channel": "xiaomi",
  "currentVersion": "1.0.0",
  "currentBuild": 100,
  "packageName": "com.example.userapp",
  "deviceBrand": "Xiaomi",
  "systemVersion": "Android 14"
}
```

服务端返回：

```json
{
  "hasUpdate": true,
  "forceUpdate": false,
  "latestVersion": "1.1.0",
  "latestBuild": 110,
  "platform": "android",
  "channel": "xiaomi",
  "title": "发现新版本",
  "releaseNotes": "修复已知问题，优化用户体验",
  "downloadUrl": "mimarket://details?id=com.example.userapp",
  "fallbackUrl": "https://example.com/app/xiaomi/user-app-1.1.0.apk",
  "minSupportedBuild": 100,
  "updateMode": "market"
}
```

客户端根据返回结果决定：

| 返回结果 | App 行为 |
|---|---|
| `hasUpdate = false` | 不提示更新 |
| `hasUpdate = true && forceUpdate = false` | 弹窗提示，可取消 |
| `hasUpdate = true && forceUpdate = true` | 弹窗提示，不能取消 |
| `currentBuild < minSupportedBuild` | 强制更新 |
| `updateMode = market` | 跳转应用市场 |
| `updateMode = apk` | 打开 APK 下载地址 |
| `updateMode = appstore` | 跳转 App Store |
| `updateMode = web` | 打开 H5 下载页 |

---

## 3. 数据库

支持渠道后，最简单建议使用 5 张表：

1. 管理员表：`admin_user`
2. App 表：`app`
3. App 渠道表：`app_channel`
4. App 版本表：`app_version`
5. 版本检查日志表：`version_check_log`

核心表从原来的 `app_version` 扩展为：

```text
app_channel + app_version
```

其中：

```text
app_channel：维护渠道基础信息，例如 appstore、huawei、xiaomi、oppo、vivo。
app_version：维护某个 App 在某个平台、某个渠道下的具体版本。
```

---

# 二、平台 platform 和渠道 channel 的设计

## 1. platform 是运行平台

`platform` 表示 App 当前运行在哪类系统上。

建议第一版支持：

| platform | 说明 |
|---|---|
| `ios` | iPhone / iPad，对应 App Store |
| `android` | Android 系统，对应小米、OPPO、vivo、应用宝、官网等 |
| `harmonyos` | 原生鸿蒙应用，主要对应华为平台 |

注意：

如果你的 Flutter App 当前在华为手机上发布的是 Android APK，那么可以先这样处理：

```text
platform = android
channel = huawei
```

如果后续做了真正的鸿蒙原生包，可以再这样处理：

```text
platform = harmonyos
channel = huawei
```

这样设计可以兼容你当前的 Flutter App，也能为后续鸿蒙版本保留扩展空间。

---

## 2. channel 是分发渠道

`channel` 表示 App 是从哪里下载、安装、推广出去的。

建议第一版内置以下渠道：

| channel | platform | 渠道名称 | 说明 |
|---|---|---|---|
| `appstore` | `ios` | App Store | iOS 官方应用商店 |
| `huawei` | `android` / `harmonyos` | 华为应用市场 | 华为手机、鸿蒙设备渠道 |
| `xiaomi` | `android` | 小米应用商店 | 小米渠道 |
| `oppo` | `android` | OPPO 软件商店 | OPPO 渠道 |
| `vivo` | `android` | vivo 应用商店 | vivo 渠道 |
| `yingyongbao` | `android` | 应用宝 | 腾讯应用宝渠道 |
| `official` | `android` | 官网 | 官网 APK 下载渠道 |
| `test` | `android` / `ios` | 测试渠道 | 内部测试、测试包 |
| `all` | 所有平台 | 通用渠道 | 兜底渠道，未匹配到具体渠道时使用 |

---

## 3. 为什么需要 `channel = all`

如果每个渠道都要单独配置版本，会很麻烦。

例如 Android 有 6 个渠道：

```text
huawei
xiaomi
oppo
vivo
yingyongbao
official
```

如果每次发版都必须创建 6 条版本记录，第一版维护成本会很高。

所以建议支持：

```text
channel = all
```

含义是：

```text
某个平台下所有渠道共用同一个版本配置。
```

版本检查时的匹配逻辑：

```text
1. 先查 appKey + platform + channel 的精确版本。
2. 如果没有查到，再查 appKey + platform + all 的兜底版本。
3. 如果还没有查到，返回无更新。
```

示例：

| App | platform | channel | version | build | 说明 |
|---|---|---|---|---:|---|
| 用户端 | android | all | 1.1.0 | 110 | Android 所有渠道默认使用 |
| 用户端 | android | xiaomi | 1.1.1 | 111 | 小米渠道单独版本 |
| 用户端 | ios | appstore | 1.1.0 | 110 | iOS App Store 版本 |

如果客户端是小米渠道：

```text
platform = android
channel = xiaomi
```

返回：

```text
1.1.1 / build 111
```

如果客户端是 OPPO 渠道：

```text
platform = android
channel = oppo
```

因为没有 OPPO 专属版本，则返回：

```text
android + all 的 1.1.0 / build 110
```

---

# 三、功能范围设计

## 必做功能

### 1. 管理员登录

最简单可以只做账号密码登录。

字段：

```text
用户名
密码
状态
创建时间
更新时间
```

权限系统可以先不做复杂，第一版只需要“管理员”一种角色。

---

### 2. App 管理

一个后台可以管理多个 App，例如：

| App 名称 | appKey | 说明 |
|---|---|---|
| 用户端 App | `user_app` | C 端用户使用 |
| 商家端 App | `merchant_app` | 商家使用 |
| 管理员 App | `admin_app` | 内部人员使用 |

App 表字段建议：

```text
id
app_name
app_key
description
status
created_at
updated_at
```

其中 `app_key` 是客户端请求版本检查接口时使用的 App 标识。

---

### 3. 渠道管理

渠道管理是这次新增的重点。

渠道字段建议：

```text
id
app_id
platform
channel_code
channel_name
package_name
bundle_id
market_url
download_url
fallback_url
status
created_at
updated_at
```

字段解释：

| 字段 | 示例 | 说明 |
|---|---|---|
| `platform` | `android` | 平台 |
| `channel_code` | `xiaomi` | 渠道编码，客户端请求时传这个值 |
| `channel_name` | 小米应用商店 | 后台展示名称 |
| `package_name` | `com.example.userapp` | Android / 鸿蒙包名 |
| `bundle_id` | `com.example.userapp.ios` | iOS Bundle ID |
| `market_url` | `mimarket://details?id=com.example.userapp` | 应用市场跳转地址 |
| `download_url` | `https://example.com/app.apk` | APK 或安装包下载地址 |
| `fallback_url` | `https://example.com/download` | 市场跳转失败时的备用地址 |
| `status` | `enabled` | 启用 / 禁用 |

建议第一版内置渠道数据，后台可编辑启用状态和地址。

---

### 4. 版本管理

版本是系统核心。

支持渠道后，版本字段建议：

```text
id
app_id
platform
channel_code
version_name
build_number
title
release_notes
update_mode
download_url
fallback_url
min_supported_build
force_update
status
published_at
created_at
updated_at
```

字段解释：

| 字段 | 示例 | 说明 |
|---|---|---|
| `platform` | `android` / `ios` / `harmonyos` | 平台 |
| `channel_code` | `xiaomi` / `appstore` / `huawei` / `all` | 渠道 |
| `version_name` | `1.2.0` | 展示给用户看的版本号 |
| `build_number` | `120` | 用来做版本大小比较 |
| `title` | 发现新版本 | 更新弹窗标题 |
| `release_notes` | 修复登录问题 | 更新说明 |
| `update_mode` | `market` | 更新方式 |
| `download_url` | 市场地址 / APK 地址 / App Store 地址 | 主下载地址 |
| `fallback_url` | 备用下载地址 | 主地址打不开时使用 |
| `min_supported_build` | `100` | 低于这个构建号必须更新 |
| `force_update` | `true` / `false` | 是否强制更新 |
| `status` | `draft` / `published` / `offline` | 草稿、已发布、已下线 |

`update_mode` 建议支持：

| updateMode | 说明 |
|---|---|
| `appstore` | 跳转 App Store |
| `market` | 跳转 Android / 华为应用市场 |
| `apk` | 直接打开 APK 下载地址 |
| `web` | 打开 H5 下载页 |

重点建议：

```text
版本比较不要只靠 1.2.0 这种字符串，必须使用 build_number。
```

例如：

```text
1.0.0 -> build_number = 100
1.1.0 -> build_number = 110
1.2.3 -> build_number = 123
2.0.0 -> build_number = 200
```

客户端传自己的 `currentBuild`，服务端用数字比较，逻辑会简单很多。

---

### 5. 发布版本

第一版发布逻辑可以保持简单：

```text
同一个 App + 同一个平台 + 同一个渠道下，取 status = published 且 build_number 最大的版本作为最新版本。
```

例如：

| App | platform | channel | version | build | status |
|---|---|---|---|---:|---|
| 用户端 | android | all | 1.0.0 | 100 | published |
| 用户端 | android | all | 1.1.0 | 110 | published |
| 用户端 | android | all | 1.2.0 | 120 | draft |
| 用户端 | android | xiaomi | 1.1.1 | 111 | published |

那么：

```text
小米渠道客户端返回 1.1.1 / build 111。
OPPO、vivo、华为等未配置专属版本时，返回 android + all 的 1.1.0 / build 110。
```

---

# 四、后台页面详细设计

## 1. 登录页

字段：

```text
账号
密码
登录按钮
```

登录成功后进入后台首页。

---

## 2. App 列表页

展示内容：

| 字段 | 说明 |
|---|---|
| App 名称 | 例如用户端 App |
| appKey | 客户端请求接口用 |
| 状态 | 启用 / 禁用 |
| 创建时间 | 记录时间 |
| 操作 | 渠道管理、版本管理、编辑、禁用 |

操作：

```text
新增 App
编辑 App
启用 / 禁用 App
进入渠道管理
进入版本管理
```

---

## 3. 渠道列表页

筛选条件：

```text
平台：iOS / Android / HarmonyOS
渠道：App Store / 华为 / 小米 / OPPO / vivo / 应用宝 / 官网
状态：启用 / 禁用
```

列表字段：

| 字段 | 说明 |
|---|---|
| 平台 | `ios` / `android` / `harmonyos` |
| 渠道编码 | `appstore` / `huawei` / `xiaomi` / `oppo` / `vivo` |
| 渠道名称 | App Store、小米应用商店等 |
| 包名 / Bundle ID | 用于识别 App |
| 市场地址 | 跳转应用市场 |
| 备用地址 | 市场不可用时打开 |
| 状态 | 启用 / 禁用 |
| 操作 | 编辑、启用、禁用 |

建议第一版创建这些默认渠道：

```text
ios + appstore
android + all
android + huawei
android + xiaomi
android + oppo
android + vivo
android + yingyongbao
android + official
harmonyos + huawei
```

---

## 4. 版本列表页

筛选条件：

```text
平台：iOS / Android / HarmonyOS
渠道：全部 / App Store / 华为 / 小米 / OPPO / vivo / 应用宝 / 官网
状态：草稿 / 已发布 / 已下线
版本号
Build Number
```

列表字段：

| 字段 | 说明 |
|---|---|
| 平台 | `ios` / `android` / `harmonyos` |
| 渠道 | `all` / `appstore` / `huawei` / `xiaomi` / `oppo` / `vivo` |
| 版本号 | `1.1.0` |
| build | `110` |
| 更新方式 | `appstore` / `market` / `apk` / `web` |
| 是否强制更新 | 是 / 否 |
| 最低支持 build | `100` |
| 状态 | 草稿 / 已发布 / 已下线 |
| 发布时间 | `2026-05-02 10:00:00` |
| 操作 | 编辑、发布、下线、删除 |

---

## 5. 新增 / 编辑版本页

表单字段：

```text
App：自动带入
平台：ios / android / harmonyos
渠道：appstore / huawei / xiaomi / oppo / vivo / yingyongbao / official / all
版本名称：例如 1.1.0
Build Number：例如 110
弹窗标题：发现新版本
更新说明：多行文本
更新方式：appstore / market / apk / web
下载地址：App Store 地址 / 应用市场地址 / APK 地址 / H5 下载页
备用地址：可选
最低支持 Build：例如 100
是否强制更新：是 / 否
状态：草稿 / 已发布
```

建议第一版不要支持上传 APK，先只填下载地址。上传文件会涉及对象存储、文件安全校验、CDN、断点上传等，会明显增加复杂度。

---

# 五、接口设计

## 1. 管理员登录

```http
POST /admin/auth/login
```

请求：

```json
{
  "username": "admin",
  "password": "123456"
}
```

返回：

```json
{
  "token": "jwt-token",
  "user": {
    "id": 1,
    "username": "admin"
  }
}
```

---

## 2. App 版本检查接口

```http
GET /api/app-version/check
```

请求参数：

```text
appKey=user_app
platform=android
channel=xiaomi
currentVersion=1.0.0
currentBuild=100
packageName=com.example.userapp
deviceBrand=Xiaomi
systemVersion=Android 14
```

### Android 小米渠道请求示例

```http
GET /api/app-version/check?appKey=user_app&platform=android&channel=xiaomi&currentVersion=1.0.0&currentBuild=100&packageName=com.example.userapp
```

返回：

```json
{
  "hasUpdate": true,
  "forceUpdate": false,
  "latestVersion": "1.1.1",
  "latestBuild": 111,
  "platform": "android",
  "channel": "xiaomi",
  "title": "发现新版本",
  "releaseNotes": "修复登录问题，优化启动速度",
  "updateMode": "market",
  "downloadUrl": "mimarket://details?id=com.example.userapp",
  "fallbackUrl": "https://example.com/download/android/xiaomi",
  "minSupportedBuild": 100
}
```

### iOS App Store 请求示例

```http
GET /api/app-version/check?appKey=user_app&platform=ios&channel=appstore&currentVersion=1.0.0&currentBuild=100&packageName=com.example.userapp.ios
```

返回：

```json
{
  "hasUpdate": true,
  "forceUpdate": false,
  "latestVersion": "1.1.0",
  "latestBuild": 110,
  "platform": "ios",
  "channel": "appstore",
  "title": "发现新版本",
  "releaseNotes": "修复已知问题，优化用户体验",
  "updateMode": "appstore",
  "downloadUrl": "https://apps.apple.com/app/id1234567890",
  "fallbackUrl": "https://apps.apple.com/app/id1234567890",
  "minSupportedBuild": 100
}
```

### 华为 / 鸿蒙渠道请求示例

如果当前发布的是 Android APK，但渠道是华为：

```http
GET /api/app-version/check?appKey=user_app&platform=android&channel=huawei&currentVersion=1.0.0&currentBuild=100&packageName=com.example.userapp
```

如果后续发布的是原生鸿蒙包：

```http
GET /api/app-version/check?appKey=user_app&platform=harmonyos&channel=huawei&currentVersion=1.0.0&currentBuild=100&packageName=com.example.userapp
```

返回：

```json
{
  "hasUpdate": true,
  "forceUpdate": true,
  "latestVersion": "1.1.0",
  "latestBuild": 110,
  "platform": "harmonyos",
  "channel": "huawei",
  "title": "发现新版本",
  "releaseNotes": "适配鸿蒙系统，修复已知问题",
  "updateMode": "market",
  "downloadUrl": "appmarket://details?id=com.example.userapp",
  "fallbackUrl": "https://appgallery.huawei.com/app/C123456789",
  "minSupportedBuild": 100
}
```

### 无更新返回

```json
{
  "hasUpdate": false,
  "forceUpdate": false,
  "latestVersion": "1.0.0",
  "latestBuild": 100,
  "platform": "android",
  "channel": "xiaomi",
  "title": null,
  "releaseNotes": null,
  "updateMode": null,
  "downloadUrl": null,
  "fallbackUrl": null,
  "minSupportedBuild": 100
}
```

---

## 3. 管理端 App 接口

```http
GET    /admin/apps
POST   /admin/apps
PUT    /admin/apps/{id}
POST   /admin/apps/{id}/enable
POST   /admin/apps/{id}/disable
```

---

## 4. 管理端渠道接口

```http
GET    /admin/apps/{appId}/channels
POST   /admin/apps/{appId}/channels
PUT    /admin/channels/{channelId}
POST   /admin/channels/{channelId}/enable
POST   /admin/channels/{channelId}/disable
```

新增渠道请求示例：

```json
{
  "platform": "android",
  "channelCode": "xiaomi",
  "channelName": "小米应用商店",
  "packageName": "com.example.userapp",
  "marketUrl": "mimarket://details?id=com.example.userapp",
  "downloadUrl": "https://example.com/download/android/xiaomi",
  "fallbackUrl": "https://example.com/download/android/xiaomi",
  "status": "enabled"
}
```

---

## 5. 管理端版本接口

```http
GET    /admin/apps/{appId}/versions
POST   /admin/apps/{appId}/versions
PUT    /admin/versions/{versionId}
POST   /admin/versions/{versionId}/publish
POST   /admin/versions/{versionId}/offline
DELETE /admin/versions/{versionId}
```

新增版本请求示例：

```json
{
  "platform": "android",
  "channelCode": "xiaomi",
  "versionName": "1.1.1",
  "buildNumber": 111,
  "title": "发现新版本",
  "releaseNotes": "修复登录问题，优化启动速度",
  "updateMode": "market",
  "downloadUrl": "mimarket://details?id=com.example.userapp",
  "fallbackUrl": "https://example.com/download/android/xiaomi",
  "minSupportedBuild": 100,
  "forceUpdate": false,
  "status": "draft"
}
```

---

# 六、版本检查逻辑

支持渠道后的核心逻辑：

```text
1. 根据 appKey 查询 App。
2. 判断 App 是否存在、是否启用。
3. 校验 platform 是否有效。
4. 校验 channel 是否有效。
5. 优先查询 appId + platform + channel 的已发布版本。
6. 如果没有找到，查询 appId + platform + all 的已发布版本。
7. 找到 build_number 最大的版本作为 latestVersion。
8. 对比客户端 currentBuild 和 latestBuild。
9. 如果 currentBuild >= latestBuild，返回 hasUpdate = false。
10. 如果 currentBuild < latestBuild，返回 hasUpdate = true。
11. 如果 currentBuild < minSupportedBuild，返回 forceUpdate = true。
12. 否则使用版本配置中的 forceUpdate。
13. 返回渠道对应的 downloadUrl、fallbackUrl、updateMode。
14. 记录版本检查日志。
```

伪代码：

```js
function checkVersion(params) {
  const {
    appKey,
    platform,
    channel,
    currentBuild,
    currentVersion,
    packageName
  } = params

  const app = findAppByKey(appKey)

  if (!app || app.status !== 'enabled') {
    return {
      hasUpdate: false,
      forceUpdate: false
    }
  }

  const channelCode = channel || 'all'

  // 1. 优先查具体渠道版本
  let latestVersion = findLatestPublishedVersion({
    appId: app.id,
    platform,
    channelCode
  })

  // 2. 如果没有具体渠道版本，则查 all 兜底版本
  if (!latestVersion && channelCode !== 'all') {
    latestVersion = findLatestPublishedVersion({
      appId: app.id,
      platform,
      channelCode: 'all'
    })
  }

  if (!latestVersion) {
    return {
      hasUpdate: false,
      forceUpdate: false
    }
  }

  const hasUpdate = currentBuild < latestVersion.buildNumber

  if (!hasUpdate) {
    return {
      hasUpdate: false,
      forceUpdate: false,
      latestVersion: latestVersion.versionName,
      latestBuild: latestVersion.buildNumber,
      platform,
      channel: latestVersion.channelCode
    }
  }

  const forceUpdate =
    latestVersion.forceUpdate === true ||
    currentBuild < latestVersion.minSupportedBuild

  return {
    hasUpdate: true,
    forceUpdate,
    latestVersion: latestVersion.versionName,
    latestBuild: latestVersion.buildNumber,
    platform,
    channel: latestVersion.channelCode,
    title: latestVersion.title,
    releaseNotes: latestVersion.releaseNotes,
    updateMode: latestVersion.updateMode,
    downloadUrl: latestVersion.downloadUrl,
    fallbackUrl: latestVersion.fallbackUrl,
    minSupportedBuild: latestVersion.minSupportedBuild
  }
}
```

---

# 七、数据库表设计

## 1. admin_user

```sql
CREATE TABLE admin_user (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'enabled',
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);
```

---

## 2. app

```sql
CREATE TABLE app (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  app_name VARCHAR(100) NOT NULL,
  app_key VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(500),
  status VARCHAR(20) NOT NULL DEFAULT 'enabled',
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);
```

---

## 3. app_channel

```sql
CREATE TABLE app_channel (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  app_id BIGINT NOT NULL,
  platform VARCHAR(20) NOT NULL,
  channel_code VARCHAR(50) NOT NULL,
  channel_name VARCHAR(100) NOT NULL,
  package_name VARCHAR(200),
  bundle_id VARCHAR(200),
  market_url VARCHAR(1000),
  download_url VARCHAR(1000),
  fallback_url VARCHAR(1000),
  status VARCHAR(20) NOT NULL DEFAULT 'enabled',
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,

  UNIQUE KEY uk_app_platform_channel (app_id, platform, channel_code),
  INDEX idx_app_platform_status (app_id, platform, status)
);
```

说明：

```text
app_channel 用来维护渠道基础配置。
如果某个渠道的版本记录没有单独配置 download_url，也可以使用 app_channel 的默认 download_url。
```

---

## 4. app_version

```sql
CREATE TABLE app_version (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  app_id BIGINT NOT NULL,
  platform VARCHAR(20) NOT NULL,
  channel_code VARCHAR(50) NOT NULL DEFAULT 'all',
  version_name VARCHAR(50) NOT NULL,
  build_number INT NOT NULL,
  title VARCHAR(100),
  release_notes TEXT,
  update_mode VARCHAR(20) NOT NULL DEFAULT 'market',
  download_url VARCHAR(1000),
  fallback_url VARCHAR(1000),
  min_supported_build INT NOT NULL DEFAULT 0,
  force_update BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(20) NOT NULL DEFAULT 'draft',
  published_at DATETIME NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL,

  UNIQUE KEY uk_app_platform_channel_build (app_id, platform, channel_code, build_number),
  INDEX idx_app_platform_channel_status_build (app_id, platform, channel_code, status, build_number),
  INDEX idx_app_platform_status_build (app_id, platform, status, build_number)
);
```

重点索引：

```text
uk_app_platform_channel_build：防止同一个 App、平台、渠道下 buildNumber 重复。
idx_app_platform_channel_status_build：版本检查接口查询最新版本时使用。
```

---

## 5. version_check_log

第一版可选，但建议做。后面你可以知道不同渠道的版本分布。

```sql
CREATE TABLE version_check_log (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  app_id BIGINT,
  app_key VARCHAR(100),
  platform VARCHAR(20),
  channel_code VARCHAR(50),
  current_version VARCHAR(50),
  current_build INT,
  latest_version VARCHAR(50),
  latest_build INT,
  has_update BOOLEAN,
  force_update BOOLEAN,
  update_mode VARCHAR(20),
  package_name VARCHAR(200),
  device_brand VARCHAR(100),
  system_version VARCHAR(100),
  ip VARCHAR(64),
  user_agent VARCHAR(500),
  created_at DATETIME NOT NULL,

  INDEX idx_app_platform_channel_created (app_id, platform, channel_code, created_at),
  INDEX idx_channel_created (channel_code, created_at),
  INDEX idx_current_build (current_build)
);
```

---

# 八、Flutter 客户端接入建议

Flutter App 需要在构建时确定当前渠道。最简单做法是使用 `--dart-define`。

## 1. 编译时写入渠道

Android 小米渠道：

```bash
flutter build apk --release --dart-define=APP_CHANNEL=xiaomi --dart-define=APP_PLATFORM=android
```

Android OPPO 渠道：

```bash
flutter build apk --release --dart-define=APP_CHANNEL=oppo --dart-define=APP_PLATFORM=android
```

iOS App Store：

```bash
flutter build ipa --release --dart-define=APP_CHANNEL=appstore --dart-define=APP_PLATFORM=ios
```

华为 Android 包：

```bash
flutter build apk --release --dart-define=APP_CHANNEL=huawei --dart-define=APP_PLATFORM=android
```

后续如果做原生鸿蒙包，可以使用：

```bash
flutter build hap --release --dart-define=APP_CHANNEL=huawei --dart-define=APP_PLATFORM=harmonyos
```

实际命令要以你的 Flutter / 鸿蒙构建链路为准。第一版系统只需要保证客户端能把 `platform` 和 `channel` 正确传给服务端。

---

## 2. Flutter 读取渠道

```dart
const String appChannel = String.fromEnvironment(
  'APP_CHANNEL',
  defaultValue: 'official',
);

const String appPlatform = String.fromEnvironment(
  'APP_PLATFORM',
  defaultValue: 'android',
);
```

---

## 3. Flutter 请求版本检查接口

```dart
final response = await dio.get(
  'https://api.example.com/api/app-version/check',
  queryParameters: {
    'appKey': 'user_app',
    'platform': appPlatform,
    'channel': appChannel,
    'currentVersion': packageInfo.version,
    'currentBuild': int.parse(packageInfo.buildNumber),
    'packageName': packageInfo.packageName,
    'deviceBrand': deviceBrand,
    'systemVersion': systemVersion,
  },
);
```

---

## 4. Flutter 客户端更新处理

客户端建议按 `updateMode` 分流：

```dart
switch (updateMode) {
  case 'appstore':
    // 打开 App Store 地址
    break;
  case 'market':
    // 优先打开应用市场地址，失败后打开 fallbackUrl
    break;
  case 'apk':
    // 打开 APK 下载地址
    break;
  case 'web':
    // 打开 H5 下载页
    break;
}
```

强制更新逻辑：

```text
forceUpdate = true：弹窗不能关闭，用户只能点击更新。
forceUpdate = false：弹窗可以关闭，也可以稍后提醒。
```

---

# 九、渠道版本发布策略

## 1. 所有 Android 渠道共用版本

适合第一版最简单场景。

后台只创建一条版本：

```text
platform = android
channel = all
versionName = 1.1.0
buildNumber = 110
```

所有 Android 渠道默认返回这一条。

优点：

```text
维护简单
不容易漏配置
适合前期快速上线
```

缺点：

```text
无法针对某个应用市场单独控制版本
```

---

## 2. 特定渠道单独版本

适合某些市场审核较慢、版本号不同、下载地址不同的情况。

例如：

```text
android + all = 1.1.0 / build 110
android + xiaomi = 1.1.1 / build 111
android + huawei = 1.0.9 / build 109
```

这样：

```text
小米渠道返回 1.1.1。
华为渠道返回 1.0.9。
其他 Android 渠道返回 1.1.0。
```

---

## 3. iOS 单独版本

iOS 建议固定使用：

```text
platform = ios
channel = appstore
```

iOS 的下载地址一般配置为 App Store 地址。

---

## 4. 华为 / 鸿蒙单独版本

如果是华为 Android 包：

```text
platform = android
channel = huawei
```

如果是鸿蒙原生包：

```text
platform = harmonyos
channel = huawei
```

建议后台同时支持这两种配置，方便后续演进。

---

# 十、版本检查测试用例

## 测试用例 1：无版本

```text
后台没有发布任何版本
客户端 currentBuild = 100
返回 hasUpdate = false
```

---

## 测试用例 2：Android 通用版本

```text
后台版本：platform = android, channel = all, build = 110
客户端：platform = android, channel = oppo, currentBuild = 100
返回：hasUpdate = true, latestBuild = 110
```

---

## 测试用例 3：渠道专属版本优先

```text
后台版本 1：platform = android, channel = all, build = 110
后台版本 2：platform = android, channel = xiaomi, build = 111
客户端：platform = android, channel = xiaomi, currentBuild = 100
返回：latestBuild = 111
```

---

## 测试用例 4：渠道专属版本不存在，回退 all

```text
后台版本：platform = android, channel = all, build = 110
客户端：platform = android, channel = vivo, currentBuild = 100
返回：latestBuild = 110
```

---

## 测试用例 5：iOS App Store

```text
后台版本：platform = ios, channel = appstore, build = 110
客户端：platform = ios, channel = appstore, currentBuild = 100
返回：updateMode = appstore, hasUpdate = true
```

---

## 测试用例 6：华为 Android 渠道

```text
后台版本：platform = android, channel = huawei, build = 110
客户端：platform = android, channel = huawei, currentBuild = 100
返回：updateMode = market, hasUpdate = true
```

---

## 测试用例 7：鸿蒙原生版本

```text
后台版本：platform = harmonyos, channel = huawei, build = 120
客户端：platform = harmonyos, channel = huawei, currentBuild = 100
返回：latestBuild = 120
```

---

## 测试用例 8：低于最低支持版本

```text
最新版本 build = 120
minSupportedBuild = 110
客户端 currentBuild = 100
返回 hasUpdate = true, forceUpdate = true
```

---

## 测试用例 9：已经是最新版本

```text
最新版本 build = 120
客户端 currentBuild = 120
返回 hasUpdate = false
```

---

## 测试用例 10：客户端版本高于后台

```text
最新版本 build = 120
客户端 currentBuild = 130
返回 hasUpdate = false
```

这种情况通常发生在测试包、灰度包或后台数据落后时。

---

# 十一、开发计划

## 第 1 阶段：需求确认和原型设计

目标：明确系统边界。

需要确定：

```text
支持几个 App？
支持哪些平台：iOS、Android、HarmonyOS？
支持哪些渠道：App Store、华为、小米、OPPO、vivo、应用宝、官网？
每个渠道是否需要不同下载地址？
是否需要强制更新？
是否需要最低支持版本？
是否需要渠道兜底 all？
是否需要灰度发布？
```

第一版建议结论：

```text
支持多个 App
支持 iOS / Android / HarmonyOS 三个平台字段
支持 App Store / 华为 / 小米 / OPPO / vivo / 应用宝 / 官网等渠道
支持 channel = all 兜底
支持普通更新和强制更新
支持最低支持版本
暂不做灰度发布
暂不做 APK 上传
暂不做复杂权限
```

输出物：

```text
页面清单
字段清单
接口清单
数据库设计
渠道编码表
```

---

## 第 2 阶段：后端基础工程

目标：把后台接口和基础能力搭起来。

任务：

```text
创建后端项目
接入 MySQL
配置数据库迁移脚本
实现管理员登录
实现 JWT 鉴权
实现统一响应格式
实现统一异常处理
```

统一响应格式建议：

```json
{
  "code": 0,
  "message": "success",
  "data": {}
}
```

错误示例：

```json
{
  "code": 40001,
  "message": "参数错误",
  "data": null
}
```

---

## 第 3 阶段：App 管理功能

目标：可以在后台维护 App。

任务：

```text
新增 App
编辑 App
查看 App 列表
启用 App
禁用 App
```

接口：

```text
GET    /admin/apps
POST   /admin/apps
PUT    /admin/apps/{id}
POST   /admin/apps/{id}/enable
POST   /admin/apps/{id}/disable
```

---

## 第 4 阶段：渠道管理功能

目标：可以在后台维护渠道。

任务：

```text
创建默认渠道
新增渠道
编辑渠道
启用渠道
禁用渠道
维护市场地址
维护备用下载地址
```

接口：

```text
GET    /admin/apps/{appId}/channels
POST   /admin/apps/{appId}/channels
PUT    /admin/channels/{channelId}
POST   /admin/channels/{channelId}/enable
POST   /admin/channels/{channelId}/disable
```

建议默认初始化渠道：

```text
ios + appstore
android + all
android + huawei
android + xiaomi
android + oppo
android + vivo
android + yingyongbao
android + official
harmonyos + huawei
```

---

## 第 5 阶段：版本管理功能

目标：可以维护不同渠道的版本信息。

任务：

```text
新增版本
编辑版本
查看版本列表
按平台筛选
按渠道筛选
发布版本
下线版本
删除草稿版本
```

接口：

```text
GET    /admin/apps/{appId}/versions
POST   /admin/apps/{appId}/versions
PUT    /admin/versions/{versionId}
POST   /admin/versions/{versionId}/publish
POST   /admin/versions/{versionId}/offline
DELETE /admin/versions/{versionId}
```

关键校验：

```text
同一个 App + 平台 + 渠道 + buildNumber 不能重复
buildNumber 必须大于 0
versionName 不能为空
platform 只能是 ios、android、harmonyos
channelCode 不能为空
发布版本时 downloadUrl 不能为空
minSupportedBuild 不能大于当前 buildNumber
updateMode 只能是 appstore、market、apk、web
```

---

## 第 6 阶段：版本检查接口

目标：App 可以请求接口判断是否更新。

接口：

```http
GET /api/app-version/check
```

入参：

```text
appKey
platform
channel
currentVersion
currentBuild
packageName
deviceBrand
systemVersion
```

主要逻辑：

```text
查 App
查渠道配置
查具体渠道版本
查 all 兜底版本
比较 currentBuild 和 latestBuild
计算 hasUpdate
计算 forceUpdate
返回更新信息
记录检查日志
```

这个接口是整个系统最重要的接口，建议做好参数校验、异常兜底和日志记录。

---

## 第 7 阶段：管理后台前端

目标：让非开发人员也能操作。

页面：

```text
登录页
App 列表页
App 新增 / 编辑页
渠道列表页
渠道新增 / 编辑页
版本列表页
版本新增 / 编辑页
```

前端组件建议：

```text
Vue 3
Element Plus
Axios
Pinia
Vue Router
```

页面交互建议：

```text
发布版本前二次确认
下线版本前二次确认
强制更新开关醒目展示
渠道选择必须明确
downloadUrl 支持复制
fallbackUrl 支持复制
更新说明支持多行输入
```

---

## 第 8 阶段：Flutter 客户端接入

目标：App 能正确把渠道传给服务端。

任务：

```text
确定每个渠道的 APP_CHANNEL 值
构建不同渠道包
读取当前版本号和 buildNumber
请求版本检查接口
处理普通更新弹窗
处理强制更新弹窗
按 updateMode 打开 App Store、应用市场、APK 地址或 H5 页面
```

---

## 第 9 阶段：测试和上线

重点测试：

```text
不同平台的版本返回是否正确
不同渠道的版本返回是否正确
channel = all 是否兜底成功
强制更新是否正确
最低支持版本是否正确
市场地址无法打开时 fallbackUrl 是否可用
日志是否记录平台和渠道
```

---

# 十二、不建议第一版做的功能

这些功能有价值，但不适合最简单版本：

```text
灰度发布
按用户 ID 更新
按设备 ID 更新
按地区更新
APK 文件上传
增量更新
热更新
自动对接 App Store / 应用市场审核状态
多级权限
审批流
更新弹窗样式配置
AB 实验
多语言更新说明
复杂统计报表
```

建议等第一版跑通后再加。

---

# 十三、后续可扩展功能

## 1. 灰度发布

例如新版本只给 10% 用户：

```text
gray_percent = 10
```

客户端传：

```text
deviceId
userId
```

服务端根据 hash 计算是否命中灰度。

---

## 2. 指定用户更新

可以让某些测试用户提前看到新版本：

```text
灰度用户白名单
内部测试用户
指定 userId
指定 deviceId
```

---

## 3. 渠道统计

可以统计：

```text
各渠道当前版本用户数量
每天版本检查次数
强制更新触发次数
老版本存量用户
iOS / Android / HarmonyOS 分布
华为 / 小米 / OPPO / vivo 等渠道分布
```

---

## 4. 应用市场审核状态

后续可以维护：

```text
渠道包是否已提交审核
审核中
审核通过
审核拒绝
已上架
已下架
```

这个功能适合第二版或第三版再做。

---

# 十四、推荐第一版交付范围

建议第一版交付：

```text
1. 管理员登录
2. App 管理
3. 渠道管理
4. iOS / Android / HarmonyOS 平台字段
5. App Store / 华为 / 小米 / OPPO / vivo / 应用宝 / 官网渠道
6. channel = all 兜底
7. 版本管理
8. 普通更新
9. 强制更新
10. 最低支持版本控制
11. 版本检查接口
12. 简单版本检查日志
13. Flutter 客户端传 platform + channel
```

不做：

```text
灰度
文件上传
多角色权限
审批流
自动上架检测
复杂统计报表
```

---

# 十五、最小版本整体架构

```text
Flutter App 客户端
   |
   |  请求版本检查接口
   |  参数：appKey + platform + channel + currentBuild
   v
版本管理后端 API
   |
   |  查询 App、渠道、版本
   v
MySQL 数据库


管理员
   |
   |  登录后台
   v
管理后台 Web
   |
   |  维护 App、渠道、版本
   v
版本管理后端 API
```

---

# 十六、一个实际使用流程

## 管理员操作

1. 登录后台。
2. 创建 App：用户端 App。
3. 初始化渠道：

```text
ios + appstore
android + all
android + huawei
android + xiaomi
android + oppo
android + vivo
android + official
harmonyos + huawei
```

4. 新增 Android 通用版本：

```text
platform = android
channel = all
versionName = 1.1.0
buildNumber = 110
updateMode = market
downloadUrl = https://example.com/download/android
fallbackUrl = https://example.com/download/android
forceUpdate = false
minSupportedBuild = 100
status = published
```

5. 如果小米渠道需要单独版本，再新增：

```text
platform = android
channel = xiaomi
versionName = 1.1.1
buildNumber = 111
updateMode = market
downloadUrl = mimarket://details?id=com.example.userapp
fallbackUrl = https://example.com/download/android/xiaomi
forceUpdate = false
minSupportedBuild = 100
status = published
```

## Flutter App 启动时

小米渠道包请求：

```http
GET /api/app-version/check?appKey=user_app&platform=android&channel=xiaomi&currentVersion=1.0.0&currentBuild=100
```

服务端返回：

```json
{
  "hasUpdate": true,
  "forceUpdate": false,
  "latestVersion": "1.1.1",
  "latestBuild": 111,
  "platform": "android",
  "channel": "xiaomi",
  "title": "发现新版本",
  "releaseNotes": "修复已知问题，优化用户体验",
  "updateMode": "market",
  "downloadUrl": "mimarket://details?id=com.example.userapp",
  "fallbackUrl": "https://example.com/download/android/xiaomi",
  "minSupportedBuild": 100
}
```

OPPO 渠道包请求：

```http
GET /api/app-version/check?appKey=user_app&platform=android&channel=oppo&currentVersion=1.0.0&currentBuild=100
```

如果 OPPO 没有单独版本，服务端返回 Android 通用版本：

```json
{
  "hasUpdate": true,
  "forceUpdate": false,
  "latestVersion": "1.1.0",
  "latestBuild": 110,
  "platform": "android",
  "channel": "all",
  "title": "发现新版本",
  "releaseNotes": "修复已知问题，优化用户体验",
  "updateMode": "market",
  "downloadUrl": "https://example.com/download/android",
  "fallbackUrl": "https://example.com/download/android",
  "minSupportedBuild": 100
}
```

---

# 十七、最终建议

你的第一版应该把渠道作为核心条件纳入设计，但不要一开始做得过重。

最推荐的第一版规则是：

```text
1. App 版本检查按 appKey + platform + channel 查询。
2. 支持 channel = all 作为兜底。
3. iOS 固定使用 platform = ios, channel = appstore。
4. 华为 Android 包使用 platform = android, channel = huawei。
5. 鸿蒙原生包预留 platform = harmonyos, channel = huawei。
6. Android 其他渠道使用 xiaomi、oppo、vivo、yingyongbao、official 等 channelCode。
7. 不同渠道可以配置不同 downloadUrl 和 updateMode。
8. 版本比较只使用 buildNumber，不依赖 versionName 字符串比较。
```

第一版核心表：

```text
admin_user
app
app_channel
app_version
version_check_log
```

第一版核心接口：

```text
/admin/auth/login
/admin/apps
/admin/apps/{appId}/channels
/admin/apps/{appId}/versions
/api/app-version/check
```

推荐技术组合：

```text
管理后台：Vue 3 + Element Plus
后端：NestJS 或 Spring Boot
数据库：MySQL
部署：Docker + Nginx
客户端：Flutter 使用 --dart-define 注入 APP_CHANNEL 和 APP_PLATFORM
```
