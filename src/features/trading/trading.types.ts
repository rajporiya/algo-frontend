export interface BrokerInfo {
  name: string
  required_credentials: string[]
}

export type BrokerMode = 'paper' | 'live'

export interface BrokerAccount {
  id: string
  broker: string
  client_code: string
  label: string | null
  mode: BrokerMode
  status: string
  last_login_at: string | null
  token_expires_at: string | null
  login_required: boolean
}

export interface BrokerAccountInput {
  broker: string
  client_code: string
  label?: string
  mode: BrokerMode
  credentials: Record<string, string>
}

export interface Strategy {
  id: string
  name: string
  description: string | null
  is_active: boolean
}

export interface Subscription {
  id: string
  strategy_id: string
  broker_account_id: string
  quantity_multiplier: string
  max_quantity: number | null
  is_active: boolean
}

export interface SubscribeInput {
  broker_account_id: string
  quantity_multiplier: number
  max_quantity?: number
}

export interface SignalInput {
  symbol: string
  exchange: 'NSE' | 'BSE' | 'NFO' | 'MCX'
  side: 'BUY' | 'SELL'
  quantity: number
  order_type: 'MARKET' | 'LIMIT'
  product_type: 'INTRADAY' | 'DELIVERY'
  price?: number
  instrument_ids: Record<string, string>
  idempotency_key: string
}

export interface SignalOrder {
  id: string
  broker_account_id: string
  status: 'pending' | 'placed' | 'failed' | 'skipped'
  quantity: number
  broker_order_id: string | null
  error: string | null
}

export interface Signal {
  id: string
  strategy_id: string
  symbol: string
  exchange: string
  side: string
  quantity: number
  order_type: string
  product_type: string
  price: string | null
  orders: SignalOrder[]
}
