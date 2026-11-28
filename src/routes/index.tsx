import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/auth/auth.store'
import { getRoleDashboardPath } from '@/types/auth'

export const Route = createFileRoute('/')({
  beforeLoad: async () => {
    await useAuthStore.getState().initialize()
    const user = useAuthStore.getState().user
    if (user) throw redirect({ href: getRoleDashboardPath(user.role) })
    throw redirect({ href: '/auth/login' })
  },
})
