import { createFileRoute } from '@tanstack/react-router'
import { FeaturePage } from '@/features/role-pages/FeaturePage'

export const Route = createFileRoute('/sub-admin/$section')({
  component: () => <FeaturePage userRole="sub-admin" section={Route.useParams().section} />,
})
