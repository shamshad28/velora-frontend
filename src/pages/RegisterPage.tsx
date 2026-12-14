import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { authApi } from '../api/auth'
import { formatApiError } from '../api/client'
import { ThemeToggle } from '../components/ThemeToggle'
import { useAuth } from '../context/authContext'

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60)
}

export function RegisterPage() {
  const { user, setSession } = useAuth()
  const navigate = useNavigate()
  const [agencyName, setAgencyName] = useState('')
  const [slug, setSlug] = useState('')
  const [slugEdited, setSlugEdited] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (user) {
    return <Navigate to="/projects" replace />
  }

  const handleAgencyChange = (value: string) => {
    setAgencyName(value)
    if (!slugEdited) {
      setSlug(slugify(value))
    }
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    try {
      const auth = await authApi.register({
        agencyName: agencyName.trim(),
        slug: slug.trim().toLowerCase(),
        name: name.trim(),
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
        <div className="auth-header">
          <div className="auth-brand-row">
            <span className="brand-mark">V</span>
            <ThemeToggle />
          </div>
          <h1>Create your agency portal</h1>
          <p className="muted">Set up a branded client workspace in seconds.</p>
        </div>

        <form className="stack-md" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}

          <div className="field">
            <label className="field-label" htmlFor="reg-agency">
              Agency or studio name
            </label>
            <input
              id="reg-agency"
              className="input"
              placeholder="Acme Design Studio"
              maxLength={150}
              value={agencyName}
              onChange={(e) => handleAgencyChange(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="reg-slug">
              Workspace slug
            </label>
            <input
              id="reg-slug"
              className="input"
              placeholder="acme-design-studio"
              minLength={3}
              maxLength={60}
              pattern="^[a-z0-9]+(-[a-z0-9]+)*$"
              value={slug}
              onChange={(e) => {
                setSlugEdited(true)
                setSlug(e.target.value.toLowerCase())
              }}
              required
            />
            <span className="field-hint">Lowercase letters, numbers, and single hyphens.</span>
          </div>

          <div className="field">
            <label className="field-label" htmlFor="reg-name">
              Your name
            </label>
            <input
              id="reg-name"
              className="input"
              placeholder="Aarav Mehta"
              maxLength={120}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="reg-email">
              Work email
            </label>
            <input
              id="reg-email"
              type="email"
              className="input"
              placeholder="aarav@acme.in"
              maxLength={255}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label className="field-label" htmlFor="reg-password">
              Password
            </label>
            <input
              id="reg-password"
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

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Creating workspace...' : 'Create workspace'}
          </button>
        </form>

        <div className="auth-footer">
          <span>Already have a workspace?</span>
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  )
}
