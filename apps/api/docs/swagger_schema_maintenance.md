# Swagger Schema 维护规范

本文档用于约束后续接口迭代，避免出现“接口已改但 Swagger 未同步”的问题。

## 适用范围

- 新增接口
- 修改接口路径、参数、请求体、响应体
- 调整字段含义、枚举值、必填规则

## 强制要求

1. 每个路由都必须声明以下 schema 字段（按需）：
- `params`
- `querystring`
- `body`
- `response`

2. `response` 必须明确 `200` 的 `data` 结构，不允许只写空对象占位。

3. 枚举值必须复用 `apps/api/src/domain.ts` 中的定义，禁止在路由中写死重复枚举。

4. 所有 schema 优先复用 `apps/api/src/schema.ts` 中的公共定义；新增字段时先补 `schema.ts`，再在路由里引用。

5. 接口改动提交前，必须手动在 `/docs` 中自检以下内容：
- 参数名是否完整
- 参数类型是否正确
- 必填项是否正确
- 返回字段是否完整
- 字段说明是否可理解

## 推荐流程

1. 在 `apps/api/src/schema.ts` 新增或更新字段 schema。
2. 在对应路由文件挂载 `params/querystring/body/response`。
3. 同步更新 `apps/api/docs/api_endpoints.md`。
4. 本地运行并打开 Swagger UI 进行核对。

## PR 自检清单（可直接复制）

- [ ] 我已补齐本次改动涉及接口的 `params/querystring/body/response` schema
- [ ] 我已补齐或更新 `apps/api/src/schema.ts` 的复用定义
- [ ] 我已更新 `apps/api/docs/api_endpoints.md`
- [ ] 我已在 `/docs` 页面核对字段展示与实际接口一致
