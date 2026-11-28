import { z } from 'zod'
import { api } from '@/lib/api/axios'
import {
  clearTokenPair,
  getRefreshToken,
  parseTokenPair,
  setTokenPair,
} from '@/lib/api/token-storage'
import type { AuthUser } from '@/types/auth'

const publicUserSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  email: z.string().email(),
  full_name: z.string(),
  is_active: z.boolean(),
  is_blocked: z.boolean(),
  roles: z.array(z.string()),
})

function toAuthUser(value: unknown): AuthUser {
  const profile = publicUserSchema.parse(value)
  if (profile.is_blocked) throw new Error('This account is blocked. Contact your administrator.')
  if (!profile.is_active) throw new Error('This account is inactive. Contact your administrator.')

  const role = (['super-admin', 'sub-admin', 'normal-user'] as const).find((candidate) =>
    profile.roles.includes(candidate),
  )
  if (!role) throw new Error('Your account does not have a supported application role.')

  return {
    id: profile.id,
    name: profile.full_name,
    email: profile.email,
    role,
    isActive: profile.is_active,
    isBlocked: profile.is_blocked,
  }
}

async function getCurrentUser(): Promise<AuthUser> {
  const { data } = await api.get<unknown>('/auth/me')
  return toAuthUser(data)
}

export const authService = {
  async login(email: string, password: string): Promise<AuthUser> {
    const { data } = await api.post<unknown>('/auth/login', { email, password })
    setTokenPair(parseTokenPair(data))
    try {
      return await getCurrentUser()
    } catch (error) {
      clearTokenPair()
      throw error
    }
  },
  async register(email: string, fullName: string, password: string): Promise<void> {
    const { data } = await api.post<unknown>('/auth/register', {
      email,
      full_name: fullName,
      password,
    })
    publicUserSchema.parse(data)
  },
  async currentUser(): Promise<AuthUser> {
    return getCurrentUser()
  },
  async logout(): Promise<void> {
    const refreshToken = getRefreshToken()
    try {
      if (refreshToken) {
        await api.post('/auth/logout', { refresh_token: refreshToken })
      }
    } finally {
      clearTokenPair()
    }
  },
}
