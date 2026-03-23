import { Router } from 'express'
import { exceptions as excStore, batches, partners, transactions } from '../db/store.js'
import { log } from '../services/audit.js'

const router = Router()

function enrichException(e) {
  const batch = batches.get(e.batchId)
  const src = e.sourceRecordId ? transactions.get(e.sourceRecordId) : null
  const tgt = e.targetRecordId ? transactions.get(e.targetRecordId) : null
  const partner = batch?.partnerId ? partners.get(batch.partnerId) : null
  const sourceRecord = src ? { Reference: src.externalReference, Amount: String(src.amount), Currency: src.currency, Date: src.date, ...(src.rawData || {}) } : undefined
  const targetRecord = tgt ? { Reference: tgt.externalReference, Amount: String(tgt.amount), Currency: tgt.currency, Date: tgt.date, ...(tgt.rawData || {}) } : undefined
  const upstreamRecord = e.sourceRecordId && (e.side === 'upstream' || !e.targetRecordId) ? sourceRecord : undefined
  const downstreamRecord = e.targetRecordId ? targetRecord : undefined
  return {
    ...e,
    batchName: batch ? `${batch.id} ${partner?.name || ''}` : '',
    partnerName: partner?.name,
    sourceRecord,
    targetRecord,
    upstreamRecord: upstreamRecord || sourceRecord,
    sasaiRecord: undefined,
    downstreamRecord: downstreamRecord || targetRecord,
  }
}

router.get('/', (req, res) => {
  const { batchId, reconCycleId, state, partnerId } = req.query
  let list = [...excStore.values()].filter((e) => e.tenantId === 't1')
  if (batchId) list = list.filter((e) => e.batchId === batchId)
  if (reconCycleId) list = list.filter((e) => e.reconCycleId === reconCycleId)
  if (state) list = list.filter((e) => e.state === state)
  if (partnerId) {
    const batchIds = [...batches.values()].filter((b) => b.partnerId === partnerId).map((b) => b.id)
    list = list.filter((e) => batchIds.includes(e.batchId))
  }
  res.json({ exceptions: list.map(enrichException) })
})

router.get('/:id', (req, res) => {
  const e = excStore.get(req.params.id)
  if (!e || e.tenantId !== 't1') return res.status(404).json({ error: 'Exception not found' })
  res.json(enrichException(e))
})

router.patch('/:id', (req, res) => {
  const userId = req.headers['x-user-id'] || 'system'
  const e = excStore.get(req.params.id)
  if (!e || e.tenantId !== 't1') return res.status(404).json({ error: 'Exception not found' })
  const { state, proposal, assignedToId, assignedToName } = req.body || {}
  if (state !== undefined) e.state = state
  if (proposal !== undefined) e.proposal = proposal
  if (assignedToId !== undefined) e.assignedToId = assignedToId
  if (assignedToName !== undefined) e.assignedToName = assignedToName
  e.updatedAt = new Date().toISOString()
  excStore.set(e.id, e)
  log(userId, 'exception_updated', 'exception', e.id, { state, proposal: !!proposal })
  res.json(enrichException(e))
})

router.put('/:id', (req, res) => {
  const userId = req.headers['x-user-id'] || 'system'
  const e = excStore.get(req.params.id)
  if (!e || e.tenantId !== 't1') return res.status(404).json({ error: 'Exception not found' })
  const updates = req.body || {}
  const allowed = ['state', 'proposal', 'assignedToId', 'assignedToName', 'resolutionType', 'resolutionComment', 'closedAt']
  allowed.forEach((k) => { if (updates[k] !== undefined) e[k] = updates[k] })
  e.updatedAt = new Date().toISOString()
  excStore.set(e.id, e)
  log(userId, 'exception_updated', 'exception', e.id, updates)
  res.json(enrichException(e))
})

export default router
