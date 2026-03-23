/**
 * Auth route tests: login returns 401 for invalid credentials, returns user for valid; me requires x-user-id.
 */
import { describe, it, before, after } from 'node:test'
import assert from 'node:assert'
import express from 'express'
import authRoutes from './auth.js'

const app = express()
app.use(express.json())
app.use('/api/auth', authRoutes)

describe('auth routes', () => {
  let server
  let baseUrl

  before(() => {
    return new Promise((resolve) => {
      server = app.listen(0, () => {
        const a = server.address()
        baseUrl = `http://localhost:${a.port}`
        resolve()
      })
    })
  })

  after(() => {
    return new Promise((resolve) => server.close(resolve))
  })

  it('POST /api/auth/login returns 401 when password is wrong', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@reconsense.com', password: 'wrong' }),
    })
    assert.strictEqual(res.status, 401)
    const data = await res.json()
    assert.ok(data.error?.toLowerCase().includes('invalid'))
  })

  it('POST /api/auth/login returns user when password is password', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@reconsense.com', password: 'password' }),
    })
    assert.strictEqual(res.status, 200)
    const data = await res.json()
    assert.ok(data.user)
    assert.strictEqual(data.user.email, 'admin@reconsense.com')
    assert.strictEqual(data.user.role, 'Admin')
  })

  it('GET /api/auth/me returns 401 without x-user-id', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`)
    assert.strictEqual(res.status, 401)
  })

  it('GET /api/auth/me returns user with valid x-user-id', async () => {
    const res = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { 'x-user-id': 'u1' },
    })
    assert.strictEqual(res.status, 200)
    const data = await res.json()
    assert.ok(data.user)
    assert.strictEqual(data.user.id, 'u1')
  })
})
