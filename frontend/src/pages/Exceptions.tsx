import { useState, useMemo } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useExceptionsApi } from '../hooks/useExceptionsApi'
import FilterPill from '../components/FilterPill'
import SearchInput from '../components/SearchInput'
import type { ExceptionState, ExceptionType } from '../types'
import { MOCK_EXCEPTION_TYPES, MOCK_PARTNERS } from '../data/mockData'
import ProposeResolutionModal from '../components/ProposeResolutionModal'
import ApproveRejectModal from '../components/ApproveRejectModal'
import type { ResolutionType } from '../types'

const STATE_OPTIONS: ExceptionState[] = [
  'Open',
  'Under investigation',
  'Resolution proposed',
  'Approved',
  'Rejected',
  'Closed',
]

const PAGE_SIZE = 20

const stateBadgeClass: Record<string, string> = {
  Open: 'badge badge-muted',
  'Under investigation': 'badge badge-primary',
  'Resolution proposed': 'badge badge-warning',
  Approved: 'badge badge-success',
  Rejected: 'badge badge-error',
  Closed: 'badge badge-muted',
}

export default function Exceptions() {
  const { batchId } = useParams<{ batchId?: string }>()
  const [searchParams] = useSearchParams()
  const reconCycleId = searchParams.get('reconCycleId') || undefined
  const { user } = useAuth()
  const { exceptions, setException } = useExceptionsApi(batchId, reconCycleId)
  const [stateFilter, setStateFilter] = useState<ExceptionState[]>([])
  const [exceptionTypeFilter, setExceptionTypeFilter] = useState<ExceptionType | ''>('')
  const [partnerFilter, setPartnerFilter] = useState<string>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [bulkProposeOpen, setBulkProposeOpen] = useState(false)
  const [bulkApproveOpen, setBulkApproveOpen] = useState(false)

  const filtered = useMemo(() => {
    return exceptions.filter((e) => {
      if (batchId && e.batchId !== batchId) return false
      if (reconCycleId && (e as { reconCycleId?: string }).reconCycleId !== reconCycleId) return false
      if (stateFilter.length > 0 && !stateFilter.includes(e.state as ExceptionState)) return false
      if (exceptionTypeFilter && e.exceptionType !== exceptionTypeFilter) return false
      if (partnerFilter && e.partnerId !== partnerFilter) return false
      if (search) {
        const q = search.toLowerCase()
        if (!e.sourceRef.toLowerCase().includes(q) && !e.targetRef.toLowerCase().includes(q) && !e.id.toLowerCase().includes(q)) return false
      }
      return true
    })
  }, [exceptions, batchId, reconCycleId, stateFilter, exceptionTypeFilter, partnerFilter, search])

  const paginated = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return filtered.slice(start, start + PAGE_SIZE)
  }, [filtered, page])

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))

  const batchName = batchId ? exceptions.find((e) => e.batchId === batchId)?.batchName : undefined
  const isMaker = user?.role === 'Maker'
  const isChecker = user?.role === 'Checker'

  const selectedCanPropose = selectedIds.size > 0 && Array.from(selectedIds).every((id) => {
    const e = exceptions.find((x) => x.id === id)
    return e && ['Open', 'Under investigation', 'Rejected'].includes(e.state)
  })
  const selectedCanApprove = selectedIds.size > 0 && Array.from(selectedIds).every((id) => {
    const e = exceptions.find((x) => x.id === id)
    return e && e.state === 'Resolution proposed'
  })

  function selectByFilter() {
    setSelectedIds(new Set(filtered.map((e) => e.id)))
  }
  function selectCurrentPage() {
    setSelectedIds(new Set(paginated.map((e) => e.id)))
  }
  function selectAllInBatch() {
    const inBatch = batchId ? exceptions.filter((e) => e.batchId === batchId) : filtered
    setSelectedIds(new Set(inBatch.map((e) => e.id)))
  }
  function clearSelection() {
    setSelectedIds(new Set())
  }

  function handleBulkPropose(resolutionType: ResolutionType, comment: string) {
    selectedIds.forEach((id) => {
      const e = exceptions.find((x) => x.id === id)
      if (e && ['Open', 'Under investigation', 'Rejected'].includes(e.state)) {
        setException(id, {
          state: 'Resolution proposed',
          proposal: {
            proposedBy: user?.displayName ?? 'User',
            proposedAt: new Date().toISOString(),
            resolutionType,
            comment: comment || undefined,
          },
        })
      }
    })
    setSelectedIds(new Set())
    setBulkProposeOpen(false)
  }

  function handleBulkApprove() {
    selectedIds.forEach((id) => setException(id, { state: 'Approved' }))
    setSelectedIds(new Set())
    setBulkApproveOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm text-neutral-muted">
        <Link to="/" className="text-primary font-medium hover:text-primary-hover transition-colors">Dashboard</Link>
        <span aria-hidden>/</span>
        <Link to="/recon-jobs" className="text-primary font-medium hover:text-primary-hover transition-colors">Recon Jobs</Link>
        <span className="text-neutral-text font-medium">Exceptions</span>
      </div>

      <div className="flex justify-between items-start flex-wrap gap-4">
        <h1 className="text-display font-bold tracking-tight text-neutral-text">
          Exceptions {batchName ? <span className="text-neutral-muted font-normal">· {batchName}</span> : null}
          <span className="ml-2 text-lg font-semibold text-neutral-muted">({filtered.length})</span>
        </h1>
      </div>

      <div className="card p-4 space-y-4">
        <div className="flex flex-wrap gap-3 items-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">State</span>
          <div className="flex flex-wrap gap-2">
            {STATE_OPTIONS.map((s) => (
              <FilterPill
                key={s}
                label={s}
                active={stateFilter.includes(s)}
                onToggle={() =>
                  setStateFilter((prev) =>
                    prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
                  )
                }
              />
            ))}
          </div>
        </div>
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Type</span>
            <select
              value={exceptionTypeFilter}
              onChange={(e) => setExceptionTypeFilter(e.target.value as ExceptionType | '')}
              className="select-modern min-w-[160px]"
              aria-label="Filter by exception type"
            >
              <option value="">All types</option>
              {MOCK_EXCEPTION_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Partner</span>
            <select
              value={partnerFilter}
              onChange={(e) => setPartnerFilter(e.target.value)}
              className="select-modern min-w-[130px]"
              aria-label="Filter by partner"
            >
              <option value="">All partners</option>
              {MOCK_PARTNERS.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <div className="w-56 ml-auto">
            <SearchInput value={search} onChange={setSearch} placeholder="Ref or ID…" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 items-center pt-2 border-t border-slate-border">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Bulk selection</span>
          <button type="button" onClick={selectByFilter} className="btn-ghost text-sm py-1.5">Select by filter</button>
          <button type="button" onClick={selectCurrentPage} className="btn-ghost text-sm py-1.5">Select current page</button>
          <button type="button" onClick={selectAllInBatch} className="btn-ghost text-sm py-1.5">Select all in batch</button>
          {selectedIds.size > 0 && (
            <>
              <span className="text-sm font-semibold text-primary">{selectedIds.size} selected</span>
              <button type="button" onClick={clearSelection} className="btn-ghost text-sm py-1.5">Clear selection</button>
              {isMaker && selectedCanPropose && (
                <button type="button" onClick={() => setBulkProposeOpen(true)} className="btn-primary text-sm py-1.5">Bulk propose</button>
              )}
              {isChecker && selectedCanApprove && (
                <button type="button" onClick={() => setBulkApproveOpen(true)} className="rounded-xl px-3 py-1.5 text-sm font-semibold text-white bg-success shadow-input hover:bg-success/90">Bulk approve</button>
              )}
            </>
          )}
        </div>
      </div>

      <div className="table-wrap">
        <table className="w-full table-modern">
          <thead>
            <tr>
              <th>Exception ID</th>
              <th>Type</th>
              <th>State</th>
              <th>Source ref</th>
              <th>Target ref</th>
              <th className="text-right">Amount</th>
              <th>Partner</th>
              <th>Assigned to</th>
              <th>Created</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginated.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-12 text-center text-neutral-muted">
                  No exceptions match filters.
                  {batchId && (
                    <Link to={`/batches/${batchId}`} className="ml-2 font-medium text-primary hover:text-primary-hover">
                      View batch summary
                    </Link>
                  )}
                </td>
              </tr>
            ) : (
              paginated.map((e) => (
                <tr key={e.id} className={e.state === 'Resolution proposed' ? 'bg-warning-light/30' : ''}>
                  <td className="font-semibold">
                    <Link to={batchId ? `/recon-jobs/${batchId}/exceptions/${e.id}` : `/exceptions/${e.id}`} className="text-primary hover:text-primary-hover transition-colors">
                      {e.id}
                    </Link>
                  </td>
                  <td><span className="badge badge-muted">{e.exceptionType}</span></td>
                  <td><span className={stateBadgeClass[e.state] ?? 'badge badge-muted'}>{e.state}</span></td>
                  <td>{e.sourceRef}</td>
                  <td>{e.targetRef}</td>
                  <td className="text-right font-medium">{e.amount} {e.currency}</td>
                  <td className="text-neutral-muted">{e.partnerName ?? '—'}</td>
                  <td className="text-neutral-muted">{e.assignedToName ?? '—'}</td>
                  <td className="text-neutral-muted">{new Date(e.createdAt).toLocaleString()}</td>
                  <td>
                    <Link to={batchId ? `/recon-jobs/${batchId}/exceptions/${e.id}` : `/exceptions/${e.id}`} className="font-medium text-primary hover:text-primary-hover transition-colors">
                      View
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} className="btn-secondary py-1.5 px-3" disabled={page <= 1}>
            Previous
          </button>
          <span className="py-2 text-sm text-neutral-muted">Page {page} of {totalPages}</span>
          <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="btn-secondary py-1.5 px-3" disabled={page >= totalPages}>
            Next
          </button>
        </div>
      )}

      {bulkProposeOpen && (
        <ProposeResolutionModal
          onClose={() => setBulkProposeOpen(false)}
          onPropose={handleBulkPropose}
        />
      )}
      {bulkApproveOpen && (
        <ApproveRejectModal
          mode="approve"
          onClose={() => setBulkApproveOpen(false)}
          onConfirm={handleBulkApprove}
        />
      )}
    </div>
  )
}
