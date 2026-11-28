import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import { AppLayout } from '@/components/layout/AppLayout'
import { useAuthStore } from '@/stores/auth/auth.store'

export const Route = createFileRoute('/super-admin')({
  beforeLoad: async () => {
    await useAuthStore.getState().initialize()
    const user = useAuthStore.getState().user
    if (!user) throw redirect({ href: '/auth/login' })
    if (user.role !== 'super-admin') throw redirect({ href: `/${user.role}/dashboard` })
  },
  component: () => <AppLayout role="super-admin"><Outlet /></AppLayout>,
})
