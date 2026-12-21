import { useEffect, useState } from 'react'
import { tenantApi } from './tenant'
import type { PublicTenantResponse } from './types'

const DEFAULT_BRANDING: PublicTenantResponse = {
  name: 'Velora',
  logoUrl: null,
}

export function usePublicTenant(tenantSlug?: string): PublicTenantResponse {
  const normalized = tenantSlug?.trim().toLowerCase() ?? ''
  const [loaded, setLoaded] = useState<{ slug: string; data: PublicTenantResponse } | null>(null)

  useEffect(() => {
    if (!normalized) return
    let active = true
    tenantApi
      .getPublicTenant(normalized)
      .then((data) => {
        if (active) {
          setLoaded({ slug: normalized, data })
        }
      })
      .catch(() => {
        if (active) {
          setLoaded({ slug: normalized, data: DEFAULT_BRANDING })
        }
      })
    return () => {
      active = false
    }
  }, [normalized])

  if (!normalized || loaded?.slug !== normalized) {
    return DEFAULT_BRANDING
  }
  return loaded.data
}

