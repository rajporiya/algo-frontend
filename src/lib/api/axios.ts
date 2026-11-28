import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import {
  clearTokenPair,
  getAccessToken,
  getRefreshToken,
  parseTokenPair,
  setTokenPair,
  type TokenPair,
} from './token-storage'

type RetryConfig = InternalAxiosRequestConfig & {
  _authRetry?: boolean
  _authToken?: string
}

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '')

export const api = axios.create({
  baseURL: apiBaseUrl,
  timeout: 15_000,
  withCredentials: false,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const accessToken = getAccessToken()
  const retryConfig = config as RetryConfig
  retryConfig._authToken = accessToken ?? undefined
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`)
  else config.headers.delete('Authorization')
  return config
})

let refreshPromise: Promise<TokenPair> | null = null

function isAuthEndpoint(url: string | undefined) {
  const path = url?.split('?')[0]
  return ['/auth/login', '/auth/register', '/auth/refresh', '/auth/logout'].includes(path ?? '')
}

function refreshTokens(): Promise<TokenPair> {
  if (!refreshPromise) {
    const refreshToken = getRefreshToken()
    if (!refreshToken) return Promise.reject(new Error('No refresh token is available.'))

    refreshPromise = api
      .post<unknown>('/auth/refresh', { refresh_token: refreshToken })
      .then(({ data }) => {
        const tokenPair = parseTokenPair(data)
        setTokenPair(tokenPair)
        return tokenPair
      })
      .finally(() => {
        refreshPromise = null
      })
  }
  return refreshPromise
}

function expireSession() {
  clearTokenPair()
  if (typeof window !== 'undefined') window.dispatchEvent(new Event('auth:expired'))
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryConfig | undefined
    if (error.response?.status !== 401 || !originalRequest || isAuthEndpoint(originalRequest.url)) {
      return Promise.reject(error)
    }

    if (originalRequest._authRetry) {
      expireSession()
      return Promise.reject(error)
    }

    originalRequest._authRetry = true
    try {
      let accessToken = getAccessToken()
      if (!accessToken || accessToken === originalRequest._authToken) {
        await refreshTokens()
        accessToken = getAccessToken()
      }
      if (!accessToken) throw new Error('The refreshed session is unavailable.')
      originalRequest.headers.set('Authorization', `Bearer ${accessToken}`)
      return await api.request(originalRequest)
    } catch (refreshError) {
      expireSession()
      return Promise.reject(refreshError)
    }
  }
)

export function getApiErrorMessage(error: unknown): string {
  if (
    error instanceof Error &&
    [
      'This account is blocked. Contact your administrator.',
      'This account is inactive. Contact your administrator.',
      'Your account does not have a supported application role.',
    ].includes(error.message)
  ) {
    return error.message
  }

  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401)
      return 'Authentication failed. Check your credentials and try again.'
    if (error.response?.status === 403)
      return 'Your account is blocked or you do not have permission.'
    if (error.response?.status === 409) return 'An account with this email already exists.'
    if (error.response?.status === 422)
      return 'Please check the submitted information and try again.'
    if (error.response?.status === 429) return 'Too many requests. Please wait and try again.'
    if (error.response) return 'The request could not be completed. Please try again.'
    return 'Unable to reach the server. Check your connection and try again.'
  }
  return 'An unexpected error occurred. Please try again.'
}
