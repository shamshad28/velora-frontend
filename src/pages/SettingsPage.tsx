import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { formatApiError } from '../api/client'
import { tenantApi } from '../api/tenant'
import { ThemeSelector } from '../components/ThemeToggle'
import { useAuth } from '../context/authContext'

export function SettingsPage() {
  const { tenant, isAdmin, refreshTenant } = useAuth()
  const [name, setName] = useState(tenant?.name ?? '')
  const [logoUrl, setLogoUrl] = useState(tenant?.logoUrl ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  if (!isAdmin) {
    return <Navigate to="/projects" replace />
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    setSaved(false)
    try {
      await tenantApi.updateTenant({
        name: name.trim(),
        logoUrl: logoUrl.trim() || null,
      })
      await refreshTenant()
      setSaved(true)
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1>Workspace settings</h1>
          <p className="muted">Customize the name and logo clients see across your portal.</p>
        </div>
      </div>

      <form className="card stack-md" style={{ maxWidth: 560 }} onSubmit={handleSubmit}>
        {error && <div className="alert alert-error">{error}</div>}
        {saved && <div className="alert alert-success">Workspace branding saved.</div>}

        <div className="field">
          <label className="field-label" htmlFor="ws-slug">
            Workspace slug
          </label>
          <input id="ws-slug" className="input" value={tenant?.slug ?? ''} disabled />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="ws-name">
            Agency name
          </label>
          <input
            id="ws-name"
            className="input"
            maxLength={150}
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="field">
          <label className="field-label" htmlFor="ws-logo">
            Logo URL (optional)
          </label>
          <input
            id="ws-logo"
            type="url"
            className="input"
            maxLength={500}
            placeholder="https://example.com/logo.png"
            value={logoUrl}
            onChange={(e) => setLogoUrl(e.target.value)}
          />
          <span className="field-hint">Must start with http:// or https://</span>
        </div>

        <div className="form-footer">
          <button type="submit" className="btn btn-primary" disabled={saving || !name.trim()}>
            {saving ? 'Saving...' : 'Save changes'}
          </button>
        </div>
      </form>

      <section className="card stack-md" style={{ maxWidth: 560 }}>
        <div>
          <h2 className="card-title">Appearance</h2>
          <p className="muted">Choose your preferred color mode or match your system setting.</p>
        </div>
        <ThemeSelector />
      </section>
    </div>
  )
}
