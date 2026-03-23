import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { approvalsApi } from '../api'
import { useAuth } from '../context/AuthContext'

export default function Approvals() {
  const { user } = useAuth()
  const [approvals, setApprovals] = useState<Array<{ id: string; batchId: string; batchName: string; amount: number; currency: string; proposedBy: string; resolutionType: string; comment?: string }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    approvalsApi
      .list()
      .then((r) => setApprovals(r.approvals))
      .catch(() => setApprovals([]))
      .finally(() => setLoading(false))
  }, [])

  const isChecker = user?.role === 'Checker' || user?.role === 'Admin'

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-display font-bold tracking-tight text-neutral-text">Approvals (Maker-Checker)</h1>
        <p className="text-sm text-neutral-muted">Pending resolutions proposed by makers. Checkers approve or reject.</p>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-neutral-muted">Loading…</div>
      ) : (
        <div className="card overflow-hidden">
          <h2 className="text-lg font-semibold px-5 py-4 border-b border-slate-border">Pending approval</h2>
          <div className="table-wrap rounded-none border-0 shadow-none">
            <table className="w-full table-modern">
              <thead>
                <tr>
                  <th>Exception ID</th>
                  <th>Batch</th>
                  <th className="text-right">Amount</th>
                  <th>Proposed by</th>
                  <th>Resolution type</th>
                  <th>Comment</th>
                  {isChecker && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {approvals.length === 0 ? (
                  <tr>
                    <td colSpan={isChecker ? 7 : 6} className="py-8 text-center text-neutral-muted">No pending approvals.</td>
                  </tr>
                ) : (
                  approvals.map((a) => (
                    <tr key={a.id}>
                      <td className="font-semibold">
                        <Link to={`/exceptions/${a.id}`} className="text-primary hover:underline">{a.id}</Link>
                      </td>
                      <td><span>{a.batchName ?? a.batchId}</span></td>
                      <td className="text-right font-medium">{a.amount} {a.currency}</td>
                      <td className="text-neutral-muted">{a.proposedBy}</td>
                      <td><span className="badge badge-primary">{a.resolutionType}</span></td>
                      <td className="text-neutral-muted text-sm">{a.comment ?? '—'}</td>
                      {isChecker && (
                        <td>
                          <Link to={`/exceptions/${a.id}`} className="btn-primary text-sm py-1.5 px-3">Review</Link>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Link to="/exceptions" className="inline-block text-sm font-medium text-primary hover:underline">→ Exception Queue</Link>
    </div>
  )
}
