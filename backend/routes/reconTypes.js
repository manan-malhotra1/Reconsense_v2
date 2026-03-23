import { Router } from 'express'
import { reconTypes } from '../db/store.js'
import { v4 as uuidv4 } from 'uuid'

const router = Router()

router.get('/', (req, res) => {
  const list = [...reconTypes.values()].filter((r) => r.tenantId === 't1')
  res.json({ reconTypes: list })
})

router.get('/:id', (req, res) => {
  const rt = reconTypes.get(req.params.id)
  if (!rt || rt.tenantId !== 't1') return res.status(404).json({ error: 'Recon type not found' })
  res.json(rt)
})

router.post('/', (req, res) => {
  const { name, code, numberOfSides, sideDefinitions } = req.body || {}
  if (!name) return res.status(400).json({ error: 'Name required' })
  const id = `rt-${uuidv4().slice(0, 8)}`
  const rt = {
    id,
    tenantId: 't1',
    name,
    code: code || '',
    numberOfSides: numberOfSides === 3 ? 3 : 2,
    sideDefinitions: sideDefinitions || (numberOfSides === 3
      ? [{ key: 'upstream', label: 'Upstream' }, { key: 'sasai', label: 'Sasai' }, { key: 'downstream', label: 'Downstream' }]
      : [{ key: 'source', label: 'Source' }, { key: 'target', label: 'Target' }]),
    createdAt: new Date().toISOString(),
  }
  reconTypes.set(id, rt)
  res.status(201).json(rt)
})

router.put('/:id', (req, res) => {
  const rt = reconTypes.get(req.params.id)
  if (!rt || rt.tenantId !== 't1') return res.status(404).json({ error: 'Recon type not found' })
  const { name, code, numberOfSides, sideDefinitions } = req.body || {}
  if (name !== undefined) rt.name = name
  if (code !== undefined) rt.code = code
  if (numberOfSides !== undefined) rt.numberOfSides = numberOfSides === 3 ? 3 : 2
  if (sideDefinitions !== undefined) rt.sideDefinitions = sideDefinitions
  rt.updatedAt = new Date().toISOString()
  reconTypes.set(rt.id, rt)
  res.json(rt)
})

router.delete('/:id', (req, res) => {
  const rt = reconTypes.get(req.params.id)
  if (!rt || rt.tenantId !== 't1') return res.status(404).json({ error: 'Recon type not found' })
  reconTypes.delete(req.params.id)
  res.status(204).send()
})

export default router
