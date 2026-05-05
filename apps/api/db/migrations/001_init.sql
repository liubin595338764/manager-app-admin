-- App 版本管理 API 初始化脚本。
-- 第一版只做 API，密码按需求使用明文字段 password_hash 存储。

CREATE TABLE IF NOT EXISTS admin_user (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'enabled',
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS app (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  app_name VARCHAR(100) NOT NULL,
  app_key VARCHAR(100) NOT NULL UNIQUE,
  description VARCHAR(500),
  status VARCHAR(20) NOT NULL DEFAULT 'enabled',
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS app_channel (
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

CREATE TABLE IF NOT EXISTS app_version (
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

CREATE TABLE IF NOT EXISTS version_check_log (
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

INSERT INTO admin_user (username, password_hash, status, created_at, updated_at)
SELECT 'admin', 'admin123', 'enabled', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM admin_user WHERE username = 'admin');

INSERT INTO app (app_name, app_key, description, status, created_at, updated_at)
SELECT '用户端 App', 'user_app', '默认用户端 App', 'enabled', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM app WHERE app_key = 'user_app');
