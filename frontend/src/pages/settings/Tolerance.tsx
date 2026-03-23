import { useState, useEffect } from 'react'
import { configApi, type ToleranceConfig } from '../../api'

export default function Tolerance() {
  const [config, setConfig] = useState<ToleranceConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    configApi.getTolerance()
      .then(setConfig)
      .catch(() => setConfig({ amountTolerance: 0.01, dateToleranceDays: 0 }))
      .finally(() => setLoading(false))
  }, [])

  async function handleSave() {
    if (!config) return
    setSaving(true)
    setMessage(null)
    try {
      await configApi.putTolerance(config)
      setMessage({ type: 'success', text: 'Tolerance limits saved.' })
    } catch (e) {
      setMessage({ type: 'error', text: e instanceof Error ? e.message : 'Save failed' })
    } finally {
      setSaving(false)
    }
  }

  if (loading || !config) {
    return <div className="text-neutral-muted">Loading…</div>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-display font-bold tracking-tight text-neutral-text">Tolerance limits</h1>
      <p className="text-sm text-neutral-muted">Matching treats amounts as equal if they differ by at most the amount tolerance. Date tolerance (days) can be used for date-based matching.</p>

      {message && (
        <div className={`rounded-xl px-4 py-2 text-sm ${message.type === 'success' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
          {message.text}
        </div>
      )}

      <div className="card p-4 max-w-xl space-y-4">
        <div>
          <label className="block text-sm font-semibold text-neutral-text mb-1">Amount tolerance</label>
          <input
            type="number"
            min={0}
            step={0.001}
            value={config.amountTolerance}
            onChange={(e) => setConfig((c) => c ? { ...c, amountTolerance: Number(e.target.value) || 0 } : c)}
            className="input-modern w-full max-w-xs"
          />
          <p className="mt-1 text-xs text-neutral-muted">Max allowed difference between two amounts to consider a match (e.g. 0.01 for 1 cent).</p>
        </div>
        <div>
          <label className="block text-sm font-semibold text-neutral-text mb-1">Date tolerance (days)</label>
          <input
            type="number"
            min={0}
            step={1}
            value={config.dateToleranceDays}
            onChange={(e) => setConfig((c) => c ? { ...c, dateToleranceDays: Math.max(0, parseInt(e.target.value, 10) || 0) } : c)}
            className="input-modern w-full max-w-xs"
          />
          <p className="mt-1 text-xs text-neutral-muted">Max days difference for date-based matching (0 = exact match only).</p>
        </div>
        <button type="button" onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  )
}
