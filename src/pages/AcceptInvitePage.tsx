import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { authApi } from '../api/auth'
import { formatApiError } from '../api/client'
import { usePublicTenant } from '../api/usePublicTenant'
import { BrandedAuthHeader } from '../components/BrandedAuthHeader'
import { useAuth } from '../context/authContext'

export function AcceptInvitePage() {
  const { tenantSlug: paramSlug } = useParams<{ tenantSlug?: string }>()
  const brandedSlug = paramSlug?.trim().toLowerCase() ?? ''
  const isBranded = Boolean(brandedSlug)
  const branding = usePublicTenant(brandedSlug)

  const [params] = useSearchParams()
  const { setSession } = useAuth()
  const navigate = useNavigate()
  const [token, setToken] = useState(params.get('token') ?? '')
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const auth = await authApi.acceptInvite({
        token: token.trim(),
        name: name.trim(),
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
          title={isBranded ? `Join ${branding.name}` : 'Accept project invitation'}
          subtitle="Set your name and password to view your project, tasks, and files. If you already have an account in this workspace, enter your existing password."
        />

        <form className="stack-md" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          {!params.get('token') && (
            <div className="field">
              <label className="field-label" htmlFor="invite-token">
                Invitation token
              </label>
              <input
                id="invite-token"
                className="input"
                placeholder="Paste invitation token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field">
            <label className="field-label" htmlFor="invite-name">
              Your name
            </label>
            <input
              id="invite-name"
              className="input"
              placeholder="Priya Sharma"
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="invite-password">
              Password
            </label>
            <input
              id="invite-password"
              type="password"
              className="input"
              placeholder="At least 8 characters"
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting || !token.trim()}>
            {submitting ? 'Joining project...' : 'Join project'}
          </button>
        </form>

        <div className="auth-footer">
          <span>Already accepted?</span>
          <Link to={isBranded ? `/w/${brandedSlug}/login` : '/login'}>Sign in</Link>
        </div>
      </div>
    </div>
  )
}
