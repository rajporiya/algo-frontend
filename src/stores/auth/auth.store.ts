import { create } from 'zustand'
import { authService } from '@/features/auth/services/auth.service'
import { getApiErrorMessage } from '@/lib/api/axios'
import type { AuthUser, UserRole } from '@/types/auth'

interface AuthState {
  user: AuthUser | null
  initialized: boolean
  loading: boolean
  initializationError: string | null
  initialize: () => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  enterDemo: (role: UserRole) => void
  signOut: () => Promise<void>
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  initialized: false,
  loading: false,
  initializationError: null,
  initialize: async () => {
    if (get().initialized || get().loading) return
    set({ loading: true, initializationError: null })
    try {
      const user = await authService.currentUser()
      set({ user, initialized: true })
    } catch (error) {
      set({ user: null, initialized: true, initializationError: getApiErrorMessage(error) })
    } finally {
      set({ loading: false })
    }
  },
  signIn: async (email, password) => {
    set({ loading: true })
    try {
      const user = await authService.login(email, password)
      set({ user, initialized: true })
    } finally {
      set({ loading: false })
    }
  },
  enterDemo: (role) => {
    if (!import.meta.env.DEV || import.meta.env.VITE_DEMO_MODE !== 'true') {
      throw new Error('Demo sign-in is disabled.')
    }
    const names: Record<UserRole, string> = {
      'normal-user': 'Alex Morgan',
      'sub-admin': 'Jordan Lee',
      'super-admin': 'Taylor Chen',
    }
    set({
      user: { id: 'demo-user', name: names[role], email: 'demo@zippix.test', role },
      initialized: true,
    })
  },
  signOut: async () => {
    try {
      if (!get().user?.id.startsWith('demo-')) await authService.logout()
    } finally {
      set({ user: null, initialized: true })
    }
  },
}))
