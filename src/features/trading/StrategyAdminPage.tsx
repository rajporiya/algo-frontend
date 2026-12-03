import { type FormEvent, useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { getTradingErrorMessage, tradingService } from './trading.service'
import type { Signal, SignalInput, Strategy } from './trading.types'

const selectClass = 'h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink'

const orderTone = {
  placed: 'success',
  failed: 'danger',
  skipped: 'neutral',
  pending: 'warning',
} as const

export function StrategyAdminPage() {
  const [strategies, setStrategies] = useState<Strategy[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState('')
  const [lastSignal, setLastSignal] = useState<Signal | null>(null)

  const load = useCallback(async () => {
    setLoadError(null)
    try {
      setStrategies(await tradingService.listAllStrategies())
    } catch (error) {
      setLoadError(getTradingErrorMessage(error))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const selected = strategies.find((item) => item.id === selectedId) ?? strategies[0]

  async function toggle(strategy: Strategy, isActive: boolean) {
    try {
      await tradingService.setStrategyActive(strategy.id, isActive)
      toast.success(isActive ? `${strategy.name} is on.` : `${strategy.name} is switched off.`)
      await load()
    } catch (error) {
      toast.error(getTradingErrorMessage(error))
    }
  }

  return (
    <>
      <PageHeader
        title="Strategies & Signals"
        description="Create strategies and send a trade that is copied to every client following it."
      />
      <div className="space-y-5">
        <CreateStrategy onCreated={load} />

        <Card>
          <CardContent className="p-0">
            {loadError ? (
              <EmptyState title="Could not load strategies" description={loadError} />
            ) : loading ? (
              <EmptyState title="Loading" description="Fetching strategies..." />
            ) : strategies.length === 0 ? (
              <EmptyState
                title="No strategies yet"
                description="Create your first strategy above."
              />
            ) : (
              <ul className="divide-y divide-line text-sm">
                {strategies.map((strategy) => (
                  <li
                    key={strategy.id}
                    className="flex flex-wrap items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <p className="font-medium text-ink">{strategy.name}</p>
                      {strategy.description && (
                        <p className="text-xs text-muted">{strategy.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge tone={strategy.is_active ? 'success' : 'danger'}>
                        {strategy.is_active ? 'Running' : 'Switched off'}
                      </Badge>
                      <Switch
                        checked={strategy.is_active}
                        onCheckedChange={(checked) => void toggle(strategy, checked)}
                        ariaLabel={`${strategy.is_active ? 'Switch off' : 'Switch on'} ${strategy.name}`}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        {selected?.is_active && (
          <SendSignal
            strategies={strategies.filter((item) => item.is_active)}
            selectedId={selected.id}
            onSelect={setSelectedId}
            onSent={setLastSignal}
          />
        )}
        {lastSignal && <SignalResult signal={lastSignal} />}
      </div>
    </>
  )
}

function CreateStrategy({ onCreated }: { onCreated: () => Promise<void> }) {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    if (!name.trim()) return
    setBusy(true)
    try {
      await tradingService.createStrategy({
        name: name.trim(),
        description: description.trim() || undefined,
      })
      toast.success('Strategy created.')
      setName('')
      setDescription('')
      await onCreated()
    } catch (error) {
      toast.error(getTradingErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardContent>
        <form className="flex flex-wrap items-end gap-3" onSubmit={(event) => void submit(event)}>
          <label htmlFor="strategy-name" className="space-y-1 text-xs font-medium">
            Strategy name
            <Input
              id="strategy-name"
              className="w-60"
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label htmlFor="strategy-description" className="flex-1 space-y-1 text-xs font-medium">
            Description (optional)
            <Input
              id="strategy-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
          <Button type="submit" disabled={busy || !name.trim()}>
            Create strategy
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function SendSignal({
  strategies,
  selectedId,
  onSelect,
  onSent,
}: {
  strategies: Strategy[]
  selectedId: string
  onSelect: (id: string) => void
  onSent: (signal: Signal) => void
}) {
  const [symbol, setSymbol] = useState('')
  const [exchange, setExchange] = useState<SignalInput['exchange']>('NSE')
  const [side, setSide] = useState<SignalInput['side']>('BUY')
  const [quantity, setQuantity] = useState('')
  const [orderType, setOrderType] = useState<SignalInput['order_type']>('MARKET')
  const [productType, setProductType] = useState<SignalInput['product_type']>('INTRADAY')
  const [price, setPrice] = useState('')
  const [angelToken, setAngelToken] = useState('')
  const [dhanId, setDhanId] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    const qty = Number(quantity)
    if (!symbol.trim() || !Number.isInteger(qty) || qty < 1) {
      toast.error('Enter a symbol and a whole quantity of 1 or more.')
      return
    }
    if (orderType === 'LIMIT' && !(Number(price) > 0)) {
      toast.error('A LIMIT order needs a price.')
      return
    }
    const strategy = strategies.find((item) => item.id === selectedId)
    if (
      !window.confirm(
        `Send ${side} ${qty} ${symbol.trim().toUpperCase()} to ALL clients following "${strategy?.name}"?`
      )
    )
      return

    const instrument_ids: Record<string, string> = {}
    if (angelToken.trim()) instrument_ids.angel_one = angelToken.trim()
    if (dhanId.trim()) instrument_ids.dhan = dhanId.trim()

    setBusy(true)
    try {
      const signal = await tradingService.publishSignal(selectedId, {
        symbol: symbol.trim().toUpperCase(),
        exchange,
        side,
        quantity: qty,
        order_type: orderType,
        product_type: productType,
        price: orderType === 'LIMIT' ? Number(price) : undefined,
        instrument_ids,
        // A fresh key per submit, so a network retry of this same request never doubles the trade.
        idempotency_key: crypto.randomUUID(),
      })
      onSent(signal)
      toast.success(`Signal sent to ${signal.orders.length} client account(s).`)
    } catch (error) {
      toast.error(getTradingErrorMessage(error))
    } finally {
      setBusy(false)
    }
  }

  return (
    <Card>
      <CardContent>
        <h2 className="mb-4 font-semibold text-ink">Send a trade to all followers</h2>
        <form className="space-y-4" onSubmit={(event) => void submit(event)}>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label htmlFor="sig-strategy" className="space-y-1 text-xs font-medium">
              Strategy
              <select
                id="sig-strategy"
                className={selectClass}
                value={selectedId}
                onChange={(event) => onSelect(event.target.value)}
              >
                {strategies.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label htmlFor="sig-symbol" className="space-y-1 text-xs font-medium">
              Symbol (e.g. SBIN-EQ)
              <Input
                id="sig-symbol"
                value={symbol}
                onChange={(event) => setSymbol(event.target.value)}
              />
            </label>
            <label htmlFor="sig-exchange" className="space-y-1 text-xs font-medium">
              Exchange
              <select
                id="sig-exchange"
                className={selectClass}
                value={exchange}
                onChange={(event) => setExchange(event.target.value as SignalInput['exchange'])}
              >
                {['NSE', 'BSE', 'NFO', 'MCX'].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label htmlFor="sig-side" className="space-y-1 text-xs font-medium">
              Side
              <select
                id="sig-side"
                className={selectClass}
                value={side}
                onChange={(event) => setSide(event.target.value as SignalInput['side'])}
              >
                <option>BUY</option>
                <option>SELL</option>
              </select>
            </label>
            <label htmlFor="sig-qty" className="space-y-1 text-xs font-medium">
              Base quantity
              <Input
                id="sig-qty"
                inputMode="numeric"
                value={quantity}
                onChange={(event) => setQuantity(event.target.value)}
              />
            </label>
            <label htmlFor="sig-type" className="space-y-1 text-xs font-medium">
              Order type
              <select
                id="sig-type"
                className={selectClass}
                value={orderType}
                onChange={(event) => setOrderType(event.target.value as SignalInput['order_type'])}
              >
                <option>MARKET</option>
                <option>LIMIT</option>
              </select>
            </label>
            <label htmlFor="sig-price" className="space-y-1 text-xs font-medium">
              Limit price
              <Input
                id="sig-price"
                inputMode="decimal"
                disabled={orderType !== 'LIMIT'}
                value={price}
                onChange={(event) => setPrice(event.target.value)}
              />
            </label>
            <label htmlFor="sig-product" className="space-y-1 text-xs font-medium">
              Product
              <select
                id="sig-product"
                className={selectClass}
                value={productType}
                onChange={(event) =>
                  setProductType(event.target.value as SignalInput['product_type'])
                }
              >
                <option>INTRADAY</option>
                <option>DELIVERY</option>
              </select>
            </label>
            <label htmlFor="sig-angel" className="space-y-1 text-xs font-medium">
              Angel One symbol token
              <Input
                id="sig-angel"
                value={angelToken}
                onChange={(event) => setAngelToken(event.target.value)}
              />
            </label>
            <label htmlFor="sig-dhan" className="space-y-1 text-xs font-medium">
              Dhan security ID
              <Input
                id="sig-dhan"
                value={dhanId}
                onChange={(event) => setDhanId(event.target.value)}
              />
            </label>
          </div>
          <p className="text-xs text-muted">
            Each client's quantity is the base quantity × their own multiplier. Brokers need their
            own instrument ID, so fill in the one for each broker your clients use.
          </p>
          <Button type="submit" disabled={busy}>
            {busy ? 'Sending...' : 'Send to all followers'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}

function SignalResult({ signal }: { signal: Signal }) {
  return (
    <Card>
      <CardContent className="p-0">
        <div className="border-b border-line p-4 text-sm">
          <span className="font-semibold text-ink">
            {signal.side} {signal.quantity} {signal.symbol}
          </span>{' '}
          <span className="text-muted">
            → {signal.orders.length} client account{signal.orders.length === 1 ? '' : 's'}
          </span>
        </div>
        {signal.orders.length === 0 ? (
          <EmptyState title="No followers" description="Nobody is following this strategy yet." />
        ) : (
          <table className="w-full border-collapse text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-muted">
              <tr>
                {['Account', 'Quantity', 'Status', 'Broker order ID / error'].map((column) => (
                  <th key={column} className="px-4 py-3">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {signal.orders.map((order) => (
                <tr key={order.id}>
                  <td className="px-4 py-3 font-mono text-xs">
                    {order.broker_account_id.slice(0, 8)}
                  </td>
                  <td className="px-4 py-3">{order.quantity}</td>
                  <td className="px-4 py-3">
                    <Badge tone={orderTone[order.status]}>{order.status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-muted">
                    {order.broker_order_id ?? order.error ?? '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </CardContent>
    </Card>
  )
}
