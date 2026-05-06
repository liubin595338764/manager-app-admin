import type { FastifyPluginAsync } from 'fastify'
import { adminLoginBodySchema, adminLoginDataSchema, apiResponseSchema } from '../schema'
import { fail, ok, readString, sendApiError } from '../http'
import { loginAdmin } from '../services'

export const adminAuthRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/admin-api/auth/login', {
    schema: {
      tags: ['AdminAuth'],
      summary: '管理员登录',
      // 登录接口显式声明入参与出参，确保 Swagger 可直接用于前后端联调。
      body: adminLoginBodySchema,
      response: {
        200: apiResponseSchema(adminLoginDataSchema)
      }
    }
  }, async (request, reply) => {
    const username = readString(request.body, 'username')
    const password = readString(request.body, 'password')

    if (!username || !password) {
      return reply.code(200).send(fail(request, 40001, 'username 和 password 不能为空'))
    }

    try {
      return ok(request, await loginAdmin(fastify, { username, password }))
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })
}
