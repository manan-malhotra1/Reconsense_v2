import { useState, useEffect, useRef } from 'react'
import { configApi, type MatchingFieldsConfig } from '../../api'

export default function MatchingRules() {
  const [config, setConfig] = useState<MatchingFieldsConfig | null>(null)
  const [headers, setHeaders] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    configApi.getMatchingFields()
      .then(setConfig)
      .catch(() => setConfig({ referenceColumn: 'reference', amountColumn: 'amount', currencyColumn: 'currency', dateColumn: 'date' }))
      .finally(() => setLoading(false))
  }, [])

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    setMessage(null)
    try {
      const { headers: h } = await configApi.previewMatchingFields(file)
      setHeaders(h)
    } catch (err) {
      setMessage({ type: 'error', text: err instanceof Error ? err.message : 'Failed to parse file' })
    }
    e.target.value = ''
  }

  async function handleSave() {
    if (!config) return
    setSaving(true)
    setMessage(null)
    try {
      await configApi.putMatchingFields(config)
      setMessage({ type: 'success', text: 'Matching fields saved. New uploads will use these column names.' })
    } catch (e) {
      setMessage({ type: 'error', text: e instanceof Error ? e.message : 'Save failed' })
    } finally {
      setSaving(false)
    }
  }

  if (loading || !config) {
    return <div className="text-neutral-muted">Loading…</div>
  }

  const columns = headers.length > 0 ? headers : [...new Set([config.referenceColumn, config.amountColumn, config.currencyColumn, config.dateColumn].filter(Boolean))]

  return (
    <div className="space-y-6">
      <h1 className="text-display font-bold tracking-tight text-neutral-text">Matching rules</h1>
      <p className="text-sm text-neutral-muted">Configure which CSV columns are used for reference, amount, currency, and date when ingesting partner files. Upload a sample CSV to detect headers, then map them below.</p>

      {message && (
        <div className={`rounded-xl px-4 py-2 text-sm ${message.type === 'success' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
          {message.text}
        </div>
      )}

      <div className="card p-4">
        <h2 className="text-section-title mb-3">Sample file</h2>
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileSelect}
          className="hidden"
        />
        <button type="button" onClick={() => fileInputRef.current?.click()} className="btn-secondary">
          Upload sample CSV to detect columns
        </button>
        {headers.length > 0 && (
          <p className="mt-2 text-sm text-neutral-muted">Detected columns: {headers.join(', ')}</p>
        )}
      </div>

      <div className="card p-4 max-w-xl space-y-4">
        <h2 className="text-section-title">Field mapping</h2>
        {[
          { key: 'referenceColumn' as const, label: 'Reference / ID column' },
          { key: 'amountColumn' as const, label: 'Amount column' },
          { key: 'currencyColumn' as const, label: 'Currency column' },
          { key: 'dateColumn' as const, label: 'Date column' },
        ].map(({ key, label }) => (
          <div key={key}>
            <label className="block text-sm font-semibold text-neutral-text mb-1">{label}</label>
            <select
              value={config[key]}
              onChange={(e) => setConfig((c) => c ? { ...c, [key]: e.target.value } : c)}
              className="select-modern w-full max-w-xs"
            >
              {columns.map((col) => (
                <option key={col} value={col}>{col}</option>
              ))}
              {!columns.includes(config[key]) && (
                <option value={config[key]}>{config[key]}</option>
              )}
            </select>
          </div>
        ))}
        <button type="button" onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  )
}
