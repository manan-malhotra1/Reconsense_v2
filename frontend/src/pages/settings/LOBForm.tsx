import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { lobsApi, type SideLabel } from '../../api'

const DEFAULT_LABELS_2: SideLabel[] = [{ key: 'source', label: 'Source' }, { key: 'target', label: 'Target' }]
const DEFAULT_LABELS_3: SideLabel[] = [
  { key: 'upstream', label: 'Upstream' },
  { key: 'sasai', label: 'Sasai' },
  { key: 'downstream', label: 'Downstream' },
]

export default function LOBForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = id && id !== 'new'
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [reconLegs, setReconLegs] = useState<2 | 3>(2)
  const [sideLabels, setSideLabels] = useState<SideLabel[]>(DEFAULT_LABELS_2)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(isEdit)

  useEffect(() => {
    if (!isEdit || !id) return
    lobsApi.get(id).then((lob) => {
      setName(lob.name ?? '')
      setCode(lob.code ?? '')
      setReconLegs((lob.reconLegs === 3 ? 3 : 2) as 2 | 3)
      setSideLabels(
        Array.isArray(lob.sideLabels) && lob.sideLabels.length > 0
          ? lob.sideLabels
          : lob.reconLegs === 3
            ? DEFAULT_LABELS_3
            : DEFAULT_LABELS_2
      )
    }).catch(() => setError('Failed to load LOB')).finally(() => setLoading(false))
  }, [id, isEdit])

  useEffect(() => {
    if (loading) return
    const target = reconLegs === 3 ? 3 : 2
    setSideLabels((prev) => {
      if (prev.length === target) return prev
      if (prev.length > target) return prev.slice(0, target)
      const defaults = target === 3 ? DEFAULT_LABELS_3 : DEFAULT_LABELS_2
      return [...prev, ...defaults.slice(prev.length, target)]
    })
  }, [reconLegs, loading])

  function setLabelAtIndex(index: number, field: 'key' | 'label', value: string) {
    setSideLabels((prev) => {
      const next = [...prev]
      if (!next[index]) next[index] = { key: `leg-${index + 1}`, label: `Leg ${index + 1}` }
      next[index] = { ...next[index], [field]: value }
      return next
    })
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const labels = sideLabels.slice(0, reconLegs).map((s) => ({ key: s.key.trim() || s.key, label: s.label.trim() || s.label }))
    if (!name.trim()) {
      setError('LOB name is required.')
      return
    }
    if (isEdit && id) {
      lobsApi.update(id, { name: name.trim(), code: code.trim(), reconLegs, sideLabels: labels })
        .then(() => navigate('/settings/lobs'))
        .catch((err) => setError(err?.message ?? 'Update failed'))
    } else {
      lobsApi.create({ name: name.trim(), code: code.trim() || undefined, reconLegs, sideLabels: labels })
        .then(() => navigate('/settings/lobs'))
        .catch((err) => setError(err?.message ?? 'Create failed'))
    }
  }

  if (loading) return <div className="space-y-4 max-w-xl"><p className="text-neutral-muted">Loading…</p></div>

  return (
    <div className="space-y-4 max-w-xl">
      <p className="text-sm text-neutral-muted">Settings → Lines of business {isEdit ? '→ Edit' : '→ Add LOB'}</p>
      <h1 className="text-2xl font-bold text-neutral-text">{isEdit ? 'Edit LOB' : 'Add LOB'}</h1>
      <p className="text-sm text-neutral-muted">Configure the LOB name, number of recon legs, and labels for each leg (side).</p>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-neutral-border p-6 space-y-4">
        {error && (
          <div className="rounded-md bg-error/10 border border-error/30 text-error text-sm px-3 py-2">{error}</div>
        )}
        <div>
          <label className="block text-sm font-medium text-neutral-text mb-1">LOB name (required)</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border border-neutral-border px-3 py-2"
            placeholder="e.g. Sasai Remittance Hub"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-text mb-1">Code (optional)</label>
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            className="w-full rounded-md border border-neutral-border px-3 py-2"
            placeholder="e.g. SRH"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-text mb-1">Recon legs</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="reconLegs"
                checked={reconLegs === 2}
                onChange={() => setReconLegs(2)}
              />
              <span>2-way</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                name="reconLegs"
                checked={reconLegs === 3}
                onChange={() => setReconLegs(3)}
              />
              <span>3-way</span>
            </label>
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-text mb-1">Side labels</label>
          <p className="text-xs text-neutral-muted mb-2">Label for each recon leg (used in ingestion and exception UI).</p>
          <div className="space-y-2">
            {sideLabels.slice(0, reconLegs).map((sl, index) => (
              <div key={index} className="flex gap-2 items-center">
                <input
                  type="text"
                  value={sl.key}
                  onChange={(e) => setLabelAtIndex(index, 'key', e.target.value)}
                  className="w-32 rounded-md border border-neutral-border px-3 py-2 text-sm"
                  placeholder="key"
                  title="Internal key (e.g. source, upstream)"
                />
                <input
                  type="text"
                  value={sl.label}
                  onChange={(e) => setLabelAtIndex(index, 'label', e.target.value)}
                  className="flex-1 rounded-md border border-neutral-border px-3 py-2"
                  placeholder="Display label"
                />
              </div>
            ))}
          </div>
        </div>
        <div className="flex gap-2 pt-2">
          <button type="submit" className="rounded-md bg-primary text-white font-medium py-2 px-4 hover:bg-primary/90">
            {isEdit ? 'Save changes' : 'Add LOB'}
          </button>
          <Link to="/settings/lobs" className="rounded-md border border-neutral-border py-2 px-4 hover:bg-gray-50">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
