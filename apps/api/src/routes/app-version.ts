import type { FastifyPluginAsync } from 'fastify'
import { apiResponseSchema, appVersionCheckDataSchema, appVersionCheckQuerySchema } from '../schema'
import { fail, ok, readNumber, readString, sendApiError } from '../http'
import { checkVersion } from '../services'
import { readPlatform } from './helpers'

export const appVersionRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/api/app-version/check', {
    schema: {
      tags: ['AppVersion'],
      summary: 'App 版本检查',
      description: '优先匹配 appKey + platform + channel 的已发布版本，未命中时回退 channel=all。',
      // 客户端版本检查接口补齐 query 与返回体字段，方便客户端按文档对接。
      querystring: appVersionCheckQuerySchema,
      response: { 200: apiResponseSchema(appVersionCheckDataSchema) }
    }
  }, async (request, reply) => {
    const appKey = readString(request.query, 'appKey')
    const platform = readPlatform(request.query)
    const currentBuild = readNumber(request.query, 'currentBuild')

    if (!appKey || !platform || currentBuild === undefined || !Number.isInteger(currentBuild) || currentBuild < 0) {
      return reply.code(200).send(fail(request, 40001, 'appKey、platform、currentBuild 不能为空或格式不合法'))
    }

    try {
      return ok(request, await checkVersion({
        appKey,
        platform,
        channel: readString(request.query, 'channel') || 'all',
        currentVersion: readString(request.query, 'currentVersion'),
        currentBuild,
        packageName: readString(request.query, 'packageName'),
        deviceBrand: readString(request.query, 'deviceBrand'),
        systemVersion: readString(request.query, 'systemVersion'),
        ip: request.ip,
        userAgent: typeof request.headers['user-agent'] === 'string' ? request.headers['user-agent'] : undefined
      }))
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })
}
