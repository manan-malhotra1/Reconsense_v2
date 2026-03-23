import { useState, useMemo, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts'
import { reconCyclesApi, filesApi, batchesApi } from '../api'
import type { ReconCycle } from '../api'

const revenueRows = [
  { partner: 'Partner A', amount: 125000 },
  { partner: 'Partner B', amount: 84000 },
  { partner: 'Partner C', amount: 52000 },
]

const PIE_COLORS = ['#0A6ED1', '#107E3E', '#E9730C', '#6A6D70', '#BB0000']

interface DashboardProps {
  hideTitle?: boolean
}

type DetailSource = 'ingestion' | 'batches' | 'revenue' | null

export default function Dashboard({ hideTitle }: DashboardProps = {}) {
  const [detailSource, setDetailSource] = useState<DetailSource>(null)
  const [detailKey, setDetailKey] = useState<string | null>(null)
  const [cycles, setCycles] = useState<ReconCycle[]>([])
  const [files, setFiles] = useState<Array<{ id: string; batchId: string; type: string; originalFilename: string; rowCount: number; status: string; createdAt: string }>>([])
  const [batches, setBatches] = useState<Array<{ id: string; state: string; lobId?: string }>>([])

  useEffect(() => {
    reconCyclesApi.list().then((r) => setCycles(r.cycles)).catch(() => setCycles([]))
    filesApi.list().then((r) => setFiles(r.files)).catch(() => setFiles([]))
    batchesApi.list().then((r) => setBatches(r.batches)).catch(() => setBatches([]))
  }, [])

  const ingestionPieData = useMemo(() => {
    const byStatus = new Map<string, number>()
    files.forEach((f) => byStatus.set(f.status || 'stored', (byStatus.get(f.status || 'stored') ?? 0) + 1))
    if (byStatus.size === 0) byStatus.set('No files', 1)
    return Array.from(byStatus.entries()).map(([name, value]) => ({ name, value }))
  }, [files])

  const batchesPieData = useMemo(() => {
    const byStatus = new Map<string, number>()
    batches.forEach((b) => byStatus.set(b.state || 'created', (byStatus.get(b.state || 'created') ?? 0) + 1))
    if (byStatus.size === 0) byStatus.set('No batches', 1)
    return Array.from(byStatus.entries()).map(([name, value]) => ({ name, value }))
  }, [batches])

  const revenuePieData = useMemo(
    () => revenueRows.map((r) => ({ name: r.partner, value: r.amount })),
    []
  )

  const cycleProgressPct = useMemo(() => {
    if (cycles.length === 0) return 0
    const sum = cycles.reduce((s, c) => s + (c.progressPct ?? 0), 0)
    return Math.round(sum / cycles.length)
  }, [cycles])

  const openExceptionsTotal = useMemo(() => cycles.reduce((s, c) => s + (c.openExceptionCount ?? 0), 0), [cycles])

  function handlePieClick(source: DetailSource, key: string) {
    if (detailSource === source && detailKey === key) {
      setDetailSource(null)
      setDetailKey(null)
      return
    }
    setDetailSource(source)
    setDetailKey(key)
  }

  const filteredIngestion = detailSource === 'ingestion' && detailKey
    ? files.filter((f) => (f.status || 'stored') === detailKey)
    : []
  const filteredBatches = detailSource === 'batches' && detailKey
    ? batches.filter((b) => (b.state || 'created') === detailKey)
    : []
  const filteredRevenue = detailSource === 'revenue' && detailKey
    ? revenueRows.filter((r) => r.partner === detailKey)
    : []

  return (
    <div className="space-y-6">
      {!hideTitle && (
        <h1 className="text-display font-bold tracking-tight text-neutral-text">Reconciliation overview</h1>
      )}

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <div className="card-kpi border-l-4 border-l-success">
          <p className="text-label">Reconciliation progress</p>
          <p className="mt-1 text-kpi text-success">{cycleProgressPct}%</p>
          <p className="mt-0.5 text-xs text-neutral-muted">Across {cycles.length} cycle(s)</p>
        </div>
        <div className="card-kpi border-l-4 border-l-warning">
          <p className="text-label">Open exceptions</p>
          <p className="mt-1 text-kpi text-warning">{openExceptionsTotal}</p>
        </div>
        <div className="card-kpi border-l-4 border-l-primary">
          <p className="text-label">Batches (ingestion)</p>
          <p className="mt-1 text-kpi text-primary">{batches.length}</p>
        </div>
        <div className="card-kpi border-l-4 border-l-slate-400">
          <p className="text-label">Recon cycles</p>
          <p className="mt-1 text-kpi text-neutral-text">{cycles.length}</p>
        </div>
      </div>

      {cycles.length > 0 && (
        <div className="card overflow-hidden">
          <h2 className="text-section-title px-4 py-3 border-b border-slate-border">Recon cycles (progress)</h2>
          <div className="divide-y divide-slate-200">
            {cycles.slice(0, 5).map((c) => (
              <Link
                key={c.id}
                to={`/recon-jobs/cycle/${c.id}`}
                className="flex items-center justify-between px-4 py-3 hover:bg-slate-50 transition-colors"
              >
                <span className="font-medium">{c.lobName ?? c.id} · {c.businessDate}</span>
                <span className="font-semibold text-primary">{c.progressPct ?? 0}%</span>
              </Link>
            ))}
          </div>
          {cycles.length > 5 && (
            <div className="px-4 py-2 border-t border-slate-border">
              <Link to="/recon-jobs" className="text-sm font-medium text-primary hover:underline">View all recon jobs →</Link>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="card overflow-hidden">
          <h2 className="text-section-title px-4 py-3 border-b border-slate-border">Ingestion status</h2>
          <p className="text-xs text-neutral-muted px-4 pb-1">Click a segment to see details</p>
          <div className="h-56 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={ingestionPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={2}
                  onClick={(_, index) => {
                    const item = ingestionPieData[index]
                    if (item) handlePieClick('ingestion', item.name)
                  }}
                  cursor="pointer"
                >
                  {ingestionPieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [v ?? 0, 'Count']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card overflow-hidden">
          <h2 className="text-section-title px-4 py-3 border-b border-slate-border">Recent batches</h2>
          <p className="text-xs text-neutral-muted px-4 pb-1">Click a segment to see details</p>
          <div className="h-56 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={batchesPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={2}
                  onClick={(_, index) => {
                    const item = batchesPieData[index]
                    if (item) handlePieClick('batches', item.name)
                  }}
                  cursor="pointer"
                >
                  {batchesPieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[(i + 1) % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [v ?? 0, 'Count']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card overflow-hidden">
          <h2 className="text-section-title px-4 py-3 border-b border-slate-border">Revenue by partner</h2>
          <p className="text-xs text-neutral-muted px-4 pb-1">Click a segment to see details</p>
          <div className="h-56 p-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={revenuePieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={2}
                  onClick={(_, index) => {
                    const item = revenuePieData[index]
                    if (item) handlePieClick('revenue', item.name)
                  }}
                  cursor="pointer"
                >
                  {revenuePieData.map((_, i) => (
                    <Cell key={i} fill={PIE_COLORS[(i + 2) % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [`$${Number(v ?? 0).toLocaleString()}`, 'Revenue']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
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
                  — {detailSource === 'ingestion' && `Status: ${detailKey}`}
                  {detailSource === 'batches' && `Status: ${detailKey}`}
                  {detailSource === 'revenue' && `Partner: ${detailKey}`}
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
            {detailSource === 'ingestion' && (
              <table className="w-full table-modern">
                <thead>
                  <tr>
                    <th>File ID</th>
                    <th>Batch</th>
                    <th>Side</th>
                    <th>Filename</th>
                    <th className="text-right">Records</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredIngestion.length === 0 ? (
                    <tr><td colSpan={7} className="py-6 text-center text-neutral-muted">No rows for this selection.</td></tr>
                  ) : (
                    filteredIngestion.map((f) => (
                      <tr key={f.id}>
                        <td className="font-medium">{f.id}</td>
                        <td><Link to={`/recon-jobs/${f.batchId}`} className="text-primary hover:underline">{f.batchId}</Link></td>
                        <td>{f.type}</td>
                        <td>{f.originalFilename}</td>
                        <td className="text-right">{f.rowCount}</td>
                        <td><span className="badge badge-success">{f.status}</span></td>
                        <td className="text-neutral-muted">{new Date(f.createdAt).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
            {detailSource === 'batches' && (
              <table className="w-full table-modern">
                <thead>
                  <tr>
                    <th>Batch</th>
                    <th>State</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBatches.length === 0 ? (
                    <tr><td colSpan={3} className="py-6 text-center text-neutral-muted">No rows for this selection.</td></tr>
                  ) : (
                    filteredBatches.map((b) => (
                      <tr key={b.id}>
                        <td className="font-semibold">
                          <Link to={`/recon-jobs/${b.id}`} className="text-primary hover:underline">{b.id}</Link>
                        </td>
                        <td><span className="badge badge-muted">{b.state}</span></td>
                        <td>
                          <Link to={`/recon-jobs/${b.id}/exceptions`} className="text-sm font-medium text-primary hover:underline">Exceptions</Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
            {detailSource === 'revenue' && (
              <table className="w-full table-modern">
                <thead>
                  <tr>
                    <th>Partner</th>
                    <th className="text-right">Revenue</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRevenue.length === 0 ? (
                    <tr><td colSpan={2} className="py-6 text-center text-neutral-muted">No rows for this selection.</td></tr>
                  ) : (
                    filteredRevenue.map((r, i) => (
                      <tr key={i}>
                        <td className="font-medium">{r.partner}</td>
                        <td className="text-right font-semibold">${r.amount.toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
