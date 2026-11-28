import { createFileRoute, Link } from '@tanstack/react-router'
import { PageHeader } from '@/components/shared/PageHeader'

const unavailableActions: Record<string, { title: string; description: string }> = {
  'forgot-password': {
    title: 'Password recovery unavailable',
    description:
      'Password recovery is not available from the backend yet. Contact your administrator for help.',
  },
  'reset-password': {
    title: 'Password reset unavailable',
    description:
      'Password reset is not available from the backend yet. Contact your administrator for help.',
  },
  'change-password': {
    title: 'Password change unavailable',
    description:
      'Password changes are not available from the backend yet. Contact your administrator for help.',
  },
  unauthorized: {
    title: 'Unauthorized',
    description: 'Your account does not have permission to access this page.',
  },
  'access-error': {
    title: 'Account access error',
    description:
      'Your account cannot access this page. Contact your administrator if you believe this is a mistake.',
  },
}

export const Route = createFileRoute('/auth/$action')({
  component: AuthActionPage,
})

function AuthActionPage() {
  const { action } = Route.useParams()
  const content = unavailableActions[action] ?? {
    title: 'Page unavailable',
    description: 'The requested account action is not available.',
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-12">
      <span className="mb-8 text-xl font-bold text-brand">zippix.trade</span>
      <PageHeader title={content.title} description={content.description} />
      <Link
        to="/auth/login"
        className="inline-flex h-10 w-fit items-center rounded-lg bg-brand px-4 text-sm font-medium text-white hover:bg-brand/90"
      >
        Return to sign in
      </Link>
    </main>
  )
}
