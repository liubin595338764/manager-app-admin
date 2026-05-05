import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from 'mysql2/promise'
import { config } from './config'

export type SqlValue = string | number | boolean | Date | null

let pool: Pool | undefined

export function getPool (): Pool {
  if (!pool) {
    // 连接池按需创建，避免开发时数据库未启动导致 Fastify 服务无法启动。
    pool = mysql.createPool({
      ...config.mysql,
      charset: 'utf8mb4',
      waitForConnections: true
    })
  }

  return pool
}

export async function closePool (): Promise<void> {
  if (pool) {
    await pool.end()
    pool = undefined
  }
}

export async function queryOne<T> (sql: string, params: SqlValue[] = []): Promise<T | null> {
  const [rows] = await getPool().query<RowDataPacket[]>(sql, params)
  return (rows[0] as T | undefined) ?? null
}

export async function queryMany<T> (sql: string, params: SqlValue[] = []): Promise<T[]> {
  const [rows] = await getPool().query<RowDataPacket[]>(sql, params)
  return rows as T[]
}

export async function executeInsert (sql: string, params: SqlValue[] = []): Promise<number> {
  const [result] = await getPool().execute<ResultSetHeader>(sql, params)
  return result.insertId
}

export async function executeSql (sql: string, params: SqlValue[] = []): Promise<void> {
  await getPool().execute(sql, params)
}
