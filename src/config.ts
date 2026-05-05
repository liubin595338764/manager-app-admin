import dotenv from 'dotenv'

dotenv.config()

function readNumber (name: string, fallback: number): number {
  const value = process.env[name]
  if (!value) {
    return fallback
  }

  const parsed = Number(value)
  if (!Number.isFinite(parsed)) {
    throw new Error(`${name} must be a number`)
  }

  return parsed
}

export const config = {
  port: readNumber('PORT', 3000),
  jwtSecret: process.env.JWT_SECRET || 'manager-app-admin-api-dev-secret',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  mysql: {
    host: process.env.MYSQL_HOST || '127.0.0.1',
    port: readNumber('MYSQL_PORT', 3306),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'manager_app_admin',
    connectionLimit: readNumber('MYSQL_CONNECTION_LIMIT', 10)
  }
}
