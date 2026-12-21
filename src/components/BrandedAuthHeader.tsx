import { useState } from 'react'
import type { PublicTenantResponse } from '../api/types'
import { ThemeToggle } from './ThemeToggle'

interface BrandedAuthHeaderProps {
  branding: PublicTenantResponse
  branded?: boolean
  title: string
  subtitle: string
}

export function BrandedAuthHeader({ branding, branded = false, title, subtitle }: BrandedAuthHeaderProps) {
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null)
  const brandName = branding.name || 'Velora'
  const brandInitial = brandName.charAt(0).toUpperCase()
  const showLogo = Boolean(branding.logoUrl && failedLogoUrl !== branding.logoUrl)

  return (
    <div className="auth-header">
      <div className="auth-brand-row">
        <div className="brand">
          {showLogo && branding.logoUrl ? (
            <img
              src={branding.logoUrl}
              alt={brandName}
              className="brand-logo"
              onError={() => setFailedLogoUrl(branding.logoUrl)}
            />
          ) : (
            <span className="brand-mark">{brandInitial}</span>
          )}
          {branded && (
            <span className="brand-text">
              <strong>{brandName}</strong>
            </span>
          )}
        </div>
        <ThemeToggle />
      </div>
      <h1>{title}</h1>
      <p className="muted">{subtitle}</p>
    </div>
  )
}

