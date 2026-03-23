import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { batchesApi, type Batch } from '../api'
import { MOCK_BATCHES } from '../data/mockData'

const stateBadgeClass: Record<string, string> = {
  created: 'badge badge-muted',
  ingested: 'badge badge-primary',
  matching: 'badge badge-warning',
  matched: 'badge badge-success',
  failed: 'badge badge-error',
}

export default function BatchDetail() {
  const { batchId } = useParams<{ batchId: string }>()
  const [batch, setBatch] = useState<Batch | null>(null)
  const [loading, setLoading] = useState(true)
  const [running, setRunning] = useState(false)
  useEffect(() => {
    if (!batchId) {
      setLoading(false)
      return
    }
    setLoading(true)
    batchesApi
      .get(batchId)
      .then(setBatch)
      .catch(() => {
        const fallback = MOCK_BATCHES.find((b) => b.id === batchId)
        setBatch(
          fallback
            ? {
                ...fallback,
                tenantId: 't1',
                name: fallback.id,
                fileIds: fallback.fileIds ?? [],
              }
            : null
        )
      })
      .finally(() => setLoading(false))
  }, [batchId])

  async function handleRunMatching() {
    if (!batchId || !batch) return
    setRunning(true)
    try {
      await batchesApi.runMatching(batchId)
      const updated = await batchesApi.get(batchId)
      setBatch(updated)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Run matching failed')
    } finally {
      setRunning(false)
    }
  }

  if (!batchId) {
    return (
      <div className="space-y-4">
        <p className="text-neutral-muted">Batch ID missing.</p>
        <Link to="/recon-jobs" className="btn-secondary">← Back to Batches</Link>
      </div>
    )
  }

  if (loading && !batch) {
    return (
      <div className="space-y-4">
        <p className="text-neutral-muted">Loading batch…</p>
        <Link to="/recon-jobs" className="btn-secondary">← Back to Batches</Link>
      </div>
    )
  }

  if (!batch) {
    return (
      <div className="space-y-4">
        <p className="text-neutral-muted">Batch not found.</p>
        <Link to="/recon-jobs" className="btn-secondary">← Back to Batches</Link>
      </div>
    )
  }

  const canRunMatching = (batch.state === 'created' || batch.state === 'ingested') && (batch.fileIds?.length ?? 0) > 0

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2 text-sm text-neutral-muted">
        <Link to="/" className="font-medium text-primary hover:text-primary-hover transition-colors">Dashboard</Link>
        <span aria-hidden>/</span>
        <Link to="/recon-jobs" className="font-medium text-primary hover:text-primary-hover transition-colors">Batches</Link>
        <span aria-hidden>/</span>
        <span className="font-medium text-neutral-text">{batch.id}</span>
      </div>

      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-display font-bold tracking-tight text-neutral-text">Batch {batch.id}</h1>
          <p className="mt-1 text-neutral-muted">{batch.partnerName ?? '—'} · {batch.lobName ?? '—'}</p>
        </div>
        <div className="flex items-center gap-2">
          <span className={stateBadgeClass[batch.state] ?? 'badge badge-muted'}>{batch.state}</span>
          {canRunMatching && (
            <button
              type="button"
              onClick={handleRunMatching}
              disabled={running}
              className="btn-primary"
            >
              {running ? 'Running…' : 'Run matching'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="card-kpi border-l-4 border-l-success">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Matches</p>
          <p className="mt-1 text-2xl font-bold text-success">{batch.matchCount}</p>
        </div>
        <div className="card-kpi border-l-4 border-l-warning">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Exceptions</p>
          <p className="mt-1 text-2xl font-bold text-warning">{batch.exceptionCount}</p>
        </div>
        <div className="card-kpi">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Created</p>
          <p className="mt-1 text-base font-semibold text-neutral-text">{new Date(batch.createdAt).toLocaleString()}</p>
        </div>
        <div className="card-kpi">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Updated</p>
          <p className="mt-1 text-base font-semibold text-neutral-text">
            {batch.updatedAt ? new Date(batch.updatedAt).toLocaleString() : '—'}
          </p>
        </div>
      </div>

      {batch.errorReason && (
        <div className="rounded-xl bg-error-light border border-error/20 text-error px-4 py-3 text-sm font-medium">
          {batch.errorReason}
        </div>
      )}

      <div className="card overflow-hidden">
        <h2 className="text-lg font-semibold px-5 py-4 border-b border-slate-border">Files</h2>
        <ul className="divide-y divide-slate-border">
          {(batch.fileIds?.length ?? 0) === 0 ? (
            <li className="px-5 py-4 text-neutral-muted text-sm">No files linked. Upload files from <Link to="/ingestion" className="text-primary font-medium">Ingestion</Link>.</li>
          ) : (
            batch.fileIds!.map((fid) => (
              <li key={fid} className="px-5 py-3 text-sm font-medium">{fid}</li>
            ))
          )}
        </ul>
      </div>

      <div className="flex gap-3">
        <Link to={`/recon-jobs/${batch.id}/exceptions`} className="btn-primary">
          View exceptions ({batch.exceptionCount})
        </Link>
        <Link to="/recon-jobs" className="btn-secondary">Back to Batches</Link>
      </div>
    </div>
  )
}
