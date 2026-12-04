import { useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { formatApiError } from '../api/client'
import { projectsApi } from '../api/projects'
import type { TaskResponse, TaskStatus } from '../api/types'

interface TaskBoardProps {
  projectId: string
  tasks: TaskResponse[]
  isAdmin: boolean
  onChange: (next: TaskResponse[]) => void
}

const COLUMNS: { status: TaskStatus; label: string }[] = [
  { status: 'TODO', label: 'To do' },
  { status: 'IN_PROGRESS', label: 'In progress' },
  { status: 'DONE', label: 'Done' },
]

export function TaskBoard({ projectId, tasks, isAdmin, onChange }: TaskBoardProps) {
  const [title, setTitle] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = title.trim()
    if (!trimmed) return
    setSubmitting(true)
    setError(null)
    try {
      const created = await projectsApi.createTask(projectId, trimmed)
      onChange([...tasks, created])
      setTitle('')
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleStatusChange = async (task: TaskResponse, status: TaskStatus) => {
    if (task.status === status) return
    setBusyId(task.id)
    setError(null)
    try {
      const updated = await projectsApi.updateTask(projectId, task.id, task.title, status)
      onChange(tasks.map((t) => (t.id === task.id ? updated : t)))
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (taskId: string) => {
    setBusyId(taskId)
    setError(null)
    try {
      await projectsApi.deleteTask(projectId, taskId)
      onChange(tasks.filter((t) => t.id !== taskId))
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="stack-md">
      {error && <div className="alert alert-error">{error}</div>}

      {isAdmin && (
        <form className="inline-form" onSubmit={handleCreate}>
          <input
            type="text"
            className="input"
            placeholder="Add a deliverable or task..."
            value={title}
            maxLength={200}
            onChange={(e) => setTitle(e.target.value)}
            disabled={submitting}
          />
          <button type="submit" className="btn btn-primary" disabled={submitting || !title.trim()}>
            <Plus size={16} />
            <span>{submitting ? 'Adding...' : 'Add task'}</span>
          </button>
        </form>
      )}

      <div className="kanban-grid">
        {COLUMNS.map((col) => {
          const items = tasks.filter((t) => t.status === col.status)
          return (
            <div key={col.status} className="kanban-col">
              <div className="kanban-col-head">
                <span className={`status-dot ${col.status.toLowerCase()}`} />
                <h3>{col.label}</h3>
                <span className="count-pill">{items.length}</span>
              </div>

              <div className="kanban-list">
                {items.length === 0 ? (
                  <p className="empty-inline">No tasks</p>
                ) : (
                  items.map((task) => (
                    <div key={task.id} className="task-card">
                      <p className="task-title">{task.title}</p>
                      {isAdmin && (
                        <div className="task-actions">
                          <select
                            aria-label={`Status for ${task.title}`}
                            className="select-sm"
                            value={task.status}
                            disabled={busyId === task.id}
                            onChange={(e) => handleStatusChange(task, e.target.value as TaskStatus)}
                          >
                            {COLUMNS.map((opt) => (
                              <option key={opt.status} value={opt.status}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            className="icon-btn danger"
                            title="Delete task"
                            disabled={busyId === task.id}
                            onClick={() => handleDelete(task.id)}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
