# App 版本与渠道管理系统 (App Version Manager)

本项目是一个专为移动应用（Android、iOS、HarmonyOS）打造的**一站式版本控制与在线更新管理系统**。采用 Monorepo 多包架构设计，由高性能后端 API 服务与响应式管理后台前端两部分组成。支持多应用接入、细粒度渠道打包配置、灵活的强制更新策略、以及详细的客户端更新审计日志，帮助企业实现 App 版本发布的精细化运营与安全管控。

> [!WARNING]
> **🔒 安全提示 (Security Notice)**
> 
> 本项目数据库初始化脚本中配置了默认的管理员账号（用户名：`admin`，密码：`admin123`）。**在部署到生产环境后，请务必在第一时间修改此初始密码**，以防范未授权访问的安全风险。

---

## 核心业务功能

### 📱 应用管理 (App Management)
* **多应用接入**：支持单个系统内同时托管和管理多个不同的业务 App（如：用户端 App、商家端 App）。
* **唯一标识控制**：通过全局唯一的 `appKey` 识别并校验客户端，支持应用的一键启用与禁用。

### 🔌 渠道管理 (Channel Management)
* **多平台适配**：完整支持 **Android**、**iOS** 以及 **HarmonyOS (鸿蒙)** 三大主流移动平台。
* **分渠道参数配置**：可为每个渠道配置专属的 Android 包名、iOS Bundle ID、应用市场跳转地址（如 `mimarket://`）、安装包直接下载地址以及备用跳转地址。
* **一键初始化默认渠道**：系统内置了一键补齐主流渠道的辅助功能（包括 App Store、华为、小米、OPPO、vivo、应用宝、官方网站等渠道），降低维护成本。

### 🚀 版本发布与生命周期管理 (Version Lifecycle)
* **全生命周期管控**：版本支持 `草稿 (Draft)` ➔ `已发布 (Published)` ➔ `已下线 (Offline)` 的状态流转。已发布的版本不可直接删除，需先执行下线，确保发布安全。
* **精细化更新策略**：
  * **增量/整包更新模式**：支持配置不同的更新展示类型（如应用内下载、跳转应用商店等）。
  * **智能强制更新 (Force Update)**：支持全局强制更新开关。
  * **最低支持构建号 (minSupportedBuild)**：可设定最低兼容构建号，若用户的当前构建号低于此值，系统将自动触发强制更新，便于快速弃用不兼容的旧版本。
  * **多语言/富文本日志**：支持配置更新标题、多行更新说明（支持富文本/多行文本展示）。

### 🔍 智能版本检测与回退引擎 (Version Check Engine)
* **客户端接口 (`/api/app-version/check`)**：
  * **按优先级匹配**：客户端发起请求时，优先匹配 `App + 平台 + 渠道` 的专属发布版本。
  * **自动回退机制**：若某渠道未配置专属新版本，系统会自动回退并匹配 `all (通用渠道)` 的发布版本，大幅减少多渠道包的版本维护工作量。
  * **更新判断**：智能对比客户端 `currentBuild` 与服务端 `latestBuild` 及 `minSupportedBuild`，返回是否需要更新以及是否需要强更。

### 📊 客户端请求审计日志 (Audit Logging)
* 每次客户端发起版本检测时，系统都会在数据库记录详细的审计日志（`version_check_log`），包括：客户端设备品牌（`deviceBrand`）、系统版本（`systemVersion`）、包名、IP 地址、User-Agent、当前安装构建号以及最终的更新匹配结果（是否触发更新/强更等），便于后期版本覆盖率统计与异常排查。

---

## 技术栈 (Technology Stack)

### 后端 API 服务 (`apps/api`)
* **核心框架**：[Fastify](https://fastify.dev/) (高并发、低开销的 Node.js Web 框架)
* **开发语言**：TypeScript
* **数据库**：MySQL / MySQL2 驱动
* **安全与鉴权**：`@fastify/jwt` (基于 JWT 机制的管理员身份验证)
* **API 文档自动化**：`@fastify/swagger` & `@fastify/swagger-ui` (自动根据 JSON Schema 生成 OpenAPI / Swagger 交互式文档，地址 `/docs`)

### 管理后台前端 (`apps/admin-web`)
* **核心框架**：Vue 3 (SFC 单文件组件) + Vite (构建工具)
* **状态管理**：Pinia
* **路由管理**：Vue Router
* **UI 组件库**：[PrimeVue v4](https://primevue.org/) + PrimeIcons (提供现代美观的数据表格、对话框与表单组件)
* **样式处理**：UnoCSS (原子化 CSS)

---

## 数据库实体设计 (Database Entities)
* **`admin_user`**：系统管理员表，管控后台登录鉴权。
* **`app`**：应用表，记录应用基本信息与状态。
* **`app_channel`**：渠道表，绑定应用与平台，记录市场地址及下载链接。
* **`app_version`**：版本表，存放各版本详情、Build 号、强更策略、更新模式和发布状态。
* **`version_check_log`**：版本检测记录表，用于审计分析客户端行为。
