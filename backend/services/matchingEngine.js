/**
 * Matching engine: by batch (legacy) or by recon cycle (progressive).
 * Cycle-scoped: multi-stage (upstream↔sasai, sasai↔downstream, end-to-end); updates transaction.reconciliationState.
 */
import {
  transactions,
  matches,
  exceptions,
  batches,
  reconCycles,
  reconRuns,
  adminConfig,
  nextMatchId,
  nextExceptionId,
  nextReconRunId,
} from '../db/store.js'

function getAmountTolerance() {
  return (adminConfig?.tolerance?.amountTolerance != null) ? Number(adminConfig.tolerance.amountTolerance) : 0.01
}

export function runMatching(batchId) {
  const batch = batches.get(batchId)
  if (!batch) throw new Error('Batch not found')
  for (const [k, m] of [...matches.entries()]) if (m.batchId === batchId) matches.delete(k)
  for (const [k, e] of [...exceptions.entries()]) if (e.batchId === batchId) exceptions.delete(k)

  const txnList = [...transactions.values()].filter((t) => t.batchId === batchId)
  const sourceRecords = txnList.filter((t) => t.side === 'source' || t.side === 'upstream')
  const targetRecords = txnList.filter((t) => t.side === 'target' || t.side === 'downstream')
  const hubRecords = txnList.filter((t) => t.side === 'sasai' || t.side === 'hub')

  const usedSource = new Set()
  const usedTarget = new Set()
  const newMatches = []
  const newExceptions = []

  // 2-way: source vs target by reference + amount (or source-only / target-only → all exceptions)
  if (hubRecords.length === 0 && (sourceRecords.length || targetRecords.length)) {
    if (sourceRecords.length && targetRecords.length) {
    for (const src of sourceRecords) {
      const ref = (src.externalReference || '').trim().toLowerCase()
      const amt = Number(src.amount)
      let found = null
      for (const tgt of targetRecords) {
        if (usedTarget.has(tgt.id)) continue
        const ref2 = (tgt.externalReference || '').trim().toLowerCase()
        const amt2 = Number(tgt.amount)
        if (ref && ref2 && ref === ref2 && Math.abs(amt - amt2) <= getAmountTolerance()) {
          found = tgt
          break
        }
      }
      if (found) {
        usedSource.add(src.id)
        usedTarget.add(found.id)
        const mid = nextMatchId()
        matches.set(mid, { id: mid, batchId, sourceRecordId: src.id, targetRecordId: found.id, matchedAt: new Date().toISOString() })
        newMatches.push(mid)
      } else {
        const eid = nextExceptionId()
        exceptions.set(eid, {
          id: eid,
          batchId,
          tenantId: batch.tenantId,
          exceptionType: 'Missing in target',
          state: 'Open',
          sourceRecordId: src.id,
          targetRecordId: null,
          amount: amt,
          currency: src.currency || 'USD',
          createdAt: new Date().toISOString(),
          sourceRef: src.externalReference || src.id,
          targetRef: '—',
        })
        newExceptions.push(eid)
      }
    }
    for (const tgt of targetRecords) {
      if (usedTarget.has(tgt.id)) continue
      const eid = nextExceptionId()
      exceptions.set(eid, {
        id: eid,
        batchId,
        tenantId: batch.tenantId,
        exceptionType: 'Missing in source',
        state: 'Open',
        sourceRecordId: null,
        targetRecordId: tgt.id,
        amount: Number(tgt.amount),
        currency: tgt.currency || 'USD',
        createdAt: new Date().toISOString(),
        sourceRef: '—',
        targetRef: tgt.externalReference || tgt.id,
      })
      newExceptions.push(eid)
    }
    } else {
      // Source-only or target-only: every record is an exception
      for (const src of sourceRecords) {
        const eid = nextExceptionId()
        exceptions.set(eid, {
          id: eid,
          batchId,
          tenantId: batch.tenantId,
          exceptionType: 'Missing in target',
          state: 'Open',
          sourceRecordId: src.id,
          targetRecordId: null,
          amount: Number(src.amount),
          currency: src.currency || 'USD',
          createdAt: new Date().toISOString(),
          sourceRef: src.externalReference || src.id,
          targetRef: '—',
        })
        newExceptions.push(eid)
      }
      for (const tgt of targetRecords) {
        const eid = nextExceptionId()
        exceptions.set(eid, {
          id: eid,
          batchId,
          tenantId: batch.tenantId,
          exceptionType: 'Missing in source',
          state: 'Open',
          sourceRecordId: null,
          targetRecordId: tgt.id,
          amount: Number(tgt.amount),
          currency: tgt.currency || 'USD',
          createdAt: new Date().toISOString(),
          sourceRef: '—',
          targetRef: tgt.externalReference || tgt.id,
        })
        newExceptions.push(eid)
      }
    }
  } else if (hubRecords.length > 0) {
    // 3-way: upstream – sasai – downstream: match by reference across legs
    const upstream = txnList.filter((t) => t.side === 'upstream')
    const sasai = txnList.filter((t) => t.side === 'sasai')
    const downstream = txnList.filter((t) => t.side === 'downstream')
    const usedUp = new Set()
    const usedSa = new Set()
    const usedDown = new Set()
    for (const u of upstream) {
      const ref = (u.externalReference || '').trim().toLowerCase()
      const amt = Number(u.amount)
      const tol = getAmountTolerance()
      const s = sasai.find((x) => !usedSa.has(x.id) && (x.externalReference || '').trim().toLowerCase() === ref && Math.abs(Number(x.amount) - amt) <= tol)
      const d = downstream.find((x) => !usedDown.has(x.id) && (x.externalReference || '').trim().toLowerCase() === ref && Math.abs(Number(x.amount) - amt) <= tol)
      if (s && d) {
        usedUp.add(u.id)
        usedSa.add(s.id)
        usedDown.add(d.id)
        const mid = nextMatchId()
        matches.set(mid, { id: mid, batchId, sourceRecordId: u.id, targetRecordId: d.id, hubRecordId: s.id, matchedAt: new Date().toISOString() })
        newMatches.push(mid)
      } else {
        const eid = nextExceptionId()
        exceptions.set(eid, {
          id: eid,
          batchId,
          tenantId: batch.tenantId,
          exceptionType: !s && !d ? 'Missing in target' : 'Amount mismatch',
          state: 'Open',
          sourceRecordId: u.id,
          targetRecordId: d?.id || null,
          amount: amt,
          currency: u.currency || 'USD',
          createdAt: new Date().toISOString(),
          sourceRef: u.externalReference || u.id,
          targetRef: d ? (d.externalReference || d.id) : '—',
          journey: { upstream: 'matched', sasai: s ? 'matched' : 'exception', downstream: d ? 'matched' : 'exception' },
        })
        newExceptions.push(eid)
      }
    }
    for (const s of sasai) {
      if (usedSa.has(s.id)) continue
      const eid = nextExceptionId()
      exceptions.set(eid, {
        id: eid,
        batchId,
        tenantId: batch.tenantId,
        exceptionType: 'Missing in target',
        state: 'Open',
        sourceRecordId: null,
        targetRecordId: s.id,
        amount: Number(s.amount),
        currency: s.currency || 'USD',
        createdAt: new Date().toISOString(),
        sourceRef: '—',
        targetRef: s.externalReference || s.id,
        journey: { upstream: 'exception', sasai: 'exception', downstream: 'exception' },
      })
      newExceptions.push(eid)
    }
    for (const d of downstream) {
      if (usedDown.has(d.id)) continue
      const eid = nextExceptionId()
      exceptions.set(eid, {
        id: eid,
        batchId,
        tenantId: batch.tenantId,
        exceptionType: 'Missing in source',
        state: 'Open',
        sourceRecordId: null,
        targetRecordId: d.id,
        amount: Number(d.amount),
        currency: d.currency || 'USD',
        createdAt: new Date().toISOString(),
        sourceRef: '—',
        targetRef: d.externalReference || d.id,
        journey: { upstream: 'exception', sasai: 'exception', downstream: 'exception' },
      })
      newExceptions.push(eid)
    }
  }

  const matchCount = [...matches.values()].filter((m) => m.batchId === batchId).length
  const exceptionCount = [...exceptions.values()].filter((e) => e.batchId === batchId && e.state !== 'Closed').length
  batch.state = 'matched'
  batch.updatedAt = new Date().toISOString()
  batch.matchCount = matchCount
  batch.exceptionCount = exceptionCount
  batches.set(batchId, batch)
  return { matchCount, exceptionCount, newMatches: newMatches.length, newExceptions: newExceptions.length }
}

/**
 * Run progressive matching for a recon cycle. Triggered by file arrival or periodic sweep.
 * Stage 1: upstream ↔ sasai; Stage 2: sasai ↔ downstream; Stage 3: end-to-end. Updates transaction.reconciliationState.
 */
export function runMatchingForCycle(cycleId) {
  const cycle = reconCycles.get(cycleId)
  if (!cycle) throw new Error('Recon cycle not found')

  for (const [k, m] of [...matches.entries()]) if (m.reconCycleId === cycleId) matches.delete(k)
  for (const [k, e] of [...exceptions.entries()]) if (e.reconCycleId === cycleId) exceptions.delete(k)

  const runId = nextReconRunId()
  const run = {
    id: runId,
    tenantId: cycle.tenantId,
    reconCycleId: cycleId,
    triggerType: 'file_arrival',
    startedAt: new Date().toISOString(),
    finishedAt: null,
    state: 'running',
    matchCount: 0,
    exceptionCount: 0,
    transactionsProcessed: 0,
  }
  reconRuns.set(runId, run)

  const txnList = [...transactions.values()].filter((t) => t.reconCycleId === cycleId)
  const upstream = txnList.filter((t) => t.side === 'upstream')
  const sasai = txnList.filter((t) => t.side === 'sasai' || t.side === 'hub')
  const downstream = txnList.filter((t) => t.side === 'downstream')
  const sourceRecords = txnList.filter((t) => t.side === 'source')
  const targetRecords = txnList.filter((t) => t.side === 'target')

  function normRef(t) {
    return (t.externalReference || '').trim().toLowerCase()
  }
  function withinTol(a, b) {
    return Math.abs(Number(a) - Number(b)) <= getAmountTolerance()
  }
  function setTxnState(txnId, state) {
    const t = transactions.get(txnId)
    if (t) {
      t.reconciliationState = state
      t.updatedAt = new Date().toISOString()
      transactions.set(txnId, t)
    }
  }

  let matchCount = 0
  let exceptionCount = 0

  if (upstream.length || sasai.length || downstream.length) {
    // 3-way: Stage 1 upstream ↔ sasai
    const usedSasaiS1 = new Set()
    for (const u of upstream) {
      const ref = normRef(u)
      const amt = Number(u.amount)
      const s = sasai.find((x) => !usedSasaiS1.has(x.id) && normRef(x) === ref && withinTol(x.amount, amt))
      if (s) {
        usedSasaiS1.add(s.id)
        const mid = nextMatchId()
        matches.set(mid, {
          id: mid,
          reconCycleId: cycleId,
          batchId: u.batchId,
          sourceRecordId: u.id,
          targetRecordId: s.id,
          stage: 'upstream_sasai',
          matchedAt: new Date().toISOString(),
        })
        setTxnState(u.id, 'upstream_matched_sasai')
        matchCount++
      } else {
        const eid = nextExceptionId()
        exceptions.set(eid, {
          id: eid,
          reconCycleId: cycleId,
          batchId: u.batchId,
          tenantId: cycle.tenantId,
          exceptionType: 'Missing in Sasai',
          state: 'Open',
          sourceRecordId: u.id,
          targetRecordId: null,
          amount: amt,
          currency: u.currency || 'USD',
          createdAt: new Date().toISOString(),
          sourceRef: u.externalReference || u.id,
          targetRef: '—',
        })
        setTxnState(u.id, 'exception')
        exceptionCount++
      }
    }
    // Stage 2: sasai ↔ downstream
    const usedSasaiS2 = new Set()
    for (const d of downstream) {
      const ref = normRef(d)
      const amt = Number(d.amount)
      const s = sasai.find((x) => !usedSasaiS2.has(x.id) && normRef(x) === ref && withinTol(x.amount, amt))
      if (s) {
        usedSasaiS2.add(s.id)
        const mid = nextMatchId()
        matches.set(mid, {
          id: mid,
          reconCycleId: cycleId,
          batchId: d.batchId,
          sourceRecordId: s.id,
          targetRecordId: d.id,
          stage: 'sasai_downstream',
          matchedAt: new Date().toISOString(),
        })
        setTxnState(d.id, 'sasai_matched_downstream')
        matchCount++
      } else {
        const eid = nextExceptionId()
        exceptions.set(eid, {
          id: eid,
          reconCycleId: cycleId,
          batchId: d.batchId,
          tenantId: cycle.tenantId,
          exceptionType: 'Missing in source',
          state: 'Open',
          sourceRecordId: null,
          targetRecordId: d.id,
          amount: Number(d.amount),
          currency: d.currency || 'USD',
          createdAt: new Date().toISOString(),
          sourceRef: '—',
          targetRef: d.externalReference || d.id,
        })
        setTxnState(d.id, 'exception')
        exceptionCount++
      }
    }
    // Stage 3: end-to-end (same sasai linked to both U and D)
    const uToS = new Map()
    const sToD = new Map()
    for (const [, m] of matches) {
      if (m.reconCycleId !== cycleId) continue
      if (m.stage === 'upstream_sasai') uToS.set(m.sourceRecordId, m.targetRecordId)
      if (m.stage === 'sasai_downstream') sToD.set(m.sourceRecordId, m.targetRecordId)
    }
    for (const [uId, sId] of uToS) {
      const dId = sToD.get(sId)
      if (dId) {
        const mid = nextMatchId()
        const u = transactions.get(uId)
        const d = transactions.get(dId)
        if (u && d) {
          matches.set(mid, {
            id: mid,
            reconCycleId: cycleId,
            batchId: u.batchId,
            sourceRecordId: uId,
            targetRecordId: dId,
            hubRecordId: sId,
            stage: 'end_to_end',
            matchedAt: new Date().toISOString(),
          })
          setTxnState(uId, 'fully_reconciled')
          setTxnState(sId, 'fully_reconciled')
          setTxnState(dId, 'fully_reconciled')
          matchCount++
        }
      }
    }
    // Unmatched sasai
    for (const s of sasai) {
      const inS1 = usedSasaiS1.has(s.id)
      const inS2 = usedSasaiS2.has(s.id)
      const inE2E = [...matches.values()].some((m) => m.reconCycleId === cycleId && m.hubRecordId === s.id && m.stage === 'end_to_end')
      if (!inE2E && (inS1 || inS2)) continue
      if (!inS1 && !inS2) {
        const eid = nextExceptionId()
        exceptions.set(eid, {
          id: eid,
          reconCycleId: cycleId,
          batchId: s.batchId,
          tenantId: cycle.tenantId,
          exceptionType: 'Missing in target',
          state: 'Open',
          sourceRecordId: null,
          targetRecordId: s.id,
          amount: Number(s.amount),
          currency: s.currency || 'USD',
          createdAt: new Date().toISOString(),
          sourceRef: '—',
          targetRef: s.externalReference || s.id,
        })
        setTxnState(s.id, 'exception')
        exceptionCount++
      }
    }
  } else if (sourceRecords.length || targetRecords.length) {
    // 2-way: source vs target
    const usedSource = new Set()
    const usedTarget = new Set()
    for (const src of sourceRecords) {
      const ref = normRef(src)
      const amt = Number(src.amount)
      let found = null
      for (const tgt of targetRecords) {
        if (usedTarget.has(tgt.id)) continue
        if (ref && normRef(tgt) === ref && withinTol(tgt.amount, amt)) {
          found = tgt
          break
        }
      }
      if (found) {
        usedSource.add(src.id)
        usedTarget.add(found.id)
        const mid = nextMatchId()
        matches.set(mid, {
          id: mid,
          reconCycleId: cycleId,
          batchId: src.batchId,
          sourceRecordId: src.id,
          targetRecordId: found.id,
          stage: 'end_to_end',
          matchedAt: new Date().toISOString(),
        })
        setTxnState(src.id, 'fully_reconciled')
        setTxnState(found.id, 'fully_reconciled')
        matchCount++
      } else {
        const eid = nextExceptionId()
        exceptions.set(eid, {
          id: eid,
          reconCycleId: cycleId,
          batchId: src.batchId,
          tenantId: cycle.tenantId,
          exceptionType: 'Missing in target',
          state: 'Open',
          sourceRecordId: src.id,
          targetRecordId: null,
          amount: amt,
          currency: src.currency || 'USD',
          createdAt: new Date().toISOString(),
          sourceRef: src.externalReference || src.id,
          targetRef: '—',
        })
        setTxnState(src.id, 'exception')
        exceptionCount++
      }
    }
    for (const tgt of targetRecords) {
      if (usedTarget.has(tgt.id)) continue
      const eid = nextExceptionId()
      exceptions.set(eid, {
        id: eid,
        reconCycleId: cycleId,
        batchId: tgt.batchId,
        tenantId: cycle.tenantId,
        exceptionType: 'Missing in source',
        state: 'Open',
        sourceRecordId: null,
        targetRecordId: tgt.id,
        amount: Number(tgt.amount),
        currency: tgt.currency || 'USD',
        createdAt: new Date().toISOString(),
        sourceRef: '—',
        targetRef: tgt.externalReference || tgt.id,
      })
      setTxnState(tgt.id, 'exception')
      exceptionCount++
    }
  }

  const openExceptions = [...exceptions.values()].filter((e) => e.reconCycleId === cycleId && e.state !== 'Closed')
  run.finishedAt = new Date().toISOString()
  run.state = 'completed'
  run.matchCount = matchCount
  run.exceptionCount = openExceptions.length
  run.transactionsProcessed = txnList.length
  reconRuns.set(runId, run)

  cycle.status = txnList.length > 0 ? 'in_progress' : cycle.status
  cycle.updatedAt = new Date().toISOString()
  reconCycles.set(cycleId, cycle)

  // So batch list shows "matched" instead of "ingested" after automatic matching
  for (const [, b] of batches) {
    if (b.reconCycleId === cycleId) {
      b.state = 'matched'
      b.matchCount = [...matches.values()].filter((m) => m.reconCycleId === cycleId).length
      b.exceptionCount = openExceptions.length
      b.updatedAt = new Date().toISOString()
      batches.set(b.id, b)
    }
  }

  return {
    reconRunId: runId,
    matchCount,
    exceptionCount: openExceptions.length,
    transactionsProcessed: txnList.length,
  }
}
