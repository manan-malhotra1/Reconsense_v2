import { Router } from 'express'
import { batches, partners, lobs, matches, transactions, exceptions } from '../db/store.js'

const router = Router()

function aggregateRevenue(filters = {}) {
  const { lobId, partnerId, dateFrom, dateTo } = filters
  let batchList = [...batches.values()].filter((b) => b.tenantId === 't1' && (b.state === 'matched' || b.state === 'ingested'))
  if (lobId) batchList = batchList.filter((b) => b.lobId === lobId)
  if (partnerId) batchList = batchList.filter((b) => b.partnerId === partnerId)
  if (dateFrom) batchList = batchList.filter((b) => b.createdAt >= dateFrom)
  if (dateTo) batchList = batchList.filter((b) => b.createdAt <= dateTo)

  const batchIds = new Set(batchList.map((b) => b.id))
  const closedExceptionIds = new Set([...exceptions.values()].filter((e) => batchIds.has(e.batchId) && e.state === 'Closed').flatMap((e) => [e.sourceRecordId, e.targetRecordId].filter(Boolean)))
  let totalReconciled = 0
  let commissionReceive = 0
  let commissionPay = 0

  for (const m of matches.values()) {
    if (!batchIds.has(m.batchId)) continue
    const src = transactions.get(m.sourceRecordId)
    const tgt = transactions.get(m.targetRecordId)
    const amt = src ? Number(src.amount) : (tgt ? Number(tgt.amount) : 0)
    totalReconciled += amt
    const batch = batches.get(m.batchId)
    const partner = batch?.partnerId ? partners.get(batch.partnerId) : null
    if (partner) {
      const commission = partner.commissionRules?.value ? (amt * partner.commissionRules.value) / 100 : 0
      if (partner.commissionDirection === 'we_receive') commissionReceive += commission
      else commissionPay += commission
    }
  }
  return { totalReconciled, commissionReceive, commissionPay, net: commissionReceive - commissionPay }
}

router.get('/summary', (req, res) => {
  const summary = aggregateRevenue({
    lobId: req.query.lobId,
    partnerId: req.query.partnerId,
    dateFrom: req.query.dateFrom,
    dateTo: req.query.dateTo,
  })
  res.json(summary)
})

router.get('/by-lob', (req, res) => {
  const list = [...lobs.values()].filter((l) => l.tenantId === 't1')
  const byLob = list.map((lob) => {
    const s = aggregateRevenue({ lobId: lob.id, partnerId: req.query.partnerId })
    return { lobId: lob.id, lobName: lob.name, ...s }
  })
  res.json({ rows: byLob })
})

router.get('/by-partner', (req, res) => {
  const list = [...partners.values()].filter((p) => p.tenantId === 't1')
  const byPartner = list.flatMap((p) => {
    const s = aggregateRevenue({ partnerId: p.id, lobId: req.query.lobId })
    return [{ partnerId: p.id, partnerName: p.name, direction: p.commissionDirection === 'we_receive' ? 'We receive' : 'We pay', ...s }]
  })
  res.json({ rows: byPartner })
})

export default router
