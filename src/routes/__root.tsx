import { createRootRoute, Link, Outlet, useNavigate } from '@tanstack/react-router'
import { useEffect } from 'react'
import { Toaster } from 'sonner'
import { useAuthStore } from '@/stores/auth/auth.store'

export const Route = createRootRoute({
  notFoundComponent: () => (
    <main className="flex min-h-screen flex-col items-center justify-center bg-page px-5 text-center">
      <p className="text-sm font-semibold uppercase tracking-wide text-brand">404</p>
      <h1 className="mt-2 text-2xl font-semibold">Page not found</h1>
      <p className="mt-2 text-sm text-muted">
        The page you requested does not exist or is unavailable.
      </p>
      <Link to="/" className="mt-5 text-sm font-medium text-brand hover:underline">
        Return to your workspace
      </Link>
    </main>
  ),
  component: RootLayout,
})

function RootLayout() {
  const navigate = useNavigate()

  useEffect(() => {
    function handleExpiredSession() {
      useAuthStore.getState().expire()
      void navigate({ href: '/auth/login', replace: true })
    }
    window.addEventListener('auth:expired', handleExpiredSession)
    return () => window.removeEventListener('auth:expired', handleExpiredSession)
  }, [navigate])

  return (
    <>
      <Outlet />
      <Toaster position="top-right" richColors />
    </>
  )
}
