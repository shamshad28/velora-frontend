import { useState } from 'react'
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { FolderKanban, LogOut, Settings } from 'lucide-react'
import { ThemeToggle } from './ThemeToggle'
import { useAuth } from '../context/authContext'

export function Layout() {
  const { user, tenant, isAdmin, logout } = useAuth()
  const navigate = useNavigate()
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null)

  const handleLogout = () => {
    const loginPath = tenant?.slug ? `/w/${tenant.slug}/login` : '/login'
    logout()
    navigate(loginPath)
  }

  const brandName = tenant?.name || 'Velora'
  const brandInitial = brandName.charAt(0).toUpperCase()
  const showLogo = Boolean(tenant?.logoUrl && failedLogoUrl !== tenant.logoUrl)

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="topbar-left">
            <Link to="/projects" className="brand">
              {showLogo && tenant?.logoUrl ? (
                <img
                  src={tenant.logoUrl}
                  alt={brandName}
                  className="brand-logo"
                  onError={() => setFailedLogoUrl(tenant.logoUrl)}
                />
              ) : (
                <span className="brand-mark">{brandInitial}</span>
              )}
              <span className="brand-text">
                <strong>{brandName}</strong>
                {tenant?.slug && <small>/{tenant.slug}</small>}
              </span>
            </Link>

            <nav className="topnav" aria-label="Primary">
              <NavLink to="/projects" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                <FolderKanban size={16} />
                <span>Projects</span>
              </NavLink>
              {isAdmin && (
                <NavLink to="/settings" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                  <Settings size={16} />
                  <span>Workspace</span>
                </NavLink>
              )}
            </nav>
          </div>

          <div className="topbar-right">
            <ThemeToggle />
            {user && (
              <div className="user-chip">
                <span className="user-name">{user.name}</span>
                <span className={`role-badge ${isAdmin ? 'admin' : 'client'}`}>
                  {isAdmin ? 'Admin' : 'Client'}
                </span>
              </div>
            )}
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleLogout}>
              <LogOut size={15} />
              <span>Sign out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="page-main">
        <Outlet />
      </main>
    </div>
  )
}
