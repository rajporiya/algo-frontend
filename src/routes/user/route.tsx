import { createFileRoute, redirect } from '@tanstack/react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAuthStore } from '@/stores/auth/auth.store'
import { getRoleDashboardPath } from '@/types/auth'

export const Route = createFileRoute('/user')({
  beforeLoad: async () => {
    await useAuthStore.getState().initialize()
    const user = useAuthStore.getState().user
    if (!user) throw redirect({ href: '/auth/login' })
    if (user.role !== 'normal-user') throw redirect({ href: getRoleDashboardPath(user.role) })
  },
  component: () => <AppLayout panelRole="normal-user" />,
})
