import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { usersApi } from '../../api'

interface User {
  id: string
  email: string
  displayName: string
  role: string
  tenantName: string
  lobIds: string[]
  status: string
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    usersApi.list().then((r) => setUsers((r.users as User[]) || [])).catch(() => setUsers([])).finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <p className="text-sm text-neutral-muted">Settings → Users</p>
          <h1 className="text-2xl font-bold text-neutral-text">Users</h1>
          <p className="text-sm text-neutral-muted mt-1">Manage users and roles for this tenant.</p>
        </div>
        <Link
          to="/settings/users/new"
          className="rounded-md bg-primary text-white font-medium py-2 px-4 hover:bg-primary/90"
        >
          Add user
        </Link>
      </div>

      <div className="bg-white rounded-lg border border-neutral-border overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-gray-50 border-b border-neutral-border">
              <th className="text-left px-4 py-2 font-medium">Email</th>
              <th className="text-left px-4 py-2 font-medium">Display name</th>
              <th className="text-left px-4 py-2 font-medium">Role</th>
              <th className="text-left px-4 py-2 font-medium">Tenant</th>
              <th className="text-left px-4 py-2 font-medium">LOB access</th>
              <th className="text-left px-4 py-2 font-medium">Status</th>
              <th className="text-left px-4 py-2 font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-neutral-muted">Loading…</td>
              </tr>
            ) : users.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-neutral-muted">
                  No users yet. Add a user to get started.
                  <Link to="/settings/users/new" className="ml-2 text-primary hover:underline">Add user</Link>
                </td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-b border-neutral-border hover:bg-gray-50">
                  <td className="px-4 py-2">{u.email}</td>
                  <td className="px-4 py-2">{u.displayName}</td>
                  <td className="px-4 py-2">{u.role}</td>
                  <td className="px-4 py-2">{u.tenantName}</td>
                  <td className="px-4 py-2">{!u.lobIds?.length ? 'All' : u.lobIds.join(', ')}</td>
                  <td className="px-4 py-2">{u.status}</td>
                  <td className="px-4 py-2">
                    <Link to={`/settings/users/${u.id}`} className="text-primary hover:underline">Edit</Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
