# manager-app-admin-api

App 版本管理后台 API，技术栈为 Fastify + Swagger + MySQL。

## 接口前缀

- 管理后台 API：`/admin-api`
- App 客户端 API：`/api`
- Swagger UI：`/docs`

## 本地启动

在 Monorepo 根目录执行：

```bash
pnpm install
cp apps/api/.env.example apps/api/.env
pnpm dev:api
```

如果已经进入 `apps/api` 目录，也可以直接执行 `pnpm dev`。

服务启动不要求 MySQL 立即可用；调用业务接口时才会访问数据库。

## 数据库初始化

先创建数据库，再执行：

```bash
mysql -h 127.0.0.1 -P 3306 -u root -p manager_app_admin < db/migrations/001_init.sql
```

默认管理员：

- username：`admin`
- password：`admin123`

## 核心规则

- 管理员密码第一版不使用 bcrypt，按需求使用明文字段比对。
- 版本比较只使用 `buildNumber`，不比较 `versionName` 字符串。
- 版本检查先查精确渠道，再查 `channel=all` 兜底版本。
- `currentBuild < minSupportedBuild` 时强制更新。
- 已发布版本不能直接删除，需要先下线。

## 接口契约文档

- 接口清单与字段说明：`apps/api/docs/api_endpoints.md`
- Swagger schema 维护规范：`apps/api/docs/swagger_schema_maintenance.md`
