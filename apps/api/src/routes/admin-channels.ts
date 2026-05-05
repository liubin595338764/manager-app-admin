import type { FastifyPluginAsync } from 'fastify'
import { apiResponseSchema, authSecurity, emptyDataSchema, successSchema } from '../schema'
import { fail, ok, readString, sendApiError } from '../http'
import { changeChannelStatus, createManagedChannel, listManagedChannels, updateManagedChannel } from '../services'
import { readEnableStatus, readId, readPlatform } from './helpers'

export const adminChannelRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/admin-api/apps/:appId/channels', {
    schema: {
      tags: ['AdminChannels'],
      summary: '渠道列表',
      security: authSecurity,
      response: { 200: apiResponseSchema(emptyDataSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const appId = readId(request, reply, 'appId')
    if (typeof appId !== 'number') return appId

    try {
      return ok(request, {
        items: await listManagedChannels({
          appId,
          platform: readPlatform(request.query),
          channelCode: readString(request.query, 'channelCode'),
          status: readEnableStatus(request.query)
        })
      })
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.post('/admin-api/apps/:appId/channels', {
    schema: {
      tags: ['AdminChannels'],
      summary: '新增渠道',
      security: authSecurity,
      response: { 200: apiResponseSchema(emptyDataSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const appId = readId(request, reply, 'appId')
    if (typeof appId !== 'number') return appId

    const platform = readPlatform(request.body)
    const channelCode = readString(request.body, 'channelCode')
    const channelName = readString(request.body, 'channelName')
    const status = readEnableStatus(request.body, 'enabled')

    if (!platform || !channelCode || !channelName || !status) {
      return reply.code(200).send(fail(request, 40001, 'platform、channelCode、channelName、status 不能为空或格式不合法'))
    }

    try {
      return ok(request, await createManagedChannel({
        appId,
        platform,
        channelCode,
        channelName,
        packageName: readString(request.body, 'packageName'),
        bundleId: readString(request.body, 'bundleId'),
        marketUrl: readString(request.body, 'marketUrl'),
        downloadUrl: readString(request.body, 'downloadUrl'),
        fallbackUrl: readString(request.body, 'fallbackUrl'),
        status
      }))
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.put('/admin-api/channels/:channelId', {
    schema: {
      tags: ['AdminChannels'],
      summary: '编辑渠道',
      security: authSecurity,
      response: { 200: apiResponseSchema(emptyDataSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const channelId = readId(request, reply, 'channelId')
    if (typeof channelId !== 'number') return channelId

    const channelName = readString(request.body, 'channelName')
    if (!channelName) {
      return reply.code(200).send(fail(request, 40001, 'channelName 不能为空'))
    }

    try {
      return ok(request, await updateManagedChannel(channelId, {
        channelName,
        packageName: readString(request.body, 'packageName'),
        bundleId: readString(request.body, 'bundleId'),
        marketUrl: readString(request.body, 'marketUrl'),
        downloadUrl: readString(request.body, 'downloadUrl'),
        fallbackUrl: readString(request.body, 'fallbackUrl')
      }))
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.post('/admin-api/channels/:channelId/enable', {
    schema: {
      tags: ['AdminChannels'],
      summary: '启用渠道',
      security: authSecurity,
      response: { 200: apiResponseSchema(successSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const channelId = readId(request, reply, 'channelId')
    if (typeof channelId !== 'number') return channelId

    try {
      await changeChannelStatus(channelId, 'enabled')
      return ok(request, { success: true })
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })

  fastify.post('/admin-api/channels/:channelId/disable', {
    schema: {
      tags: ['AdminChannels'],
      summary: '禁用渠道',
      security: authSecurity,
      response: { 200: apiResponseSchema(successSchema) }
    },
    preHandler: fastify.authenticateAdmin
  }, async (request, reply) => {
    const channelId = readId(request, reply, 'channelId')
    if (typeof channelId !== 'number') return channelId

    try {
      await changeChannelStatus(channelId, 'disabled')
      return ok(request, { success: true })
    } catch (error) {
      return sendApiError(request, reply, error)
    }
  })
}
