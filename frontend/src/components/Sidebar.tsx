import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { configApi, type RoleNavItem } from '../api'

function filterNavByRole(
  items: RoleNavItem[],
  userRole: string | undefined
): { to: string; label: string; end?: boolean }[] {
  if (!userRole) return items.map(({ to, label, end }) => ({ to, label, end }))
  return items
    .filter((item) => item.roles == null || item.roles.length === 0 || item.roles.includes(userRole))
    .map(({ to, label, end }) => ({ to, label, end }))
}

export const NAV_ITEMS: { to: string; label: string; end?: boolean; roles?: string[] }[] = [
  { to: '/cfo-dashboard', label: 'CFO Dashboard', roles: ['Admin', 'CFO'] },
  { to: '/', label: 'Control Tower', end: true },
  { to: '/recon-jobs', label: 'Recon Jobs' },
  { to: '/exceptions', label: 'Exceptions' },
  { to: '/transactions', label: 'Transactions' },
  { to: '/approvals', label: 'Approvals' },
  { to: '/settlement', label: 'Settlement' },
  { to: '/reports', label: 'Reports' },
  { to: '/admin', label: 'Admin', roles: ['Admin'] },
]

export default function Sidebar() {
  const { user } = useAuth()
  const [navItems, setNavItems] = useState<RoleNavItem[]>(() =>
    NAV_ITEMS.map((i) => ({ ...i, roles: i.roles ?? null }))
  )
  useEffect(() => {
    configApi.getRoleNav()
      .then((r) => setNavItems(r.items))
      .catch(() => {})
  }, [])
  const items = filterNavByRole(navItems, user?.role)
  return (
    <aside className="w-60 flex-shrink-0 flex flex-col bg-slate-800 text-white rounded-r-xl shadow-card">
      <div className="p-4 border-b border-slate-700/80">
        <NavLink to="/" className="flex items-center gap-2 font-bold text-lg text-white hover:text-white">
          <span className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center text-xs font-bold">RS</span>
          ReconSense
        </NavLink>
      </div>
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {items.map(({ to, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={Boolean(end)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-primary text-white shadow-inner'
                  : 'text-slate-300 hover:bg-slate-700/60 hover:text-white'
              }`
            }
          >
            <span className="w-5 h-5 rounded-md bg-slate-600/50 flex-shrink-0 flex items-center justify-center text-xs" aria-hidden>
              {label.charAt(0)}
            </span>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
