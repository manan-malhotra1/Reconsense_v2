import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { partnersApi, lobsApi } from '../../api'
import type { IngestionMethodId } from '../../api'

const INGESTION_OPTIONS: { id: IngestionMethodId; label: string }[] = [
  { id: 'email', label: 'Email' },
  { id: 'website_crawling', label: 'Website crawling' },
  { id: 'sftp', label: 'SFTP' },
  { id: 'manual', label: 'Manual' },
]

export default function PartnerForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = id && id !== 'new'
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [logoUrl, setLogoUrl] = useState('')
  const [commissionDirection, setCommissionDirection] = useState<'we_receive' | 'we_pay'>('we_receive')
  const [commissionType, setCommissionType] = useState<'percent' | 'fixed'>('percent')
  const [commissionValue, setCommissionValue] = useState('')
  const [lobIds, setLobIds] = useState<string[]>([])
  const [ingestionMethods, setIngestionMethods] = useState<IngestionMethodId[]>(['manual'])
  const [ingestionConfig, setIngestionConfig] = useState<{
    email?: { address?: string; forwardTo?: string; subjectPattern?: string }
    sftp?: { host?: string; port?: string; path?: string; username?: string; password?: string }
    website_crawling?: { url?: string; schedule?: string; selector?: string }
    manual?: Record<string, unknown>
  }>({ email: {}, sftp: {}, website_crawling: {}, manual: {} })
  const [lobs, setLobs] = useState<{ id: string; name: string }[]>([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(isEdit)

  useEffect(() => {
    lobsApi.list().then((r) => setLobs(r.lobs)).catch(() => setLobs([]))
  }, [])

  useEffect(() => {
    if (!isEdit || !id) return
    partnersApi.get(id).then((p) => {
      setName(p.name ?? '')
      setCode(p.code ?? '')
      setLogoUrl(typeof p.logoUrl === 'string' ? p.logoUrl : '')
      setCommissionDirection((p.commissionDirection === 'we_pay' ? 'we_pay' : 'we_receive') as 'we_receive' | 'we_pay')
      setCommissionType((p.commissionRules?.type === 'fixed' ? 'fixed' : 'percent') as 'percent' | 'fixed')
      setCommissionValue(String(p.commissionRules?.value ?? ''))
      setLobIds(Array.isArray(p.lobIds) ? p.lobIds : [])
      setIngestionMethods(Array.isArray(p.ingestionMethods) && p.ingestionMethods.length > 0 ? p.ingestionMethods : ['manual'])
      const cfg = p.ingestionConfig && typeof p.ingestionConfig === 'object' ? p.ingestionConfig : {}
      setIngestionConfig({
        email: { ...cfg.email },
        sftp: { ...cfg.sftp },
        website_crawling: { ...cfg.website_crawling },
        manual: { ...cfg.manual },
      })
    }).catch(() => setError('Failed to load partner')).finally(() => setLoading(false))
  }, [id, isEdit])

  function handleLobToggle(lobId: string) {
    setLobIds((prev) =>
      prev.includes(lobId) ? prev.filter((x) => x !== lobId) : [...prev, lobId]
    )
  }

  function handleIngestionToggle(methodId: IngestionMethodId) {
    setIngestionMethods((prev) =>
      prev.includes(methodId) ? prev.filter((m) => m !== methodId) : [...prev, methodId]
    )
  }

  function setConfig<K extends keyof NonNullable<typeof ingestionConfig>>(
    key: K,
    value: NonNullable<typeof ingestionConfig>[K]
  ) {
    setIngestionConfig((prev) => ({ ...prev, [key]: value }))
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!name.trim()) {
      setError('Name is required.')
      return
    }
    const commissionRules = {
      type: commissionType,
      value: commissionValue === '' ? 0 : parseFloat(commissionValue) || 0,
    }
    const body = {
      name: name.trim(),
      code: code.trim() || '',
      logoUrl: logoUrl.trim() || null,
      commissionDirection,
      commissionRules,
      lobIds,
      ingestionMethods: (ingestionMethods.length > 0 ? ingestionMethods : ['manual']) as IngestionMethodId[],
      ingestionConfig,
    }
    if (isEdit && id) {
      partnersApi.update(id, body)
        .then(() => navigate('/settings/partners'))
        .catch((err) => setError(err?.message ?? 'Update failed'))
    } else {
      partnersApi.create(body)
        .then(() => navigate('/settings/partners'))
        .catch((err) => setError(err?.message ?? 'Create failed'))
    }
  }

  if (loading) return <div className="space-y-4 max-w-xl"><p className="text-neutral-muted">Loading…</p></div>

  return (
    <div className="space-y-6 max-w-3xl">
      <p className="text-sm text-neutral-muted">Settings → Partners {isEdit ? '→ Edit' : '→ New partner'}</p>
      <h1 className="text-2xl font-bold text-neutral-text">{isEdit ? 'Edit partner' : 'New partner'}</h1>
      <p className="text-sm text-neutral-muted">Name, commission, LOB attachment, and ingestion method configuration.</p>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <div className="rounded-xl bg-error/10 border border-error/30 text-error text-sm px-4 py-3">{error}</div>
        )}

        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-neutral-text border-b border-slate-border pb-2">Basic info</h2>

          <div>
            <label className="block text-sm font-medium text-neutral-text mb-1">Partner logo</label>
            <p className="text-xs text-neutral-muted mb-2">Upload or link a logo image. Used in the data flow dashboard and partner lists.</p>
            <div className="flex flex-wrap items-start gap-4">
              <div className="flex-shrink-0 h-16 w-16 rounded-lg border-2 border-slate-border bg-slate-50 flex items-center justify-center overflow-hidden">
                {logoUrl ? (
                  <img src={logoUrl} alt="" className="h-full w-full object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none' }} />
                ) : (
                  <span className="text-xs text-neutral-muted">No logo</span>
                )}
              </div>
              <div className="flex-1 min-w-[200px]">
                <input
                  type="url"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="input-modern"
                  placeholder="https://example.com/partner-logo.png"
                  aria-label="Logo URL"
                />
                <p className="text-xs text-neutral-muted mt-1">Enter a public image URL (PNG, JPG or SVG).</p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-text mb-1">Name (required)</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input-modern"
              placeholder="e.g. Partner A"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-text mb-1">Code (optional)</label>
            <input
              type="text"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="input-modern"
              placeholder="e.g. PA"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-text mb-1">Commission direction</label>
            <select
              value={commissionDirection}
              onChange={(e) => setCommissionDirection(e.target.value as 'we_receive' | 'we_pay')}
              className="select-modern"
              aria-label="Commission direction"
            >
              <option value="we_receive">We receive</option>
              <option value="we_pay">We pay</option>
            </select>
            <p className="text-xs text-neutral-muted mt-1">Whether commission flows to us or from us for this partner.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-neutral-text mb-1">Commission type</label>
              <select
                value={commissionType}
                onChange={(e) => setCommissionType(e.target.value as 'percent' | 'fixed')}
                className="select-modern"
                aria-label="Commission type"
              >
                <option value="percent">Percent (%)</option>
                <option value="fixed">Fixed amount</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-neutral-text mb-1">Commission value</label>
              <input
                type="number"
                min={0}
                step={commissionType === 'percent' ? 0.1 : 1}
                value={commissionValue}
                onChange={(e) => setCommissionValue(e.target.value)}
                className="input-modern"
                placeholder={commissionType === 'percent' ? '5' : '0'}
              />
              <span className="text-xs text-neutral-muted">{commissionType === 'percent' ? '%' : 'per unit'}</span>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-neutral-text mb-1">LOB attachment</label>
            <p className="text-xs text-neutral-muted mb-2">Attach this partner to specific lines of business (optional). Leave empty for all LOBs.</p>
            <div className="flex flex-wrap gap-3">
              {lobs.map((lob) => (
                <label key={lob.id} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lobIds.includes(lob.id)}
                    onChange={() => handleLobToggle(lob.id)}
                    className="rounded border-slate-300"
                  />
                  <span className="text-sm">{lob.name}</span>
                </label>
              ))}
              {lobs.length === 0 && <span className="text-sm text-neutral-muted">No LOBs defined. Add LOBs in Settings → Lines of business.</span>}
            </div>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="text-lg font-semibold text-neutral-text border-b border-slate-border pb-2">Ingestion methods</h2>
          <p className="text-sm text-neutral-muted">Choose how this partner can submit data. Configure each enabled method below.</p>
          <div className="flex flex-wrap gap-4">
            {INGESTION_OPTIONS.map((opt) => (
              <label key={opt.id} className="flex items-center gap-2 cursor-pointer rounded-lg border border-slate-border px-4 py-2.5 hover:bg-slate-50">
                <input
                  type="checkbox"
                  checked={ingestionMethods.includes(opt.id)}
                  onChange={() => handleIngestionToggle(opt.id)}
                  className="rounded border-slate-300"
                />
                <span className="text-sm font-medium">{opt.label}</span>
              </label>
            ))}
          </div>

          {ingestionMethods.includes('email') && (
            <div className="rounded-lg bg-slate-50/80 border border-slate-200 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-neutral-text">Email configuration</h3>
              <div>
                <label className="block text-xs font-medium text-neutral-muted mb-1">Ingestion email address</label>
                <input
                  type="email"
                  value={ingestionConfig.email?.address ?? ''}
                  onChange={(e) => setConfig('email', { ...ingestionConfig.email, address: e.target.value })}
                  className="input-modern text-sm"
                  placeholder="reports@partner.com"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-muted mb-1">Forward received emails to</label>
                <input
                  type="email"
                  value={ingestionConfig.email?.forwardTo ?? ''}
                  onChange={(e) => setConfig('email', { ...ingestionConfig.email, forwardTo: e.target.value })}
                  className="input-modern text-sm"
                  placeholder="ingestion@yourcompany.com"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-muted mb-1">Subject must contain (optional)</label>
                <input
                  type="text"
                  value={ingestionConfig.email?.subjectPattern ?? ''}
                  onChange={(e) => setConfig('email', { ...ingestionConfig.email, subjectPattern: e.target.value })}
                  className="input-modern text-sm"
                  placeholder="e.g. Report"
                />
              </div>
            </div>
          )}

          {ingestionMethods.includes('sftp') && (
            <div className="rounded-lg bg-slate-50/80 border border-slate-200 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-neutral-text">SFTP configuration</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-muted mb-1">Host</label>
                  <input
                    type="text"
                    value={ingestionConfig.sftp?.host ?? ''}
                    onChange={(e) => setConfig('sftp', { ...ingestionConfig.sftp, host: e.target.value })}
                    className="input-modern text-sm"
                    placeholder="sftp.partner.com"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-muted mb-1">Port</label>
                  <input
                    type="number"
                    value={ingestionConfig.sftp?.port ?? '22'}
                    onChange={(e) => setConfig('sftp', { ...ingestionConfig.sftp, port: e.target.value })}
                    className="input-modern text-sm"
                    placeholder="22"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-muted mb-1">Remote path</label>
                <input
                  type="text"
                  value={ingestionConfig.sftp?.path ?? ''}
                  onChange={(e) => setConfig('sftp', { ...ingestionConfig.sftp, path: e.target.value })}
                  className="input-modern text-sm"
                  placeholder="/reports"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-neutral-muted mb-1">Username</label>
                  <input
                    type="text"
                    value={ingestionConfig.sftp?.username ?? ''}
                    onChange={(e) => setConfig('sftp', { ...ingestionConfig.sftp, username: e.target.value })}
                    className="input-modern text-sm"
                    placeholder="sftp_user"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-neutral-muted mb-1">Password (stored encrypted)</label>
                  <input
                    type="password"
                    value={ingestionConfig.sftp?.password ?? ''}
                    onChange={(e) => setConfig('sftp', { ...ingestionConfig.sftp, password: e.target.value })}
                    className="input-modern text-sm"
                    placeholder="••••••••"
                    autoComplete="new-password"
                  />
                </div>
              </div>
            </div>
          )}

          {ingestionMethods.includes('website_crawling') && (
            <div className="rounded-lg bg-slate-50/80 border border-slate-200 p-4 space-y-3">
              <h3 className="text-sm font-semibold text-neutral-text">Website crawling configuration</h3>
              <div>
                <label className="block text-xs font-medium text-neutral-muted mb-1">Crawl URL</label>
                <input
                  type="url"
                  value={ingestionConfig.website_crawling?.url ?? ''}
                  onChange={(e) => setConfig('website_crawling', { ...ingestionConfig.website_crawling, url: e.target.value })}
                  className="input-modern text-sm"
                  placeholder="https://partner.com/reports"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-muted mb-1">Schedule</label>
                <select
                  value={ingestionConfig.website_crawling?.schedule ?? 'manual'}
                  onChange={(e) => setConfig('website_crawling', { ...ingestionConfig.website_crawling, schedule: e.target.value })}
                  className="select-modern text-sm"
                  aria-label="Crawl schedule"
                >
                  <option value="manual">Manual trigger only</option>
                  <option value="daily">Daily</option>
                  <option value="weekly">Weekly</option>
                  <option value="hourly">Hourly</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-neutral-muted mb-1">Table or link selector (optional)</label>
                <input
                  type="text"
                  value={ingestionConfig.website_crawling?.selector ?? ''}
                  onChange={(e) => setConfig('website_crawling', { ...ingestionConfig.website_crawling, selector: e.target.value })}
                  className="input-modern text-sm"
                  placeholder="e.g. table.reports or a.download-link"
                />
              </div>
            </div>
          )}

          {ingestionMethods.includes('manual') && (
            <div className="rounded-lg bg-slate-50/80 border border-slate-200 p-4">
              <h3 className="text-sm font-semibold text-neutral-text">Manual upload</h3>
              <p className="text-xs text-neutral-muted mt-1">Users can upload files for this partner from the Ingestion page. No extra configuration needed.</p>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-2">
          <button type="submit" className="rounded-md bg-primary text-white font-medium py-2 px-4 hover:bg-primary/90">
            {isEdit ? 'Save changes' : 'Add partner'}
          </button>
          <Link to="/settings/partners" className="rounded-md border border-neutral-border py-2 px-4 hover:bg-gray-50">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
