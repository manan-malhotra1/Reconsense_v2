/**
 * Shared ingestion helper: parse CSV buffer and create batch, file, and transaction records.
 * When lobId is provided, attaches to a recon cycle (get-or-create by LOB + business date) and sets transaction reconciliation state.
 */
import { files as filesStore, batches, transactions, reconCycles, adminConfig, nextFileId, nextTxnId, nextBatchId } from '../db/store.js'
import { getOrCreateReconCycle } from './reconCycleService.js'

export function parseCsv(buffer) {
  const text = buffer.toString('utf-8')
  const lines = text.split(/\r?\n/).filter((l) => l.trim())
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map((h) => h.trim().toLowerCase().replace(/\s+/g, '_'))
  const rows = []
  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map((v) => v.trim())
    const row = {}
    headers.forEach((h, j) => { row[h] = values[j] || '' })
    rows.push(row)
  }
  return rows
}

/** Map side to initial reconciliation state for progressive recon */
function initialReconciliationState(side) {
  const s = (side || '').toLowerCase()
  if (s === 'upstream') return 'upstream_only'
  if (s === 'sasai' || s === 'hub') return 'sasai_only'
  if (s === 'downstream') return 'downstream_only'
  if (s === 'source') return 'source_only'
  if (s === 'target') return 'target_only'
  return 'source_only'
}

/**
 * @param {Buffer} buffer - CSV file content
 * @param {string} originalFilename - e.g. report.csv
 * @param {object} opts - { batchId?, partnerId?, lobId?, reconTypeId?, businessDate?, side?, sourceType }
 * @returns {{ batch, file, transactionsCreated: number, reconCycle?: object }}
 */
export function createBatchAndFileFromCsvBuffer(buffer, originalFilename, opts = {}) {
  const { batchId: existingBatchId, partnerId, lobId, reconTypeId, businessDate, side = 'source', sourceType = 'manual' } = opts
  let reconCycle = null
  if (lobId) {
    reconCycle = getOrCreateReconCycle(lobId, reconTypeId, businessDate)
    reconCycle.status = 'in_progress'
    reconCycle.updatedAt = new Date().toISOString()
    reconCycles.set(reconCycle.id, reconCycle)
  }
  const cycleId = reconCycle?.id || null

  let batch = existingBatchId ? batches.get(existingBatchId) : null
  if (!batch) {
    const id = nextBatchId()
    batch = {
      id,
      tenantId: 't1',
      partnerId: partnerId || null,
      lobId: lobId || null,
      reconTypeId: reconTypeId || null,
      reconCycleId: cycleId,
      state: 'ingested',
      matchCount: 0,
      exceptionCount: 0,
      fileIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    batches.set(id, batch)
  } else if (cycleId && !batch.reconCycleId) {
    batch.reconCycleId = cycleId
    batch.updatedAt = new Date().toISOString()
    batches.set(batch.id, batch)
  }

  const rows = parseCsv(buffer)
  const fid = nextFileId()
  const fileRecord = {
    id: fid,
    tenantId: 't1',
    batchId: batch.id,
    partnerId: partnerId || batch.partnerId,
    type: side,
    originalFilename,
    storagePath: `memory://${fid}`,
    rowCount: rows.length,
    status: 'stored',
    sourceType,
    createdAt: new Date().toISOString(),
  }
  filesStore.set(fid, fileRecord)
  batch.fileIds = [...(batch.fileIds || []), fid]
  batch.state = 'ingested'
  batch.updatedAt = new Date().toISOString()
  batches.set(batch.id, batch)

  const firstRow = rows[0] || {}
  const keys = Object.keys(firstRow)
  const cfg = adminConfig.matchingFields || {}
  const refKey = keys.includes(cfg.referenceColumn) ? cfg.referenceColumn : (keys.find((k) => /ref|id/.test(k)) || keys[0] || 'reference')
  const amountKey = keys.includes(cfg.amountColumn) ? cfg.amountColumn : (keys.find((k) => /amount|amt/.test(k)) || keys[1] || 'amount')
  const currencyKey = keys.includes(cfg.currencyColumn) ? cfg.currencyColumn : (keys.find((k) => /curr|currency/.test(k)) || 'currency')
  const dateKey = keys.includes(cfg.dateColumn) ? cfg.dateColumn : (keys.find((k) => /date|dt/.test(k)) || 'date')

  const initialState = initialReconciliationState(side)
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i]
    const txnId = nextTxnId()
    const amount = parseFloat(row[amountKey]) || 0
    transactions.set(txnId, {
      id: txnId,
      batchId: batch.id,
      reconCycleId: batch.reconCycleId || null,
      lobId: batch.lobId,
      side,
      reconciliationState: initialState,
      fileId: fid,
      rowIndex: i,
      externalReference: row[refKey] || String(i + 1),
      amount,
      currency: row[currencyKey] || 'USD',
      date: row[dateKey] || new Date().toISOString().slice(0, 10),
      rawData: row,
      createdAt: new Date().toISOString(),
    })
  }

  return { batch, file: fileRecord, transactionsCreated: rows.length, reconCycle: reconCycle || undefined }
}
