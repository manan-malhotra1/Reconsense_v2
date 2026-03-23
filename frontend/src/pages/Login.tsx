import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: { pathname: string } })?.from?.pathname ?? '/'

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (result.ok) {
      navigate(from, { replace: true })
    } else {
      setError(result.error ?? 'Sign-in failed.')
    }
  }

  function handleSSO() {
    setError('SSO is not configured. Use email/password for demo (e.g. admin@reconsense.com / password).')
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-bg px-4 py-12">
      <div className="w-full max-w-[400px]">
        <div className="text-center mb-8">
          <h1 className="text-display font-bold tracking-tight text-primary">ReconSense</h1>
          <p className="mt-3 text-lg font-medium text-neutral-text">Sign in</p>
          <p className="mt-1 text-sm text-neutral-muted">Enter your credentials to continue.</p>
        </div>

        <div className="card p-6 sm:p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="rounded-xl bg-error-light border border-error/20 text-error text-sm font-medium px-4 py-3" role="alert">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-neutral-text mb-1.5">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="input-modern"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-neutral-text mb-1.5">
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-modern"
                required
              />
            </div>
            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-neutral-muted cursor-pointer">
                <input type="checkbox" className="rounded border-slate-border text-primary focus:ring-primary/20" />
                Remember me
              </label>
              <a href="#" className="font-medium text-primary hover:text-primary-hover transition-colors">Forgot password?</a>
            </div>
            <button type="submit" disabled={loading} className="btn-primary w-full py-3 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100">
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-border">
            <p className="text-center text-sm text-neutral-muted mb-3">or</p>
            <button type="button" onClick={handleSSO} className="btn-secondary w-full py-3">
              Sign in with SSO
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-neutral-muted">
          Demo: admin@reconsense.com / password
        </p>
      </div>
    </div>
  )
}
