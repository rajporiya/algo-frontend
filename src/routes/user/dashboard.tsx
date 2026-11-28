import { createFileRoute } from '@tanstack/react-router'
import { DashboardPage } from '@/features/dashboard/DashboardPage'

export const Route = createFileRoute('/user/dashboard')({
  component: () => <DashboardPage role="normal-user" />,
})
