import { useCallback, useEffect, useState, type ReactNode } from 'react'
import {
  ThemeContext,
  type ResolvedScheme,
  type ThemePreference,
} from './themeContext'

const STORAGE_KEY = 'color-scheme'
const DARK_QUERY = '(prefers-color-scheme: dark)'

function getSystemScheme(): ResolvedScheme {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'light'
  }
  return window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light'
}

function readStoredPreference(): ThemePreference {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored === 'light' || stored === 'dark') {
      return stored
    }
  } catch {
    // Ignore storage access errors in restricted contexts.
  }
  return 'system'
}

function applyMetaColorScheme(preference: ThemePreference) {
  const meta = document.querySelector('meta[name="color-scheme"]')
  if (meta) {
    meta.setAttribute('content', preference === 'system' ? 'light dark' : preference)
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [preference, setPreferenceState] = useState<ThemePreference>(readStoredPreference)
  const [systemScheme, setSystemScheme] = useState<ResolvedScheme>(getSystemScheme)

  const effectiveScheme: ResolvedScheme =
    preference === 'system' ? systemScheme : preference

  useEffect(() => {
    applyMetaColorScheme(preference)
  }, [preference])

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return
    const mq = window.matchMedia(DARK_QUERY)
    const onChange = (e: MediaQueryListEvent) => {
      // Only update the resolved system scheme; never clear a user's stored override.
      setSystemScheme(e.matches ? 'dark' : 'light')
    }
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== null && e.key !== STORAGE_KEY) return
      if (e.newValue === 'light' || e.newValue === 'dark') {
        setPreferenceState(e.newValue)
      } else {
        setPreferenceState('system')
      }
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const setPreference = useCallback((next: ThemePreference) => {
    try {
      if (next === 'system') {
        window.localStorage.removeItem(STORAGE_KEY)
      } else {
        window.localStorage.setItem(STORAGE_KEY, next)
      }
    } catch {
      // Ignore storage write errors in restricted contexts.
    }
    applyMetaColorScheme(next)
    setPreferenceState(next)
  }, [])

  const toggleTheme = useCallback(() => {
    const currentSystem = getSystemScheme()
    const currentEffective: ResolvedScheme =
      preference === 'system' ? currentSystem : preference
    const target: ResolvedScheme = currentEffective === 'dark' ? 'light' : 'dark'
    setPreference(target === currentSystem ? 'system' : target)
  }, [preference, setPreference])

  return (
    <ThemeContext.Provider
      value={{
        preference,
        systemScheme,
        effectiveScheme,
        setPreference,
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  )
}
