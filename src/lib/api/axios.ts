import axios from 'axios'

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 15_000,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.response?.status === 401) return 'Your session has expired. Please sign in again.'
    if (error.response?.status === 403) return 'You do not have permission to perform this action.'
    if (error.response?.status === 422) return 'Please review the information and try again.'
    if (error.response?.status === 429) return 'Too many requests. Please wait and try again.'
    if (error.response) return 'The request could not be completed. Please try again.'
    return 'Unable to reach the server. Check your connection and try again.'
  }
  return 'An unexpected error occurred. Please try again.'
}
