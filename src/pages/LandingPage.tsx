import { Link, Navigate } from 'react-router-dom'
import { Check, FolderKanban, Lock, UploadCloud } from 'lucide-react'
import { ThemeToggle } from '../components/ThemeToggle'
import { useAuth } from '../context/authContext'

export function LandingPage() {
  const { user } = useAuth()

  if (user) {
    return <Navigate to="/projects" replace />
  }

  return (
    <div className="landing-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link to="/" className="brand">
            <span className="brand-mark">V</span>
            <span className="brand-text">
              <strong>Velora</strong>
              <small>Client portal</small>
            </span>
          </Link>

          <div className="topbar-right">
            <ThemeToggle />
            <Link to="/login" className="btn btn-ghost btn-sm">
              Sign in
            </Link>
            <Link to="/register" className="btn btn-primary btn-sm">
              Start free
            </Link>
          </div>
        </div>
      </header>

      <main className="landing-main">
        <section className="hero-section">
          <p className="hero-eyebrow">White-label client portal for agencies & freelancers</p>
          <h1>One branded space for client projects, files, and updates.</h1>
          <p className="hero-sub">
            Replace scattered WhatsApp messages, Drive links, and email chains. Invite each client
            to their own project board with your agency name and logo.
          </p>
          <div className="hero-actions">
            <Link to="/register" className="btn btn-primary">
              Create your workspace
            </Link>
            <Link to="/login" className="btn btn-ghost">
              Sign in to workspace
            </Link>
          </div>
        </section>

        <section className="features-grid">
          <article className="card stack-sm">
            <FolderKanban size={20} className="accent-icon" />
            <h2 className="card-title">Live task board</h2>
            <p className="muted">
              Track deliverables across To do, In progress, and Done so clients never have to ask
              for status updates.
            </p>
          </article>

          <article className="card stack-sm">
            <UploadCloud size={20} className="accent-icon" />
            <h2 className="card-title">Organized project files</h2>
            <p className="muted">
              Share PDFs, briefs, and design assets in one place with authenticated downloads and
              project-level comments.
            </p>
          </article>

          <article className="card stack-sm">
            <Lock size={20} className="accent-icon" />
            <h2 className="card-title">Strict client isolation</h2>
            <p className="muted">
              Invited clients see only the projects assigned to them—never other clients or other
              agencies.
            </p>
          </article>
        </section>

        <section className="pricing-section stack-md">
          <div>
            <h2 className="section-heading">Simple pricing</h2>
            <p className="muted">Start free with your first clients; upgrade when your studio grows.</p>
          </div>

          <div className="two-col-grid">
            <article className="card stack-md">
              <div>
                <h3 className="card-title">Pilot</h3>
                <p className="price-tag">
                  <strong>Rs. 0</strong> <span className="muted">/ month</span>
                </p>
              </div>
              <ul className="check-list">
                <li><Check size={15} /> Up to 3 active client projects</li>
                <li><Check size={15} /> Custom agency name & logo</li>
                <li><Check size={15} /> Tasks, files (20 MB) & comments</li>
              </ul>
              <Link to="/register" className="btn btn-ghost">
                Start free pilot
              </Link>
            </article>

            <article className="card stack-md pricing-featured">
              <div>
                <h3 className="card-title">Studio</h3>
                <p className="price-tag">
                  <strong>Rs. 999</strong> <span className="muted">/ month</span>
                </p>
              </div>
              <ul className="check-list">
                <li><Check size={15} /> Unlimited client projects</li>
                <li><Check size={15} /> Email notifications & S3/R2 storage</li>
                <li><Check size={15} /> Priority onboarding support</li>
              </ul>
              <Link to="/register" className="btn btn-primary">
                Get started
              </Link>
            </article>
          </div>
        </section>
      </main>
    </div>
  )
}
