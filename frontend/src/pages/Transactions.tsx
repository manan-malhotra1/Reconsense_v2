import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { reconCyclesApi } from '../api'
import { api } from '../api/client'

export default function Transactions() {
  const [cycles, setCycles] = useState<Array<{ id: string; lobName?: string; businessDate?: string }>>([])
  const [selectedCycleId, setSelectedCycleId] = useState('')
  const [transactions, setTransactions] = useState<Array<{ id: string; batchId: string; side: string; externalReference: string; amount: number; currency: string; date: string }>>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    reconCyclesApi.list().then((r) => setCycles(r.cycles)).catch(() => setCycles([]))
  }, [])

  useEffect(() => {
    if (!selectedCycleId) {
      setTransactions([])
      return
    }
    setLoading(true)
    api.get<{ transactions: Array<{ id: string; batchId: string; side: string; externalReference: string; amount: number; currency: string; date: string }> }>(`/transactions?reconCycleId=${encodeURIComponent(selectedCycleId)}`)
      .then((r) => setTransactions(r.transactions))
      .catch(() => setTransactions([]))
      .finally(() => setLoading(false))
  }, [selectedCycleId])

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-display font-bold tracking-tight text-neutral-text">Transactions</h1>
        <p className="text-sm text-neutral-muted">View transaction records by recon job. Select a job to see records.</p>
      </div>

      <div className="card p-4">
        <label className="block text-sm font-semibold text-neutral-text mb-2">Recon job</label>
        <select
          value={selectedCycleId}
          onChange={(e) => setSelectedCycleId(e.target.value)}
          className="select-modern min-w-[280px]"
          aria-label="Select recon job"
        >
          <option value="">Select a recon job</option>
          {cycles.map((c) => (
            <option key={c.id} value={c.id}>{c.lobName ?? c.id} · {c.businessDate ?? ''}</option>
          ))}
        </select>
      </div>

      {selectedCycleId && (
        <div className="card overflow-hidden">
          <h2 className="text-lg font-semibold px-5 py-4 border-b border-slate-border">Transaction records</h2>
          {loading ? (
            <div className="p-8 text-center text-neutral-muted">Loading…</div>
          ) : (
            <div className="table-wrap rounded-none border-0 shadow-none">
              <table className="w-full table-modern">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Side</th>
                    <th>Reference</th>
                    <th className="text-right">Amount</th>
                    <th>Currency</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {transactions.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-neutral-muted">No transactions in this recon job.</td>
                    </tr>
                  ) : (
                    transactions.map((t) => (
                      <tr key={t.id}>
                        <td className="font-mono text-sm">{t.id}</td>
                        <td><span className="badge badge-muted">{t.side}</span></td>
                        <td>{t.externalReference}</td>
                        <td className="text-right font-medium">{t.amount} {t.currency}</td>
                        <td>{t.currency}</td>
                        <td className="text-neutral-muted">{t.date}</td>
                        <td>
                          <Link to={`/exceptions?reconCycleId=${selectedCycleId}`} className="text-primary text-sm font-medium hover:underline">View exceptions</Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      <Link to="/recon-jobs" className="inline-block text-sm font-medium text-primary hover:underline">→ Recon Jobs</Link>
    </div>
  )
}
