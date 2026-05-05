import type { FastifyReply, FastifyRequest } from 'fastify'
import { enableStatuses, platforms, updateModes, versionStatuses, type EnableStatus, type Platform, type UpdateMode, type VersionStatus } from '../domain'
import { fail, readBoolean, readNumber, readString } from '../http'

export function readId (request: FastifyRequest, reply: FastifyReply, key: string): number | FastifyReply {
  const value = readNumber(request.params, key)
  if (!value || !Number.isInteger(value) || value <= 0) {
    return reply.code(200).send(fail(request, 40001, `${key} 不能为空或格式不合法`))
  }

  return value
}

export function readPlatform (source: unknown): Platform | undefined {
  const value = readString(source, 'platform') as Platform | undefined
  return value && platforms.includes(value) ? value : undefined
}

export function readEnableStatus (source: unknown, fallback?: EnableStatus): EnableStatus | undefined {
  const value = (readString(source, 'status') || fallback) as EnableStatus | undefined
  return value && enableStatuses.includes(value) ? value : undefined
}

export function readUpdateMode (source: unknown): UpdateMode | undefined {
  const value = readString(source, 'updateMode') as UpdateMode | undefined
  return value && updateModes.includes(value) ? value : undefined
}

export function readVersionStatus (source: unknown, fallback?: VersionStatus): VersionStatus | undefined {
  const value = (readString(source, 'status') || fallback) as VersionStatus | undefined
  return value && versionStatuses.includes(value) ? value : undefined
}

export function readVersionPayload (body: unknown) {
  const versionName = readString(body, 'versionName')
  const buildNumber = readNumber(body, 'buildNumber')
  const updateMode = readUpdateMode(body)
  const minSupportedBuild = readNumber(body, 'minSupportedBuild')
  const forceUpdate = readBoolean(body, 'forceUpdate')
  const status = readVersionStatus(body)

  if (!versionName || buildNumber === undefined || !updateMode || minSupportedBuild === undefined || forceUpdate === undefined || !status) {
    return undefined
  }

  return {
    versionName,
    buildNumber,
    title: readString(body, 'title'),
    releaseNotes: readString(body, 'releaseNotes'),
    updateMode,
    downloadUrl: readString(body, 'downloadUrl'),
    fallbackUrl: readString(body, 'fallbackUrl'),
    minSupportedBuild,
    forceUpdate,
    status
  }
}
