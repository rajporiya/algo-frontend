import axios, { AxiosHeaders, type AxiosResponse } from 'axios'
import AxiosMockAdapter from 'axios-mock-adapter'
import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { authService } from '@/features/auth/services/auth.service'
import { api, getApiErrorMessage } from './axios'
import { clearTokenPair, getAccessToken, setTokenPair } from './token-storage'

const mock = new AxiosMockAdapter(api)
const tokenPair = {
  access_token: 'access-token',
  refresh_token: 'refresh-token',
  token_type: 'bearer' as const,
}
const rotatedPair = {
  access_token: 'rotated-access-token',
  refresh_token: 'rotated-refresh-token',
  token_type: 'bearer' as const,
}
const profile = {
  id: 'user-1',
  email: 'user@example.com',
  full_name: 'Normal User',
  is_active: true,
  is_blocked: false,
  roles: ['normal-user'],
}

beforeEach(() => {
  mock.reset()
  clearTokenPair()
})

afterAll(() => mock.restore())

describe('authentication API', () => {
  it('uses clean auth paths, sends bearer access tokens, and accepts an empty logout response', async () => {
    mock.onPost('/auth/register').reply(201, profile)
    mock.onPost('/auth/login').reply(200, tokenPair)
    mock.onGet('/auth/me').reply(200, profile)
    mock.onPost('/auth/logout').reply(204)

    await authService.register('user@example.com', 'Normal User', 'a-long-enough-password')
    const user = await authService.login('user@example.com', 'a-long-enough-password')
    expect(user.role).toBe('normal-user')

    const currentUserRequest = mock.history.get.find((request) => request.url === '/auth/me')
    expect(currentUserRequest?.headers?.Authorization).toBe('Bearer access-token')
    expect(mock.history.post.map((request) => request.url)).toEqual([
      '/auth/register',
      '/auth/login',
    ])
    expect(JSON.parse(mock.history.post[0].data)).toEqual({
      email: 'user@example.com',
      full_name: 'Normal User',
      password: 'a-long-enough-password',
    })

    await authService.logout()
    expect(mock.history.post[2].url).toBe('/auth/logout')
    expect(JSON.parse(mock.history.post[2].data)).toEqual({ refresh_token: 'refresh-token' })
    expect(getAccessToken()).toBeNull()
  })

  it('shares one refresh across concurrent requests and retries each request once', async () => {
    setTokenPair(tokenPair)
    let refreshCalls = 0
    let protectedCalls = 0
    mock.onPost('/auth/refresh').reply(() => {
      refreshCalls += 1
      return [200, rotatedPair]
    })
    mock.onGet('/protected').reply((config) => {
      protectedCalls += 1
      return config.headers?.Authorization === 'Bearer rotated-access-token'
        ? [200, { ok: true }]
        : [401, { detail: 'expired' }]
    })

    const responses = await Promise.all([api.get('/protected'), api.get('/protected')])

    expect(responses.map(({ data }) => data)).toEqual([{ ok: true }, { ok: true }])
    expect(refreshCalls).toBe(1)
    expect(protectedCalls).toBe(4)
    expect(getAccessToken()).toBe('rotated-access-token')
  })

  it('reuses a newly refreshed token when another 401 arrives later', async () => {
    setTokenPair(tokenPair)
    let refreshCalls = 0
    let protectedCalls = 0
    mock.onPost('/auth/refresh').reply(() => {
      refreshCalls += 1
      return [200, rotatedPair]
    })
    mock.onGet('/staggered-protected').reply(async (config) => {
      protectedCalls += 1
      if (protectedCalls <= 2) {
        if (protectedCalls === 2) {
          await new Promise((resolve) => setTimeout(resolve, 30))
        }
        return [401, { detail: 'expired' }]
      }
      return config.headers?.Authorization === 'Bearer rotated-access-token'
        ? [200, { ok: true }]
        : [401, { detail: 'expired' }]
    })

    const responses = await Promise.all([
      api.get('/staggered-protected'),
      api.get('/staggered-protected'),
    ])

    expect(responses.map(({ data }) => data)).toEqual([{ ok: true }, { ok: true }])
    expect(refreshCalls).toBe(1)
    expect(protectedCalls).toBe(4)
  })

  it('clears tokens after a refreshed request is still unauthorized', async () => {
    setTokenPair(tokenPair)
    let protectedCalls = 0
    mock.onPost('/auth/refresh').reply(200, rotatedPair)
    mock.onGet('/protected').reply(() => {
      protectedCalls += 1
      return [401, { detail: 'internal detail' }]
    })

    await expect(api.get('/protected')).rejects.toMatchObject({
      response: { status: 401 },
    })

    expect(protectedCalls).toBe(2)
    expect(getAccessToken()).toBeNull()
  })

  it('clears the session when token refresh fails', async () => {
    setTokenPair(tokenPair)
    mock.onPost('/auth/refresh').reply(401, { detail: 'internal detail' })
    mock.onGet('/protected').reply(401, { detail: 'expired' })

    await expect(api.get('/protected')).rejects.toMatchObject({
      response: { status: 401 },
    })

    expect(getAccessToken()).toBeNull()
    expect(mock.history.post.map((request) => request.url)).toEqual(['/auth/refresh'])
  })

  it('maps authentication failures to safe messages without exposing backend details', () => {
    const responseFor = (status: number) =>
      ({
        status,
        statusText: 'Error',
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: { detail: 'sensitive internal error' },
      }) as AxiosResponse

    expect(
      getApiErrorMessage(
        new axios.AxiosError('failed', undefined, undefined, undefined, responseFor(401))
      )
    ).toBe('Authentication failed. Check your credentials and try again.')
    expect(
      getApiErrorMessage(
        new axios.AxiosError('failed', undefined, undefined, undefined, responseFor(403))
      )
    ).toBe('Your account is blocked or you do not have permission.')
    expect(
      getApiErrorMessage(
        new axios.AxiosError('failed', undefined, undefined, undefined, responseFor(409))
      )
    ).toBe('An account with this email already exists.')
    expect(
      getApiErrorMessage(
        new axios.AxiosError('failed', undefined, undefined, undefined, responseFor(422))
      )
    ).toBe('Please check the submitted information and try again.')
    expect(
      getApiErrorMessage(new Error('This account is blocked. Contact your administrator.'))
    ).toBe('This account is blocked. Contact your administrator.')
    expect(
      getApiErrorMessage(new Error('This account is inactive. Contact your administrator.'))
    ).toBe('This account is inactive. Contact your administrator.')
    expect(getApiErrorMessage(new Error('raw internal error'))).toBe(
      'An unexpected error occurred. Please try again.'
    )
  })
})
