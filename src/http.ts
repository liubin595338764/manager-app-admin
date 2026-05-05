import type { FastifyReply, FastifyRequest } from 'fastify'

export interface ApiResponse<T> {
  code: number
  message: string
  requestId: string
  data: T
}

export class ApiError extends Error {
  constructor (
    public readonly code: number,
    message: string
  ) {
    super(message)
  }
}

export function requestIdOf (request: FastifyRequest): string {
  return request.id
}

export function ok<T> (request: FastifyRequest, data: T): ApiResponse<T> {
  return {
    code: 0,
    message: '',
    requestId: requestIdOf(request),
    data
  }
}

export function fail (request: FastifyRequest, code: number, message: string, data: unknown = {}): ApiResponse<unknown> {
  return {
    code,
    message,
    requestId: requestIdOf(request),
    data
  }
}

export function sendApiError (request: FastifyRequest, reply: FastifyReply, error: unknown): FastifyReply {
  if (error instanceof ApiError) {
    return reply.code(200).send(fail(request, error.code, error.message))
  }

  request.log.error(error)
  return reply.code(500).send(fail(request, 50000, '服务器内部错误'))
}

export function readString (source: unknown, key: string): string | undefined {
  if (!source || typeof source !== 'object') {
    return undefined
  }

  const value = (source as Record<string, unknown>)[key]
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

export function readNumber (source: unknown, key: string): number | undefined {
  if (!source || typeof source !== 'object') {
    return undefined
  }

  const value = (source as Record<string, unknown>)[key]
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value
  }

  if (typeof value === 'string' && value.trim()) {
    const parsed = Number(value)
    return Number.isFinite(parsed) ? parsed : undefined
  }

  return undefined
}

export function readBoolean (source: unknown, key: string): boolean | undefined {
  if (!source || typeof source !== 'object') {
    return undefined
  }

  const value = (source as Record<string, unknown>)[key]
  if (typeof value === 'boolean') {
    return value
  }

  if (value === 'true') {
    return true
  }

  if (value === 'false') {
    return false
  }

  return undefined
}
