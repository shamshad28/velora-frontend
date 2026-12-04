import { apiFetch } from './client'
import type { TenantResponse, UpdateTenantRequest, UserResponse } from './types'

export const tenantApi = {
  me(): Promise<UserResponse> {
    return apiFetch<UserResponse>('/api/users/me')
  },

  listUsers(): Promise<UserResponse[]> {
    return apiFetch<UserResponse[]>('/api/users')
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
