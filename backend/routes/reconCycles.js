/**
 * Recon cycles: list and get cycles (user-facing "recon job" per LOB + date). Progress % for Control Tower.
 */
import { Router } from 'express'
import { reconCycles, reconRuns, transactions, matches, exceptions, lobs, batches, files as filesStore, partners } from '../db/store.js'
import { getOrCreateReconCycle } from '../services/reconCycleService.js'
import { runMatchingForCycle } from '../services/matchingEngine.js'
import { log } from '../services/audit.js'

const router = Router()

function progressForCycle(cycleId) {
  const txns = [...transactions.values()].filter((t) => t.reconCycleId === cycleId)
  const cycleMatches = [...matches.values()].filter((m) => m.reconCycleId === cycleId)
  const cycleExceptions = [...exceptions.values()].filter((e) => e.reconCycleId === cycleId && e.state !== 'Closed')

  const upstream = txns.filter((t) => t.side === 'upstream')
  const downstream = txns.filter((t) => t.side === 'downstream')
  const sasai = txns.filter((t) => t.side === 'sasai' || t.side === 'hub')
  const source = txns.filter((t) => t.side === 'source')
  const target = txns.filter((t) => t.side === 'target')

  let upstreamMatchedPct = 0
  let downstreamMatchedPct = 0
  let endToEndPct = 0
  let progressPct = 0

  if (upstream.length + sasai.length + downstream.length > 0) {
    const upstreamMatched = txns.filter((t) => t.side === 'upstream' && (t.reconciliationState === 'upstream_matched_sasai' || t.reconciliationState === 'fully_reconciled')).length
    const downstreamMatched = txns.filter((t) => t.side === 'downstream' && (t.reconciliationState === 'sasai_matched_downstream' || t.reconciliationState === 'fully_reconciled')).length
    const e2e = txns.filter((t) => t.reconciliationState === 'fully_reconciled').length
    const totalForE2E = Math.max(upstream.length, downstream.length, 1)
    upstreamMatchedPct = upstream.length ? Math.round((100 * upstreamMatched) / upstream.length) : 0
    downstreamMatchedPct = downstream.length ? Math.round((100 * downstreamMatched) / downstream.length) : 0
    endToEndPct = totalForE2E ? Math.round((100 * e2e) / totalForE2E) : 0
    progressPct = txns.length ? Math.round((100 * e2e) / txns.length) : 0
  } else if (source.length || target.length) {
    const reconciled = txns.filter((t) => t.reconciliationState === 'fully_reconciled').length
    progressPct = txns.length ? Math.round((100 * reconciled) / txns.length) : 0
    endToEndPct = progressPct
  }

  return {
    transactionCount: txns.length,
    matchCount: cycleMatches.length,
    openExceptionCount: cycleExceptions.length,
    upstreamMatchedPct,
    downstreamMatchedPct,
    endToEndPct,
    progressPct,
  }
}

router.get('/', (req, res) => {
  const { lobId, businessDate } = req.query
  let list = [...reconCycles.values()].filter((c) => c.tenantId === 't1')
  if (lobId) list = list.filter((c) => c.lobId === lobId)
  if (businessDate) list = list.filter((c) => c.businessDate === businessDate)
  list.sort((a, b) => (b.businessDate + b.id).localeCompare(a.businessDate + a.id))

  const withProgress = list.map((c) => {
    const lob = lobs.get(c.lobId)
    const progress = progressForCycle(c.id)
    return {
      ...c,
      lobName: lob?.name || '',
      ...progress,
    }
  })
  res.json({ cycles: withProgress })
})

router.get('/:id', (req, res) => {
  const cycle = reconCycles.get(req.params.id)
  if (!cycle || cycle.tenantId !== 't1') return res.status(404).json({ error: 'Recon cycle not found' })
  const lob = lobs.get(cycle.lobId)
  const progress = progressForCycle(cycle.id)
  const cycleBatches = [...batches.values()].filter((b) => b.reconCycleId === cycle.id)
  const runs = [...reconRuns.values()].filter((r) => r.reconCycleId === cycle.id).sort((a, b) => b.startedAt.localeCompare(a.startedAt))
  res.json({
    ...cycle,
    lobName: lob?.name || '',
    ...progress,
    batchIds: cycleBatches.map((b) => b.id),
    lastRun: runs[0] || null,
  })
})

router.get('/:id/progress', (req, res) => {
  const cycle = reconCycles.get(req.params.id)
  if (!cycle || cycle.tenantId !== 't1') return res.status(404).json({ error: 'Recon cycle not found' })
  res.json(progressForCycle(cycle.id))
})

/** Build flow graph: collection (left) → Sasai Remit (center) → payout (right) with node states and exception counts */
function flowGraphForCycle(cycleId) {
  const cycle = reconCycles.get(cycleId)
  if (!cycle) return null
  const cycleBatches = [...batches.values()].filter((b) => b.reconCycleId === cycleId)
  const progress = progressForCycle(cycleId)
  const cycleExceptions = [...exceptions.values()].filter((e) => e.reconCycleId === cycleId && e.state !== 'Closed')

  const collectionSideKeys = ['upstream', 'source']
  const payoutSideKeys = ['downstream', 'target']

  const partnerToSides = new Map()
  for (const batch of cycleBatches) {
    if (!batch.partnerId) continue
    const fileList = [...filesStore.values()].filter((f) => f.batchId === batch.id)
    for (const f of fileList) {
      const side = (f.type || '').toLowerCase()
      if (collectionSideKeys.includes(side)) partnerToSides.set(batch.partnerId, (partnerToSides.get(batch.partnerId) || new Set()).add('collection'))
      if (payoutSideKeys.includes(side)) partnerToSides.set(batch.partnerId, (partnerToSides.get(batch.partnerId) || new Set()).add('payout'))
    }
  }

  const exceptionCountByPartner = new Map()
  for (const ex of cycleExceptions) {
    const batchId = ex.batchId
    const batch = batches.get(batchId)
    const pid = batch?.partnerId
    if (pid) exceptionCountByPartner.set(pid, (exceptionCountByPartner.get(pid) || 0) + 1)
  }

  const isReconciled = progress.progressPct >= 100 || (progress.transactionCount > 0 && progress.openExceptionCount === 0 && progress.matchCount > 0)

  function buildNode(partnerId, side) {
    const p = partners.get(partnerId)
    if (!p) return null
    const hasData = partnerToSides.has(partnerId)
    return {
      partnerId: p.id,
      name: p.name,
      logoUrl: p.logoUrl || null,
      ingestionState: hasData ? 'ingested' : 'ingesting',
      reconciliationState: hasData && isReconciled ? 'reconciled' : 'reconciling',
      exceptionCount: exceptionCountByPartner.get(partnerId) || 0,
    }
  }

  const collectionPartnerIds = [...partnerToSides.entries()].filter(([, sides]) => sides.has('collection')).map(([id]) => id)
  const payoutPartnerIds = [...partnerToSides.entries()].filter(([, sides]) => sides.has('payout')).map(([id]) => id)
  const lobPartners = [...partners.values()].filter((p) => p.lobIds && p.lobIds.includes(cycle.lobId)).map((p) => p.id)
  const collectionIds = collectionPartnerIds.length ? collectionPartnerIds : lobPartners
  const payoutIds = payoutPartnerIds.length ? payoutPartnerIds : lobPartners

  const collectionNodes = [...new Set(collectionIds)].map((id) => buildNode(id, 'collection')).filter(Boolean)
  const payoutNodes = [...new Set(payoutIds)].map((id) => buildNode(id, 'payout')).filter(Boolean)

  return {
    centerLabel: 'Sasai Remit',
    collectionNodes,
    payoutNodes,
    progressPct: progress.progressPct,
    openExceptionCount: progress.openExceptionCount,
  }
}

router.get('/:id/flow', (req, res) => {
  const cycle = reconCycles.get(req.params.id)
  if (!cycle || cycle.tenantId !== 't1') return res.status(404).json({ error: 'Recon cycle not found' })
  const flow = flowGraphForCycle(cycle.id)
  if (!flow) return res.status(404).json({ error: 'Flow not found' })
  res.json(flow)
})

router.post('/', (req, res) => {
  const { lobId, reconTypeId, businessDate } = req.body || {}
  if (!lobId) return res.status(400).json({ error: 'lobId required' })
  const cycle = getOrCreateReconCycle(lobId, reconTypeId, businessDate)
  const lob = lobs.get(cycle.lobId)
  res.status(201).json({ ...cycle, lobName: lob?.name || '' })
})

router.post('/:id/run-matching', (req, res) => {
  const cycle = reconCycles.get(req.params.id)
  if (!cycle || cycle.tenantId !== 't1') return res.status(404).json({ error: 'Recon cycle not found' })
  try {
    const result = runMatchingForCycle(cycle.id)
    log(req.headers['x-user-id'] || 'system', 'recon_cycle_matching_run', 'recon_cycle', cycle.id, result)
    res.json(result)
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

export default router
