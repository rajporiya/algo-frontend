import { createFileRoute } from '@tanstack/react-router'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PageHeader } from '@/components/shared/PageHeader'
import { api, getApiErrorMessage } from '@/lib/api/axios'

const emailSchema = z.object({ email: z.string().email('Enter a valid email address.') })
const passwordSchema = z.object({
  password: z.string().min(8, 'Use at least 8 characters.'),
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, {
  path: ['confirmPassword'],
  message: 'Passwords do not match.',
})

export const Route = createFileRoute('/auth/$action')({
  validateSearch: z.object({ token: z.string().optional() }),
  component: AuthActionPage,
})

function AuthActionPage() {
  const { action } = Route.useParams()
  const { token } = Route.useSearch()
  const isEmailAction = action === 'forgot-password'
  const validAction = isEmailAction || action === 'reset-password' || action === 'change-password'
  const form = useForm({
    resolver: zodResolver(isEmailAction ? emailSchema : passwordSchema),
  })

  async function submit(values: Record<string, string>) {
    const endpoint = isEmailAction
      ? '/api/v1/auth/forgot-password'
      : action === 'reset-password'
        ? '/api/v1/auth/reset-password'
        : '/api/v1/auth/change-password'
    try {
      await api.post(endpoint, { ...values, ...(token ? { token } : {}) })
      toast.success('Your request has been submitted.')
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  if (!validAction) {
    return (
      <main className="mx-auto max-w-xl px-5 py-20">
        <PageHeader title={action === 'unauthorized' ? 'Unauthorized' : 'Account access error'} description="Your account cannot access this page. Contact your administrator if you believe this is a mistake." />
      </main>
    )
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-12">
      <span className="mb-8 text-xl font-bold text-brand">zippix.trade</span>
      <h1 className="text-2xl font-semibold">{isEmailAction ? 'Forgot password' : action === 'reset-password' ? 'Reset password' : 'Change password'}</h1>
      <p className="mt-2 text-sm text-muted">{isEmailAction ? 'Enter your email and we will send password reset instructions.' : 'Choose a new password for your account.'}</p>
      <form className="mt-7 space-y-5" onSubmit={(event) => void form.handleSubmit(submit)(event)}>
        {isEmailAction ? (
          <label className="block space-y-2 text-sm font-medium">
            Email address
            <Input type="email" {...form.register('email')} />
            {form.formState.errors.email?.message && <span className="text-xs text-red-600">{String(form.formState.errors.email.message)}</span>}
          </label>
        ) : (
          <>
            <label className="block space-y-2 text-sm font-medium">
              New password
              <Input type="password" autoComplete="new-password" {...form.register('password')} />
              {form.formState.errors.password?.message && <span className="text-xs text-red-600">{String(form.formState.errors.password.message)}</span>}
            </label>
            <label className="block space-y-2 text-sm font-medium">
              Confirm password
              <Input type="password" autoComplete="new-password" {...form.register('confirmPassword')} />
              {form.formState.errors.confirmPassword?.message && <span className="text-xs text-red-600">{String(form.formState.errors.confirmPassword.message)}</span>}
            </label>
          </>
        )}
        <Button type="submit" disabled={form.formState.isSubmitting}>{form.formState.isSubmitting ? 'Submitting…' : 'Continue'}</Button>
      </form>
    </main>
  )
}
