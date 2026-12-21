import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { authApi } from '../api/auth'
import { formatApiError } from '../api/client'
import { usePublicTenant } from '../api/usePublicTenant'
import { BrandedAuthHeader } from '../components/BrandedAuthHeader'
import { useAuth } from '../context/authContext'

export function LoginPage() {
  const { tenantSlug: paramSlug } = useParams<{ tenantSlug?: string }>()
  const brandedSlug = paramSlug?.trim().toLowerCase() ?? ''
  const isBranded = Boolean(brandedSlug)
  const branding = usePublicTenant(brandedSlug)

  const { user, setSession } = useAuth()
  const navigate = useNavigate()
  const [tenantSlug, setTenantSlug] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (user) {
    return <Navigate to="/projects" replace />
  }

  const effectiveSlug = isBranded ? brandedSlug : tenantSlug.trim().toLowerCase()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const auth = await authApi.login({
        tenantSlug: effectiveSlug,
        email: email.trim(),
        password,
      })
      await setSession(auth)
      navigate('/projects')
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <BrandedAuthHeader
          branding={branding}
          branded={isBranded}
          title={isBranded ? `Sign in to ${branding.name}` : 'Sign in to Velora'}
          subtitle={
            isBranded
              ? 'Enter your account credentials for this workspace.'
              : 'Enter your workspace slug and account credentials.'
          }
        />

        <form className="stack-md" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          {!isBranded && (
            <div className="field">
              <label className="field-label" htmlFor="login-slug">
                Workspace slug
              </label>
              <input
                id="login-slug"
                className="input"
                placeholder="acme-studio"
                value={tenantSlug}
                onChange={(e) => setTenantSlug(e.target.value)}
                required
                autoFocus
              />
            </div>
          )}

          <div className="field">
            <label className="field-label" htmlFor="login-email">
              Email
            </label>
            <input
              id="login-email"
              type="email"
              className="input"
              placeholder="you@agency.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus={isBranded}
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              className="input"
              placeholder="Your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="auth-footer">
          <Link to={isBranded ? `/w/${brandedSlug}/forgot-password` : '/forgot-password'}>
            Forgot password?
          </Link>
          {isBranded ? (
            <Link to="/login">Use another workspace</Link>
          ) : (
            <Link to="/register">Create a workspace</Link>
          )}
        </div>
      </div>
    </div>
  )
}
