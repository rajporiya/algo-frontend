import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { getTradingErrorMessage, tradingService } from './trading.service'
import type { BrokerAccount, Strategy, Subscription } from './trading.types'

function accountName(account: BrokerAccount) {
  return `${account.broker.replace(/_/g, ' ')} · ${account.client_code} (${account.mode})`
}

export function StrategiesPage() {
  const [strategies, setStrategies] = useState<Strategy[]>([])
  const [accounts, setAccounts] = useState<BrokerAccount[]>([])
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoadError(null)
    try {
      const [strategyList, accountList, subscriptionList] = await Promise.all([
        tradingService.listStrategies(),
        tradingService.listAccounts(),
        tradingService.mySubscriptions(),
      ])
      setStrategies(strategyList)
      setAccounts(accountList)
      setSubscriptions(subscriptionList)
    } catch (error) {
      setLoadError(getTradingErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  return (
    <>
      <PageHeader
        title="Assets & Strategies"
        description="Follow a strategy with one of your broker accounts. Its trades are copied to that account automatically."
      />
      {loadError ? (
        <Card>
          <EmptyState title="Could not load strategies" description={loadError} />
        </Card>
      ) : loading ? (
        <Card>
          <EmptyState title="Loading" description="Fetching strategies..." />
        </Card>
      ) : strategies.length === 0 ? (
        <Card>
          <EmptyState
            title="No strategies available"
            description="Your administrator has not published any strategy yet."
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {accounts.length === 0 && (
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              Connect a broker account on the Brokers page before following a strategy.
            </p>
          )}
          {strategies.map((strategy) => (
            <StrategyCard
              key={strategy.id}
              strategy={strategy}
              accounts={accounts}
              subscriptions={subscriptions.filter((item) => item.strategy_id === strategy.id)}
              onChanged={load}
            />
          ))}
        </div>
      )}
    </>
  )
}

function StrategyCard({
  strategy,
  accounts,
  subscriptions,
  onChanged,
}: {
  strategy: Strategy
  accounts: BrokerAccount[]
  subscriptions: Subscription[]
  onChanged: () => Promise<void>
}) {
  const followedIds = new Set(subscriptions.map((item) => item.broker_account_id))
  const available = accounts.filter((account) => !followedIds.has(account.id))
  const [accountId, setAccountId] = useState('')
  const [multiplier, setMultiplier] = useState('1')
  const [maxQuantity, setMaxQuantity] = useState('')
  const [busy, setBusy] = useState(false)
  const selected = available.find((account) => account.id === accountId) ?? available[0]

  async function follow() {
    const value = Number(multiplier)
    if (!selected) return
    if (!Number.isFinite(value) || value <= 0 || value > 1000) {
      toast.error('Quantity multiplier must be between 0.01 and 1000.')
      return
    }
    const cap = maxQuantity.trim() ? Number(maxQuantity) : undefined
    if (cap !== undefined && (!Number.isInteger(cap) || cap < 1)) {
      toast.error('Maximum quantity must be a whole number of 1 or more.')
      return
    }
    setBusy(true)
    try {
      await tradingService.subscribe(strategy.id, {
        broker_account_id: selected.id,
        quantity_multiplier: value,
        max_quantity: cap,
      })
      toast.success(`Now following ${strategy.name}.`)
      await onChanged()
    } catch (error) {
      toast.error(getTradingErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  async function unfollow(brokerAccountId: string) {
    setBusy(true)
    try {
      await tradingService.unsubscribe(strategy.id, brokerAccountId)
      toast.success('Stopped following.')
      await onChanged()
    } catch (error) {
      toast.error(getTradingErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="font-semibold text-ink">{strategy.name}</h2>
            {strategy.description && (
              <p className="mt-1 text-sm text-muted">{strategy.description}</p>
            )}
          </div>
          <Badge tone={subscriptions.length ? 'success' : 'neutral'}>
            {subscriptions.length ? `Following with ${subscriptions.length}` : 'Not following'}
          </Badge>
        </div>

        {subscriptions.length > 0 && (
          <ul className="divide-y divide-line rounded-lg border border-line text-sm">
            {subscriptions.map((subscription) => {
              const account = accounts.find((item) => item.id === subscription.broker_account_id)
              return (
                <li
                  key={subscription.id}
                  className="flex flex-wrap items-center justify-between gap-2 p-3"
                >
                  <span>
                    {account ? accountName(account) : 'Broker account'} ·{' '}
                    {Number(subscription.quantity_multiplier)}× size
                    {subscription.max_quantity ? ` · max ${subscription.max_quantity}` : ''}
                  </span>
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    disabled={busy}
                    onClick={() => void unfollow(subscription.broker_account_id)}
                  >
                    Stop
                  </Button>
                </li>
              )
            })}
          </ul>
        )}

        {available.length > 0 && (
          <div className="flex flex-wrap items-end gap-3">
            <label htmlFor={`acc-${strategy.id}`} className="space-y-1 text-xs font-medium">
              Broker account
              <select
                id={`acc-${strategy.id}`}
                className="block h-10 rounded-lg border border-line bg-white px-3 text-sm text-ink"
                value={selected?.id ?? ''}
                onChange={(event) => setAccountId(event.target.value)}
              >
                {available.map((account) => (
                  <option key={account.id} value={account.id}>
                    {accountName(account)}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor={`mult-${strategy.id}`} className="space-y-1 text-xs font-medium">
              Size multiplier
              <Input
                id={`mult-${strategy.id}`}
                className="w-28"
                inputMode="decimal"
                value={multiplier}
                onChange={(event) => setMultiplier(event.target.value)}
              />
            </label>
            <label htmlFor={`max-${strategy.id}`} className="space-y-1 text-xs font-medium">
              Max quantity
              <Input
                id={`max-${strategy.id}`}
                className="w-28"
                inputMode="numeric"
                placeholder="No limit"
                value={maxQuantity}
                onChange={(event) => setMaxQuantity(event.target.value)}
              />
            </label>
            <Button type="button" disabled={busy} onClick={() => void follow()}>
              Follow
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
