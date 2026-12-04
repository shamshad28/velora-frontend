import { apiFetch } from './client'
import type {
  AcceptInviteRequest,
  AuthResponse,
  ForgotPasswordRequest,
  LoginRequest,
  MessageResponse,
  RegisterRequest,
  ResetPasswordRequest,
} from './types'

export const authApi = {
  register(payload: RegisterRequest): Promise<AuthResponse> {
    return apiFetch<AuthResponse>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  login(payload: LoginRequest): Promise<AuthResponse> {
    return apiFetch<AuthResponse>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  acceptInvite(payload: AcceptInviteRequest): Promise<AuthResponse> {
    return apiFetch<AuthResponse>('/api/auth/accept-invite', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  forgotPassword(payload: ForgotPasswordRequest): Promise<MessageResponse> {
    return apiFetch<MessageResponse>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },

  resetPassword(payload: ResetPasswordRequest): Promise<MessageResponse> {
    return apiFetch<MessageResponse>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  },
}
