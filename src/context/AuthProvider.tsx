import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { getStoredToken, registerUnauthorizedHandler, setStoredToken } from '../api/client'
import { tenantApi } from '../api/tenant'
import type { AuthResponse, TenantResponse, UserResponse } from '../api/types'
import { AuthContext } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserResponse | null>(null)
  const [tenant, setTenant] = useState<TenantResponse | null>(null)
  const [loading, setLoading] = useState<boolean>(() => Boolean(getStoredToken()))

  const logout = useCallback(() => {
    setStoredToken(null)
    setUser(null)
    setTenant(null)
  }, [])

  const loadSession = useCallback(async () => {
    const [me, ws] = await Promise.all([tenantApi.me(), tenantApi.getTenant()])
    setUser(me)
    setTenant(ws)
  }, [])

  useEffect(() => {
    const unregister = registerUnauthorizedHandler(logout)
    return unregister
  }, [logout])

  useEffect(() => {
    if (!getStoredToken()) {
      return
    }
    let cancelled = false
    Promise.all([tenantApi.me(), tenantApi.getTenant()])
      .then(([me, ws]) => {
        if (!cancelled) {
          setUser(me)
          setTenant(ws)
        }
      })
      .catch(() => {
        if (!cancelled) {
          logout()
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false)
        }
      })
    return () => {
      cancelled = true
    }
  }, [logout])

  const setSession = useCallback(
    async (auth: AuthResponse) => {
      setStoredToken(auth.token)
      await loadSession()
    },
    [loadSession],
  )

  const refreshTenant = useCallback(async () => {
    const ws = await tenantApi.getTenant()
    setTenant(ws)
  }, [])

  return (
    <AuthContext.Provider
      value={{
        user,
        tenant,
        loading,
        isAdmin: user?.role === 'TENANT_ADMIN',
        setSession,
        refreshTenant,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
