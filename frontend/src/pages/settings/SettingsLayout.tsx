import { Outlet, NavLink } from 'react-router-dom'

const links = [
  { to: '/settings/users', label: 'Users' },
  { to: '/settings/role-config', label: 'Role configuration' },
  { to: '/settings/lobs', label: 'LOB configuration' },
  { to: '/settings/partners', label: 'Partners' },
  { to: '/settings/rules', label: 'Matching rules' },
  { to: '/settings/tolerance', label: 'Tolerance' },
  { to: '/settings/audit', label: 'Audit' },
]

export default function SettingsLayout() {
  return (
    <div className="space-y-6">
      <nav className="flex gap-1 border-b border-neutral-border pb-2">
        {links.map(({ to, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `px-3 py-2 rounded-md text-sm font-medium ${isActive ? 'bg-primary/10 text-primary' : 'text-neutral-muted hover:bg-gray-100'}`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </div>
  )
}
