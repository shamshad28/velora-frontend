import { apiFetch, downloadProtectedFile } from './client'
import type {
  CommentResponse,
  FileResponse,
  InvitationResponse,
  InviteCreatedResponse,
  MemberResponse,
  ProjectRequest,
  ProjectResponse,
  TaskResponse,
  TaskStatus,
} from './types'

export const projectsApi = {
  list(): Promise<ProjectResponse[]> {
    return apiFetch<ProjectResponse[]>('/api/projects')
  },

  get(id: string): Promise<ProjectResponse> {
    return apiFetch<ProjectResponse>(`/api/projects/${id}`)
  },

  create(payload: ProjectRequest): Promise<ProjectResponse> {
    return apiFetch<ProjectResponse>('/api/projects', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  update(id: string, payload: ProjectRequest): Promise<ProjectResponse> {
    return apiFetch<ProjectResponse>(`/api/projects/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },

  remove(id: string): Promise<void> {
    return apiFetch<void>(`/api/projects/${id}`, { method: 'DELETE' })
  },

  listMembers(projectId: string): Promise<MemberResponse[]> {
    return apiFetch<MemberResponse[]>(`/api/projects/${projectId}/members`)
  },

  removeMember(projectId: string, userId: string): Promise<void> {
    return apiFetch<void>(`/api/projects/${projectId}/members/${userId}`, { method: 'DELETE' })
  },

  listInvitations(projectId: string): Promise<InvitationResponse[]> {
    return apiFetch<InvitationResponse[]>(`/api/projects/${projectId}/invitations`)
  },

  createInvitation(projectId: string, email: string): Promise<InviteCreatedResponse> {
    return apiFetch<InviteCreatedResponse>(`/api/projects/${projectId}/invitations`, {
      method: 'POST',
      body: JSON.stringify({ email }),
    })
  },

  listTasks(projectId: string): Promise<TaskResponse[]> {
    return apiFetch<TaskResponse[]>(`/api/projects/${projectId}/tasks`)
  },

  createTask(projectId: string, title: string): Promise<TaskResponse> {
    return apiFetch<TaskResponse>(`/api/projects/${projectId}/tasks`, {
      method: 'POST',
      body: JSON.stringify({ title }),
    })
  },

  updateTask(projectId: string, taskId: string, title: string, status: TaskStatus): Promise<TaskResponse> {
    return apiFetch<TaskResponse>(`/api/projects/${projectId}/tasks/${taskId}`, {
      method: 'PUT',
      body: JSON.stringify({ title, status }),
    })
  },

  deleteTask(projectId: string, taskId: string): Promise<void> {
    return apiFetch<void>(`/api/projects/${projectId}/tasks/${taskId}`, { method: 'DELETE' })
  },

  listFiles(projectId: string): Promise<FileResponse[]> {
    return apiFetch<FileResponse[]>(`/api/projects/${projectId}/files`)
  },

  uploadFile(projectId: string, file: File): Promise<FileResponse> {
    const formData = new FormData()
    formData.append('file', file)
    return apiFetch<FileResponse>(`/api/projects/${projectId}/files`, {
      method: 'POST',
      body: formData,
    })
  },

  downloadFile(projectId: string, fileId: string, filename: string): Promise<void> {
    return downloadProtectedFile(`/api/projects/${projectId}/files/${fileId}/download`, filename)
  },

  deleteFile(projectId: string, fileId: string): Promise<void> {
    return apiFetch<void>(`/api/projects/${projectId}/files/${fileId}`, { method: 'DELETE' })
  },

  listComments(projectId: string): Promise<CommentResponse[]> {
    return apiFetch<CommentResponse[]>(`/api/projects/${projectId}/comments`)
  },

  createComment(projectId: string, body: string): Promise<CommentResponse> {
    return apiFetch<CommentResponse>(`/api/projects/${projectId}/comments`, {
      method: 'POST',
      body: JSON.stringify({ body }),
    })
  },

  deleteComment(projectId: string, commentId: string): Promise<void> {
    return apiFetch<void>(`/api/projects/${projectId}/comments/${commentId}`, { method: 'DELETE' })
  },
}
