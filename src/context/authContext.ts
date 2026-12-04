import { createContext, useContext } from 'react'
import type { AuthResponse, TenantResponse, UserResponse } from '../api/types'

export interface AuthContextValue {
  user: UserResponse | null
  tenant: TenantResponse | null
  loading: boolean
  isAdmin: boolean
  setSession: (auth: AuthResponse) => Promise<void>
  refreshTenant: () => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
