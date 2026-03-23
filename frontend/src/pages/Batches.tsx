import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { batchesApi, type Batch } from '../api'
import { MOCK_BATCHES } from '../data/mockData'
import type { BatchState } from '../types'

const stateBadgeClass: Record<string, string> = {
  created: 'badge badge-muted',
  ingested: 'badge badge-primary',
  matching: 'badge badge-warning',
  matched: 'badge badge-success',
  failed: 'badge badge-error',
}

export default function Batches() {
  const { user } = useAuth()
  const [stateFilter, setStateFilter] = useState<BatchState | ''>('')
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [batches, setBatches] = useState<Batch[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [useApi, setUseApiState] = useState(true)

  useEffect(() => {
    if (!useApi) {
      setBatches(MOCK_BATCHES as Batch[])
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    batchesApi
      .list()
      .then((r) => {
        setBatches(r.batches)
        setUseApiState(true)
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Failed to load batches')
        setBatches(MOCK_BATCHES as Batch[])
        setUseApiState(false)
      })
      .finally(() => setLoading(false))
  }, [useApi])

  const filtered = useMemo(() => {
    if (!stateFilter) return batches
    return batches.filter((b) => b.state === stateFilter)
  }, [batches, stateFilter])

  const canBulkApprove = user?.role === 'Checker' || user?.role === 'Admin'
  const selectedEligible = Array.from(selectedIds).filter((id) => {
    const b = batches.find((x) => x.id === id)
    return b && (b.state === 'matched' || b.exceptionCount === 0)
  })

  function selectByFilter() {
    setSelectedIds(new Set(filtered.map((b) => b.id)))
  }
  function selectAll() {
    setSelectedIds(new Set(batches.map((b) => b.id)))
  }
  function clearSelection() {
    setSelectedIds(new Set())
  }
  function handleBulkApprove() {
    alert(`Simulated: ${selectedEligible.length} batch(es) approved.`)
    setSelectedIds(new Set())
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-display font-bold tracking-tight text-neutral-text">Batches</h1>
          <p className="mt-1 text-neutral-muted">Reconciliation batches. For automatic matching, upload with a LOB selected (see Ingestion).</p>
        </div>
        <Link to="/ingestion" className="btn-primary">Upload file / Create batch</Link>
      </div>

      {batches.some((b) => b.state === 'ingested') && (
        <div className="rounded-xl bg-primary/10 border border-primary/20 text-primary px-4 py-2 text-sm">
          Some batches are “ingested”. Matching runs automatically only when you <strong>select a LOB</strong> at upload. For these: open the batch and click “Run matching”, or re-upload with LOB for future uploads.
        </div>
      )}

      {error && (
        <div className="rounded-xl bg-warning/10 border border-warning/30 text-warning px-4 py-2 text-sm">
          {error} — showing fallback data.
        </div>
      )}

      <div className="card p-4 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">State</span>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value as BatchState | '')}
            className="select-modern min-w-[140px]"
            aria-label="Filter by batch state"
          >
            <option value="">All</option>
            <option value="created">Created</option>
            <option value="ingested">Ingested</option>
            <option value="matching">Matching</option>
            <option value="matched">Matched</option>
            <option value="failed">Failed</option>
          </select>
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Bulk selection</span>
          <button type="button" onClick={selectByFilter} className="btn-ghost text-sm py-1.5">Select by filter</button>
          <button type="button" onClick={selectAll} className="btn-ghost text-sm py-1.5">Select all</button>
          {selectedIds.size > 0 && (
            <>
              <span className="text-sm font-semibold text-primary">{selectedIds.size} selected</span>
              <button type="button" onClick={clearSelection} className="btn-ghost text-sm py-1.5">Clear selection</button>
              {canBulkApprove && selectedEligible.length > 0 && (
                <button type="button" onClick={handleBulkApprove} className="rounded-xl px-3 py-1.5 text-sm font-semibold text-white bg-success shadow-input hover:bg-success/90">
                  Bulk approve ({selectedEligible.length})
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-neutral-muted">Loading batches…</div>
      ) : (
        <div className="table-wrap">
          <table className="w-full table-modern">
            <thead>
              <tr>
                <th>Batch ID</th>
                <th>Partner</th>
                <th>LOB</th>
                <th>State</th>
                <th className="text-right">Matches</th>
                <th className="text-right">Exceptions</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-neutral-muted">
                    No batches. <Link to="/ingestion" className="text-primary font-medium">Upload a file</Link> to create one.
                  </td>
                </tr>
              ) : (
                filtered.map((b) => (
                  <tr key={b.id}>
                    <td className="font-semibold">
                      <Link to={`/recon-jobs/${b.id}`} className="text-primary hover:text-primary-hover transition-colors">
                        {b.id}
                      </Link>
                    </td>
                    <td>{b.partnerName ?? '—'}</td>
                    <td>{b.lobName ?? '—'}</td>
                    <td><span className={stateBadgeClass[b.state] ?? 'badge badge-muted'}>{b.state}</span></td>
                    <td className="text-right font-medium">{b.matchCount}</td>
                    <td className="text-right font-medium">{b.exceptionCount}</td>
                    <td className="text-neutral-muted">{new Date(b.createdAt).toLocaleDateString()}</td>
                    <td>
                      <Link to={`/recon-jobs/${b.id}`} className="font-medium text-primary hover:text-primary-hover transition-colors mr-3">View</Link>
                      <Link to={`/recon-jobs/${b.id}/exceptions`} className="font-medium text-primary hover:text-primary-hover transition-colors">Exceptions</Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
