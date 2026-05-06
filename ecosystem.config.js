/**
 * PM2 进程配置：
 * - 仅管理 API 服务
 * - 使用已构建产物启动（apps/api/dist/src/server.js）
 * - 生产环境端口固定为 8010
 */
module.exports = {
  apps: [
    {
      // PM2 中展示的应用名，便于运维识别。
      name: 'manager-app-admin-api',
      // 在 apps/api 目录执行，确保 dotenv 默认读取 apps/api/.env。
      cwd: `${__dirname}/apps/api`,
      // 启动 API 编译后的入口文件（相对 cwd）。
      script: 'dist/src/server.js',
      // API 服务建议使用单进程 fork 模式。
      exec_mode: 'fork',
      instances: 1,
      // 进程异常自动拉起，避免服务长时间不可用。
      autorestart: true,
      watch: false,
      // 常规环境变量，可按需覆盖。
      env: {
        NODE_ENV: 'development',
        PORT: 8010
      },
      // 生产环境变量，部署时使用 `--env production` 生效。
      env_production: {
        NODE_ENV: 'production',
        PORT: 8010
      }
    }
  ]
}
