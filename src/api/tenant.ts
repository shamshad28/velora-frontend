import { apiFetch } from './client'
import type { PublicTenantResponse, TenantResponse, UpdateTenantRequest, UserResponse } from './types'

export const tenantApi = {
  me(): Promise<UserResponse> {
    return apiFetch<UserResponse>('/api/users/me')
  },

  listUsers(): Promise<UserResponse[]> {
    return apiFetch<UserResponse[]>('/api/users')
  },

  getPublicTenant(slug: string): Promise<PublicTenantResponse> {
    return apiFetch<PublicTenantResponse>(`/api/tenant/public/${encodeURIComponent(slug.trim().toLowerCase())}`)
  },

  getTenant(): Promise<TenantResponse> {
    return apiFetch<TenantResponse>('/api/tenant')
  },

  updateTenant(payload: UpdateTenantRequest): Promise<TenantResponse> {
    return apiFetch<TenantResponse>('/api/tenant', {
      method: 'PUT',
      body: JSON.stringify(payload),
    })
  },
}
