import { createFileRoute, redirect } from '@tanstack/react-router'
import { useAuthStore } from '@/stores/auth/auth.store'

export const Route = createFileRoute('/')({
  beforeLoad: async () => {
    await useAuthStore.getState().initialize()
    const user = useAuthStore.getState().user
    if (user) throw redirect({ href: `/${user.role}/dashboard` })
    throw redirect({ href: '/auth/login' })
  },
})
