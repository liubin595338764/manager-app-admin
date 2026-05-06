import type { FastifyPluginAsync } from 'fastify'
import {
  apiResponseSchema,
  appIdParamsSchema,
  appListDataSchema,
  appListQuerySchema,
  appMutationDataSchema,
  authSecurity,
  createAppBodySchema,
  successSchema,
  updateAppBodySchema
} from '../schema'
import { fail, ok, readString, sendApiError } from '../http'
import { changeAppStatus, createManagedApp, listManagedApps, updateManagedApp } from '../services'
import { readEnableStatus, readId } from './helpers'

export const adminAppRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/admin-api/apps', {
    schema: {
      tags: ['AdminApps'],
      summary: 'App 列表',
      security: authSecurity,
      // 列表接口补齐 query 与 response schema，Swagger 可直接看到筛选参数和返回结构。
      querystring: appListQuerySchema,
      response: { 200: apiResponseSchema(appListDataSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request) => {
    return ok(request, {
      items: await listManagedApps({
        status: readEnableStatus(request.query),
        appKey: readString(request.query, 'appKey'),
        appName: readString(request.query, 'appName')
      })
    })
  })

  fastify.post('/admin-api/apps', {
    schema: {
      tags: ['AdminApps'],
      summary: '新增 App',
      security: authSecurity,
      body: createAppBodySchema,
      response: { 200: apiResponseSchema(appMutationDataSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const appName = readString(request.body, 'appName')
    const appKey = readString(request.body, 'appKey')
    const status = readEnableStatus(request.body, 'enabled')

    if (!appName || !appKey || !status) {
      return reply.code(200).send(fail(request, 40001, 'appName、appKey、status 不能为空或格式不合法'))
    }

    try {
      return ok(request, await createManagedApp({
        appName,
        appKey,
        description: readString(request.body, 'description'),
        status
      }))
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.put('/admin-api/apps/:appId', {
    schema: {
      tags: ['AdminApps'],
      summary: '编辑 App',
      security: authSecurity,
      params: appIdParamsSchema,
      body: updateAppBodySchema,
      response: { 200: apiResponseSchema(appMutationDataSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const appId = readId(request, reply, 'appId')
    if (typeof appId !== 'number') return appId

    const appName = readString(request.body, 'appName')
    const appKey = readString(request.body, 'appKey')
    if (!appName || !appKey) {
      return reply.code(200).send(fail(request, 40001, 'appName 和 appKey 不能为空'))
    }

    try {
      return ok(request, await updateManagedApp(appId, {
        appName,
        appKey,
        description: readString(request.body, 'description')
      }))
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.post('/admin-api/apps/:appId/enable', {
    schema: {
      tags: ['AdminApps'],
      summary: '启用 App',
      security: authSecurity,
      params: appIdParamsSchema,
      response: { 200: apiResponseSchema(successSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const appId = readId(request, reply, 'appId')
    if (typeof appId !== 'number') return appId

    try {
      await changeAppStatus(appId, 'enabled')
      return ok(request, { success: true })
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.post('/admin-api/apps/:appId/disable', {
    schema: {
      tags: ['AdminApps'],
      summary: '禁用 App',
      security: authSecurity,
      params: appIdParamsSchema,
      response: { 200: apiResponseSchema(successSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const appId = readId(request, reply, 'appId')
    if (typeof appId !== 'number') return appId

    try {
      await changeAppStatus(appId, 'disabled')
      return ok(request, { success: true })
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })
}
