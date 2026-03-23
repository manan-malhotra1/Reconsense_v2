/**
 * Admin configuration: role-nav (which links for which role), matching fields, tolerance.
 * Stored in memory (adminConfig) and persisted to MongoDB when MONGODB_URI is set.
 */
import { Router } from 'express'
import multer from 'multer'
import { adminConfig } from '../db/store.js'
import { getDb } from '../db/mongo.js'

const router = Router()
const upload = multer({ storage: multer.memoryStorage() })
const CONFIG_COLLECTION = 'config'

async function persistConfig(key, value) {
  const database = getDb()
  if (!database) return
  await database.collection(CONFIG_COLLECTION).updateOne(
    { _id: key },
    { $set: { value, updatedAt: new Date().toISOString() } },
    { upsert: true }
  )
}

/** GET role-nav: list of { to, label, end?, roles? } for sidebar. roles = null means all roles. */
router.get('/role-nav', (req, res) => {
  res.json({ items: adminConfig.roleNav })
})

/** PUT role-nav: update which roles can see which links. Body: { items: Array<{ to, label, end?, roles?: string[] }> } */
router.put('/role-nav', async (req, res) => {
  const { items } = req.body
  if (!Array.isArray(items)) return res.status(400).json({ error: 'items array required' })
  adminConfig.roleNav = items.map((i) => ({
    to: i.to,
    label: i.label,
    end: i.end ?? false,
    roles: i.roles == null ? null : (Array.isArray(i.roles) ? i.roles : []),
  }))
  await persistConfig('roleNav', adminConfig.roleNav)
  res.json({ items: adminConfig.roleNav })
})

/** GET matching-fields: column names used for matching (reference, amount, currency, date). */
router.get('/matching-fields', (req, res) => {
  res.json(adminConfig.matchingFields)
})

/** PUT matching-fields. Body: { referenceColumn?, amountColumn?, currencyColumn?, dateColumn? } */
router.put('/matching-fields', async (req, res) => {
  const { referenceColumn, amountColumn, currencyColumn, dateColumn } = req.body
  if (referenceColumn != null) adminConfig.matchingFields.referenceColumn = String(referenceColumn)
  if (amountColumn != null) adminConfig.matchingFields.amountColumn = String(amountColumn)
  if (currencyColumn != null) adminConfig.matchingFields.currencyColumn = String(currencyColumn)
  if (dateColumn != null) adminConfig.matchingFields.dateColumn = String(dateColumn)
  await persistConfig('matchingFields', adminConfig.matchingFields)
  res.json(adminConfig.matchingFields)
})

/** POST matching-fields/preview: parse CSV file, return headers. Body: multipart "file". */
router.post('/matching-fields/preview', upload.single('file'), (req, res) => {
  if (!req.file?.buffer) return res.status(400).json({ error: 'file required' })
  const text = req.file.buffer.toString('utf-8')
  const firstLine = text.split(/\r?\n/)[0] || ''
  const headers = firstLine.split(',').map((h) => h.trim()).filter(Boolean)
  res.json({ headers })
})

/** GET tolerance: amount and date tolerance. */
router.get('/tolerance', (req, res) => {
  res.json(adminConfig.tolerance)
})

/** PUT tolerance. Body: { amountTolerance?, dateToleranceDays? } */
router.put('/tolerance', async (req, res) => {
  const { amountTolerance, dateToleranceDays } = req.body
  if (typeof amountTolerance === 'number' && amountTolerance >= 0) adminConfig.tolerance.amountTolerance = amountTolerance
  if (typeof dateToleranceDays === 'number' && dateToleranceDays >= 0) adminConfig.tolerance.dateToleranceDays = dateToleranceDays
  await persistConfig('tolerance', adminConfig.tolerance)
  res.json(adminConfig.tolerance)
})

export default router
