import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { authApi } from '../api/auth'
import { formatApiError } from '../api/client'
import { usePublicTenant } from '../api/usePublicTenant'
import { BrandedAuthHeader } from '../components/BrandedAuthHeader'

export function ForgotPasswordPage() {
  const { tenantSlug: paramSlug } = useParams<{ tenantSlug?: string }>()
  const brandedSlug = paramSlug?.trim().toLowerCase() ?? ''
  const isBranded = Boolean(brandedSlug)
  const branding = usePublicTenant(brandedSlug)

  const [tenantSlug, setTenantSlug] = useState('')
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const effectiveSlug = isBranded ? brandedSlug : tenantSlug.trim().toLowerCase()

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setMessage(null)
    try {
      const res = await authApi.forgotPassword({
        tenantSlug: effectiveSlug,
        email: email.trim(),
      })
      setMessage(res.message)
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
          title="Reset your password"
          subtitle={
            isBranded
              ? 'Enter your email to receive a password reset link.'
              : 'Enter your workspace slug and email to receive a reset link.'
          }
        />

        <form className="stack-md" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}
          {message && <div className="alert alert-success">{message}</div>}

          {!isBranded && (
            <div className="field">
              <label className="field-label" htmlFor="fp-slug">
                Workspace slug
              </label>
              <input
                id="fp-slug"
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
            <label className="field-label" htmlFor="fp-email">
              Email
            </label>
            <input
              id="fp-email"
              type="email"
              className="input"
              placeholder="you@agency.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoFocus={isBranded}
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send reset link'}
          </button>
        </form>

        <div className="auth-footer">
          <Link to={isBranded ? `/w/${brandedSlug}/login` : '/login'}>Back to sign in</Link>
          {isBranded && <Link to="/forgot-password">Use another workspace</Link>}
        </div>
      </div>
    </div>
  )
}
