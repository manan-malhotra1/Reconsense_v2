/**
 * Ingestion API: four methods — Email, Website crawling, SFTP, Manual.
 * Each method creates batch + file + transactions when applicable.
 */
import { Router } from 'express'
import multer from 'multer'
import { partners } from '../db/store.js'
import { createBatchAndFileFromCsvBuffer } from '../services/ingestionHelper.js'
import { runMatchingForCycle } from '../services/matchingEngine.js'
import { log } from '../services/audit.js'

const router = Router()
const upload = multer({ storage: multer.memoryStorage() })

const TENANT = 't1'

function getPartner(partnerId) {
  if (!partnerId) return null
  const p = partners.get(partnerId)
  return p && p.tenantId === TENANT ? p : null
}

/** Generate mock CSV content for SFTP or website-crawling demo */
function mockCsv(prefix, rowCount = 5) {
  const rows = [['reference', 'amount', 'currency', 'date']]
  for (let i = 1; i <= rowCount; i++) {
    rows.push([`${prefix}-${i}`, String(100 * i), 'USD', new Date().toISOString().slice(0, 10)])
  }
  return rows.map((r) => r.join(',')).join('\n')
}

/**
 * POST /api/ingestion/email
 * Body: multipart with "file" attachment, or JSON { partnerId, lobId?, side?, subject?, fileContent (base64), fileName }.
 * Creates batch + file (sourceType: email) + transactions from CSV.
 */
router.post('/email', upload.single('file'), (req, res) => {
  const userId = req.headers['x-user-id'] || 'system'
  const partnerId = req.body?.partnerId
  const partner = getPartner(partnerId)
  if (!partner) return res.status(400).json({ error: 'Valid partnerId required' })

  let buffer = null
  let filename = 'email-attachment.csv'
  if (req.file) {
    buffer = req.file.buffer
    filename = req.file.originalname || filename
  } else if (req.body?.fileContent && req.body?.fileName) {
    try {
      buffer = Buffer.from(req.body.fileContent, 'base64')
      filename = req.body.fileName
    } catch (e) {
      return res.status(400).json({ error: 'Invalid fileContent base64' })
    }
  }
  if (!buffer || buffer.length === 0) return res.status(400).json({ error: 'No file: send multipart file or fileContent+fileName' })

  const { batch, file: fileRecord, transactionsCreated, reconCycle } = createBatchAndFileFromCsvBuffer(
    buffer,
    filename,
    {
      partnerId,
      lobId: req.body?.lobId,
      side: req.body?.side || 'source',
      sourceType: 'email',
    }
  )
  if (reconCycle) {
    try {
      runMatchingForCycle(reconCycle.id)
    } catch (err) {
      log(userId, 'matching_trigger_failed', 'recon_cycle', reconCycle.id, { error: err.message })
    }
  }
  log(userId, 'ingestion_email', 'file', fileRecord.id, { batchId: batch.id, partnerId, reconCycleId: batch.reconCycleId })
  res.status(201).json({ file: fileRecord, batch, transactionsCreated, reconCycle: reconCycle || null, method: 'email' })
})

/**
 * POST /api/ingestion/sftp/poll
 * Body: { partnerId, lobId?, side? }.
 * Mock: generates a CSV and creates batch + file (sourceType: sftp) + transactions.
 */
router.post('/sftp/poll', (req, res) => {
  const userId = req.headers['x-user-id'] || 'system'
  const { partnerId, lobId, side } = req.body || {}
  const partner = getPartner(partnerId)
  if (!partner) return res.status(400).json({ error: 'Valid partnerId required' })

  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  const filename = `sftp-fetch-${ts}.csv`
  const csv = mockCsv('sftp', 5)
  const buffer = Buffer.from(csv, 'utf-8')

  const { batch, file: fileRecord, transactionsCreated, reconCycle } = createBatchAndFileFromCsvBuffer(
    buffer,
    filename,
    { partnerId, lobId, side: side || 'source', sourceType: 'sftp' }
  )
  if (reconCycle) {
    try {
      runMatchingForCycle(reconCycle.id)
    } catch (err) {
      log(userId, 'matching_trigger_failed', 'recon_cycle', reconCycle.id, { error: err.message })
    }
  }
  log(userId, 'ingestion_sftp_poll', 'file', fileRecord.id, { batchId: batch.id, partnerId, reconCycleId: batch.reconCycleId })
  res.status(201).json({ file: fileRecord, batch, transactionsCreated, reconCycle: reconCycle || null, method: 'sftp' })
})

/**
 * POST /api/ingestion/website-crawling/trigger
 * Body: { partnerId, lobId?, url? }.
 * Mock: generates a CSV and creates batch + file (sourceType: website_crawling) + transactions.
 */
router.post('/website-crawling/trigger', (req, res) => {
  const userId = req.headers['x-user-id'] || 'system'
  const { partnerId, lobId, url } = req.body || {}
  const partner = getPartner(partnerId)
  if (!partner) return res.status(400).json({ error: 'Valid partnerId required' })

  const ts = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
  const filename = `crawl-${ts}.csv`
  const csv = mockCsv('crawl', 5)
  const buffer = Buffer.from(csv, 'utf-8')

  const { batch, file: fileRecord, transactionsCreated } = createBatchAndFileFromCsvBuffer(
    buffer,
    filename,
    { partnerId, lobId, side: 'source', sourceType: 'website_crawling' }
  )
  log(userId, 'ingestion_website_crawling', 'file', fileRecord.id, { batchId: batch.id, partnerId, url: url || null })
  res.status(201).json({ file: fileRecord, batch, transactionsCreated, method: 'website_crawling' })
})

/**
 * POST /api/ingestion/manual
 * Same as POST /api/files/upload: multipart "file", body batchId?, partnerId?, lobId?, side?.
 * Creates batch + file (sourceType: manual) + transactions.
 */
router.post('/manual', upload.single('file'), (req, res) => {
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
  log(userId, 'ingestion_manual', 'file', fileRecord.id, { batchId: batch.id, reconCycleId: batch.reconCycleId })
  res.status(201).json({ file: fileRecord, batch, transactionsCreated, reconCycle: reconCycle || null, method: 'manual' })
})

/**
 * GET /api/ingestion/methods
 * Returns the four ingestion method definitions for UI.
 */
router.get('/methods', (req, res) => {
  res.json({
    methods: [
      { id: 'email', label: 'Email', description: 'Receive files via email attachment or forward' },
      { id: 'website_crawling', label: 'Website crawling', description: 'Trigger crawl of partner URL to extract data' },
      { id: 'sftp', label: 'SFTP', description: 'Poll SFTP server for new files' },
      { id: 'manual', label: 'Manual', description: 'Upload files manually' },
    ],
  })
})

export default router
