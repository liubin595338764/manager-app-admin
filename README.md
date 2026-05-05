# manager-app Monorepo

这个仓库采用 `pnpm workspace` 管理前后端：

- `apps/api`：Fastify + MySQL 的 API 服务
- `apps/admin-web`：Vue3 + Vite 的管理后台前端

## 快速开始

```bash
pnpm install
pnpm dev
```

## 常用命令

```bash
# 仅启动后端
pnpm dev:api

# 仅启动前端
pnpm dev:web

# 全量构建
pnpm build

# 运行后端测试
pnpm test
```

## 目录结构

```text
apps/
  api/
  admin-web/
packages/
scripts/
```
