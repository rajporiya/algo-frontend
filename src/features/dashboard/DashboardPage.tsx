import { format } from 'date-fns'
import { ArrowDownRight, ArrowUpRight, RefreshCw, TrendingUp } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { getApiErrorMessage } from '@/lib/api/axios'
import type { UserRole } from '@/types/auth'
import { getDashboardSummary } from './dashboard.service'
import type { DashboardStat, DashboardSummary } from './dashboard.types'

const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export function DashboardPage({ userRole }: { userRole: UserRole }) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const demoMode = import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true'

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const dashboardSummary = await getDashboardSummary(userRole)
      setSummary(dashboardSummary)
      if (!dashboardSummary) {
        setError('Live dashboard data is unavailable until the backend provides a dashboard endpoint.')
      }
    } catch (cause) {
      setError(getApiErrorMessage(cause))
      setSummary(null)
    } finally {
      setLoading(false)
    }
  }, [userRole])

  useEffect(() => {
    void load()
  }, [load])

  const title =
    userRole === 'normal-user'
      ? 'Dashboard'
      : `${userRole === 'sub-admin' ? 'Operations' : 'Platform'} dashboard`
  if (error && !summary) {
    return (
      <>
        <PageHeader title={title} description="Your trading overview." />
        <Card>
          <CardContent>
            <EmptyState title="Dashboard data unavailable" description={error} />
            <div className="flex justify-center">
              <Button variant="secondary" size="sm" onClick={() => void load()}>
                <RefreshCw className="size-4" /> Retry
              </Button>
            </div>
          </CardContent>
        </Card>
      </>
    )
  }
  const stats: DashboardStat[] = loading
    ? Array.from({ length: 6 }, (_, index) => ({ label: `Loading ${index + 1}`, value: '' }))
    : (summary?.stats ?? [])

  return (
    <>
      <PageHeader
        title={title}
        description={`Welcome back. Here is your trading overview for ${format(new Date(), 'MMMM d, yyyy')}.`}
        actions={demoMode ? <Badge tone="warning">Demo data</Badge> : undefined}
      />
      {error && (
        <Card className="mb-5 border-red-200">
          <CardContent className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-red-700">{error}</p>
            <Button variant="secondary" size="sm" onClick={() => void load()}>
              <RefreshCw className="size-4" /> Retry
            </Button>
          </CardContent>
        </Card>
      )}
      <section aria-label="Trading statistics" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-5">
              {loading ? (
                <div className="animate-pulse space-y-3">
                  <div className="h-3 w-28 rounded bg-slate-100" />
                  <div className="h-7 w-32 rounded bg-slate-100" />
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted">{stat.label}</p>
                    <span className="rounded-lg bg-sky-50 p-2 text-brand">
                      <TrendingUp className="size-4" />
                    </span>
                  </div>
                  <p className="mt-3 text-2xl font-semibold tracking-tight">{stat.value}</p>
                  {stat.change && (
                    <p className="mt-2 flex items-center gap-1 text-xs text-muted">
                      {stat.trend === 'up' && <ArrowUpRight className="size-3.5 text-profit" />}
                      {stat.trend === 'down' && <ArrowDownRight className="size-3.5 text-loss" />}
                      <span
                        className={
                          stat.trend === 'up'
                            ? 'text-profit'
                            : stat.trend === 'down'
                              ? 'text-loss'
                              : ''
                        }
                      >
                        {stat.change}
                      </span>
                    </p>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,1fr)]">
        <Card>
          <CardContent>
            <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">Performance overview</h2>
                <p className="mt-1 text-sm text-muted">Daily profit and loss</p>
              </div>
              <select
                aria-label="Performance period"
                className="h-9 rounded-lg border border-line bg-white px-3 text-sm"
              >
                <option>Last 7 days</option>
                <option>Last 30 days</option>
                <option>Last 90 days</option>
              </select>
            </div>
            {loading ? (
              <div className="h-[280px] animate-pulse rounded-lg bg-slate-50" />
            ) : summary?.performance.length ? (
              <ResponsiveContainer width="100%" height={280}>
                <AreaChart
                  data={summary.performance}
                  margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="pnlFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#4ba9c8" stopOpacity={0.24} />
                      <stop offset="95%" stopColor="#4ba9c8" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="#eef1f4" vertical={false} />
                  <XAxis
                    dataKey="date"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: '#737373' }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: '#737373' }}
                    tickFormatter={(value: number) => `₹${value / 1000}k`}
                  />
                  <Tooltip formatter={(value) => [currency.format(Number(value)), 'P&L']} />
                  <Area
                    type="monotone"
                    dataKey="pnl"
                    stroke="#16779b"
                    strokeWidth={2.5}
                    fill="url(#pnlFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <EmptyState
                title="No trading history yet"
                description="Performance will appear here after your first completed trade."
              />
            )}
          </CardContent>
        </Card>
        <Card>
          <CardContent>
            <h2 className="font-semibold">Recent activity</h2>
            <p className="mt-1 text-sm text-muted">Latest updates from your account</p>
            {loading ? (
              <div className="mt-6 space-y-5">
                {[1, 2, 3].map((item) => (
                  <div key={item} className="h-12 animate-pulse rounded bg-slate-50" />
                ))}
              </div>
            ) : summary?.activity.length ? (
              <ul className="mt-5 divide-y divide-line">
                {summary.activity.map((item) => (
                  <li key={item.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                    <span className="mt-1 size-2 shrink-0 rounded-full bg-brand-light" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{item.title}</p>
                      <p className="mt-1 truncate text-xs text-muted">{item.detail}</p>
                      <p className="mt-2 text-xs text-slate-400">{item.time}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState
                title="Nothing to report"
                description="Recent orders, trades, and alerts will show here."
              />
            )}
          </CardContent>
        </Card>
      </section>
    </>
  )
}
