import { format, parseISO } from 'date-fns'
import { Plus, Trash2 } from 'lucide-react'
import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getTradingErrorMessage, tradingService } from './trading.service'
import type { BrokerAccount, BrokerInfo, BrokerMode } from './trading.types'
import { ZERODHA_ACCOUNT_KEY } from './zerodha'

const fieldLabels: Record<string, string> = {
  api_key: 'API key',
  client_code: 'Client code',
  pin: 'PIN',
  totp_secret: 'TOTP secret',
  api_secret: 'API secret',
  client_id: 'Client ID',
  access_token: 'Access token',
}
const secretFields = new Set(['pin', 'totp_secret', 'access_token', 'api_key', 'api_secret'])

function brokerLabel(name: string) {
  return name.replace(/_/g, ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export function BrokerAccountsPage() {
  const [accounts, setAccounts] = useState<BrokerAccount[]>([])
  const [brokers, setBrokers] = useState<BrokerInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [formOpen, setFormOpen] = useState(false)
  const [busyId, setBusyId] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoadError(null)
    try {
      const [accountList, brokerList] = await Promise.all([
        tradingService.listAccounts(),
        tradingService.supportedBrokers(),
      ])
      setAccounts(accountList)
      setBrokers(brokerList)
    } catch (error) {
      setLoadError(getTradingErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  async function zerodhaLogin(account: BrokerAccount) {
    setBusyId(account.id)
    try {
      const url = await tradingService.zerodhaLoginUrl(account.id)
      // Zerodha sends the browser back to our callback page, which needs to know the account.
      try {
        sessionStorage.setItem(ZERODHA_ACCOUNT_KEY, account.id)
      } catch {
        toast.error('Your browser blocked storage, so the Zerodha login cannot finish.')
        return
      }
      window.location.assign(url)
    } catch (error) {
      toast.error(getTradingErrorMessage(error))
    } finally {
      setBusyId(null)
    }
  }

  async function testLogin(account: BrokerAccount) {
    setBusyId(account.id)
    try {
      const result = await tradingService.testLogin(account.id)
      if (result.ok) toast.success(`${brokerLabel(account.broker)}: ${result.message}`)
      else toast.error(result.message)
      await load()
    } catch (error) {
      toast.error(getTradingErrorMessage(error))
    } finally {
      setBusyId(null)
    }
  }

  async function disconnect(account: BrokerAccount) {
    if (
      !window.confirm(`Disconnect ${brokerLabel(account.broker)} account ${account.client_code}?`)
    )
      return
    setBusyId(account.id)
    try {
      await tradingService.deleteAccount(account.id)
      toast.success('Broker account disconnected.')
      await load()
    } catch (error) {
      toast.error(getTradingErrorMessage(error))
    } finally {
      setBusyId(null)
    }
  }

  return (
    <>
      <PageHeader
        title="Broker Management"
        description="Connect your broker accounts. Trades from strategies you follow are placed in these accounts."
        actions={
          <Button type="button" onClick={() => setFormOpen(true)} disabled={brokers.length === 0}>
            <Plus className="size-4" />
            Add broker
          </Button>
        }
      />
      <Card>
        <CardContent className="p-0">
          {loadError ? (
            <EmptyState title="Could not load brokers" description={loadError} />
          ) : loading ? (
            <EmptyState title="Loading" description="Fetching your broker accounts..." />
          ) : accounts.length === 0 ? (
            <EmptyState
              title="No broker connected"
              description="Add a broker account to start receiving trades. Start in paper mode to test safely."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-muted">
                  <tr>
                    {['Broker', 'Client code', 'Mode', 'Status', 'Last login', 'Action'].map(
                      (column) => (
                        <th key={column} className="whitespace-nowrap px-4 py-3">
                          {column}
                        </th>
                      )
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line">
                  {accounts.map((account) => (
                    <tr key={account.id} className="text-slate-700 hover:bg-slate-50">
                      <td className="whitespace-nowrap px-4 py-3 font-medium text-ink">
                        {brokerLabel(account.broker)}
                        {account.label && (
                          <span className="ml-2 text-xs font-normal text-muted">
                            {account.label}
                          </span>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">{account.client_code}</td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <Badge tone={account.mode === 'live' ? 'danger' : 'info'}>
                          {account.mode === 'live' ? 'Live' : 'Paper'}
                        </Badge>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {account.login_required ? (
                          <Badge tone="warning">Login required today</Badge>
                        ) : (
                          <Badge tone={account.status === 'connected' ? 'success' : 'warning'}>
                            {account.status}
                          </Badge>
                        )}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {account.last_login_at
                          ? format(parseISO(account.last_login_at), 'dd/MM/yyyy HH:mm')
                          : '—'}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <div className="flex gap-2">
                          {account.broker === 'zerodha' && account.mode === 'live' && (
                            <Button
                              type="button"
                              size="sm"
                              disabled={busyId === account.id}
                              onClick={() => void zerodhaLogin(account)}
                            >
                              Login to Zerodha
                            </Button>
                          )}
                          <Button
                            type="button"
                            size="sm"
                            variant="secondary"
                            disabled={busyId === account.id}
                            onClick={() => void testLogin(account)}
                          >
                            Test login
                          </Button>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            aria-label={`Disconnect ${account.client_code}`}
                            disabled={busyId === account.id}
                            onClick={() => void disconnect(account)}
                          >
                            <Trash2 className="size-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {formOpen && (
        <ConnectDialog
          brokers={brokers}
          onClose={() => setFormOpen(false)}
          onConnected={async () => {
            setFormOpen(false)
            await load()
          }}
        />
      )}
    </>
  )
}

function ConnectDialog({
  brokers,
  onClose,
  onConnected,
}: {
  brokers: BrokerInfo[]
  onClose: () => void
  onConnected: () => Promise<void>
}) {
  const [broker, setBroker] = useState(brokers[0]?.name ?? '')
  const [clientCode, setClientCode] = useState('')
  const [label, setLabel] = useState('')
  const [mode, setMode] = useState<BrokerMode>('paper')
  const [credentials, setCredentials] = useState<Record<string, string>>({})
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const required = brokers.find((item) => item.name === broker)?.required_credentials ?? []

  async function submit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    if (!clientCode.trim()) {
      setError('Enter your client code.')
      return
    }
    if (mode === 'live') {
      const missing = required.filter((field) => !credentials[field]?.trim())
      if (missing.length) {
        setError(`Fill in: ${missing.map((field) => fieldLabels[field] ?? field).join(', ')}`)
        return
      }
    }
    setSubmitting(true)
    try {
      await tradingService.connectAccount({
        broker,
        client_code: clientCode.trim(),
        label: label.trim() || undefined,
        mode,
        // Paper accounts never talk to a broker, so we do not collect real secrets for them.
        credentials: mode === 'live' ? credentials : {},
      })
      toast.success('Broker account connected.')
      await onConnected()
    } catch (submitError) {
      setError(getTradingErrorMessage(submitError))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto p-4">
      <button
        type="button"
        className="absolute inset-0 bg-slate-950/50"
        aria-label="Close broker form"
        onClick={onClose}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="broker-dialog-title"
        className="relative my-auto w-full max-w-xl rounded-xl bg-white p-6 shadow-xl"
      >
        <h2 id="broker-dialog-title" className="text-lg font-semibold">
          Connect a broker account
        </h2>
        <p className="mt-1 text-sm text-muted">
          Credentials are encrypted on the server and are never shown again.
        </p>
        <form className="mt-5 space-y-4" onSubmit={(event) => void submit(event)}>
          <div className="grid gap-4 sm:grid-cols-2">
            <label htmlFor="broker-name" className="space-y-2 text-sm font-medium">
              Broker
              <select
                id="broker-name"
                className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink"
                value={broker}
                onChange={(event) => {
                  setBroker(event.target.value)
                  setCredentials({})
                }}
              >
                {brokers.map((item) => (
                  <option key={item.name} value={item.name}>
                    {brokerLabel(item.name)}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor="broker-mode" className="space-y-2 text-sm font-medium">
              Mode
              <select
                id="broker-mode"
                className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink"
                value={mode}
                onChange={(event) => setMode(event.target.value as BrokerMode)}
              >
                <option value="paper">Paper (simulated, no real orders)</option>
                <option value="live">Live (real money)</option>
              </select>
            </label>
            <label htmlFor="broker-client-code" className="space-y-2 text-sm font-medium">
              Client code
              <Input
                id="broker-client-code"
                value={clientCode}
                onChange={(event) => setClientCode(event.target.value)}
              />
            </label>
            <label htmlFor="broker-label" className="space-y-2 text-sm font-medium">
              Label (optional)
              <Input
                id="broker-label"
                value={label}
                onChange={(event) => setLabel(event.target.value)}
              />
            </label>
          </div>

          {mode === 'live' && (
            <div className="space-y-4 rounded-lg border border-amber-200 bg-amber-50/50 p-4">
              <p className="text-sm text-amber-800">
                Live orders use real money, and only run once the platform administrator has enabled
                live trading.
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                {required.map((field) => (
                  <label
                    key={field}
                    htmlFor={`cred-${field}`}
                    className="space-y-2 text-sm font-medium"
                  >
                    {fieldLabels[field] ?? field}
                    <Input
                      id={`cred-${field}`}
                      type={secretFields.has(field) ? 'password' : 'text'}
                      autoComplete="off"
                      value={credentials[field] ?? ''}
                      onChange={(event) =>
                        setCredentials((current) => ({ ...current, [field]: event.target.value }))
                      }
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p role="alert" className="text-sm text-red-600">
              {error}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Connecting...' : 'Connect'}
            </Button>
          </div>
        </form>
      </section>
    </div>
  )
}
