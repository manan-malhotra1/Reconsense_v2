import { Router } from 'express'
import { transactions as txnStore, batches, partners, lobs } from '../db/store.js'

const router = Router()

router.get('/', (req, res) => {
  const { batchId, reconCycleId } = req.query
  if (!batchId && !reconCycleId) return res.status(400).json({ error: 'batchId or reconCycleId required' })
  let list = [...txnStore.values()]
  if (batchId) list = list.filter((t) => t.batchId === batchId)
  if (reconCycleId) list = list.filter((t) => t.reconCycleId === reconCycleId)
  res.json({ transactions: list })
})

router.get('/by-batch/:batchId', (req, res) => {
  const list = [...txnStore.values()].filter((t) => t.batchId === req.params.batchId)
  res.json({ transactions: list })
})

router.get('/by-cycle/:reconCycleId', (req, res) => {
  const list = [...txnStore.values()].filter((t) => t.reconCycleId === req.params.reconCycleId)
  res.json({ transactions: list })
})

export default router
