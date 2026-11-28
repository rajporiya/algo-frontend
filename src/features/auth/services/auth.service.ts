import { api } from '@/lib/api/axios'
import type { AuthResponse, AuthUser } from '@/types/auth'

export const authService = {
  async login(email: string, password: string): Promise<AuthUser> {
    const { data } = await api.post<AuthResponse>('/api/v1/auth/login', { email, password })
    return data.user
  },
  async currentUser(): Promise<AuthUser> {
    const { data } = await api.get<AuthResponse>('/api/v1/auth/me')
    return data.user
  },
  async logout(): Promise<void> {
    await api.post('/api/v1/auth/logout')
  },
}
