import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAuthStore } from '@/stores/auth/auth.store'

export const Route = createFileRoute('/user')({
  beforeLoad: async () => {
    await useAuthStore.getState().initialize()
    const user = useAuthStore.getState().user
    if (!user) throw redirect({ href: '/auth/login' })
    if (user.role !== 'normal-user') throw redirect({ href: `/${user.role}/dashboard` })
  },
  component: () => <AppLayout role="normal-user"><Outlet /></AppLayout>,
})
