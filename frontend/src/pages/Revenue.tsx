import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { revenueApi } from '../api'
import { MOCK_LOBS } from '../data/mockData'
import { MOCK_PARTNERS } from '../data/mockData'

const MOCK_TREND = [
  { month: 'Jan', volume: 2400, upstreamCost: 1800, downstreamRevenue: 2200, netMargin: 400 },
  { month: 'Feb', volume: 2600, upstreamCost: 1950, downstreamRevenue: 2450, netMargin: 500 },
  { month: 'Mar', volume: 2800, upstreamCost: 2100, downstreamRevenue: 2680, netMargin: 580 },
]

export default function Revenue() {
  const [lobId, setLobId] = useState('')
  const [partnerId, setPartnerId] = useState('')
  const [summary, setSummary] = useState<{ totalReconciled: number; commissionReceive: number; commissionPay: number; net: number } | null>(null)
  const [byLob, setByLob] = useState<Array<{ lobId: string; lobName: string; totalReconciled: number; commissionReceive: number; commissionPay: number; net: number }>>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([
      revenueApi.summary({ lobId: lobId || undefined, partnerId: partnerId || undefined }),
      revenueApi.byLob({ partnerId: partnerId || undefined }),
    ])
      .then(([s, lob]) => {
        setSummary(s)
        setByLob(lob.rows)
      })
      .catch(() => {
        setSummary({ totalReconciled: 4900000, commissionReceive: 205000, commissionPay: 72000, net: 133000 })
        setByLob(MOCK_LOBS.map((l) => ({ lobId: l.id, lobName: l.name, totalReconciled: 1000000 + Math.random() * 2000000, commissionReceive: 50000, commissionPay: 20000, net: 30000 })))
      })
      .finally(() => setLoading(false))
  }, [lobId, partnerId])

  function formatKpi(n: number) {
    if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
    if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`
    return `$${n.toLocaleString()}`
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-display font-bold tracking-tight text-neutral-text">Revenue Dashboard</h1>
        <p className="text-sm text-neutral-muted">Volume, upstream cost, downstream revenue, net margin. Filter by LOB and partner.</p>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Filters</span>
          <select value={lobId} onChange={(e) => setLobId(e.target.value)} className="select-modern min-w-[140px] text-sm py-2" aria-label="LOB">
            <option value="">All LOB</option>
            {MOCK_LOBS.map((l) => (
              <option key={l.id} value={l.id}>{l.name}</option>
            ))}
          </select>
          <select value={partnerId} onChange={(e) => setPartnerId(e.target.value)} className="select-modern min-w-[140px] text-sm py-2" aria-label="Partner">
            <option value="">All partners</option>
            {MOCK_PARTNERS.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      {loading ? (
        <div className="card p-8 text-center text-neutral-muted">Loading…</div>
      ) : summary ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="card-kpi border-l-4 border-l-primary">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Total volume (reconciled)</p>
              <p className="mt-1 text-2xl font-bold text-primary">{formatKpi(summary.totalReconciled)}</p>
            </div>
            <div className="card-kpi border-l-4 border-l-slate-400">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Commission to pay</p>
              <p className="mt-1 text-2xl font-bold text-neutral-text">{formatKpi(summary.commissionPay)}</p>
            </div>
            <div className="card-kpi border-l-4 border-l-success">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Commission to receive</p>
              <p className="mt-1 text-2xl font-bold text-success">{formatKpi(summary.commissionReceive)}</p>
            </div>
            <div className="card-kpi border-l-4 border-l-success">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Net margin</p>
              <p className="mt-1 text-2xl font-bold text-success">{formatKpi(summary.net)}</p>
            </div>
          </div>

          <div className="card overflow-hidden">
            <h2 className="text-lg font-semibold px-5 py-4 border-b border-slate-border">Revenue trend (mock)</h2>
            <div className="p-5 h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MOCK_TREND} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(v) => `$${v}`} />
                  <Tooltip formatter={(v) => [typeof v === 'number' ? `$${v}` : '', '']} />
                  <Legend />
                  <Bar dataKey="volume" name="Volume" fill="#2563eb" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="upstreamCost" name="Upstream cost" fill="#64748b" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="downstreamRevenue" name="Downstream revenue" fill="#059669" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="netMargin" name="Net margin" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="card overflow-hidden">
            <h2 className="text-lg font-semibold px-5 py-4 border-b border-slate-border">By LOB</h2>
            <div className="table-wrap rounded-none border-0 shadow-none">
              <table className="w-full table-modern">
                <thead>
                  <tr>
                    <th>LOB</th>
                    <th className="text-right">Reconciled</th>
                    <th className="text-right">Commission (receive)</th>
                    <th className="text-right">Commission (pay)</th>
                    <th className="text-right">Net</th>
                  </tr>
                </thead>
                <tbody>
                  {byLob.map((r) => (
                    <tr key={r.lobId}>
                      <td className="font-medium">{r.lobName}</td>
                      <td className="text-right">{formatKpi(r.totalReconciled)}</td>
                      <td className="text-right text-success">{formatKpi(r.commissionReceive)}</td>
                      <td className="text-right">{formatKpi(r.commissionPay)}</td>
                      <td className="text-right font-semibold">{formatKpi(r.net)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : null}

      <Link to="/cfo-dashboard" className="inline-block text-sm font-medium text-primary hover:underline">→ CFO Dashboard</Link>
    </div>
  )
}
