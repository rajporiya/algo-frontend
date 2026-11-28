import { createFileRoute } from '@tanstack/react-router'
import { DashboardPage } from '@/features/dashboard/DashboardPage'

export const Route = createFileRoute('/sub-admin/dashboard')({
  component: () => <DashboardPage userRole="sub-admin" />,
})
