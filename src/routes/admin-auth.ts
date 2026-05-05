import type { FastifyPluginAsync } from 'fastify'
import { apiResponseSchema, emptyDataSchema } from '../schema'
import { fail, ok, readString, sendApiError } from '../http'
import { loginAdmin } from '../services'

export const adminAuthRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post('/admin-api/auth/login', {
    schema: {
      tags: ['AdminAuth'],
      summary: '管理员登录',
      body: {
        type: 'object',
        required: ['username', 'password'],
        properties: {
          username: { type: 'string' },
          password: { type: 'string' }
        }
      },
      response: {
        200: apiResponseSchema(emptyDataSchema)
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
