type JsonSchema = Record<string, unknown>

export function apiResponseSchema (dataSchema: JsonSchema): JsonSchema {
  return {
    type: 'object',
    required: ['code', 'message', 'requestId', 'data'],
    properties: {
      code: { type: 'number' },
      message: { type: 'string' },
      requestId: { type: 'string' },
      data: dataSchema
    }
  }
}

export const authSecurity = [{ bearerAuth: [] }]

export const emptyDataSchema = {
  type: 'object',
  additionalProperties: true
}

export const successSchema = {
  type: 'object',
  required: ['success'],
  properties: {
    success: { type: 'boolean' }
  }
}
