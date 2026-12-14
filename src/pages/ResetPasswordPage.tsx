import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { authApi } from '../api/auth'
import { formatApiError } from '../api/client'
import { ThemeToggle } from '../components/ThemeToggle'

export function ResetPasswordPage() {
  const [params] = useSearchParams()
  const [token, setToken] = useState(params.get('token') ?? '')
  const [newPassword, setNewPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError(null)
    setMessage(null)
    try {
      const res = await authApi.resetPassword({
        token: token.trim(),
        newPassword,
      })
      setMessage(res.message)
      setNewPassword('')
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
          <h1>Choose a new password</h1>
          <p className="muted">Enter a new password of at least 8 characters.</p>
        </div>

        <form className="stack-md" onSubmit={handleSubmit}>
          {error && <div className="alert alert-error">{error}</div>}
          {message && (
            <div className="alert alert-success">
              {message} <Link to="/login">Sign in</Link>
            </div>
          )}

          {!params.get('token') && (
            <div className="field">
              <label className="field-label" htmlFor="rp-token">
                Reset token
              </label>
              <input
                id="rp-token"
                className="input"
                placeholder="Paste reset token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                required
              />
            </div>
          )}

          <div className="field">
            <label className="field-label" htmlFor="rp-password">
              New password
            </label>
            <input
              id="rp-password"
              type="password"
              className="input"
              placeholder="At least 8 characters"
              minLength={8}
              maxLength={72}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              autoFocus
            />
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting || !token.trim()}>
            {submitting ? 'Updating...' : 'Update password'}
          </button>
        </form>

        <div className="auth-footer">
          <Link to="/login">Back to sign in</Link>
        </div>
      </div>
    </div>
  )
}
