/**
 * ReconSense API server.
 * Mounts all API routes under /api; uses in-memory store (see db/store.js).
 * Set MONGODB_URI to persist admin config (role-nav, matching fields, tolerance).
 * Expects x-user-id header or userId query for request context.
 */
import express from 'express'
import cors from 'cors'
import path from 'path'
import { fileURLToPath } from 'url'
import { connectMongo, getDb } from './db/mongo.js'
import { loadAdminConfigFrom } from './db/store.js'
import authRoutes from './routes/auth.js'
import lobRoutes from './routes/lobs.js'
import partnerRoutes from './routes/partners.js'
import reconTypesRoutes from './routes/reconTypes.js'
import batchRoutes from './routes/batches.js'
import fileRoutes from './routes/files.js'
import transactionRoutes from './routes/transactions.js'
import exceptionRoutes from './routes/exceptions.js'
import userRoutes from './routes/users.js'
import revenueRoutes from './routes/revenue.js'
import approvalRoutes from './routes/approvals.js'
import ingestionRoutes from './routes/ingestion.js'
import reconCyclesRoutes from './routes/reconCycles.js'
import configRoutes from './routes/config.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: true, credentials: true }))
app.use(express.json())
app.use((req, res, next) => {
  const uid = req.headers['x-user-id'] || req.query.userId
  if (uid) req.userId = uid
  next()
})

app.use('/api/auth', authRoutes)
app.use('/api/lobs', lobRoutes)
app.use('/api/partners', partnerRoutes)
app.use('/api/recon-types', reconTypesRoutes)
app.use('/api/batches', batchRoutes)
app.use('/api/files', fileRoutes)
app.use('/api/transactions', transactionRoutes)
app.use('/api/exceptions', exceptionRoutes)
app.use('/api/users', userRoutes)
app.use('/api/revenue', revenueRoutes)
app.use('/api/approvals', approvalRoutes)
app.use('/api/ingestion', ingestionRoutes)
app.use('/api/recon-cycles', reconCyclesRoutes)
app.use('/api/config', configRoutes)

app.get('/api/health', (req, res) => res.json({ ok: true, ts: new Date().toISOString() }))

async function start() {
  const db = await connectMongo()
  if (db) {
    try {
      const coll = db.collection('config')
      const roleNav = await coll.findOne({ _id: 'roleNav' })
      const matchingFields = await coll.findOne({ _id: 'matchingFields' })
      const tolerance = await coll.findOne({ _id: 'tolerance' })
      loadAdminConfigFrom({
        roleNav: roleNav?.value,
        matchingFields: matchingFields?.value,
        tolerance: tolerance?.value,
      })
    } catch (err) {
      console.warn('Could not load config from MongoDB:', err.message)
    }
  }
  app.listen(PORT, () => {
    console.log(`ReconSense API running at http://localhost:${PORT}`)
  })
}

start()
