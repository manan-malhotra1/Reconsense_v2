import { useState, useEffect } from 'react'
import { configApi, type RoleNavItem } from '../../api'

const ROLES = ['Admin', 'CFO', 'Maker', 'Checker', 'Viewer']

export default function RoleConfiguration() {
  const [items, setItems] = useState<RoleNavItem[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  useEffect(() => {
    configApi.getRoleNav()
      .then((r) => setItems(r.items))
      .catch(() => setItems([]))
      .finally(() => setLoading(false))
  }, [])

  function toggleRole(itemIndex: number, role: string) {
    setItems((prev) => {
      const next = [...prev]
      const item = { ...next[itemIndex] }
      const roles = item.roles == null ? [...ROLES] : [...item.roles]
      const idx = roles.indexOf(role)
      if (idx >= 0) roles.splice(idx, 1)
      else roles.push(role)
      item.roles = roles.length === 0 ? null : roles.sort()
      next[itemIndex] = item
      return next
    })
  }

  function setAllRoles(itemIndex: number, checked: boolean) {
    setItems((prev) => {
      const next = [...prev]
      next[itemIndex] = { ...next[itemIndex], roles: checked ? null : [] }
      return next
    })
  }

  async function handleSave() {
    setSaving(true)
    setMessage(null)
    try {
      await configApi.putRoleNav(items)
      setMessage({ type: 'success', text: 'Role configuration saved.' })
    } catch (e) {
      setMessage({ type: 'error', text: e instanceof Error ? e.message : 'Save failed' })
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="text-neutral-muted">Loading…</div>
  }

  return (
    <div className="space-y-6">
      <h1 className="text-display font-bold tracking-tight text-neutral-text">Role configuration</h1>
      <p className="text-sm text-neutral-muted">Choose which navigation links each role can see. Leave all roles unchecked to show the link to everyone.</p>

      {message && (
        <div className={`rounded-xl px-4 py-2 text-sm ${message.type === 'success' ? 'bg-success/10 text-success' : 'bg-error/10 text-error'}`}>
          {message.text}
        </div>
      )}

      <div className="table-wrap">
        <table className="w-full table-modern">
          <thead>
            <tr>
              <th>Link</th>
              <th>Path</th>
              <th className="text-center">All roles</th>
              {ROLES.map((r) => (
                <th key={r} className="text-center">{r}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={item.to}>
                <td className="font-medium">{item.label}</td>
                <td className="text-neutral-muted font-mono text-sm">{item.to}</td>
                <td className="text-center">
                  <input
                    type="checkbox"
                    checked={item.roles == null}
                    onChange={(e) => setAllRoles(i, e.target.checked)}
                    className="rounded border-slate-border"
                  />
                </td>
                {ROLES.map((role) => (
                  <td key={role} className="text-center">
                    <input
                      type="checkbox"
                      checked={item.roles == null ? true : item.roles.includes(role)}
                      disabled={item.roles == null}
                      onChange={() => toggleRole(i, role)}
                      className="rounded border-slate-border"
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button type="button" onClick={handleSave} disabled={saving} className="btn-primary">
        {saving ? 'Saving…' : 'Save'}
      </button>
    </div>
  )
}
