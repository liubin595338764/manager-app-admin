import type { FastifyPluginAsync } from 'fastify'
import {
  apiResponseSchema,
  appIdParamsSchema,
  authSecurity,
  createVersionBodySchema,
  successSchema,
  versionIdParamsSchema,
  versionListDataSchema,
  versionListQuerySchema,
  versionMutationDataSchema,
  updateVersionBodySchema
} from '../schema'
import { fail, ok, readNumber, readString, sendApiError } from '../http'
import { createManagedVersion, deleteManagedVersion, listManagedVersions, offlineManagedVersion, publishManagedVersion, updateManagedVersion } from '../services'
import { readId, readPlatform, readVersionPayload, readVersionStatus } from './helpers'

export const adminVersionRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/admin-api/apps/:appId/versions', {
    schema: {
      tags: ['AdminVersions'],
      summary: '版本列表',
      security: authSecurity,
      // 版本管理接口补齐契约声明，便于 Swagger 展示完整筛选条件与结果字段。
      params: appIdParamsSchema,
      querystring: versionListQuerySchema,
      response: { 200: apiResponseSchema(versionListDataSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const appId = readId(request, reply, 'appId')
    if (typeof appId !== 'number') return appId

    try {
      return ok(request, {
        items: await listManagedVersions({
          appId,
          platform: readPlatform(request.query),
          channelCode: readString(request.query, 'channelCode'),
          status: readVersionStatus(request.query),
          versionName: readString(request.query, 'versionName'),
          buildNumber: readNumber(request.query, 'buildNumber')
        })
      })
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.post('/admin-api/apps/:appId/versions', {
    schema: {
      tags: ['AdminVersions'],
      summary: '新增版本',
      security: authSecurity,
      params: appIdParamsSchema,
      body: createVersionBodySchema,
      response: { 200: apiResponseSchema(versionMutationDataSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const appId = readId(request, reply, 'appId')
    if (typeof appId !== 'number') return appId

    const platform = readPlatform(request.body)
    const channelCode = readString(request.body, 'channelCode')
    const payload = readVersionPayload(request.body)

    if (!platform || !channelCode || !payload) {
      return reply.code(200).send(fail(request, 40001, '新增版本参数不完整或格式不合法'))
    }

    try {
      return ok(request, await createManagedVersion({ appId, platform, channelCode, ...payload }))
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.put('/admin-api/versions/:versionId', {
    schema: {
      tags: ['AdminVersions'],
      summary: '编辑版本',
      security: authSecurity,
      params: versionIdParamsSchema,
      body: updateVersionBodySchema,
      response: { 200: apiResponseSchema(versionMutationDataSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const versionId = readId(request, reply, 'versionId')
    if (typeof versionId !== 'number') return versionId

    const payload = readVersionPayload(request.body)
    if (!payload) {
      return reply.code(200).send(fail(request, 40001, '编辑版本参数不完整或格式不合法'))
    }

    try {
      return ok(request, await updateManagedVersion(versionId, payload))
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.post('/admin-api/versions/:versionId/publish', {
    schema: {
      tags: ['AdminVersions'],
      summary: '发布版本',
      security: authSecurity,
      params: versionIdParamsSchema,
      response: { 200: apiResponseSchema(successSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const versionId = readId(request, reply, 'versionId')
    if (typeof versionId !== 'number') return versionId

    try {
      await publishManagedVersion(versionId)
      return ok(request, { success: true })
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.post('/admin-api/versions/:versionId/offline', {
    schema: {
      tags: ['AdminVersions'],
      summary: '下线版本',
      security: authSecurity,
      params: versionIdParamsSchema,
      response: { 200: apiResponseSchema(successSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const versionId = readId(request, reply, 'versionId')
    if (typeof versionId !== 'number') return versionId

    try {
      await offlineManagedVersion(versionId)
      return ok(request, { success: true })
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.delete('/admin-api/versions/:versionId', {
    schema: {
      tags: ['AdminVersions'],
      summary: '删除版本',
      security: authSecurity,
      params: versionIdParamsSchema,
      response: { 200: apiResponseSchema(successSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const versionId = readId(request, reply, 'versionId')
    if (typeof versionId !== 'number') return versionId

    try {
      await deleteManagedVersion(versionId)
      return ok(request, { success: true })
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })
}
