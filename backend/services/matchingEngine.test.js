/**
 * Tests for matching engine: 2-way match by reference + amount, tolerance, exception creation.
 * Uses a fresh store per test to avoid cross-test pollution.
 */
import { describe, it, before } from 'node:test'
import assert from 'node:assert'
import { runMatching } from './matchingEngine.js'
import {
  batches,
  transactions,
  matches,
  exceptions,
  nextBatchId,
  nextTxnId,
} from '../db/store.js'

function clearBatchData(batchId) {
  for (const [k, m] of [...matches.entries()]) if (m.batchId === batchId) matches.delete(k)
  for (const [k, e] of [...exceptions.entries()]) if (e.batchId === batchId) exceptions.delete(k)
  for (const [k, t] of [...transactions.entries()]) if (t.batchId === batchId) transactions.delete(k)
}

describe('matchingEngine', () => {
  let batchId

  before(() => {
    batchId = nextBatchId()
    batches.set(batchId, {
      id: batchId,
      tenantId: 't1',
      partnerId: null,
      lobId: null,
      reconTypeId: null,
      name: batchId,
      state: 'created',
      matchCount: 0,
      exceptionCount: 0,
      fileIds: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    })
  })

  it('throws when batch not found', () => {
    assert.throws(() => runMatching('nonexistent'), /Batch not found/)
  })

  it('matches source and target by reference and amount within tolerance', () => {
    clearBatchData(batchId)
    const s1 = nextTxnId()
    const t1 = nextTxnId()
    transactions.set(s1, {
      id: s1,
      batchId,
      side: 'source',
      externalReference: 'ref1',
      amount: 100,
      currency: 'USD',
      date: '2025-01-01',
      rawData: {},
      createdAt: new Date().toISOString(),
    })
    transactions.set(t1, {
      id: t1,
      batchId,
      side: 'target',
      externalReference: 'ref1',
      amount: 100.005,
      currency: 'USD',
      date: '2025-01-01',
      rawData: {},
      createdAt: new Date().toISOString(),
    })
    const result = runMatching(batchId)
    assert.strictEqual(result.matchCount, 1)
    assert.strictEqual(result.exceptionCount, 0)
    const batch = batches.get(batchId)
    assert.strictEqual(batch.state, 'matched')
  })

  it('creates exception when no target match for source', () => {
    clearBatchData(batchId)
    const s1 = nextTxnId()
    transactions.set(s1, {
      id: s1,
      batchId,
      side: 'source',
      externalReference: 'orphan',
      amount: 50,
      currency: 'USD',
      date: '2025-01-01',
      rawData: {},
      createdAt: new Date().toISOString(),
    })
    const result = runMatching(batchId)
    assert.strictEqual(result.exceptionCount, 1)
    const excList = [...exceptions.values()].filter((e) => e.batchId === batchId)
    assert.strictEqual(excList[0].exceptionType, 'Missing in target')
    assert.strictEqual(excList[0].sourceRecordId, s1)
    assert.strictEqual(excList[0].targetRecordId, null)
  })

  it('creates exception when amount exceeds tolerance', () => {
    clearBatchData(batchId)
    const s1 = nextTxnId()
    const t1 = nextTxnId()
    transactions.set(s1, {
      id: s1,
      batchId,
      side: 'source',
      externalReference: 'ref2',
      amount: 100,
      currency: 'USD',
      date: '2025-01-01',
      rawData: {},
      createdAt: new Date().toISOString(),
    })
    transactions.set(t1, {
      id: t1,
      batchId,
      side: 'target',
      externalReference: 'ref2',
      amount: 150,
      currency: 'USD',
      date: '2025-01-01',
      rawData: {},
      createdAt: new Date().toISOString(),
    })
    const result = runMatching(batchId)
    assert.strictEqual(result.matchCount, 0)
    assert.ok(result.exceptionCount >= 1)
  })
})
