import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Plus, Trash2, X } from 'lucide-react'
import { formatApiError } from '../api/client'
import { projectsApi } from '../api/projects'
import type { ProjectResponse } from '../api/types'
import { useAuth } from '../context/authContext'

export function ProjectsPage() {
  const { isAdmin } = useAuth()
  const [projects, setProjects] = useState<ProjectResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showCreate, setShowCreate] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    let active = true
    projectsApi
      .list()
      .then((list) => {
        if (active) setProjects(list)
      })
      .catch((err) => {
        if (active) setError(formatApiError(err))
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    setCreating(true)
    setError(null)
    try {
      const created = await projectsApi.create({
        title: trimmed,
        description: description.trim() || null,
      })
      setProjects([created, ...projects])
      setTitle('')
      setDescription('')
      setShowCreate(false)
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setCreating(false)
    }
  }

  const handleDelete = async (project: ProjectResponse) => {
    if (!window.confirm(`Delete "${project.title}" and all its tasks, files, and comments?`)) {
      return
    }
    setError(null)
    try {
      await projectsApi.remove(project.id)
      setProjects(projects.filter((p) => p.id !== project.id))
    } catch (err) {
      setError(formatApiError(err))
    }
  }

  return (
    <div className="stack-lg">
      <div className="page-header">
        <div>
          <h1>Projects</h1>
          <p className="muted">
            {isAdmin
              ? 'Manage client workspaces, tasks, files, and invitations.'
              : 'Projects shared with you by your agency.'}
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setShowCreate((open) => !open)}
          >
            {showCreate ? <X size={16} /> : <Plus size={16} />}
            <span>{showCreate ? 'Cancel' : 'New project'}</span>
          </button>
        )}
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {isAdmin && showCreate && (
        <form className="card stack-md" onSubmit={handleCreate}>
          <h2 className="card-title">Create project</h2>
          <div className="field">
            <label className="field-label" htmlFor="proj-title">
              Project title
            </label>
            <input
              id="proj-title"
              className="input"
              placeholder="Website redesign"
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="proj-desc">
              Description (optional)
            </label>
            <textarea
              id="proj-desc"
              className="textarea"
              rows={2}
              maxLength={5000}
              placeholder="Scope, milestones, or client notes..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="form-footer">
            <button type="submit" className="btn btn-primary" disabled={creating || !title.trim()}>
              {creating ? 'Creating...' : 'Create project'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="page-loader">
          <div className="spinner" />
          <span>Loading projects...</span>
        </div>
      ) : projects.length === 0 ? (
        <div className="empty-card">
          {isAdmin
            ? 'No projects yet. Create your first project to invite a client.'
            : 'You have not been added to any projects yet.'}
        </div>
      ) : (
        <div className="projects-grid">
          {projects.map((project) => (
            <article key={project.id} className="card project-card">
              <Link to={`/projects/${project.id}`} className="project-card-link">
                <h2>{project.title}</h2>
                <p className="project-card-desc">
                  {project.description || 'No description provided.'}
                </p>
              </Link>

              <div className="project-card-foot">
                <span className="tabular">
                  Created {new Date(project.createdAt).toLocaleDateString()}
                </span>
                <div className="row-actions">
                  {isAdmin && (
                    <button
                      type="button"
                      className="icon-btn danger"
                      title="Delete project"
                      onClick={() => handleDelete(project)}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                  <Link to={`/projects/${project.id}`} className="btn btn-ghost btn-sm">
                    <span>Open</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
