import { createContext, useContext } from 'react'

export type ResolvedScheme = 'light' | 'dark'
export type ThemePreference = 'system' | ResolvedScheme

export interface ThemeContextValue {
  preference: ThemePreference
  systemScheme: ResolvedScheme
  effectiveScheme: ResolvedScheme
  setPreference: (next: ThemePreference) => void
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextValue | null>(null)

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext)
  if (!ctx) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return ctx
}
