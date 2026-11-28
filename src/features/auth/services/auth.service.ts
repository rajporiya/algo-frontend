import { z } from 'zod'
import { api } from '@/lib/api/axios'
import type { AuthUser } from '@/types/auth'

const authUserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: z.enum(['normal-user', 'sub-admin', 'super-admin']),
})

const authResponseSchema = z.object({ user: authUserSchema })

export const authService = {
  async login(email: string, password: string): Promise<AuthUser> {
    const { data } = await api.post<unknown>('/api/v1/auth/login', { email, password })
    return authResponseSchema.parse(data).user
  },
  async currentUser(): Promise<AuthUser> {
    const { data } = await api.get<unknown>('/api/v1/auth/me')
    return authResponseSchema.parse(data).user
  },
  async logout(): Promise<void> {
    await api.post('/api/v1/auth/logout')
  },
}
