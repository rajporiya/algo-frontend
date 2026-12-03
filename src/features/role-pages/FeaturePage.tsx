import { Search } from 'lucide-react'
import { useMemo, useState } from 'react'
import { EmptyState } from '@/components/shared/EmptyState'
import { PageHeader } from '@/components/shared/PageHeader'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { ClientManagementPage } from '@/features/super-admin/users/ClientManagementPage'
import { BrokerAccountsPage } from '@/features/trading/BrokerAccountsPage'
import { StrategiesPage } from '@/features/trading/StrategiesPage'
import { StrategyAdminPage } from '@/features/trading/StrategyAdminPage'
import type { UserRole } from '@/types/auth'
import { getDemoRows } from './demo-data'

interface FeatureDefinition {
  title: string
  description: string
  columns: string[]
}

const definitions: Record<UserRole, Record<string, FeatureDefinition>> = {
  'normal-user': {
    strategies: {
      title: 'Assets & Strategies',
      description: 'Manage your trading strategies across different assets.',
      columns: ['Asset', 'Type', 'Strategy', 'Lots', 'Limit', 'Status', 'Action'],
    },
    brokers: {
      title: 'Broker Management',
      description: 'Manage broker connections and your primary trading account.',
      columns: ['Broker', 'Connection status', 'Primary', 'Last connected', 'Action'],
    },
    transactions: {
      title: 'Transactions',
      description: 'Review capital deployed and transaction performance.',
      columns: ['Code', 'Bot', 'Instrument', 'Broker', 'Quantity', 'Entry price', 'P&L', 'Status'],
    },
    orders: {
      title: 'Orders',
      description: 'Monitor orders and review their execution status.',
      columns: [
        'Order ID',
        'Instrument',
        'Broker',
        'Strategy',
        'Type',
        'Quantity',
        'Status',
        'Created',
      ],
    },
    trades: {
      title: 'Trades',
      description: 'Review completed trades and realized performance.',
      columns: [
        'Trade ID',
        'Instrument',
        'Strategy',
        'Broker',
        'Entry',
        'Exit',
        'Quantity',
        'Realized P&L',
      ],
    },
    positions: {
      title: 'Positions',
      description: 'Monitor open, closed, and net positions.',
      columns: [
        'Instrument',
        'Broker',
        'Strategy',
        'Quantity',
        'Average price',
        'Current price',
        'P&L',
        'Exposure',
      ],
    },
    backtesting: {
      title: 'Backtesting',
      description: 'Evaluate a strategy against historical market data.',
      columns: [
        'Strategy',
        'Instrument',
        'Period',
        'Net P&L',
        'Win rate',
        'Max drawdown',
        'Action',
      ],
    },
    'risk-management': {
      title: 'Risk Management',
      description: 'Review your risk limits and current utilization.',
      columns: ['Risk control', 'Configured limit', 'Current usage', 'Status', 'Action'],
    },
    notifications: {
      title: 'Notifications',
      description: 'Stay up to date with strategy, order, and risk alerts.',
      columns: ['Notification', 'Category', 'Received', 'Status', 'Action'],
    },
    settings: {
      title: 'Settings',
      description: 'Manage your account, preferences, and security.',
      columns: [],
    },
  },
  'sub-admin': {
    'assigned-users': {
      title: 'Assigned Users',
      description: 'Review users assigned to your operations team.',
      columns: [
        'User ID',
        'Name',
        'Email',
        'Account status',
        'Broker status',
        'Strategies',
        'Last activity',
      ],
    },
    strategies: {
      title: 'Strategy Monitoring',
      description: 'Monitor strategy execution for assigned users.',
      columns: ['User', 'Strategy', 'Instrument', 'Broker', 'Execution status', 'Last updated'],
    },
    brokers: {
      title: 'Broker Monitoring',
      description: 'Review broker connection health for assigned accounts.',
      columns: ['User', 'Broker', 'Connection status', 'Primary', 'Last connected'],
    },
    'trading-activity': {
      title: 'Trading Activity',
      description: 'Monitor orders, trades, positions, and strategy events.',
      columns: ['User', 'Activity', 'Instrument', 'Strategy', 'Status', 'Time'],
    },
    orders: {
      title: 'Orders',
      description: 'Review orders for users assigned to you.',
      columns: [
        'Order ID',
        'User',
        'Instrument',
        'Broker',
        'Strategy',
        'Quantity',
        'Status',
        'Created',
      ],
    },
    positions: {
      title: 'Positions',
      description: 'Review open and closed positions for assigned users.',
      columns: ['User', 'Instrument', 'Broker', 'Strategy', 'Quantity', 'P&L', 'Status'],
    },
    notifications: {
      title: 'Notifications',
      description: 'Review operational notifications and user alerts.',
      columns: ['Notification', 'Category', 'User', 'Received', 'Status'],
    },
    settings: {
      title: 'Settings',
      description: 'Manage your administrator profile and password.',
      columns: [],
    },
  },
  'super-admin': {
    users: {
      title: 'User Management',
      description: 'Manage platform user accounts and account status.',
      columns: [
        'User ID',
        'Name',
        'Email',
        'Account status',
        'Brokers',
        'Strategies',
        'Last activity',
        'Action',
      ],
    },
    'sub-admins': {
      title: 'Sub-Admin Management',
      description: 'Manage administrators and review their assignments.',
      columns: ['Name', 'Email', 'Status', 'Assigned users', 'Last activity', 'Action'],
    },
    assignments: {
      title: 'User Assignments',
      description: 'Manage user assignments across the operations team.',
      columns: ['Sub-admin', 'Assigned user', 'Assigned on', 'Status', 'Action'],
    },
    brokers: {
      title: 'Broker Monitoring',
      description: 'Monitor connected broker accounts across the platform.',
      columns: ['User', 'Broker', 'Connection status', 'Primary', 'Last connected', 'Last sync'],
    },
    strategies: {
      title: 'Strategy Monitoring',
      description: 'Review platform strategy activity and execution health.',
      columns: ['User', 'Strategy', 'Instrument', 'Broker', 'Status', 'Last updated', 'Action'],
    },
    'trading-monitor': {
      title: 'Trading Monitor',
      description: 'Monitor platform orders, trades, positions, and execution events.',
      columns: ['User', 'Activity', 'Instrument', 'Broker', 'Status', 'Time'],
    },
    orders: {
      title: 'Orders',
      description: 'Review platform-wide order activity.',
      columns: [
        'Order ID',
        'User',
        'Instrument',
        'Broker',
        'Strategy',
        'Quantity',
        'Status',
        'Created',
      ],
    },
    trades: {
      title: 'Trades',
      description: 'Review platform-wide completed trades.',
      columns: ['Trade ID', 'User', 'Instrument', 'Strategy', 'Entry', 'Exit', 'P&L', 'Date'],
    },
    positions: {
      title: 'Positions',
      description: 'Monitor platform-wide open and closed positions.',
      columns: [
        'User',
        'Instrument',
        'Broker',
        'Strategy',
        'Quantity',
        'Exposure',
        'P&L',
        'Status',
      ],
    },
    'risk-management': {
      title: 'Risk Management',
      description: 'Monitor risk limits and active risk events.',
      columns: ['User', 'Risk control', 'Limit', 'Utilization', 'Status', 'Updated'],
    },
    workers: {
      title: 'Worker Monitoring',
      description: 'Review worker health, heartbeats, and job status.',
      columns: [
        'Worker',
        'Type',
        'Status',
        'Heartbeat',
        'Active jobs',
        'Failed jobs',
        'Last activity',
      ],
    },
    notifications: {
      title: 'Notifications',
      description: 'Review platform-wide operational notifications.',
      columns: ['Notification', 'Category', 'User', 'Received', 'Status'],
    },
    'audit-logs': {
      title: 'Audit Logs',
      description: 'Review administrative and account activity records.',
      columns: ['User', 'Role', 'Action', 'Resource', 'IP address', 'Timestamp'],
    },
    'system-settings': {
      title: 'System Settings',
      description: 'View backend-supported platform configuration.',
      columns: ['Setting', 'Value', 'Last updated', 'Updated by'],
    },
  },
}

const roleCopy: Record<UserRole, string> = {
  'normal-user': 'your account',
  'sub-admin': 'users assigned to you',
  'super-admin': 'the platform',
}

export function FeaturePage({ userRole, section }: { userRole: UserRole; section: string }) {
  const [search, setSearch] = useState('')
  const [assignmentStatuses, setAssignmentStatuses] = useState<Record<string, boolean>>({})
  const demoMode = import.meta.env.DEV && import.meta.env.VITE_DEMO_MODE === 'true'
  const definition = definitions[userRole][section]
  const isAssignmentPage = userRole === 'super-admin' && section === 'assignments'
  const rows = demoMode ? getDemoRows(userRole, section) : []
  const filteredRows = useMemo(
    () => rows.filter((row) => row.join(' ').toLowerCase().includes(search.toLowerCase())),
    [rows, search]
  )
  if (userRole === 'super-admin' && section === 'users') {
    return <ClientManagementPage />
  }
  if (userRole === 'normal-user' && section === 'brokers') return <BrokerAccountsPage />
  if (userRole === 'normal-user' && section === 'strategies') return <StrategiesPage />
  if (userRole === 'super-admin' && section === 'strategies') return <StrategyAdminPage />
  if (!definition) {
    return (
      <>
        <PageHeader
          title="Page not found"
          description="This section is not available for your role."
        />
        <Card>
          <EmptyState
            title="Unknown section"
            description="Choose a page from the navigation menu."
          />
        </Card>
      </>
    )
  }

  const isSettings = section === 'settings' || section === 'system-settings'
  return (
    <>
      <PageHeader
        title={definition.title}
        description={definition.description}
        actions={
          section === 'brokers' || section === 'users' || section === 'sub-admins' ? (
            <Button disabled title="This action requires an enabled backend endpoint">
              {section === 'brokers'
                ? 'Add broker'
                : section === 'users'
                  ? 'Create user'
                  : 'Create sub-admin'}
            </Button>
          ) : undefined
        }
      />
      <Card>
        <CardContent className="p-0">
          {!isSettings && (
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
              <div className="relative w-full max-w-sm">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <Input
                  className="pl-9"
                  placeholder={`Search ${definition.title.toLowerCase()}...`}
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <Badge tone={demoMode ? 'warning' : 'info'}>
                {demoMode ? 'Demo data' : 'API connection required'}
              </Badge>
            </div>
          )}
          {isSettings ? (
            <div className="grid gap-5 p-5 md:grid-cols-2">
              <section className="rounded-lg border border-line p-4">
                <h2 className="font-medium">Account information</h2>
                <p className="mt-1 text-sm text-muted">
                  Profile details are managed by your account service.
                </p>
              </section>
              <section className="rounded-lg border border-line p-4">
                <h2 className="font-medium">Security</h2>
                <p className="mt-1 text-sm text-muted">
                  Password and session controls require the configured API.
                </p>
                <Button variant="secondary" size="sm" className="mt-4" disabled>
                  Change password
                </Button>
              </section>
              {userRole === 'normal-user' && (
                <section className="rounded-lg border border-line p-4 md:col-span-2">
                  <h2 className="font-medium">Appearance</h2>
                  <p className="mt-1 text-sm text-muted">
                    Theme preference controls will be available in a later iteration.
                  </p>
                </section>
              )}
            </div>
          ) : (
            <>
              {definition.columns.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                    <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-muted">
                      <tr>
                        {definition.columns.map((column) => (
                          <th key={column} className="whitespace-nowrap px-4 py-3">
                            {column}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    {filteredRows.length > 0 && (
                      <tbody className="divide-y divide-line">
                        {filteredRows.map((row) => (
                          <tr
                            key={`${section}-${row.join('|')}`}
                            className="text-slate-700 hover:bg-slate-50"
                          >
                            {definition.columns.map((column, cellIndex) => {
                              if (isAssignmentPage && column === 'Status') {
                                const key = `${row[0]}|${row[1]}`
                                const active =
                                  assignmentStatuses[key] ?? row[cellIndex] === 'Active'
                                return (
                                  <td key={column} className="whitespace-nowrap px-4 py-3">
                                    <div className="flex items-center gap-2">
                                      <Switch
                                        checked={active}
                                        onCheckedChange={(checked) =>
                                          setAssignmentStatuses((current) => ({
                                            ...current,
                                            [key]: checked,
                                          }))
                                        }
                                        ariaLabel={`${active ? 'Deactivate' : 'Activate'} ${row[1]} assignment`}
                                        disabled={!demoMode}
                                      />
                                    </div>
                                  </td>
                                )
                              }
                              return (
                                <td key={column} className="whitespace-nowrap px-4 py-3">
                                  {row[cellIndex] ?? '—'}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    )}
                  </table>
                </div>
              )}
              {filteredRows.length === 0 && (
                <EmptyState
                  title={
                    search ? 'No matching records' : `No ${definition.title.toLowerCase()} found`
                  }
                  description={
                    demoMode
                      ? 'No demonstration records are available for this section.'
                      : `There is no data available for ${roleCopy[userRole]}. Connect the corresponding API endpoint to load live records here.`
                  }
                />
              )}
            </>
          )}
        </CardContent>
      </Card>
    </>
  )
}
