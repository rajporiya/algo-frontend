import { createFileRoute } from '@tanstack/react-router'
import { FeaturePage } from '@/features/role-pages/FeaturePage'

export const Route = createFileRoute('/user/$section')({
  component: () => <FeaturePage userRole="normal-user" section={Route.useParams().section} />,
})
