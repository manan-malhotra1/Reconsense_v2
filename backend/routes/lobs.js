import { Router } from 'express'
import { lobs } from '../db/store.js'
import { v4 as uuidv4 } from 'uuid'

const router = Router()

router.get('/', (req, res) => {
  const list = [...lobs.values()].filter((l) => l.tenantId === 't1')
  res.json({ lobs: list })
})

router.get('/:id', (req, res) => {
  const lob = lobs.get(req.params.id)
  if (!lob || lob.tenantId !== 't1') return res.status(404).json({ error: 'LOB not found' })
  res.json(lob)
})

function defaultSideLabels(legs) {
  if (legs === 3) return [{ key: 'upstream', label: 'Upstream' }, { key: 'sasai', label: 'Sasai' }, { key: 'downstream', label: 'Downstream' }]
  return [{ key: 'source', label: 'Source' }, { key: 'target', label: 'Target' }]
}

router.post('/', (req, res) => {
  const { name, code, reconLegs, sideLabels } = req.body || {}
  if (!name) return res.status(400).json({ error: 'Name required' })
  const legs = reconLegs === 3 ? 3 : 2
  const labels = Array.isArray(sideLabels) && sideLabels.length === legs
    ? sideLabels.map((s, i) => ({ key: s?.key || `leg-${i + 1}`, label: s?.label || `Leg ${i + 1}` }))
    : defaultSideLabels(legs)
  const id = `lob-${uuidv4().slice(0, 8)}`
  const lob = { id, tenantId: 't1', name, code: code || '', reconLegs: legs, sideLabels: labels, createdAt: new Date().toISOString() }
  lobs.set(id, lob)
  res.status(201).json(lob)
})

router.put('/:id', (req, res) => {
  const lob = lobs.get(req.params.id)
  if (!lob || lob.tenantId !== 't1') return res.status(404).json({ error: 'LOB not found' })
  const { name, code, reconLegs, sideLabels } = req.body || {}
  if (name !== undefined) lob.name = name
  if (code !== undefined) lob.code = code
  if (reconLegs !== undefined) {
    lob.reconLegs = reconLegs === 3 ? 3 : 2
    if (!Array.isArray(sideLabels) || sideLabels.length !== lob.reconLegs) {
      lob.sideLabels = defaultSideLabels(lob.reconLegs)
    }
  }
  if (Array.isArray(sideLabels) && sideLabels.length === (lob.reconLegs ?? 2)) {
    lob.sideLabels = sideLabels.map((s, i) => ({ key: s?.key || `leg-${i + 1}`, label: s?.label || `Leg ${i + 1}` }))
  }
  lob.updatedAt = new Date().toISOString()
  lobs.set(lob.id, lob)
  res.json(lob)
})

router.delete('/:id', (req, res) => {
  const lob = lobs.get(req.params.id)
  if (!lob || lob.tenantId !== 't1') return res.status(404).json({ error: 'LOB not found' })
  lobs.delete(req.params.id)
  res.status(204).send()
})

export default router
