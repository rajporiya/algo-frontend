import { api } from '@/lib/api/axios'
import type { UserRole } from '@/types/auth'
import type { DashboardSummary } from './dashboard.types'

const userDemoSummary: DashboardSummary = {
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

const demoSummaries: Record<UserRole, DashboardSummary> = {
  'normal-user': userDemoSummary,
  'sub-admin': {
    ...userDemoSummary,
    stats: [
      { label: 'Assigned users', value: '24' },
      { label: 'Active assigned users', value: '21' },
      { label: 'Connected broker accounts', value: '18' },
      { label: 'Running strategies', value: '32' },
      { label: "Today's orders", value: '146' },
      { label: "Today's trades", value: '82' },
      { label: 'Operational alerts', value: '3', trend: 'down' },
    ],
  },
  'super-admin': {
    ...userDemoSummary,
    stats: [
      { label: 'Total users', value: '1,284' },
      { label: 'Active users', value: '1,146' },
      { label: 'Blocked users', value: '12' },
      { label: 'Total Sub-Admins', value: '18' },
      { label: 'Connected broker accounts', value: '912' },
      { label: 'Active strategies', value: '284' },
      { label: 'Running strategies', value: '198' },
      { label: 'Total orders', value: '14,820' },
      { label: 'Total trades', value: '9,614' },
      { label: 'Worker health', value: '98.6%' },
      { label: 'System errors', value: '2', trend: 'down' },
    ],
  },
}

export async function getDashboardSummary(userRole: UserRole): Promise<DashboardSummary> {
  if (import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true') {
    return demoSummaries[userRole]
  }
  const { data } = await api.get<DashboardSummary>('/api/v1/dashboard/summary')
  return data
}
