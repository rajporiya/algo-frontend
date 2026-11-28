import { api } from '@/lib/api/axios'
import type { DashboardSummary } from './dashboard.types'

const demoSummary: DashboardSummary = {
  stats: [
    { label: 'Profit / Loss', value: '₹24,850', change: '+8.4%', trend: 'up' },
    { label: 'Maximum Money Made', value: '₹38,200', change: 'This month' },
    { label: 'Total Trades', value: '128', change: '+12 this week', trend: 'up' },
    { label: 'Active Strategies', value: '4', change: '2 running' },
    { label: 'Open Positions', value: '3', change: 'Across 2 brokers' },
    { label: 'Connected Brokers', value: '2', change: 'All systems normal' },
  ],
  performance: [
    { date: 'Mon', pnl: 1200 },
    { date: 'Tue', pnl: 1850 },
    { date: 'Wed', pnl: -450 },
    { date: 'Thu', pnl: 2350 },
    { date: 'Fri', pnl: 1700 },
    { date: 'Sat', pnl: 2900 },
    { date: 'Sun', pnl: 2450 },
  ],
  activity: [
    { id: 'a1', title: 'Order executed', detail: 'NIFTY 50 · Momentum Breakout', time: '10:42 AM' },
    {
      id: 'a2',
      title: 'Strategy started',
      detail: 'Bank Nifty Intraday · Angel One',
      time: '09:31 AM',
    },
    {
      id: 'a3',
      title: 'Broker connected',
      detail: 'Zerodha Kite · Connection healthy',
      time: 'Yesterday',
    },
  ],
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  if (import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true') return demoSummary
  const { data } = await api.get<DashboardSummary>('/api/v1/dashboard/summary')
  return data
}
