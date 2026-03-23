import { Router } from 'express'
import { exceptions as excStore, batches, partners } from '../db/store.js'

const router = Router()

router.get('/', (req, res) => {
  const list = [...excStore.values()].filter((e) => e.tenantId === 't1' && e.state === 'Resolution proposed')
  const withBatch = list.map((e) => {
    const batch = batches.get(e.batchId)
    const partner = batch?.partnerId ? partners.get(batch.partnerId) : null
    return {
      id: e.id,
      batchId: e.batchId,
      batchName: batch ? `${batch.id} ${partner?.name || ''}` : '',
      amount: e.amount,
      currency: e.currency,
      proposedBy: e.proposal?.proposedBy,
      proposedAt: e.proposal?.proposedAt,
      resolutionType: e.proposal?.resolutionType,
      comment: e.proposal?.comment,
    }
  })
  res.json({ approvals: withBatch })
})

export default router
