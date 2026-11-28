import { createFileRoute, redirect } from '@tanstack/react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAuthStore } from '@/stores/auth/auth.store'
import { getRoleDashboardPath } from '@/types/auth'

export const Route = createFileRoute('/super-admin')({
  beforeLoad: async () => {
    await useAuthStore.getState().initialize()
    const user = useAuthStore.getState().user
    if (!user) throw redirect({ href: '/auth/login' })
    if (user.role !== 'super-admin') throw redirect({ href: getRoleDashboardPath(user.role) })
  },
  component: () => <AppLayout panelRole="super-admin" />,
})
