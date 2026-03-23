import { useState } from 'react'
import { Link } from 'react-router-dom'
import { revenueApi } from '../api'
import { MOCK_LOBS } from '../data/mockData'
import { MOCK_PARTNERS } from '../data/mockData'

export default function Reports() {
  const [lobId, setLobId] = useState('')
  const [partnerId, setPartnerId] = useState('')
  const [report, setReport] = useState<{ totalReconciled: number; commissionReceive: number; commissionPay: number; net: number } | null>(null)
  const [loading, setLoading] = useState(false)

  function handleGenerate() {
    setLoading(true)
    revenueApi
      .summary({ lobId: lobId || undefined, partnerId: partnerId || undefined })
      .then(setReport)
      .catch(() => setReport({ totalReconciled: 4900000, commissionReceive: 205000, commissionPay: 72000, net: 133000 }))
      .finally(() => setLoading(false))
  }

  function formatKpi(n: number) {
    if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`
    return `$${n.toLocaleString()}`
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-display font-bold tracking-tight text-neutral-text">Reports</h1>
        <p className="text-sm text-neutral-muted">Generate revenue and reconciliation reports. Filter by LOB and partner, then export.</p>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold text-neutral-text mb-4">Report parameters</h2>
        <div className="flex flex-wrap gap-4 items-end">
          <div>
            <label className="block text-sm font-semibold text-neutral-text mb-1">LOB</label>
            <select value={lobId} onChange={(e) => setLobId(e.target.value)} className="select-modern min-w-[160px]">
              <option value="">All LOB</option>
              {MOCK_LOBS.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-neutral-text mb-1">Partner</label>
            <select value={partnerId} onChange={(e) => setPartnerId(e.target.value)} className="select-modern min-w-[160px]">
              <option value="">All partners</option>
              {MOCK_PARTNERS.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
          <button type="button" onClick={handleGenerate} className="btn-primary" disabled={loading}>
            {loading ? 'Generating…' : 'Generate report'}
          </button>
        </div>
      </div>

      {report && (
        <div className="card p-6">
          <h2 className="text-lg font-semibold text-neutral-text mb-4">Summary</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-semibold uppercase text-neutral-muted">Total reconciled</p>
              <p className="mt-1 text-xl font-bold text-primary">{formatKpi(report.totalReconciled)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-semibold uppercase text-neutral-muted">Commission receive</p>
              <p className="mt-1 text-xl font-bold text-success">{formatKpi(report.commissionReceive)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-semibold uppercase text-neutral-muted">Commission pay</p>
              <p className="mt-1 text-xl font-bold text-neutral-text">{formatKpi(report.commissionPay)}</p>
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
              <p className="text-xs font-semibold uppercase text-neutral-muted">Net</p>
              <p className="mt-1 text-xl font-bold text-success">{formatKpi(report.net)}</p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button type="button" className="btn-secondary text-sm" onClick={() => alert('Export CSV would run here.')}>Export CSV</button>
            <button type="button" className="btn-ghost text-sm" onClick={() => alert('Export PDF would run here.')}>Export PDF</button>
          </div>
        </div>
      )}

      <Link to="/cfo-dashboard" className="inline-block text-sm font-medium text-primary hover:underline">→ CFO Dashboard</Link>
    </div>
  )
}
