import { useState, useMemo } from 'react'
import { MOCK_LOBS } from '../data/mockData'

type Direction = 'We receive' | 'We pay'

const MOCK_SETTLEMENT_ROWS = [
  { id: '1', partnerId: 'p1', partnerName: 'Partner A', lobId: 'lob-1', lobName: 'Sasai Remittance Hub', direction: 'We receive' as Direction, volume: 2450000, commission: 125000, net: 125000 },
  { id: '2', partnerId: 'p2', partnerName: 'Partner B', lobId: 'lob-3', lobName: 'Ecocash Wallet', direction: 'We pay' as Direction, volume: 890000, commission: 42000, net: -42000 },
  { id: '3', partnerId: 'p1', partnerName: 'Partner A', lobId: 'lob-2', lobName: 'Sasai Remit B2C', direction: 'We receive' as Direction, volume: 620000, commission: 28000, net: 28000 },
  { id: '4', partnerId: 'p2', partnerName: 'Partner B', lobId: 'lob-1', lobName: 'Sasai Remittance Hub', direction: 'We pay' as Direction, volume: 410000, commission: 18000, net: -18000 },
]

const DATE_OPTIONS = [
  { value: 'month', label: 'This month' },
  { value: 'quarter', label: 'Last quarter' },
  { value: 'ytd', label: 'YTD' },
  { value: 'custom', label: 'Custom' },
]

const CURRENCY_OPTIONS = [
  { value: 'USD', label: 'USD' },
  { value: 'EUR', label: 'EUR' },
  { value: 'GBP', label: 'GBP' },
]

function formatAmount(n: number): string {
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return `$${(n / 1_000_000).toFixed(2)}M`
  if (abs >= 1_000) return `$${(n / 1_000).toFixed(0)}k`
  return `$${n.toLocaleString()}`
}

export default function Settlement() {
  const [dateRange, setDateRange] = useState('month')
  const [lobId, setLobId] = useState('')
  const [currency, setCurrency] = useState('USD')

  const filteredRows = useMemo(() => {
    if (!lobId) return MOCK_SETTLEMENT_ROWS
    return MOCK_SETTLEMENT_ROWS.filter((r) => r.lobId === lobId)
  }, [lobId])

  const totalPayable = useMemo(
    () => filteredRows.filter((r) => r.direction === 'We pay').reduce((sum, r) => sum + Math.abs(r.net), 0),
    [filteredRows]
  )
  const totalReceivable = useMemo(
    () => filteredRows.filter((r) => r.direction === 'We receive').reduce((sum, r) => sum + r.net, 0),
    [filteredRows]
  )
  const netSettlement = totalReceivable - totalPayable

  function handleReset() {
    setDateRange('month')
    setLobId('')
    setCurrency('USD')
  }

  function handleGenerate() {
    alert('Generate Settlement would run here. Data is mock.')
  }

  function handleExport() {
    alert('Export would run here. Data is mock.')
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-display font-bold tracking-tight text-neutral-text">Settlement</h1>
        <p className="text-sm text-neutral-muted">Partner and LOB settlement view. Total Payable, Total Receivable, Net Settlement.</p>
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
            {MOCK_LOBS.map((lob) => (
              <option key={lob.id} value={lob.id}>{lob.name}</option>
            ))}
          </select>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="select-modern min-w-[120px] text-sm py-2"
            aria-label="Currency"
          >
            {CURRENCY_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
          <button type="button" onClick={handleReset} className="btn-ghost text-sm py-2">
            Reset filters
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="card-kpi border-l-4 border-l-slate-400">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Total Payable</p>
          <p className="mt-1 text-2xl font-bold text-neutral-text">{formatAmount(totalPayable)}</p>
        </div>
        <div className="card-kpi border-l-4 border-l-success">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Total Receivable</p>
          <p className="mt-1 text-2xl font-bold text-success">{formatAmount(totalReceivable)}</p>
        </div>
        <div className="card-kpi border-l-4 border-l-primary">
          <p className="text-xs font-semibold uppercase tracking-wider text-neutral-muted">Net Settlement</p>
          <p className={`mt-1 text-2xl font-bold ${netSettlement >= 0 ? 'text-success' : 'text-error'}`}>
            {formatAmount(netSettlement)}
          </p>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 border-b border-slate-border">
          <h2 className="text-lg font-semibold">Settlement by Partner & LOB</h2>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={handleGenerate} className="btn-primary text-sm py-2 px-4">
              Generate Settlement
            </button>
            <button type="button" onClick={handleExport} className="btn-secondary text-sm py-2 px-4">
              Export
            </button>
          </div>
        </div>
        <div className="table-wrap rounded-none border-0 shadow-none">
          <table className="w-full table-modern">
            <thead>
              <tr>
                <th>Partner</th>
                <th>LOB</th>
                <th>Direction</th>
                <th className="text-right">Volume</th>
                <th className="text-right">Commission</th>
                <th className="text-right">Net</th>
              </tr>
            </thead>
            <tbody>
              {filteredRows.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-neutral-muted">
                    No settlement data for selected filters.
                  </td>
                </tr>
              ) : (
                filteredRows.map((r) => (
                  <tr key={r.id}>
                    <td className="font-medium">{r.partnerName}</td>
                    <td>{r.lobName}</td>
                    <td>
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          r.direction === 'We receive' ? 'bg-success/15 text-success' : 'bg-slate-200 text-neutral-text'
                        }`}
                      >
                        {r.direction}
                      </span>
                    </td>
                    <td className="text-right">{formatAmount(r.volume)}</td>
                    <td className="text-right">{formatAmount(r.commission)}</td>
                    <td className={`text-right font-medium ${r.net >= 0 ? 'text-success' : 'text-error'}`}>
                      {formatAmount(r.net)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
