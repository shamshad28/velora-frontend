import { useState, type FormEvent } from 'react'
import { Send, Trash2 } from 'lucide-react'
import { formatApiError } from '../api/client'
import { projectsApi } from '../api/projects'
import type { CommentResponse } from '../api/types'

interface CommentSectionProps {
  projectId: string
  comments: CommentResponse[]
  currentUserId: string
  isAdmin: boolean
  onChange: (next: CommentResponse[]) => void
}

export function CommentSection({
  projectId,
  comments,
  currentUserId,
  isAdmin,
  onChange,
}: CommentSectionProps) {
  const [body, setBody] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = body.trim()
    if (!trimmed) return
    setSubmitting(true)
    setError(null)
    try {
      const created = await projectsApi.createComment(projectId, trimmed)
      onChange([...comments, created])
      setBody('')
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (commentId: string) => {
    setBusyId(commentId)
    setError(null)
    try {
      await projectsApi.deleteComment(projectId, commentId)
      onChange(comments.filter((c) => c.id !== commentId))
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <section className="stack-md">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="stack-sm">
        {comments.length === 0 ? (
          <div className="empty-card">No updates yet. Post the first update below.</div>
        ) : (
          comments.map((comment) => {
            const canDelete = isAdmin || comment.authorId === currentUserId
            return (
              <article key={comment.id} className="card comment-card">
                <div className="comment-head">
                  <div>
                    <strong>{comment.authorName}</strong>
                    <span className="muted dot-sep">
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {canDelete && (
                    <button
                      type="button"
                      className="icon-btn danger"
                      title="Delete comment"
                      disabled={busyId === comment.id}
                      onClick={() => handleDelete(comment.id)}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <p className="comment-body">{comment.body}</p>
              </article>
            )
          })
        )}
      </div>

      <form className="card stack-sm" onSubmit={handleSubmit}>
        <label className="field-label" htmlFor="comment-body">
          Post a comment or status update
        </label>
        <textarea
          id="comment-body"
          className="textarea"
          rows={3}
          maxLength={5000}
          placeholder="Share progress, feedback, or next steps..."
          value={body}
          onChange={(e) => setBody(e.target.value)}
          disabled={submitting}
        />
        <div className="form-footer">
          <button type="submit" className="btn btn-primary" disabled={submitting || !body.trim()}>
            <Send size={15} />
            <span>{submitting ? 'Posting...' : 'Post comment'}</span>
          </button>
        </div>
      </form>
    </section>
  )
}
