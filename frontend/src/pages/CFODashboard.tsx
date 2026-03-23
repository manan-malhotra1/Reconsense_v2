import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, PieChart, Pie, Cell } from 'recharts'
import { revenueApi, lobsApi, partnersApi } from '../api'

/** Monthly trend (no backend endpoint): used for chart only */
const MOCK_REVENUE_TREND = [
  { month: 'Oct', lobId: 'lob-1', partnerId: 'p1', revenue: 38, transactionValue: 1800, commissionReceive: 38, commissionPay: 12 },
  { month: 'Oct', lobId: 'lob-2', partnerId: 'p1', revenue: 12, transactionValue: 600, commissionReceive: 12, commissionPay: 4 },
  { month: 'Oct', lobId: 'lob-3', partnerId: 'p2', revenue: 18, transactionValue: 900, commissionReceive: 18, commissionPay: 6 },
  { month: 'Nov', lobId: 'lob-1', partnerId: 'p1', revenue: 42, transactionValue: 2000, commissionReceive: 42, commissionPay: 14 },
  { month: 'Nov', lobId: 'lob-2', partnerId: 'p1', revenue: 14, transactionValue: 700, commissionReceive: 14, commissionPay: 5 },
  { month: 'Nov', lobId: 'lob-3', partnerId: 'p2', revenue: 20, transactionValue: 1000, commissionReceive: 20, commissionPay: 7 },
  { month: 'Dec', lobId: 'lob-1', partnerId: 'p1', revenue: 45, transactionValue: 2200, commissionReceive: 45, commissionPay: 15 },
  { month: 'Dec', lobId: 'lob-2', partnerId: 'p1', revenue: 16, transactionValue: 750, commissionReceive: 16, commissionPay: 5 },
  { month: 'Dec', lobId: 'lob-3', partnerId: 'p2', revenue: 22, transactionValue: 1100, commissionReceive: 22, commissionPay: 8 },
  { month: 'Jan', lobId: 'lob-1', partnerId: 'p1', revenue: 48, transactionValue: 2350, commissionReceive: 48, commissionPay: 16 },
  { month: 'Jan', lobId: 'lob-2', partnerId: 'p1', revenue: 18, transactionValue: 820, commissionReceive: 18, commissionPay: 6 },
  { month: 'Jan', lobId: 'lob-3', partnerId: 'p2', revenue: 24, transactionValue: 1200, commissionReceive: 24, commissionPay: 9 },
  { month: 'Feb', lobId: 'lob-1', partnerId: 'p1', revenue: 52, transactionValue: 2500, commissionReceive: 52, commissionPay: 17 },
  { month: 'Feb', lobId: 'lob-2', partnerId: 'p1', revenue: 20, transactionValue: 880, commissionReceive: 20, commissionPay: 7 },
  { month: 'Feb', lobId: 'lob-3', partnerId: 'p2', revenue: 26, transactionValue: 1300, commissionReceive: 26, commissionPay: 10 },
  { month: 'Mar', lobId: 'lob-1', partnerId: 'p1', revenue: 55, transactionValue: 2650, commissionReceive: 55, commissionPay: 18 },
  { month: 'Mar', lobId: 'lob-2', partnerId: 'p1', revenue: 22, transactionValue: 920, commissionReceive: 22, commissionPay: 8 },
  { month: 'Mar', lobId: 'lob-3', partnerId: 'p2', revenue: 28, transactionValue: 1400, commissionReceive: 28, commissionPay: 11 },
]

const DATE_OPTIONS = [
  { value: 'month', label: 'This month' },
  { value: 'quarter', label: 'Last quarter' },
  { value: 'ytd', label: 'YTD' },
  { value: 'custom', label: 'Custom' },
]

function formatKpi(n: number): string {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`
  if (n >= 1_000) return `$${(n / 1_000).toFixed(0)}k`
  return `$${n.toLocaleString()}`
}

type CFODetailSource = 'lob' | 'partner' | null

export default function CFODashboard() {
  const [dateRange, setDateRange] = useState('month')
  const [lobId, setLobId] = useState('')
  const [partnerId, setPartnerId] = useState('')
  const [lobs, setLobs] = useState<{ id: string; name: string }[]>([])
  const [partners, setPartners] = useState<{ id: string; name: string }[]>([])
  const [summary, setSummary] = useState({ totalReconciled: 0, commissionReceive: 0, commissionPay: 0, net: 0 })
  const [lobRows, setLobRows] = useState<Array<{ lobId: string; lobName: string; totalReconciled: number; commissionReceive: number; commissionPay: number; net: number }>>([])
  const [partnerRows, setPartnerRows] = useState<Array<{ partnerId: string; partnerName: string; direction: string; totalReconciled: number; commissionReceive: number; commissionPay: number; net: number }>>([])
  const [loading, setLoading] = useState(true)
  const [detailSource, setDetailSource] = useState<CFODetailSource>(null)
  const [detailKey, setDetailKey] = useState<string | null>(null)

  const PIE_COLORS = ['#0A6ED1', '#107E3E', '#E9730C', '#6A6D70', '#BB0000']

  useEffect(() => {
    lobsApi.list().then((r) => setLobs(r.lobs)).catch(() => setLobs([]))
    partnersApi.list().then((r) => setPartners(r.partners)).catch(() => setPartners([]))
  }, [])

  useEffect(() => {
    const params = { lobId: lobId || undefined, partnerId: partnerId || undefined }
    setLoading(true)
    Promise.all([
      revenueApi.summary(params),
      revenueApi.byLob(partnerId ? { partnerId } : undefined),
      revenueApi.byPartner(lobId ? { lobId } : undefined),
    ])
      .then(([s, byLob, byPartner]) => {
        setSummary(s)
        setLobRows(byLob.rows ?? [])
        setPartnerRows((byPartner.rows ?? []).map((r) => ({
          ...r,
          commissionReceive: r.commissionReceive ?? 0,
          commissionPay: r.commissionPay ?? 0,
          net: (r as { net?: number }).net ?? 0,
        })))
      })
      .catch(() => {
        setSummary({ totalReconciled: 0, commissionReceive: 0, commissionPay: 0, net: 0 })
        setLobRows([])
        setPartnerRows([])
      })
      .finally(() => setLoading(false))
  }, [lobId, partnerId])

  const filteredLob = useMemo(
    () => (lobId ? lobRows.filter((r) => r.lobId === lobId) : lobRows),
    [lobId, lobRows]
  )
  const filteredPartner = useMemo(
    () => (partnerId ? partnerRows.filter((r) => r.partnerId === partnerId) : partnerRows),
    [partnerId, partnerRows]
  )

  const lobPieData = useMemo(
    () => filteredLob.map((r) => ({ name: r.lobName, value: r.net, id: r.lobId })),
    [filteredLob]
  )
  const partnerPieData = useMemo(() => {
    const byPartner = new Map<string, { name: string; value: number; id: string }>()
    for (const r of filteredPartner) {
      const cur = byPartner.get(r.partnerId)
      if (cur) cur.value += r.net
      else byPartner.set(r.partnerId, { name: r.partnerName, value: r.net, id: r.partnerId })
    }
    return Array.from(byPartner.values())
  }, [filteredPartner])

  const filteredLobDetail = detailSource === 'lob' && detailKey
    ? filteredLob.filter((r) => r.lobId === detailKey)
    : []
  const filteredPartnerDetail = detailSource === 'partner' && detailKey
    ? filteredPartner.filter((r) => r.partnerId === detailKey)
    : []

  function handlePieClick(source: CFODetailSource, key: string) {
    if (detailSource === source && detailKey === key) {
      setDetailSource(null)
      setDetailKey(null)
      return
    }
    setDetailSource(source)
    setDetailKey(key)
  }

  const totalsFromFiltered = useMemo(() => ({
    totalTransactionValue: summary.totalReconciled,
    totalRevenue: summary.commissionReceive,
    commissionPay: summary.commissionPay,
    commissionReceive: summary.commissionReceive,
    net: summary.net,
  }), [summary])

  const chartData = useMemo(() => {
    const filtered = MOCK_REVENUE_TREND.filter((r) => {
      if (lobId && r.lobId !== lobId) return false
      if (partnerId && r.partnerId !== partnerId) return false
      return true
    })
    const byMonth = new Map<string, { month: string; revenue: number; transactionValue: number; commissionReceive: number; commissionPay: number }>()
    for (const r of filtered) {
      const existing = byMonth.get(r.month)
      if (existing) {
        existing.revenue += r.revenue
        existing.transactionValue += r.transactionValue
        existing.commissionReceive += r.commissionReceive
        existing.commissionPay += r.commissionPay
      } else {
        byMonth.set(r.month, {
          month: r.month,
          revenue: r.revenue,
          transactionValue: r.transactionValue,
          commissionReceive: r.commissionReceive,
          commissionPay: r.commissionPay,
        })
      }
    }
    return Array.from(byMonth.values()).sort((a, b) => {
      const order = ['Oct', 'Nov', 'Dec', 'Jan', 'Feb', 'Mar']
      return order.indexOf(a.month) - order.indexOf(b.month)
    })
  }, [lobId, partnerId])

  function handleReset() {
    setDateRange('month')
    setLobId('')
    setPartnerId('')
  }

  function handleExport() {
    alert('Export to CSV would run here. Data is mock.')
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-display font-bold tracking-tight text-neutral-text">CFO Dashboard</h1>
        <p className="text-sm text-neutral-muted">Revenue & reconciliation overview. Data is tenant- and LOB-scoped.</p>
      </div>

      <div className="card p-4">
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Filters</span>
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="select-modern min-w-[140px] text-sm py-2"
            aria-label="Date range"
          >
            {DATE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <select
            value={lobId}
            onChange={(e) => setLobId(e.target.value)}
            className="select-modern min-w-[140px] text-sm py-2"
            aria-label="Line of business"
          >
            <option value="">All LOB</option>
            {lobs.map((lob) => (
              <option key={lob.id} value={lob.id}>{lob.name}</option>
            ))}
          </select>
          <select
            value={partnerId}
            onChange={(e) => setPartnerId(e.target.value)}
            className="select-modern min-w-[140px] text-sm py-2"
            aria-label="Partner"
          >
            <option value="">All partners</option>
            {partners.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button type="button" onClick={handleReset} className="btn-ghost text-sm py-2">
            Reset filters
          </button>
        </div>
      </div>

      {loading && <p className="text-sm text-neutral-muted">Loading revenue…</p>}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
        <div className="card-kpi border-l-4 border-l-primary">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Total transaction value</p>
          <p className="mt-1 text-2xl font-bold text-primary">{formatKpi(totalsFromFiltered.totalTransactionValue)}</p>
          <p className="mt-0.5 text-xs text-neutral-muted">Reconciled (filtered by LOB & partner)</p>
        </div>
        <div className="card-kpi border-l-4 border-l-slate-400">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Commission to be paid</p>
          <p className="mt-1 text-2xl font-bold text-neutral-text">{formatKpi(totalsFromFiltered.commissionPay)}</p>
          <p className="mt-0.5 text-xs text-neutral-muted">Filtered by LOB & partner</p>
        </div>
        <div className="card-kpi border-l-4 border-l-success">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Commission to be received</p>
          <p className="mt-1 text-2xl font-bold text-success">{formatKpi(totalsFromFiltered.commissionReceive)}</p>
          <p className="mt-0.5 text-xs text-neutral-muted">Filtered by LOB & partner</p>
        </div>
        <div className="card-kpi border-l-4 border-l-success">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Total revenue (we receive)</p>
          <p className="mt-1 text-2xl font-bold text-success">{formatKpi(totalsFromFiltered.totalRevenue)}</p>
        </div>
        <div className="card-kpi border-l-4 border-l-primary">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Net</p>
          <p className="mt-1 text-2xl font-bold text-primary">{formatKpi(totalsFromFiltered.net)}</p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <h2 className="text-lg font-semibold px-5 py-4 border-b border-slate-border">Revenue trend</h2>
        <p className="px-5 text-sm text-neutral-muted">Monthly revenue and commissions. Chart updates with LOB and Partner filters above.</p>
        <div className="p-5 pt-2 h-80">
          {chartData.length === 0 ? (
            <div className="flex items-center justify-center h-full text-neutral-muted">No trend data for selected filters.</div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 12, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 12 }} stroke="#64748b" />
                <YAxis tick={{ fontSize: 12 }} stroke="#64748b" tickFormatter={(v) => `$${v}k`} />
                <Tooltip
                  formatter={(value, name) => [typeof value === 'number' ? `$${value}k` : value, String(name).replace(/([A-Z])/g, ' $1').trim()]}
                  contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0' }}
                  labelFormatter={(label) => `Month: ${label}`}
                />
                <Legend />
                <Bar dataKey="revenue" name="Revenue" fill="#059669" radius={[4, 4, 0, 0]} />
                <Bar dataKey="commissionReceive" name="Commission received" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="commissionPay" name="Commission paid" fill="#64748b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="card overflow-hidden">
          <h2 className="text-section-title px-4 py-3 border-b border-slate-border">Revenue by line of business</h2>
          <p className="text-xs text-neutral-muted px-4 pb-1">Click a segment to see details</p>
          <div className="h-56 p-2">
            {lobPieData.length === 0 ? (
              <div className="flex items-center justify-center h-full text-neutral-muted">No LOB data for selected filters.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={lobPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={2}
                    onClick={(_, index) => {
                      const item = lobPieData[index]
                      if (item) handlePieClick('lob', item.id)
                    }}
                    cursor="pointer"
                  >
                    {lobPieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [formatKpi(Number(v ?? 0)), 'Net']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-border">
            <h2 className="text-section-title">Revenue by partner</h2>
            <button type="button" onClick={handleExport} className="btn-secondary text-sm py-1.5">
              Export CSV
            </button>
          </div>
          <p className="text-xs text-neutral-muted px-4 pb-1">Click a segment to see details</p>
          <div className="h-56 p-2">
            {partnerPieData.length === 0 ? (
              <div className="flex items-center justify-center h-full text-neutral-muted">No partner data for selected filters.</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={partnerPieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={2}
                    onClick={(_, index) => {
                      const item = partnerPieData[index]
                      if (item) handlePieClick('partner', item.id)
                    }}
                    cursor="pointer"
                  >
                    {partnerPieData.map((_, i) => (
                      <Cell key={i} fill={PIE_COLORS[(i + 1) % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => [formatKpi(Number(v ?? 0)), 'Net']} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {detailSource && (
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-border">
            <h2 className="text-section-title">
              Details
              {detailKey && (
                <span className="text-neutral-muted font-normal ml-2">
                  — {detailSource === 'lob' && filteredLob.find((r) => r.lobId === detailKey)?.lobName}
                  {detailSource === 'partner' && filteredPartner.find((r) => r.partnerId === detailKey)?.partnerName}
                </span>
              )}
            </h2>
            <button
              type="button"
              onClick={() => { setDetailSource(null); setDetailKey(null) }}
              className="btn-ghost text-sm py-1.5"
            >
              Clear selection
            </button>
          </div>
          <div className="overflow-x-auto">
            {detailSource === 'lob' && (
              <table className="w-full table-modern">
                <thead>
                  <tr>
                    <th>LOB</th>
                    <th className="text-right">Reconciled amount</th>
                    <th className="text-right">Commission (receive)</th>
                    <th className="text-right">Commission (pay)</th>
                    <th className="text-right">Net</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredLobDetail.length === 0 ? (
                    <tr><td colSpan={5} className="py-6 text-center text-neutral-muted">No rows for this selection.</td></tr>
                  ) : (
                    filteredLobDetail.map((r) => (
                      <tr key={r.lobId}>
                        <td className="font-medium">{r.lobName}</td>
                        <td className="text-right">${(r.totalReconciled / 1000).toFixed(0)}k</td>
                        <td className="text-right text-success">${(r.commissionReceive / 1000).toFixed(0)}k</td>
                        <td className="text-right">${(r.commissionPay / 1000).toFixed(0)}k</td>
                        <td className="text-right font-semibold">${(r.net / 1000).toFixed(0)}k</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
            {detailSource === 'partner' && (
              <table className="w-full table-modern">
                <thead>
                  <tr>
                    <th>Partner</th>
                    <th>Direction</th>
                    <th className="text-right">Reconciled amount</th>
                    <th className="text-right">Commission amount</th>
                    <th className="text-right">% of total</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPartnerDetail.length === 0 ? (
                    <tr><td colSpan={5} className="py-6 text-center text-neutral-muted">No rows for this selection.</td></tr>
                  ) : (
                    (() => {
                      const totalCommission = filteredPartnerDetail.reduce((s, r) => s + (r.commissionReceive + r.commissionPay), 0)
                      return filteredPartnerDetail.map((r, i) => {
                        const commission = r.commissionReceive + r.commissionPay
                        const pct = totalCommission ? Math.round((100 * commission) / totalCommission) : 0
                        return (
                          <tr key={`${r.partnerId}-${i}`}>
                            <td className="font-medium">{r.partnerName}</td>
                            <td>
                              <span className={r.direction === 'We receive' ? 'badge badge-success' : 'badge badge-muted'}>
                                {r.direction}
                              </span>
                            </td>
                            <td className="text-right">${(r.totalReconciled / 1000).toFixed(0)}k</td>
                            <td className="text-right">${(commission / 1000).toFixed(0)}k</td>
                            <td className="text-right text-neutral-muted">{pct}%</td>
                          </tr>
                        )
                      })
                    })()
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      <div className="card p-5">
        <h2 className="text-lg font-semibold text-neutral-text mb-4">Reconciliation health (filtered)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Match rate</p>
            <p className="mt-1 text-xl font-bold text-success">94%</p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Open exceptions</p>
            <p className="mt-1 text-xl font-bold text-warning">12</p>
          </div>
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Batches completed</p>
            <p className="mt-1 text-xl font-bold text-neutral-text">28</p>
          </div>
        </div>
        <Link to="/" className="inline-block mt-4 text-sm font-medium text-primary hover:text-primary-hover transition-colors">
          → View Control Tower (operational dashboard)
        </Link>
      </div>
    </div>
  )
}
