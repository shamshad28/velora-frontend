  export type Role = 'TENANT_ADMIN' | 'CLIENT'

export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'DONE'

export interface ApiErrorBody {
  status: number
  message: string
  fieldErrors: Record<string, string> | null
}

export interface AuthResponse {
  token: string
  userId: string
  tenantId: string
  name: string
  role: Role
}

export interface RegisterRequest {
  agencyName: string
  slug: string
  name: string
  email: string
  password: string
}

export interface LoginRequest {
  tenantSlug: string
  email: string
  password: string
}

export interface AcceptInviteRequest {
  token: string
  name: string
  password: string
}

export interface ForgotPasswordRequest {
  tenantSlug: string
  email: string
}

export interface ResetPasswordRequest {
  token: string
  newPassword: string
}

export interface MessageResponse {
  message: string
}

export interface TenantResponse {
  id: string
  name: string
  slug: string
  logoUrl: string | null
}

export interface PublicTenantResponse {
  name: string
  logoUrl: string | null
}

export interface UpdateTenantRequest {
  name: string
  logoUrl: string | null
}

export interface UserResponse {
  id: string
  name: string
  email: string
  role: Role
  createdAt: string
}

export interface ProjectResponse {
  id: string
  title: string
  description: string | null
  createdAt: string
}

export interface ProjectRequest {
  title: string
  description: string | null
}

export interface MemberResponse {
  userId: string
  name: string
  email: string
}

export interface InviteCreatedResponse {
  id: string
  email: string
  expiresAt: string
  inviteLink: string
}

export interface InvitationResponse {
  id: string
  email: string
  expiresAt: string
  accepted: boolean
}

export interface TaskResponse {
  id: string
  projectId: string
  title: string
  status: TaskStatus
  createdAt: string
}

export interface FileResponse {
  id: string
  name: string
  contentType: string
  sizeBytes: number
  uploadedBy: string
  createdAt: string
}

export interface CommentResponse {
  id: string
  authorId: string
  authorName: string
  body: string
  createdAt: string
}
