import { createFileRoute } from '@tanstack/react-router'
import { FeaturePage } from '@/features/role-pages/FeaturePage'

export const Route = createFileRoute('/super-admin/$section')({
  component: () => <FeaturePage userRole="super-admin" section={Route.useParams().section} />,
})
