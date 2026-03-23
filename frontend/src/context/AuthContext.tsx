import { createContext, useContext, useState, useCallback, type ReactNode } from 'react'
import type { AuthUser } from '../types'
import { authApi } from '../api'
import { MOCK_USERS } from '../data/mockData'
import { DEMO_CREDENTIALS } from '../data/mockData'

const AUTH_KEY = 'reconsense_auth'

interface AuthContextValue {
  user: AuthUser | null
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>
  logout: () => void
  isAdmin: boolean
}

const AuthContext = createContext<AuthContextValue | null>(null)

function loadStored(): AuthUser | null {
  try {
    const raw = localStorage.getItem(AUTH_KEY)
    if (!raw) return null
    return JSON.parse(raw) as AuthUser
  } catch {
    return null
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(loadStored)

  const login = useCallback(async (email: string, password: string) => {
    try {
      const { user: authUser } = await authApi.login(email, password)
      setUser(authUser as AuthUser)
      localStorage.setItem(AUTH_KEY, JSON.stringify(authUser))
      return { ok: true }
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Invalid email or password. Please try again.'
      if (msg.includes('401') || msg.includes('Invalid')) {
        const key = email.trim().toLowerCase()
        const match = DEMO_CREDENTIALS[key]
        if (match && password === 'password') {
          const full = MOCK_USERS.find((u) => u.id === match.id)
          if (full?.status === 'Active') {
            const fallback: AuthUser = { id: full.id, email: full.email, displayName: full.displayName, role: full.role, tenantId: full.tenantId, tenantName: full.tenantName }
            setUser(fallback)
            localStorage.setItem(AUTH_KEY, JSON.stringify(fallback))
            return { ok: true }
          }
        }
      }
      return { ok: false, error: msg }
    }
  }, [])

  const logout = useCallback(() => {
    setUser(null)
    localStorage.removeItem(AUTH_KEY)
  }, [])

  const isAdmin = user?.role === 'Admin'

  return (
    <AuthContext.Provider value={{ user, login, logout, isAdmin }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
