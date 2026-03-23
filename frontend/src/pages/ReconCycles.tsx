import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { reconCyclesApi, lobsApi, type ReconCycle } from '../api'

const statusClass: Record<string, string> = {
  open: 'badge badge-muted',
  in_progress: 'badge badge-primary',
  reconciled: 'badge badge-success',
  settlement_ready: 'badge badge-success',
  settled: 'badge badge-muted',
  closed: 'badge badge-muted',
}

export default function ReconCycles() {
  const [cycles, setCycles] = useState<ReconCycle[]>([])
  const [lobId, setLobId] = useState('')
  const [lobs, setLobs] = useState<Array<{ id: string; name: string; code: string }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    lobsApi.list().then((r) => setLobs(r.lobs)).catch(() => setLobs([]))
  }, [])

  useEffect(() => {
    setLoading(true)
    const params = lobId ? { lobId } : undefined
    reconCyclesApi
      .list(params)
      .then((r) => setCycles(r.cycles))
      .catch(() => setCycles([]))
      .finally(() => setLoading(false))
  }, [lobId])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start flex-wrap gap-4">
        <div>
          <h1 className="text-display font-bold tracking-tight text-neutral-text">Recon jobs</h1>
          <p className="mt-1 text-neutral-muted">Reconciliation cycles by LOB and date. Matching runs automatically when files are uploaded.</p>
        </div>
        <Link to="/ingestion" className="btn-primary">Upload file</Link>
      </div>

      <div className="card p-4 flex flex-wrap gap-4 items-center">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">LOB</span>
          <select
            value={lobId}
            onChange={(e) => setLobId(e.target.value)}
            className="select-modern min-w-[160px]"
            aria-label="Filter by LOB"
          >
            <option value="">All LOBs</option>
            {lobs.map((lob) => (
              <option key={lob.id} value={lob.id}>{lob.name} ({lob.code})</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-neutral-muted">Loading recon cycles…</div>
      ) : (
        <div className="table-wrap">
          <table className="w-full table-modern">
            <thead>
              <tr>
                <th>Cycle</th>
                <th>LOB</th>
                <th>Business date</th>
                <th>Status</th>
                <th className="text-right">Progress</th>
                <th className="text-right">Upstream matched</th>
                <th className="text-right">Downstream matched</th>
                <th className="text-right">E2E</th>
                <th className="text-right">Exceptions</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {cycles.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-neutral-muted">
                    No recon cycles yet. Upload a file with LOB selected to create a cycle.
                  </td>
                </tr>
              ) : (
                cycles.map((c) => (
                  <tr key={c.id}>
                    <td className="font-semibold">
                      <Link to={`/recon-jobs/cycle/${c.id}`} className="text-primary hover:underline">
                        {c.id}
                      </Link>
                    </td>
                    <td>{c.lobName ?? '—'}</td>
                    <td className="text-neutral-muted">{c.businessDate}</td>
                    <td><span className={statusClass[c.status] ?? 'badge badge-muted'}>{c.status}</span></td>
                    <td className="text-right">
                      <span className="font-semibold text-primary">{c.progressPct ?? 0}%</span>
                    </td>
                    <td className="text-right text-neutral-muted">{c.upstreamMatchedPct ?? 0}%</td>
                    <td className="text-right text-neutral-muted">{c.downstreamMatchedPct ?? 0}%</td>
                    <td className="text-right text-neutral-muted">{c.endToEndPct ?? 0}%</td>
                    <td className="text-right">
                      {c.openExceptionCount !== undefined && c.openExceptionCount > 0 ? (
                        <Link to={`/recon-jobs/cycle/${c.id}#exceptions`} className="font-medium text-warning hover:underline">
                          {c.openExceptionCount}
                        </Link>
                      ) : (
                        <span className="text-neutral-muted">{c.openExceptionCount ?? 0}</span>
                      )}
                    </td>
                    <td>
                      <Link to={`/recon-jobs/cycle/${c.id}`} className="font-medium text-primary hover:underline mr-3">View</Link>
                      <Link to={`/exceptions?reconCycleId=${c.id}`} className="font-medium text-primary hover:underline">Exceptions</Link>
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
