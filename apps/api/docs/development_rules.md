# 开发规则

## API 范围

第一版只做 API，不包含后台 Web 页面、APK 上传、灰度发布、审批流、多角色权限。

## 路由前缀

- 后台管理接口必须使用 `/admin-api`
- App 客户端接口必须使用 `/api`

## 响应结构

所有接口统一返回：

```json
{
  "code": 0,
  "message": "",
  "requestId": "",
  "data": {}
}
```

## 平台和渠道

- `platform`：`ios`、`android`、`harmonyos`
- `channel`：推荐使用 `appstore`、`huawei`、`xiaomi`、`oppo`、`vivo`、`yingyongbao`、`official`、`test`、`all`
- `all` 表示平台级兜底渠道

## 版本检查规则

1. 按 `appKey` 查询 App。
2. App 不存在或禁用时返回无更新。
3. 优先查询 `appId + platform + channel` 的已发布版本。
4. 未命中时查询 `appId + platform + all` 的已发布版本。
5. 取 `buildNumber` 最大的一条作为最新版本。
6. `currentBuild < latestBuild` 表示有更新。
7. `currentBuild < minSupportedBuild` 表示强制更新。

## 代码注释

新增代码需要保留必要注释，重点解释业务规则、兜底逻辑、鉴权逻辑和不直观的边界处理。

## Swagger Schema 维护

- 每个接口都必须补齐 `params`、`querystring`、`body`、`response` 中实际使用到的 schema 字段。
- 禁止只写笼统 `response` 占位，必须明确 `data` 的具体结构和字段语义。
- 新增或修改接口后，必须同步更新：
  - `apps/api/src/schema.ts`
  - `apps/api/docs/api_endpoints.md`
- 详细流程和 PR 清单见 `apps/api/docs/swagger_schema_maintenance.md`。
