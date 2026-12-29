export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000'

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

export function getAuthToken(): string | null {
  const token = localStorage.getItem('access_token')
  if (!token || token === 'guest-token' || token === 'demo-login-token') {
    return null
  }
  return token
}

export async function apiFetch<T>(
  path: string,
  options: {
    params?: Record<string, string | number | undefined | null>
    method?: string
    body?: unknown
    requireAuth?: boolean
  } = {},
): Promise<T> {
  const { params = {}, method = 'GET', body, requireAuth = true } = options
  const url = new URL(`${API_BASE_URL}${path}`)

  if (requireAuth) {
    const token = getAuthToken()
    if (!token) {
      throw new ApiError(
        'Please sign in with a registered account to view live analytics.',
        401,
      )
    }
    url.searchParams.set('token', token)
  }

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value))
    }
  }

  let response: Response
  try {
    response = await fetch(url.toString(), {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    const isRemoteSite =
      typeof window !== 'undefined' &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1'
    const isLocalApi =
      API_BASE_URL.includes('127.0.0.1') || API_BASE_URL.includes('localhost')

    if (isRemoteSite && isLocalApi) {
      throw new ApiError(
        'Live backend API URL is not configured for this site yet (VITE_API_BASE_URL is missing).',
        0,
      )
    }

    throw new ApiError(
      `Cannot reach the backend server (${API_BASE_URL}). Make sure FastAPI (uvicorn) is running.`,
      0,
    )
  }

  let data: unknown
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const errObj = data as { detail?: string; message?: string } | null
    const message =
      errObj?.detail || errObj?.message || `Request failed (${response.status})`
    throw new ApiError(message, response.status)
  }

  return data as T
}
