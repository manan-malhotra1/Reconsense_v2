import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { usersApi, lobsApi, type UserRecord } from '../../api'
import type { Role } from '../../types'

const ROLES: Role[] = ['Admin', 'Maker', 'Checker', 'Viewer', 'CFO']

export default function UserForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const isEdit = id && id !== 'new'
  const [lobs, setLobs] = useState<{ id: string; name: string }[]>([])
  const [existing, setExisting] = useState<UserRecord | null>(null)
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [role, setRole] = useState<Role>('Viewer')
  const [lobIds, setLobIds] = useState<string[]>([])
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(isEdit)

  useEffect(() => {
    lobsApi.list().then((r) => setLobs(r.lobs)).catch(() => setLobs([]))
  }, [])

  useEffect(() => {
    if (!isEdit || !id) return
    usersApi.get(id).then((u) => {
      setExisting(u)
      setEmail(u.email ?? '')
      setDisplayName(u.displayName ?? '')
      setRole((u.role as Role) ?? 'Viewer')
      setLobIds(Array.isArray(u.lobIds) ? u.lobIds : [])
      setStatus((u.status as 'Active' | 'Inactive') ?? 'Active')
    }).catch(() => setError('Failed to load user')).finally(() => setLoading(false))
  }, [id, isEdit])

  function handleLobToggle(lobId: string) {
    setLobIds((prev) =>
      prev.includes(lobId) ? prev.filter((x) => x !== lobId) : [...prev, lobId]
    )
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!email.trim()) {
      setError('Email is required.')
      return
    }
    const body = { displayName: displayName.trim() || undefined, role, lobIds, status }
    if (isEdit && id) {
      usersApi.update(id, body)
        .then(() => navigate('/settings/users'))
        .catch((err) => setError(err?.message ?? 'Update failed'))
    } else {
      usersApi.create({ email: email.trim(), displayName: displayName.trim() || undefined, role, lobIds })
        .then(() => navigate('/settings/users'))
        .catch((err) => setError(err?.message ?? 'Create failed'))
    }
  }

  if (loading) return <div className="space-y-4 max-w-xl"><p className="text-neutral-muted">Loading…</p></div>

  return (
    <div className="space-y-4 max-w-xl">
      <p className="text-sm text-neutral-muted">Settings → Users {isEdit ? '→ Edit' : '→ Add user'}</p>
      <h1 className="text-2xl font-bold text-neutral-text">{isEdit ? 'Edit user' : 'Add user'}</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-lg border border-neutral-border p-6 space-y-4">
        {error && (
          <div className="rounded-md bg-error/10 border border-error/30 text-error text-sm px-3 py-2">{error}</div>
        )}
        <div>
          <label className="block text-sm font-medium text-neutral-text mb-1">Email (required)</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border border-neutral-border px-3 py-2"
            placeholder="user@company.com"
            readOnly={!!isEdit}
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-text mb-1">Display name</label>
          <input
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="w-full rounded-md border border-neutral-border px-3 py-2"
            placeholder="Full name"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-text mb-1">Role (required)</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="w-full rounded-md border border-neutral-border px-3 py-2"
            required
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <p className="text-xs text-neutral-muted mt-1">
            Admin: full config and user management. Maker: propose resolutions. Checker: approve/reject. Viewer: read-only. CFO: revenue reports.
          </p>
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-text mb-1">Tenant</label>
          <input
            type="text"
            value={existing?.tenantName ?? 'Acme Corp'}
            readOnly
            className="w-full rounded-md border border-neutral-border px-3 py-2 bg-gray-50"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-neutral-text mb-1">LOB access</label>
          <p className="text-xs text-neutral-muted mb-2">All LOBs (default) or restrict to selected:</p>
          <div className="flex flex-wrap gap-2">
            {lobs.map((lob) => (
              <label key={lob.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={lobIds.length === 0 || lobIds.includes(lob.id)}
                  onChange={() => handleLobToggle(lob.id)}
                />
                <span className="text-sm">{lob.name}</span>
              </label>
            ))}
          </div>
        </div>
        {isEdit && (
          <div>
            <label className="block text-sm font-medium text-neutral-text mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as 'Active' | 'Inactive')}
              className="w-full rounded-md border border-neutral-border px-3 py-2"
            >
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        )}
        <div className="flex gap-2 pt-2">
          <button type="submit" className="rounded-md bg-primary text-white font-medium py-2 px-4 hover:bg-primary/90">
            {isEdit ? 'Save changes' : 'Add user'}
          </button>
          <Link to="/settings/users" className="rounded-md border border-neutral-border py-2 px-4 hover:bg-gray-50">
            Cancel
          </Link>
        </div>
      </form>
    </div>
  )
}
