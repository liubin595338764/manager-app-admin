# API 接口清单

## 管理员登录

- `POST /admin-api/auth/login`

## App 管理

- `GET /admin-api/apps`
- `POST /admin-api/apps`
- `PUT /admin-api/apps/:appId`
- `POST /admin-api/apps/:appId/enable`
- `POST /admin-api/apps/:appId/disable`

## 渠道管理

- `GET /admin-api/apps/:appId/channels`
- `POST /admin-api/apps/:appId/channels`
- `POST /admin-api/apps/:appId/channels/init-default`
- `PUT /admin-api/channels/:channelId`
- `POST /admin-api/channels/:channelId/enable`
- `POST /admin-api/channels/:channelId/disable`

## 版本管理

- `GET /admin-api/apps/:appId/versions`
- `POST /admin-api/apps/:appId/versions`
- `PUT /admin-api/versions/:versionId`
- `POST /admin-api/versions/:versionId/publish`
- `POST /admin-api/versions/:versionId/offline`
- `DELETE /admin-api/versions/:versionId`

## App 版本检查

- `GET /api/app-version/check`

必填 query：

- `appKey`
- `platform`
- `currentBuild`

可选 query：

- `channel`
- `currentVersion`
- `packageName`
- `deviceBrand`
- `systemVersion`
