import { randomUUID } from 'node:crypto'
import Fastify, { type FastifyInstance, type FastifyReply, type FastifyRequest } from 'fastify'
import jwt from '@fastify/jwt'
import swagger from '@fastify/swagger'
import swaggerUi from '@fastify/swagger-ui'
import { config } from './config'
import { fail, ok } from './http'
import { closePool } from './db'
import { adminAuthRoutes } from './routes/admin-auth'
import { adminAppRoutes } from './routes/admin-apps'
import { adminChannelRoutes } from './routes/admin-channels'
import { adminVersionRoutes } from './routes/admin-versions'
import { appVersionRoutes } from './routes/app-version'

export async function buildApp (): Promise<FastifyInstance> {
  const fastify = Fastify({
    logger: true,
    genReqId: (request) => {
      const requestId = request.headers['x-request-id']
      return typeof requestId === 'string' && requestId.trim() ? requestId.trim() : randomUUID()
    }
  })

  await fastify.register(jwt, {
    secret: config.jwtSecret,
    sign: {
      expiresIn: config.jwtExpiresIn
    }
  })

  await fastify.register(swagger, {
    openapi: {
      info: {
        title: 'App 版本管理后台 API',
        description: '管理端接口使用 /admin-api 前缀，客户端接口使用 /api 前缀。',
        version: '1.0.0'
      },
      components: {
        securitySchemes: {
          bearerAuth: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT'
          }
        }
      },
      tags: [
        { name: 'AdminAuth', description: '管理员登录' },
        { name: 'AdminApps', description: 'App 管理' },
        { name: 'AdminChannels', description: '渠道管理' },
        { name: 'AdminVersions', description: '版本管理' },
        { name: 'AppVersion', description: 'App 客户端版本检查' }
      ]
    }
  })

  await fastify.register(swaggerUi, {
    routePrefix: '/docs',
    staticCSP: true
  })

  // 管理后台接口统一使用 JWT 鉴权，登录接口本身除外。
  fastify.decorate('authenticateAdmin', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const payload = await request.jwtVerify<{ adminId: number, username: string }>()
      request.admin = {
        id: payload.adminId,
        username: payload.username
      }
    } catch {
      reply.code(401).send(fail(request, 40100, '未登录或 token 无效'))
    }
  })

  fastify.get('/', async (request) => ok(request, { service: 'manager-app-admin-api', status: 'ok' }))

  await fastify.register(adminAuthRoutes)
  await fastify.register(adminAppRoutes)
  await fastify.register(adminChannelRoutes)
  await fastify.register(adminVersionRoutes)
  await fastify.register(appVersionRoutes)

  fastify.addHook('onClose', async () => {
    await closePool()
  })

  return fastify
}
