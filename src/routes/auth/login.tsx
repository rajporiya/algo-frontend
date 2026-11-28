import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { ArrowRight, Eye, EyeOff, TrendingUp } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { getApiErrorMessage } from '@/lib/api/axios'
import { useAuthStore } from '@/stores/auth/auth.store'
import { getRoleDashboardPath, type UserRole } from '@/types/auth'

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address.'),
  password: z.string().min(1, 'Password is required.'),
})

type LoginValues = z.infer<typeof loginSchema>

export const Route = createFileRoute('/auth/login')({
  beforeLoad: async () => {
    await useAuthStore.getState().initialize()
    const user = useAuthStore.getState().user
    if (user) throw redirect({ href: getRoleDashboardPath(user.role) })
  },
  component: LoginPage,
})

function LoginPage() {
  const navigate = useNavigate()
  const signIn = useAuthStore((state) => state.signIn)
  const enterDemo = useAuthStore((state) => state.enterDemo)
  const loading = useAuthStore((state) => state.loading)
  const [visible, setVisible] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)
  const demoEnabled = import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true'
  const [demoRole, setDemoRole] = useState<UserRole>('normal-user')
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  })

  useEffect(() => {
    const initError = useAuthStore.getState().initializationError
    if (initError) setFormError(initError)
  }, [])

  const onSubmit = handleSubmit(async ({ email, password }) => {
    setFormError(null)
    try {
      await signIn(email, password)
      const user = useAuthStore.getState().user
      if (!user) throw new Error('The server did not return an authenticated user.')
      toast.success('Signed in successfully.')
      await navigate({ href: getRoleDashboardPath(user.role) })
    } catch (error) {
      const message = getApiErrorMessage(error)
      setFormError(message)
      toast.error(message)
    }
  })

  function onDemoLogin() {
    try {
      enterDemo(demoRole)
      void navigate({ href: getRoleDashboardPath(demoRole) })
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Demo sign-in is unavailable.')
    }
  }

  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-brand px-12 py-14 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="absolute -right-32 -top-32 size-[520px] rounded-full border border-white/10" />
        <div className="absolute -right-20 -top-20 size-[400px] rounded-full border border-white/10" />
        <div className="relative">
          <span className="text-2xl font-bold tracking-tight">
            zippix<span className="font-normal">.trade</span>
          </span>
        </div>
        <div className="relative max-w-xl">
          <TrendingUp className="mb-6 size-9 text-cyan-200" />
          <h1 className="text-4xl font-semibold leading-tight">Clarity for every market move.</h1>
          <p className="mt-4 max-w-md text-base leading-7 text-white/75">
            One workspace to monitor your strategies, positions, and trading performance.
          </p>
        </div>
        <p className="relative text-xs text-white/60">Secure access to your trading workspace</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-9 lg:hidden">
            <span className="text-xl font-bold text-brand">zippix.trade</span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">Welcome back</h2>
          <p className="mt-2 text-sm text-muted">Sign in to continue to your workspace.</p>
          <form className="mt-8 space-y-5" onSubmit={(event) => void onSubmit(event)}>
            <label htmlFor="login-email" className="block space-y-2 text-sm font-medium">
              Email address
              <Input
                id="login-email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                {...register('email')}
              />
              {errors.email && <span className="text-xs text-red-600">{errors.email.message}</span>}
            </label>
            <label htmlFor="login-password" className="block space-y-2 text-sm font-medium">
              Password
              <span className="relative block">
                <Input
                  id="login-password"
                  type={visible ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your password"
                  className="pr-11"
                  {...register('password')}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted"
                  aria-label={visible ? 'Hide password' : 'Show password'}
                  onClick={() => setVisible((value) => !value)}
                >
                  {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </span>
              {errors.password && (
                <span className="text-xs text-red-600">{errors.password.message}</span>
              )}
            </label>
            {formError && (
              <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {formError}
              </p>
            )}
            <div className="flex justify-end">
              <Link
                to="/auth/$action"
                params={{ action: 'forgot-password' }}
                className="text-sm font-medium text-brand hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign in'} {!loading && <ArrowRight className="size-4" />}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted">
            Need an account?{' '}
            <Link to="/auth/register" className="font-medium text-brand hover:underline">
              Register
            </Link>
          </p>
          {demoEnabled && (
            <div className="mt-8 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-medium text-amber-900">Development demo</p>
              <p className="mt-1 text-xs text-amber-800">
                Demo access is local only and never enabled in production.
              </p>
              <div className="mt-3 flex gap-2">
                <select
                  aria-label="Demo role"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-amber-200 bg-white px-2 text-sm"
                  value={demoRole}
                  onChange={(event) => setDemoRole(event.target.value as UserRole)}
                >
                  <option value="normal-user">Normal User</option>
                  <option value="sub-admin">Sub-Admin</option>
                  <option value="super-admin">Super Admin</option>
                </select>
                <Button type="button" variant="secondary" size="sm" onClick={onDemoLogin}>
                  Enter demo
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>
    </main>
  )
}
