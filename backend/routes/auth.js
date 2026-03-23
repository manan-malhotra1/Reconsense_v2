/**
 * Auth routes: login (email + password), me (current user via x-user-id).
 * Demo: accepts password 'password' for any user in store; validate per docs/product/authentication.md in production.
 */
import { Router } from 'express'
import { users } from '../db/store.js'

const router = Router()

/** POST /api/auth/login — body: { email, password }. Returns { user } or 401. */
router.post('/login', (req, res) => {
  const { email, password } = req.body || {}
  if (!email || password !== 'password') {
    return res.status(401).json({ error: 'Invalid email or password.' })
  }
  const key = String(email).trim().toLowerCase()
  const user = [...users.values()].find((u) => u.email.toLowerCase() === key)
  if (!user || user.status !== 'Active') {
    return res.status(401).json({ error: 'Invalid email or password.' })
  }
  const { id, displayName, role, tenantId, tenantName } = user
  res.json({ user: { id, email: user.email, displayName, role, tenantId, tenantName } })
})

/** GET /api/auth/me — requires x-user-id header or userId query. Returns { user } or 401. */
router.get('/me', (req, res) => {
  const userId = req.headers['x-user-id'] || req.query.userId
  if (!userId) return res.status(401).json({ error: 'Not authenticated' })
  const user = users.get(userId)
  if (!user) return res.status(401).json({ error: 'User not found' })
  const { id, email, displayName, role, tenantId, tenantName } = user
  res.json({ user: { id, email, displayName, role, tenantId, tenantName } })
})

export default router
