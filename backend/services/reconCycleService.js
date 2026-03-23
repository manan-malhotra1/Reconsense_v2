/**
 * Recon cycle: get-or-create cycle for (lobId, businessDate). Used by ingestion to attach batches and transactions to a cycle.
 */
import { reconCycles, nextReconCycleId } from '../db/store.js'

/**
 * @param {string} lobId
 * @param {string} [reconTypeId]
 * @param {string} [businessDate] - YYYY-MM-DD; defaults to today
 * @returns {{ id: string, tenantId: string, lobId: string, reconTypeId: string | null, businessDate: string, status: string, createdAt: string, updatedAt: string }}
 */
export function getOrCreateReconCycle(lobId, reconTypeId = null, businessDate = null) {
  const date = businessDate || new Date().toISOString().slice(0, 10)
  const existing = [...reconCycles.values()].find(
    (c) => c.lobId === lobId && c.businessDate === date && c.tenantId === 't1'
  )
  if (existing) return existing

  const id = nextReconCycleId()
  const cycle = {
    id,
    tenantId: 't1',
    lobId,
    reconTypeId: reconTypeId || null,
    businessDate: date,
    status: 'open',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  }
  reconCycles.set(id, cycle)
  return cycle
}

export function getReconCycle(cycleId) {
  return reconCycles.get(cycleId) || null
}
