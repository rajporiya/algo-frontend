import AxiosMockAdapter from 'axios-mock-adapter'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { api } from '@/lib/api/axios'
import { clearTokenPair } from '@/lib/api/token-storage'
import { getTradingErrorMessage, tradingService } from './trading.service'

const mock = new AxiosMockAdapter(api)

beforeEach(() => {
  mock.reset()
  clearTokenPair()
})

afterAll(() => mock.restore())

describe('trading service', () => {
  it('lists broker accounts and sends credentials only on connect', async () => {
    mock.onGet('/brokers/accounts').reply(200, [])
    mock.onPost('/brokers/accounts').reply((config) => {
      expect(JSON.parse(config.data).credentials).toEqual({ client_id: '1', access_token: 't' })
      return [
        201,
        { id: 'a1', broker: 'dhan', client_code: 'D1', mode: 'live', status: 'connected' },
      ]
    })

    expect(await tradingService.listAccounts()).toEqual([])
    const account = await tradingService.connectAccount({
      broker: 'dhan',
      client_code: 'D1',
      mode: 'live',
      credentials: { client_id: '1', access_token: 't' },
    })
    expect(account.id).toBe('a1')
  })

  it('asks the admin list to include switched-off strategies', async () => {
    mock.onGet('/strategies').reply((config) => {
      expect(config.params).toEqual({ include_inactive: true })
      return [200, []]
    })
    expect(await tradingService.listAllStrategies()).toEqual([])
  })

  it("shows the backend's own message instead of a generic one", async () => {
    mock.onPost('/strategies/s1/signals').reply(409, {
      success: false,
      message: 'Strategy is switched off',
    })
    const error = await tradingService
      .publishSignal('s1', {
        symbol: 'SBIN-EQ',
        exchange: 'NSE',
        side: 'BUY',
        quantity: 1,
        order_type: 'MARKET',
        product_type: 'INTRADAY',
        instrument_ids: {},
        idempotency_key: 'k',
      })
      .catch((caught) => caught)
    expect(getTradingErrorMessage(error)).toBe('Strategy is switched off')
  })
})
