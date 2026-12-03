import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { getTradingErrorMessage, tradingService } from './trading.service'
import { ZERODHA_ACCOUNT_KEY } from './zerodha'

type State = { kind: 'working' } | { kind: 'done' } | { kind: 'error'; message: string }

/** Zerodha sends the client back here after login, with a one-time request_token. */
export function ZerodhaCallbackPage() {
  const [state, setState] = useState<State>({ kind: 'working' })
  // The request_token works only once, so make sure it is never sent twice.
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    const params = new URLSearchParams(window.location.search)
    const requestToken = params.get('request_token')
    let accountId: string | null = null
    try {
      accountId = sessionStorage.getItem(ZERODHA_ACCOUNT_KEY)
    } catch {
      accountId = null
    }

    if (params.get('status') !== 'success' || !requestToken) {
      setState({ kind: 'error', message: 'Zerodha did not complete the login. Please try again.' })
      return
    }
    if (!accountId) {
      setState({
        kind: 'error',
        message: 'We lost track of which account you were logging in to. Start again from Brokers.',
      })
      return
    }

    tradingService
      .zerodhaSession(accountId, requestToken)
      .then(() => {
        try {
          sessionStorage.removeItem(ZERODHA_ACCOUNT_KEY)
        } catch {
          // Nothing to clean up if storage is unavailable.
        }
        // Drop the token from the address bar so it is not left in the browser history.
        window.history.replaceState(null, '', window.location.pathname)
        setState({ kind: 'done' })
      })
      .catch((error: unknown) =>
        setState({ kind: 'error', message: getTradingErrorMessage(error) })
      )
  }, [])

  return (
    <>
      <PageHeader title="Zerodha login" description="Finishing today's Zerodha login." />
      <Card>
        {state.kind === 'working' && (
          <EmptyState title="Logging you in" description="Please wait a moment..." />
        )}
        {state.kind === 'done' && (
          <div className="flex flex-col items-center gap-4 p-8">
            <EmptyState
              title="Zerodha login complete"
              description="Your account can receive trades until Zerodha expires the login tomorrow morning."
            />
            <Link to="/user/$section" params={{ section: 'brokers' }}>
              <Button type="button">Back to Brokers</Button>
            </Link>
          </div>
        )}
        {state.kind === 'error' && (
          <div className="flex flex-col items-center gap-4 p-8">
            <EmptyState title="Zerodha login failed" description={state.message} />
            <Link to="/user/$section" params={{ section: 'brokers' }}>
              <Button type="button" variant="secondary">
                Back to Brokers
              </Button>
            </Link>
          </div>
        )}
      </Card>
    </>
  )
}
