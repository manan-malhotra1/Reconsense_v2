import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { MOCK_LOBS } from '../data/mockData'

export default function TopBar() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()

  return (
    <header className="h-14 flex-shrink-0 flex items-center justify-between gap-4 px-6 bg-white border-b border-slate-200 shadow-sm">
      <div className="flex items-center gap-4 min-w-0">
        <select
          className="select-modern min-w-[120px] text-sm py-2"
          aria-label="Line of business"
          defaultValue=""
        >
          <option value="">All LOB</option>
          {MOCK_LOBS.map((lob) => (
            <option key={lob.id} value={lob.id}>{lob.name}</option>
          ))}
        </select>
        <select
          className="select-modern min-w-[110px] text-sm py-2"
          aria-label="Date range"
          defaultValue="today"
        >
          <option value="today">Today</option>
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="custom">Custom</option>
        </select>
        <div className="relative flex-1 max-w-xs">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </span>
          <input
            type="search"
            placeholder="Txn ID / Ref"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-9 pr-4 py-2 text-sm text-neutral-text placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary"
          />
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="relative p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          aria-label="Notifications"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
          </svg>
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-error" aria-hidden />
        </button>
        <div className="relative group">
          <button
            type="button"
            className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-slate-100 transition-colors"
            aria-expanded="false"
            aria-haspopup="true"
          >
            <span className="w-8 h-8 rounded-full bg-primary text-white text-sm font-semibold flex items-center justify-center">
              {user?.displayName?.charAt(0) ?? user?.email?.charAt(0) ?? '?'}
            </span>
            <span className="text-sm font-medium text-neutral-text max-w-[100px] truncate hidden sm:block">
              {user?.displayName ?? user?.email}
            </span>
            <svg className="w-4 h-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>
          <div className="absolute right-0 top-full mt-1 py-1 w-48 bg-white rounded-xl border border-slate-200 shadow-card opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-20">
            <NavLink to="/profile" className="block px-4 py-2 text-sm text-neutral-text hover:bg-slate-50">
              Profile
            </NavLink>
            {isAdmin && (
              <NavLink to="/admin" className="block px-4 py-2 text-sm text-neutral-text hover:bg-slate-50">
                Admin
              </NavLink>
            )}
            <button
              type="button"
              onClick={() => { logout(); navigate('/login') }}
              className="w-full text-left px-4 py-2 text-sm text-neutral-text hover:bg-slate-50"
            >
              Sign out
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
