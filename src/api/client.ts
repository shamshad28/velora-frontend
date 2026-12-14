import type { ApiErrorBody } from './types'

const TOKEN_STORAGE_KEY = 'velora_token'

export class ApiError extends Error {
  status: number
  fieldErrors: Record<string, string> | null

  constructor(status: number, message: string, fieldErrors: Record<string, string> | null = null) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors
  }
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY)
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token)
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
  }
}

type UnauthorizedHandler = () => void
let onUnauthorized: UnauthorizedHandler | null = null

export function registerUnauthorizedHandler(handler: UnauthorizedHandler): () => void {
  onUnauthorized = handler
  return () => {
    if (onUnauthorized === handler) {
      onUnauthorized = null
    }
  }
}

async function parseError(res: Response): Promise<ApiError> {
  try {
    const body = (await res.json()) as Partial<ApiErrorBody>
    return new ApiError(
      body.status ?? res.status,
      body.message ?? `Request failed (${res.status})`,
      body.fieldErrors ?? null,
    )
  } catch {
    const message =
      res.status === 502 || res.status === 504
        ? 'Backend server is unreachable (502 Bad Gateway). Make sure velora-backend is running on port 8080.'
        : res.statusText || `Request failed (${res.status})`
    return new ApiError(res.status, message)
  }
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  const token = getStoredToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const res = await fetch(path, { ...init, headers })

  if (res.status === 401 && token && !path.startsWith('/api/auth/')) {
    onUnauthorized?.()
  }

  if (!res.ok) {
    throw await parseError(res)
  }

  if (res.status === 204) {
    return undefined as T
  }

  return (await res.json()) as T
}

export async function downloadProtectedFile(path: string, filename: string): Promise<void> {
  const headers = new Headers()
  const token = getStoredToken()
  if (token) {
    headers.set('Authorization', `Bearer ${token}`)
  }

  const res = await fetch(path, { headers })
  if (res.status === 401 && token) {
    onUnauthorized?.()
  }
  if (!res.ok) {
    throw await parseError(res)
  }

  const blob = await res.blob()
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

export function formatApiError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.fieldErrors && Object.keys(err.fieldErrors).length > 0) {
      const details = Object.entries(err.fieldErrors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(' · ')
      return `${err.message} (${details})`
    }
    return err.message
  }
  if (err instanceof Error) {
    return err.message
  }
  return 'Something went wrong'
}
