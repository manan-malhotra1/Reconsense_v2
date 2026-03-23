import { Router } from 'express'
import { users } from '../db/store.js'
import { v4 as uuidv4 } from 'uuid'

const router = Router()

router.get('/', (req, res) => {
  const list = [...users.values()].filter((u) => u.tenantId === 't1')
  res.json({ users: list })
})

router.get('/:id', (req, res) => {
  const user = users.get(req.params.id)
  if (!user || user.tenantId !== 't1') return res.status(404).json({ error: 'User not found' })
  res.json(user)
})

router.post('/', (req, res) => {
  const { email, displayName, role, lobIds } = req.body || {}
  if (!email) return res.status(400).json({ error: 'Email required' })
  const id = `u-${uuidv4().slice(0, 8)}`
  const user = {
    id,
    tenantId: 't1',
    tenantName: 'Acme Corp',
    email,
    displayName: displayName || email,
    role: role || 'Viewer',
    lobIds: Array.isArray(lobIds) ? lobIds : [],
    status: 'Active',
    createdAt: new Date().toISOString(),
  }
  users.set(id, user)
  res.status(201).json(user)
})

router.put('/:id', (req, res) => {
  const user = users.get(req.params.id)
  if (!user || user.tenantId !== 't1') return res.status(404).json({ error: 'User not found' })
  const { displayName, role, lobIds, status } = req.body || {}
  if (displayName !== undefined) user.displayName = displayName
  if (role !== undefined) user.role = role
  if (lobIds !== undefined) user.lobIds = Array.isArray(lobIds) ? lobIds : user.lobIds
  if (status !== undefined) user.status = status
  user.updatedAt = new Date().toISOString()
  users.set(user.id, user)
  res.json(user)
})

export default router
