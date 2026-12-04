import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckSquare, FileText, MessageSquare, Users } from 'lucide-react'
import { formatApiError } from '../api/client'
import { projectsApi } from '../api/projects'
import type {
  CommentResponse,
  FileResponse,
  InvitationResponse,
  MemberResponse,
  ProjectResponse,
  TaskResponse,
} from '../api/types'
import { CommentSection } from '../components/CommentSection'
import { FileSection } from '../components/FileSection'
import { InvitePanel } from '../components/InvitePanel'
import { TaskBoard } from '../components/TaskBoard'
import { useAuth } from '../context/authContext'

type TabKey = 'tasks' | 'files' | 'comments' | 'people'

export function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  if (!id) {
    return null
  }
  return <ProjectDetailContent key={id} id={id} />
}

function ProjectDetailContent({ id }: { id: string }) {
  const { user, isAdmin } = useAuth()
  const [tab, setTab] = useState<TabKey>('tasks')
  const [project, setProject] = useState<ProjectResponse | null>(null)
  const [tasks, setTasks] = useState<TaskResponse[]>([])
  const [files, setFiles] = useState<FileResponse[]>([])
  const [comments, setComments] = useState<CommentResponse[]>([])
  const [members, setMembers] = useState<MemberResponse[]>([])
  const [invitations, setInvitations] = useState<InvitationResponse[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const baseCalls = Promise.all([
      projectsApi.get(id),
      projectsApi.listTasks(id),
      projectsApi.listFiles(id),
      projectsApi.listComments(id),
      projectsApi.listMembers(id),
    ])

    const inviteCall = isAdmin ? projectsApi.listInvitations(id) : Promise.resolve([])

    Promise.all([baseCalls, inviteCall])
      .then(([[proj, t, f, c, m], inv]) => {
        if (!active) return
        setProject(proj)
        setTasks(t)
        setFiles(f)
        setComments(c)
        setMembers(m)
        setInvitations(inv)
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
  }, [id, isAdmin])

  if (loading) {
    return (
      <div className="page-loader">
        <div className="spinner" />
        <span>Loading project...</span>
      </div>
    )
  }

  if (error || !project || !id) {
    return (
      <div className="stack-md">
        <Link to="/projects" className="back-link">
          <ArrowLeft size={15} />
          <span>Back to projects</span>
        </Link>
        <div className="alert alert-error">{error ?? 'Project not found'}</div>
      </div>
    )
  }

  return (
    <div className="stack-lg">
      <div>
        <Link to="/projects" className="back-link">
          <ArrowLeft size={15} />
          <span>All projects</span>
        </Link>
        <div className="page-header">
          <div>
            <h1>{project.title}</h1>
            {project.description && <p className="muted">{project.description}</p>}
          </div>
        </div>
      </div>

      <div className="tabs-bar" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'tasks'}
          className={`tab-btn ${tab === 'tasks' ? 'active' : ''}`}
          onClick={() => setTab('tasks')}
        >
          <CheckSquare size={16} />
          <span>Tasks</span>
          <span className="count-pill">{tasks.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'files'}
          className={`tab-btn ${tab === 'files' ? 'active' : ''}`}
          onClick={() => setTab('files')}
        >
          <FileText size={16} />
          <span>Files</span>
          <span className="count-pill">{files.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'comments'}
          className={`tab-btn ${tab === 'comments' ? 'active' : ''}`}
          onClick={() => setTab('comments')}
        >
          <MessageSquare size={16} />
          <span>Comments</span>
          <span className="count-pill">{comments.length}</span>
        </button>

        {isAdmin && (
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'people'}
            className={`tab-btn ${tab === 'people' ? 'active' : ''}`}
            onClick={() => setTab('people')}
          >
            <Users size={16} />
            <span>Clients & Invites</span>
            <span className="count-pill">{members.length}</span>
          </button>
        )}
      </div>

      {tab === 'tasks' && (
        <TaskBoard projectId={id} tasks={tasks} isAdmin={isAdmin} onChange={setTasks} />
      )}

      {tab === 'files' && user && (
        <FileSection
          projectId={id}
          files={files}
          currentUserId={user.id}
          isAdmin={isAdmin}
          onChange={setFiles}
        />
      )}

      {tab === 'comments' && user && (
        <CommentSection
          projectId={id}
          comments={comments}
          currentUserId={user.id}
          isAdmin={isAdmin}
          onChange={setComments}
        />
      )}

      {tab === 'people' && isAdmin && (
        <InvitePanel
          projectId={id}
          members={members}
          invitations={invitations}
          onMembersChange={setMembers}
          onInvitationsChange={setInvitations}
        />
      )}
    </div>
  )
}
