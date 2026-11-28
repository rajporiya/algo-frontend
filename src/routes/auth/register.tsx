import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, Link, redirect, useNavigate } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { authService } from '@/features/auth/services/auth.service'
import { getApiErrorMessage } from '@/lib/api/axios'
import { useAuthStore } from '@/stores/auth/auth.store'
import { getRoleDashboardPath } from '@/types/auth'

const registerSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(2, 'Enter at least 2 characters.')
    .max(255, 'Name must be 255 characters or fewer.'),
  email: z.string().email('Enter a valid email address.'),
  password: z
    .string()
    .min(12, 'Password must be at least 12 characters.')
    .max(128, 'Password must be 128 characters or fewer.'),
})

type RegisterValues = z.infer<typeof registerSchema>

export const Route = createFileRoute('/auth/register')({
  beforeLoad: async () => {
    await useAuthStore.getState().initialize()
    const user = useAuthStore.getState().user
    if (user) throw redirect({ href: getRoleDashboardPath(user.role) })
  },
  component: RegisterPage,
})

function RegisterPage() {
  const navigate = useNavigate()
  const [formError, setFormError] = useState<string | null>(null)
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { full_name: '', email: '', password: '' },
  })

  const submit = form.handleSubmit(async (values) => {
    setFormError(null)
    try {
      await authService.register(values.email, values.full_name, values.password)
      toast.success('Account registered. Sign in to continue.')
      await navigate({ href: '/auth/login' })
    } catch (error) {
      const message = getApiErrorMessage(error)
      setFormError(message)
      toast.error(message)
    }
  })

  return (
    <main className="flex min-h-screen items-center justify-center bg-page px-5 py-12">
      <section className="w-full max-w-md rounded-2xl border border-line bg-white p-7 shadow-sm">
        <span className="text-xl font-bold text-brand">zippix.trade</span>
        <h1 className="mt-7 text-2xl font-semibold">Create your account</h1>
        <p className="mt-2 text-sm text-muted">Register to access your trading workspace.</p>
        <form className="mt-7 space-y-5" onSubmit={(event) => void submit(event)}>
          <label htmlFor="register-name" className="block space-y-2 text-sm font-medium">
            Full name
            <Input id="register-name" autoComplete="name" {...form.register('full_name')} />
            {form.formState.errors.full_name?.message && (
              <span className="text-xs text-red-600">
                {form.formState.errors.full_name.message}
              </span>
            )}
          </label>
          <label htmlFor="register-email" className="block space-y-2 text-sm font-medium">
            Email
            <Input
              id="register-email"
              type="email"
              autoComplete="email"
              {...form.register('email')}
            />
            {form.formState.errors.email?.message && (
              <span className="text-xs text-red-600">{form.formState.errors.email.message}</span>
            )}
          </label>
          <label htmlFor="register-password" className="block space-y-2 text-sm font-medium">
            Password
            <Input
              id="register-password"
              type="password"
              autoComplete="new-password"
              {...form.register('password')}
            />
            <span className="block text-xs font-normal text-muted">Use 12–128 characters.</span>
            {form.formState.errors.password?.message && (
              <span className="text-xs text-red-600">{form.formState.errors.password.message}</span>
            )}
          </label>
          {formError && (
            <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {formError}
            </p>
          )}
          <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
            {form.formState.isSubmitting ? 'Creating account…' : 'Register'}
            {!form.formState.isSubmitting && <ArrowRight className="size-4" />}
          </Button>
        </form>
        <p className="mt-6 text-center text-sm text-muted">
          Already registered?{' '}
          <Link to="/auth/login" className="font-medium text-brand hover:underline">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  )
}
