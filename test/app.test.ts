import assert from 'node:assert/strict'
import test from 'node:test'
import { buildApp } from '../src/app'

test('root route returns unified response', async () => {
  const app = await buildApp()
  const response = await app.inject({ method: 'GET', url: '/' })
  const body = response.json()

  assert.equal(response.statusCode, 200)
  assert.equal(body.code, 0)
  assert.equal(body.data.status, 'ok')

  await app.close()
})

test('swagger json exposes admin and app prefixes', async () => {
  const app = await buildApp()
  const response = await app.inject({ method: 'GET', url: '/docs/json' })
  const body = response.json()

  assert.equal(response.statusCode, 200)
  assert.ok(body.paths['/admin-api/auth/login'])
  assert.ok(body.paths['/api/app-version/check'])

  await app.close()
})
