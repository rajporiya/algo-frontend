import axios from 'axios'
import { api, getApiErrorMessage } from '@/lib/api/axios'
import type {
  BrokerAccount,
  BrokerAccountInput,
  BrokerInfo,
  Signal,
  SignalInput,
  Strategy,
  SubscribeInput,
  Subscription,
} from './trading.types'

/** Prefer the backend's own message (e.g. "Live trading is disabled") over a generic one. */
export function getTradingErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: unknown } | undefined)?.message
    if (typeof message === 'string' && message && error.response?.status !== 401) return message
  }
  return getApiErrorMessage(error)
}

export const tradingService = {
  async supportedBrokers(): Promise<BrokerInfo[]> {
    return (await api.get<BrokerInfo[]>('/brokers/supported')).data
  },
  async listAccounts(): Promise<BrokerAccount[]> {
    return (await api.get<BrokerAccount[]>('/brokers/accounts')).data
  },
  async connectAccount(input: BrokerAccountInput): Promise<BrokerAccount> {
    return (await api.post<BrokerAccount>('/brokers/accounts', input)).data
  },
  async deleteAccount(id: string): Promise<void> {
    await api.delete(`/brokers/accounts/${id}`)
  },
  async testLogin(id: string): Promise<{ ok: boolean; message: string }> {
    return (await api.post<{ ok: boolean; message: string }>(`/brokers/accounts/${id}/test-login`))
      .data
  },

  async zerodhaLoginUrl(id: string): Promise<string> {
    return (await api.get<{ url: string }>(`/brokers/accounts/${id}/zerodha/login-url`)).data.url
  },
  async zerodhaSession(id: string, requestToken: string): Promise<BrokerAccount> {
    return (
      await api.post<BrokerAccount>(`/brokers/accounts/${id}/zerodha/session`, {
        request_token: requestToken,
      })
    ).data
  },

  async listStrategies(): Promise<Strategy[]> {
    return (await api.get<Strategy[]>('/strategies')).data
  },
  /** Admin view: includes strategies that are switched off. */
  async listAllStrategies(): Promise<Strategy[]> {
    return (await api.get<Strategy[]>('/strategies', { params: { include_inactive: true } })).data
  },
  async createStrategy(input: { name: string; description?: string }): Promise<Strategy> {
    return (await api.post<Strategy>('/strategies', input)).data
  },
  async setStrategyActive(id: string, isActive: boolean): Promise<Strategy> {
    return (await api.patch<Strategy>(`/strategies/${id}`, { is_active: isActive })).data
  },
  async mySubscriptions(): Promise<Subscription[]> {
    return (await api.get<Subscription[]>('/strategies/subscriptions/mine')).data
  },
  async subscribe(strategyId: string, input: SubscribeInput): Promise<Subscription> {
    return (await api.post<Subscription>(`/strategies/${strategyId}/subscriptions`, input)).data
  },
  async unsubscribe(strategyId: string, brokerAccountId: string): Promise<void> {
    await api.delete(`/strategies/${strategyId}/subscriptions/${brokerAccountId}`)
  },
  async publishSignal(strategyId: string, input: SignalInput): Promise<Signal> {
    return (await api.post<Signal>(`/strategies/${strategyId}/signals`, input)).data
  },
}
