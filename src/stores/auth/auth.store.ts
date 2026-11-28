import { create } from 'zustand'
import { authService } from '@/features/auth/services/auth.service'
import { getApiErrorMessage } from '@/lib/api/axios'
import { clearTokenPair, getAccessToken } from '@/lib/api/token-storage'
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
  expire: () => void
}

let initializationPromise: Promise<void> | null = null

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  initialized: false,
  loading: false,
  initializationError: null,
  initialize: () => {
    if (get().initialized) return Promise.resolve()
    if (initializationPromise) return initializationPromise
    if (!getAccessToken()) {
      set({ user: null, initialized: true, loading: false, initializationError: null })
      return Promise.resolve()
    }

    set({ loading: true, initializationError: null })
    initializationPromise = authService
      .currentUser()
      .then((user) => {
        set({ user, initialized: true })
      })
      .catch((error: unknown) => {
        clearTokenPair()
        set({
          user: null,
          initialized: true,
          initializationError: getApiErrorMessage(error),
        })
      })
      .finally(() => {
        set({ loading: false })
        initializationPromise = null
      })
    return initializationPromise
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
    clearTokenPair()
    set({
      user: {
        id: 'demo-user',
        name: names[role],
        email: 'demo@zippix.test',
        role,
        isActive: true,
        isBlocked: false,
      },
      initialized: true,
    })
  },
  signOut: async () => {
    try {
      if (!get().user?.id.startsWith('demo-')) await authService.logout()
    } finally {
      clearTokenPair()
      set({ user: null, initialized: true })
    }
  },
  expire: () => {
    clearTokenPair()
    set({ user: null, initialized: true, loading: false })
  },
}))
