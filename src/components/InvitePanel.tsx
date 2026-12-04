import { useState, type FormEvent } from 'react'
import { Check, Copy, MailPlus, UserMinus } from 'lucide-react'
import { formatApiError } from '../api/client'
import { projectsApi } from '../api/projects'
import type { InvitationResponse, InviteCreatedResponse, MemberResponse } from '../api/types'

interface InvitePanelProps {
  projectId: string
  members: MemberResponse[]
  invitations: InvitationResponse[]
  onMembersChange: (next: MemberResponse[]) => void
  onInvitationsChange: (next: InvitationResponse[]) => void
}

export function InvitePanel({
  projectId,
  members,
  invitations,
  onMembersChange,
  onInvitationsChange,
}: InvitePanelProps) {
  const [email, setEmail] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [created, setCreated] = useState<InviteCreatedResponse | null>(null)
  const [copied, setCopied] = useState(false)
  const [busyUserId, setBusyUserId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const handleInvite = async (e: FormEvent) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) return
    setSubmitting(true)
    setError(null)
    setCopied(false)
    try {
      const res = await projectsApi.createInvitation(projectId, trimmed)
      setCreated(res)
      onInvitationsChange([
        { id: res.id, email: res.email, expiresAt: res.expiresAt, accepted: false },
        ...invitations,
      ])
      setEmail('')
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleCopy = async () => {
    if (!created) return
    await navigator.clipboard.writeText(created.inviteLink)
    setCopied(true)
  }

  const handleRemoveMember = async (userId: string) => {
    setBusyUserId(userId)
    setError(null)
    try {
      await projectsApi.removeMember(projectId, userId)
      onMembersChange(members.filter((m) => m.userId !== userId))
    } catch (err) {
      setError(formatApiError(err))
    } finally {
      setBusyUserId(null)
    }
  }

  return (
    <section className="stack-lg">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="card stack-md">
        <div>
          <h3 className="card-title">Invite a client</h3>
          <p className="muted">
            Clients only see projects they are invited to. Links expire in 7 days.
          </p>
        </div>

        <form className="inline-form" onSubmit={handleInvite}>
          <input
            type="email"
            className="input"
            placeholder="client@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            disabled={submitting}
          />
          <button type="submit" className="btn btn-primary" disabled={submitting || !email.trim()}>
            <MailPlus size={16} />
            <span>{submitting ? 'Sending...' : 'Send invite'}</span>
          </button>
        </form>

        {created && (
          <div className="invite-link-box">
            <div className="stack-xs">
              <strong>Invite created for {created.email}</strong>
              <code className="invite-url">{created.inviteLink}</code>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={handleCopy}>
              {copied ? <Check size={14} /> : <Copy size={14} />}
              <span>{copied ? 'Copied' : 'Copy link'}</span>
            </button>
          </div>
        )}
      </div>

      <div className="two-col-grid">
        <div className="card stack-sm">
          <h3 className="card-title">Project members ({members.length})</h3>
          {members.length === 0 ? (
            <p className="muted">No clients have joined this project yet.</p>
          ) : (
            <ul className="simple-list">
              {members.map((m) => (
                <li key={m.userId} className="list-row">
                  <div>
                    <div className="list-primary">{m.name}</div>
                    <div className="muted">{m.email}</div>
                  </div>
                  <button
                    type="button"
                    className="icon-btn danger"
                    title="Remove from project"
                    disabled={busyUserId === m.userId}
                    onClick={() => handleRemoveMember(m.userId)}
                  >
                    <UserMinus size={15} />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card stack-sm">
          <h3 className="card-title">Invitations ({invitations.length})</h3>
          {invitations.length === 0 ? (
            <p className="muted">No invitations sent yet.</p>
          ) : (
            <ul className="simple-list">
              {invitations.map((inv) => (
                <li key={inv.id} className="list-row">
                  <div>
                    <div className="list-primary">{inv.email}</div>
                    <div className="muted tabular">
                      Expires {new Date(inv.expiresAt).toLocaleDateString()}
                    </div>
                  </div>
                  <span className={`status-pill ${inv.accepted ? 'done' : 'pending'}`}>
                    {inv.accepted ? 'Accepted' : 'Pending'}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  )
}
