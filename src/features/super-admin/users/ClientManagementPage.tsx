import { zodResolver } from '@hookform/resolvers/zod'
import { format, parseISO } from 'date-fns'
import { Pencil, Plus, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { useAuthStore } from '@/stores/auth/auth.store'
import { type ClientFormValues, type ClientRecord, clientSchema } from './client.schema'

const initialClients: ClientRecord[] = [
  {
    id: 'client-1',
    username: 'harish2',
    email: 'haresh.patel@example.com',
    mobile: '9727740000',
    broker: 'UPSTOX',
    plan: 'Active Plan',
    tradingEnabled: false,
    isActive: true,
    createdBy: 'deepakmehra',
    createdAt: '2026-11-28T09:00:00.000Z',
    serviceEnd: '2026-12-02',
  },
  {
    id: 'client-2',
    username: 'kamnajaiswal',
    email: 'mcapet.jaiswal@example.com',
    mobile: '8176090000',
    broker: 'ANGEL_IP',
    plan: 'Active Plan',
    tradingEnabled: false,
    isActive: true,
    createdBy: 'sawle',
    createdAt: '2026-11-27T09:00:00.000Z',
    serviceEnd: '2026-12-02',
  },
  {
    id: 'client-3',
    username: 'rajkumar',
    email: 'rajkumar73@example.com',
    mobile: '9813050848',
    broker: 'DEMO',
    plan: 'Pro Plan',
    tradingEnabled: true,
    isActive: false,
    createdBy: 'rajeshwari',
    createdAt: '2026-11-26T09:00:00.000Z',
    serviceEnd: '2026-12-01',
  },
]

const defaultValues: ClientFormValues = {
  username: '',
  email: '',
  mobile: '',
  broker: '',
  plan: '',
  tradingEnabled: false,
  isActive: true,
  serviceEnd: '',
}

const brokers = ['UPSTOX', 'ANGEL_IP', 'DHAN_IP', 'ZERODHA', 'DEMO']
const plans = ['Active Plan', 'Basic Plan', 'Pro Plan']

export function ClientManagementPage() {
  const [clients, setClients] = useState(initialClients)
  const [search, setSearch] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const user = useAuthStore((state) => state.user)
  const demoMode = import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true'
  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues,
  })

  const filteredClients = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return clients
    return clients.filter((client) =>
      [client.username, client.email, client.mobile, client.broker, client.plan]
        .join(' ')
        .toLowerCase()
        .includes(query)
    )
  }, [clients, search])

  if (!demoMode) {
    return (
      <>
        <PageHeader title="Clients" description="Manage client accounts." />
        <Card>
          <CardContent>
            <EmptyState
              title="Client management unavailable"
              description="The backend does not provide client-management endpoints yet."
            />
          </CardContent>
        </Card>
      </>
    )
  }

  function openCreateDialog() {
    setEditingId(null)
    form.reset(defaultValues)
    setDialogOpen(true)
  }

  function openEditDialog(client: ClientRecord) {
    setEditingId(client.id)
    form.reset({
      username: client.username,
      email: client.email,
      mobile: client.mobile,
      broker: client.broker,
      plan: client.plan,
      tradingEnabled: client.tradingEnabled,
      isActive: client.isActive,
      serviceEnd: client.serviceEnd,
    })
    setDialogOpen(true)
  }

  const submit = form.handleSubmit((values) => {
    if (editingId) {
      setClients((current) =>
        current.map((client) => (client.id === editingId ? { ...client, ...values } : client))
      )
      toast.success('Client updated in demo data.')
    } else {
      const newClient: ClientRecord = {
        ...values,
        id: crypto.randomUUID(),
        createdBy: user?.name ?? 'Super Admin',
        createdAt: new Date().toISOString(),
      }
      setClients((current) => [newClient, ...current])
      toast.success('Client added to demo data.')
    }
    setDialogOpen(false)
  })

  const errors = form.formState.errors

  return (
    <>
      <PageHeader
        title="Clients"
        description="Create and manage client accounts."
        actions={
          <Button type="button" onClick={openCreateDialog}>
            <Plus className="size-4" />
            Create Account
          </Button>
        }
      />
      <Card>
        <CardContent className="p-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
            <Input
              className="max-w-sm"
              aria-label="Search clients"
              placeholder="Search username, email, mobile or broker"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <Badge tone="warning">Demo data · changes are local only</Badge>
          </div>
          {filteredClients.length ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1560px] border-collapse text-left text-sm">
                <thead className="bg-brand text-xs font-semibold uppercase tracking-wide text-white">
                  <tr>
                    {[
                      'SNo',
                      'Username / Email',
                      'Mobile',
                      'Broker',
                      'Active Plans',
                      'Trading',
                      'Status',
                      'Edit',
                      'Dashboard',
                      'Renew Service',
                      'Created By',
                      'Account Create',
                      'Service End',
                    ].map((column) => (
                      <th key={column} className="whitespace-nowrap px-4 py-3">
                        {column}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {filteredClients.map((client, index) => (
                    <tr key={client.id} className="text-slate-700 hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3">{index + 1}</td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-ink">{client.username}</p>
                        <p className="max-w-56 truncate text-xs text-muted">{client.email}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">{client.mobile}</td>
                      <td className="whitespace-nowrap px-4 py-3">{client.broker}</td>
                      <td className="whitespace-nowrap px-4 py-3">{client.plan}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge tone={client.tradingEnabled ? 'success' : 'danger'}>
                          {client.tradingEnabled ? 'ON' : 'OFF'}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Switch
                          checked={client.isActive}
                          onCheckedChange={(isActive) =>
                            setClients((current) =>
                              current.map((item) =>
                                item.id === client.id ? { ...item, isActive } : item
                              )
                            )
                          }
                          ariaLabel={`${client.isActive ? 'Deactivate' : 'Activate'} ${client.username}`}
                        />
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Button
                          type="button"
                          variant="secondary"
                          size="icon"
                          aria-label={`Edit ${client.username}`}
                          onClick={() => openEditDialog(client)}
                        >
                          <Pencil className="size-4" />
                        </Button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Button type="button" size="sm" variant="secondary" disabled>
                          Dashboard
                        </Button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Button
                          type="button"
                          size="sm"
                          variant="secondary"
                          disabled
                          title="Service renewal requires a backend endpoint"
                        >
                          Renew
                        </Button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">{client.createdBy}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {format(parseISO(client.createdAt), 'dd/MM/yyyy')}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {format(parseISO(client.serviceEnd), 'dd/MM/yyyy')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              title={search ? 'No matching clients' : 'No clients found'}
              description="Try a different search term or create a demo client account."
            />
          )}
        </CardContent>
      </Card>

      {dialogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
          <button
            type="button"
            className="absolute inset-0 bg-slate-950/50"
            aria-label="Close client form"
            onClick={() => setDialogOpen(false)}
          />
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="client-dialog-title"
            className="relative my-auto w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl"
          >
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 id="client-dialog-title" className="text-lg font-semibold">
                  {editingId ? 'Edit client' : 'Create client account'}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Required account details are stored in this local demo only.
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Close client form"
                onClick={() => setDialogOpen(false)}
              >
                <X className="size-4" />
              </Button>
            </div>
            <form className="space-y-5" onSubmit={(event) => void submit(event)}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label htmlFor="client-username" className="space-y-2 text-sm font-medium">
                  Username *
                  <Input
                    id="client-username"
                    autoComplete="username"
                    {...form.register('username')}
                  />
                  {errors.username?.message && (
                    <span className="block text-xs text-red-600">{errors.username.message}</span>
                  )}
                </label>
                <label htmlFor="client-email" className="space-y-2 text-sm font-medium">
                  Email *
                  <Input
                    id="client-email"
                    type="email"
                    autoComplete="email"
                    {...form.register('email')}
                  />
                  {errors.email?.message && (
                    <span className="block text-xs text-red-600">{errors.email.message}</span>
                  )}
                </label>
                <label htmlFor="client-mobile" className="space-y-2 text-sm font-medium">
                  Mobile *
                  <Input
                    id="client-mobile"
                    type="tel"
                    autoComplete="tel"
                    {...form.register('mobile')}
                  />
                  {errors.mobile?.message && (
                    <span className="block text-xs text-red-600">{errors.mobile.message}</span>
                  )}
                </label>
                <label htmlFor="client-broker" className="space-y-2 text-sm font-medium">
                  Broker *
                  <select
                    id="client-broker"
                    className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink"
                    {...form.register('broker')}
                  >
                    <option value="">Select broker</option>
                    {brokers.map((broker) => (
                      <option key={broker} value={broker}>
                        {broker}
                      </option>
                    ))}
                  </select>
                  {errors.broker?.message && (
                    <span className="block text-xs text-red-600">{errors.broker.message}</span>
                  )}
                </label>
                <label htmlFor="client-plan" className="space-y-2 text-sm font-medium">
                  Active plan *
                  <select
                    id="client-plan"
                    className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink"
                    {...form.register('plan')}
                  >
                    <option value="">Select plan</option>
                    {plans.map((plan) => (
                      <option key={plan} value={plan}>
                        {plan}
                      </option>
                    ))}
                  </select>
                  {errors.plan?.message && (
                    <span className="block text-xs text-red-600">{errors.plan.message}</span>
                  )}
                </label>
                <label htmlFor="client-service-end" className="space-y-2 text-sm font-medium">
                  Service end date *
                  <Input id="client-service-end" type="date" {...form.register('serviceEnd')} />
                  {errors.serviceEnd?.message && (
                    <span className="block text-xs text-red-600">{errors.serviceEnd.message}</span>
                  )}
                </label>
              </div>
              <div className="flex flex-wrap gap-8 rounded-lg border border-line p-4">
                <div className="flex items-center gap-3 text-sm font-medium">
                  <span>Trading access</span>
                  <Switch
                    checked={form.watch('tradingEnabled')}
                    onCheckedChange={(checked) =>
                      form.setValue('tradingEnabled', checked, { shouldDirty: true })
                    }
                    ariaLabel="Toggle trading access"
                  />
                </div>
                <div className="flex items-center gap-3 text-sm font-medium">
                  <span>Client active</span>
                  <Switch
                    checked={form.watch('isActive')}
                    onCheckedChange={(checked) =>
                      form.setValue('isActive', checked, { shouldDirty: true })
                    }
                    ariaLabel="Toggle client active status"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Button type="button" variant="secondary" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={form.formState.isSubmitting}>
                  {editingId ? 'Save changes' : 'Create Account'}
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </>
  )
}
