import { useAuth } from '../context/AuthContext'

export default function Profile() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div className="space-y-6 max-w-xl">
      <h1 className="text-3xl font-bold text-neutral-text">Profile</h1>

      <div className="bg-white rounded-lg border border-neutral-border p-6 space-y-4">
        <h2 className="text-xl font-semibold text-neutral-text">Account</h2>
        <dl className="grid grid-cols-1 gap-3 text-sm">
          <div>
            <dt className="text-neutral-muted">Email</dt>
            <dd className="font-medium text-neutral-text">{user.email}</dd>
          </div>
          <div>
            <dt className="text-neutral-muted">Display name</dt>
            <dd className="font-medium text-neutral-text">{user.displayName}</dd>
          </div>
          <div>
            <dt className="text-neutral-muted">Role</dt>
            <dd className="font-medium text-neutral-text">{user.role}</dd>
          </div>
          <div>
            <dt className="text-neutral-muted">Tenant</dt>
            <dd className="font-medium text-neutral-text">{user.tenantName}</dd>
          </div>
        </dl>

        <div className="pt-4 border-t border-neutral-border space-y-2">
          <p className="text-sm text-neutral-muted">Password (email/password accounts)</p>
          <button type="button" className="text-primary hover:underline text-sm">
            Change password
          </button>
        </div>
        <div className="space-y-2">
          <p className="text-sm text-neutral-muted">Two-factor authentication</p>
          <button type="button" className="text-primary hover:underline text-sm">
            Manage MFA
          </button>
        </div>
      </div>
    </div>
  )
}
