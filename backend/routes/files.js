import { Router } from 'express'
import multer from 'multer'
import { files as filesStore } from '../db/store.js'
import { createBatchAndFileFromCsvBuffer } from '../services/ingestionHelper.js'
import { runMatchingForCycle } from '../services/matchingEngine.js'
import { log } from '../services/audit.js'

const router = Router()
const upload = multer({ storage: multer.memoryStorage() })

router.get('/', (req, res) => {
  const batchId = req.query.batchId
  let list = [...filesStore.values()].filter((f) => f.tenantId === 't1')
  if (batchId) list = list.filter((f) => f.batchId === batchId)
  res.json({ files: list })
})

router.post('/upload', upload.single('file'), (req, res) => {
  const userId = req.headers['x-user-id'] || 'system'
  const { batchId, partnerId, lobId, side } = req.body || {}
  const file = req.file
  if (!file) return res.status(400).json({ error: 'No file uploaded' })

  const { batch, file: fileRecord, transactionsCreated, reconCycle } = createBatchAndFileFromCsvBuffer(
    file.buffer,
    file.originalname,
    { batchId, partnerId, lobId, side: side || 'source', sourceType: 'manual' }
  )

  if (reconCycle) {
    try {
      runMatchingForCycle(reconCycle.id)
    } catch (err) {
      log(userId, 'matching_trigger_failed', 'recon_cycle', reconCycle.id, { error: err.message })
    }
  }

  log(userId, 'file_uploaded', 'file', fileRecord.id, { batchId: batch.id, rowCount: transactionsCreated, reconCycleId: batch.reconCycleId })
  res.status(201).json({ file: fileRecord, batch, transactionsCreated, reconCycle: reconCycle || null })
})

export default router
