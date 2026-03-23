/**
 * Batch routes: CRUD for reconciliation batches, run matching for a batch.
 * All scoped to tenant t1. Run-matching clears existing matches/exceptions for the batch and recomputes.
 */
import { Router } from 'express'
import { batches, partners, lobs, files, nextBatchId } from '../db/store.js'
import { runMatching, runMatchingForCycle } from '../services/matchingEngine.js'
import { log } from '../services/audit.js'

const router = Router()

router.get('/', (req, res) => {
  const list = [...batches.values()].filter((b) => b.tenantId === 't1')
  const withNames = list.map((b) => ({
    ...b,
    partnerName: b.partnerId ? partners.get(b.partnerId)?.name : '',
    lobName: b.lobId ? lobs.get(b.lobId)?.name : '',
  }))
  res.json({ batches: withNames })
})

router.get('/:id', (req, res) => {
  const batch = batches.get(req.params.id)
  if (!batch || batch.tenantId !== 't1') return res.status(404).json({ error: 'Batch not found' })
  const partner = batch.partnerId ? partners.get(batch.partnerId) : null
  const lob = batch.lobId ? lobs.get(batch.lobId) : null
  res.json({ ...batch, partnerName: partner?.name, lobName: lob?.name })
})

router.post('/', (req, res) => {
  const { partnerId, lobId, reconTypeId, name } = req.body || {}
  const id = nextBatchId()
  const batch = {
    id,
    tenantId: 't1',
    partnerId: partnerId || null,
    lobId: lobId || null,
    reconTypeId: reconTypeId || null,
    name: name || id,
    state: 'created',
    matchCount: 0,
    exceptionCount: 0,
    fileIds: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  batches.set(id, batch)
  const partner = batch.partnerId ? partners.get(batch.partnerId) : null
  const lob = batch.lobId ? lobs.get(batch.lobId) : null
  res.status(201).json({ ...batch, partnerName: partner?.name, lobName: lob?.name })
})

router.post('/:id/run-matching', (req, res) => {
  const batch = batches.get(req.params.id)
  if (!batch || batch.tenantId !== 't1') return res.status(404).json({ error: 'Batch not found' })
  if (batch.state !== 'created' && batch.state !== 'ingested') return res.status(400).json({ error: 'Batch must be in created or ingested state' })
  try {
    if (batch.reconCycleId) {
      const result = runMatchingForCycle(batch.reconCycleId)
      batch.state = 'matched'
      batch.updatedAt = new Date().toISOString()
      batches.set(batch.id, batch)
      log(req.headers['x-user-id'] || 'system', 'batch_matching_run', 'batch', batch.id, { ...result, via: 'recon_cycle' })
      return res.json(result)
    }
    batch.state = 'matching'
    batches.set(batch.id, batch)
    const result = runMatching(batch.id)
    log(req.headers['x-user-id'] || 'system', 'batch_matching_run', 'batch', batch.id, result)
    res.json(result)
  } catch (err) {
    batch.state = 'failed'
    batch.errorReason = err.message
    batches.set(batch.id, batch)
    res.status(500).json({ error: err.message })
  }
})

export default router
