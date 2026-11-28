import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute } from '@tanstack/react-router'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { api, getApiErrorMessage } from '@/lib/api/axios'

const emailSchema = z.object({ email: z.string().email('Enter a valid email address.') })
const passwordSchema = z
  .object({
    password: z.string().min(8, 'Use at least 8 characters.'),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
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
  if (action === 'forgot-password') return <ForgotPasswordForm />
  if (action === 'reset-password' || action === 'change-password') {
    return <PasswordActionForm action={action} token={token} />
  }
  return (
    <main className="mx-auto max-w-xl px-5 py-20">
      <PageHeader
        title={action === 'unauthorized' ? 'Unauthorized' : 'Account access error'}
        description="Your account cannot access this page. Contact your administrator if you believe this is a mistake."
      />
    </main>
  )
}

function ForgotPasswordForm() {
  const form = useForm<z.infer<typeof emailSchema>>({ resolver: zodResolver(emailSchema) })

  async function submit(values: z.infer<typeof emailSchema>) {
    try {
      await api.post('/api/v1/auth/forgot-password', values)
      toast.success('If the account exists, password reset instructions will be sent.')
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-12">
      <span className="mb-8 text-xl font-bold text-brand">zippix.trade</span>
      <h1 className="text-2xl font-semibold">Forgot password</h1>
      <p className="mt-2 text-sm text-muted">
        Enter your email and we will send password reset instructions.
      </p>
      <form className="mt-7 space-y-5" onSubmit={(event) => void form.handleSubmit(submit)(event)}>
        <label htmlFor="reset-email" className="block space-y-2 text-sm font-medium">
          Email address
          <Input id="reset-email" type="email" autoComplete="email" {...form.register('email')} />
          {form.formState.errors.email?.message && (
            <span className="text-xs text-red-600">{form.formState.errors.email.message}</span>
          )}
        </label>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Submitting…' : 'Send reset instructions'}
        </Button>
      </form>
    </main>
  )
}

function PasswordActionForm({
  action,
  token,
}: {
  action: 'reset-password' | 'change-password'
  token?: string
}) {
  const form = useForm<z.infer<typeof passwordSchema>>({ resolver: zodResolver(passwordSchema) })

  async function submit(values: z.infer<typeof passwordSchema>) {
    try {
      await api.post(
        action === 'reset-password'
          ? '/api/v1/auth/reset-password'
          : '/api/v1/auth/change-password',
        { ...values, ...(token ? { token } : {}) }
      )
      toast.success('Password updated successfully.')
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-xl flex-col justify-center px-5 py-12">
      <span className="mb-8 text-xl font-bold text-brand">zippix.trade</span>
      <h1 className="text-2xl font-semibold">
        {action === 'reset-password' ? 'Reset password' : 'Change password'}
      </h1>
      <p className="mt-2 text-sm text-muted">Choose a new password for your account.</p>
      <form className="mt-7 space-y-5" onSubmit={(event) => void form.handleSubmit(submit)(event)}>
        <label htmlFor="new-password" className="block space-y-2 text-sm font-medium">
          New password
          <Input
            id="new-password"
            type="password"
            autoComplete="new-password"
            {...form.register('password')}
          />
          {form.formState.errors.password?.message && (
            <span className="text-xs text-red-600">{form.formState.errors.password.message}</span>
          )}
        </label>
        <label htmlFor="confirm-password" className="block space-y-2 text-sm font-medium">
          Confirm password
          <Input
            id="confirm-password"
            type="password"
            autoComplete="new-password"
            {...form.register('confirmPassword')}
          />
          {form.formState.errors.confirmPassword?.message && (
            <span className="text-xs text-red-600">
              {form.formState.errors.confirmPassword.message}
            </span>
          )}
        </label>
        <Button type="submit" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? 'Submitting…' : 'Update password'}
        </Button>
      </form>
    </main>
  )
}
