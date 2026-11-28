import type { UserRole } from '@/types/auth'

type DemoRows = Partial<Record<UserRole, Record<string, string[][]>>>

const demoRows: DemoRows = {
  'normal-user': {
    strategies: [
      ['NIFTY 50', 'Index', 'Momentum Breakout', '2', '25 lots', 'Running', 'Configure'],
      ['BANKNIFTY', 'Index', 'Mean Reversion', '1', '15 lots', 'Paused', 'Configure'],
      ['RELIANCE', 'Stock', 'Opening Range', '3', '10 lots', 'Running', 'Configure'],
    ],
    brokers: [
      ['Angel One', 'Connected', 'Primary', 'Today, 9:02 AM', 'Manage'],
      ['Zerodha', 'Connected', '—', 'Yesterday, 4:18 PM', 'Manage'],
    ],
    transactions: [
      [
        'TX-20814',
        'Momentum Breakout',
        'BUY',
        'NIFTY 50',
        'Angel One',
        '50',
        '₹22,410.50',
        '+₹1,245.00',
      ],
      [
        'TX-20802',
        'Mean Reversion',
        'SELL',
        'BANKNIFTY',
        'Zerodha',
        '15',
        '₹48,210.00',
        '−₹380.00',
      ],
      ['TX-20795', 'Opening Range', 'BUY', 'RELIANCE', 'Angel One', '30', '₹1,468.20', '+₹624.00'],
    ],
    orders: [
      [
        'ORD-92401',
        'NIFTY 50',
        'Angel One',
        'Momentum Breakout',
        'BUY',
        '50',
        'Executed',
        '10:42 AM',
      ],
      ['ORD-92388', 'BANKNIFTY', 'Zerodha', 'Mean Reversion', 'SELL', '15', 'Pending', '10:17 AM'],
      ['ORD-92357', 'RELIANCE', 'Angel One', 'Opening Range', 'BUY', '30', 'Rejected', '9:48 AM'],
    ],
    trades: [
      [
        'TRD-11402',
        'NIFTY 50',
        'Momentum Breakout',
        'Angel One',
        '₹22,410.50',
        '₹22,435.40',
        '50',
        '+₹1,245.00',
      ],
      [
        'TRD-11396',
        'BANKNIFTY',
        'Mean Reversion',
        'Zerodha',
        '₹48,210.00',
        '₹48,184.67',
        '15',
        '−₹380.00',
      ],
    ],
    positions: [
      [
        'NIFTY 50',
        'Angel One',
        'Momentum Breakout',
        '+50',
        '₹22,410.50',
        '₹22,435.40',
        '+₹1,245.00',
        '₹11.2L',
      ],
      [
        'BANKNIFTY',
        'Zerodha',
        'Mean Reversion',
        '−15',
        '₹48,210.00',
        '₹48,184.67',
        '−₹380.00',
        '₹7.2L',
      ],
    ],
    backtesting: [
      [
        'Momentum Breakout',
        'NIFTY 50',
        'Oct 1 – Nov 1',
        '+₹18,420',
        '64.2%',
        '−4.8%',
        'View results',
      ],
    ],
    'risk-management': [
      ['Maximum daily loss', '₹10,000', '₹2,450', 'Within limit'],
      ['Maximum quantity', '100 lots', '50 lots', 'Within limit'],
      ['Maximum open positions', '5', '2', 'Within limit'],
      ['Capital allocation', '₹5,00,000', '₹2,45,000', '49% utilized'],
    ],
    notifications: [
      ['Order executed · NIFTY 50', 'Order alert', '10:42 AM', 'Unread', 'View'],
      ['Daily loss threshold at 25%', 'Risk alert', '10:18 AM', 'Unread', 'View'],
      ['Zerodha connection healthy', 'Broker alert', 'Yesterday', 'Read', 'View'],
    ],
  },
  'sub-admin': {
    'assigned-users': [
      ['USR-0812', 'Avery Patel', 'avery@example.test', 'Active', 'Connected', '3', '10:42 AM'],
      ['USR-0809', 'Sam Rivera', 'sam@example.test', 'Active', 'Connected', '2', '10:31 AM'],
      [
        'USR-0795',
        'Morgan Blake',
        'morgan@example.test',
        'Review',
        'Disconnected',
        '0',
        'Yesterday',
      ],
    ],
    strategies: [
      ['Avery Patel', 'Momentum Breakout', 'NIFTY 50', 'Angel One', 'Running', '10:42 AM'],
      ['Sam Rivera', 'Mean Reversion', 'BANKNIFTY', 'Zerodha', 'Paused', '10:31 AM'],
    ],
    brokers: [
      ['Avery Patel', 'Angel One', 'Connected', 'Primary', 'Today, 9:02 AM'],
      ['Morgan Blake', 'Zerodha', 'Disconnected', 'Primary', 'Yesterday, 3:40 PM'],
    ],
    'trading-activity': [
      ['Avery Patel', 'Order executed', 'NIFTY 50', 'Momentum Breakout', 'Completed', '10:42 AM'],
      ['Sam Rivera', 'Strategy paused', 'BANKNIFTY', 'Mean Reversion', 'Paused', '10:31 AM'],
    ],
    orders: [
      [
        'ORD-92401',
        'Avery Patel',
        'NIFTY 50',
        'Angel One',
        'Momentum Breakout',
        '50',
        'Executed',
        '10:42 AM',
      ],
      [
        'ORD-92388',
        'Sam Rivera',
        'BANKNIFTY',
        'Zerodha',
        'Mean Reversion',
        '15',
        'Pending',
        '10:17 AM',
      ],
    ],
    positions: [
      ['Avery Patel', 'NIFTY 50', 'Angel One', 'Momentum Breakout', '+50', '+₹1,245.00', 'Open'],
      ['Sam Rivera', 'BANKNIFTY', 'Zerodha', 'Mean Reversion', '−15', '−₹380.00', 'Open'],
    ],
    notifications: [
      ['Broker disconnected', 'Broker alert', 'Morgan Blake', 'Yesterday', 'Unread'],
      ['Order executed', 'Order alert', 'Avery Patel', '10:42 AM', 'Read'],
    ],
  },
  'super-admin': {
    users: [
      ['USR-0812', 'Avery Patel', 'avery@example.test', 'Active', '2', '3', '10:42 AM', 'View'],
      ['USR-0809', 'Sam Rivera', 'sam@example.test', 'Active', '1', '2', '10:31 AM', 'View'],
      ['USR-0795', 'Morgan Blake', 'morgan@example.test', 'Blocked', '0', '0', 'Yesterday', 'View'],
    ],
    'sub-admins': [
      ['Jordan Lee', 'jordan@example.test', 'Active', '24', '10:45 AM', 'View'],
      ['Casey Morgan', 'casey@example.test', 'Active', '18', '10:40 AM', 'View'],
    ],
    assignments: [
      ['Jordan Lee', 'Avery Patel', 'Nov 21, 2026', 'Active', 'Manage'],
      ['Casey Morgan', 'Sam Rivera', 'Nov 19, 2026', 'Active', 'Manage'],
    ],
    brokers: [
      ['Avery Patel', 'Angel One', 'Connected', 'Primary', 'Today, 9:02 AM', '10:42 AM'],
      ['Sam Rivera', 'Zerodha', 'Connected', 'Primary', 'Today, 8:58 AM', '10:40 AM'],
    ],
    strategies: [
      ['Avery Patel', 'Momentum Breakout', 'NIFTY 50', 'Angel One', 'Running', '10:42 AM', 'View'],
      ['Sam Rivera', 'Mean Reversion', 'BANKNIFTY', 'Zerodha', 'Paused', '10:31 AM', 'View'],
    ],
    'trading-monitor': [
      ['Avery Patel', 'Order executed', 'NIFTY 50', 'Angel One', 'Completed', '10:42 AM'],
      ['Sam Rivera', 'Strategy paused', 'BANKNIFTY', 'Zerodha', 'Paused', '10:31 AM'],
    ],
    orders: [
      [
        'ORD-92401',
        'Avery Patel',
        'NIFTY 50',
        'Angel One',
        'Momentum Breakout',
        '50',
        'Executed',
        '10:42 AM',
      ],
      [
        'ORD-92388',
        'Sam Rivera',
        'BANKNIFTY',
        'Zerodha',
        'Mean Reversion',
        '15',
        'Pending',
        '10:17 AM',
      ],
    ],
    trades: [
      [
        'TRD-11402',
        'Avery Patel',
        'NIFTY 50',
        'Momentum Breakout',
        '₹22,410.50',
        '₹22,435.40',
        '+₹1,245.00',
        'Today',
      ],
      [
        'TRD-11396',
        'Sam Rivera',
        'BANKNIFTY',
        'Mean Reversion',
        '₹48,210.00',
        '₹48,184.67',
        '−₹380.00',
        'Today',
      ],
    ],
    positions: [
      [
        'Avery Patel',
        'NIFTY 50',
        'Angel One',
        'Momentum Breakout',
        '+50',
        '₹11.2L',
        '+₹1,245.00',
        'Open',
      ],
      ['Sam Rivera', 'BANKNIFTY', 'Zerodha', 'Mean Reversion', '−15', '₹7.2L', '−₹380.00', 'Open'],
    ],
    'risk-management': [
      ['Avery Patel', 'Maximum daily loss', '₹10,000', '24.5%', 'Within limit', '10:42 AM'],
      ['Sam Rivera', 'Maximum open positions', '5', '40%', 'Within limit', '10:31 AM'],
    ],
    workers: [
      ['execution-worker-01', 'Execution', 'Healthy', 'Just now', '12', '0', '10:45 AM'],
      ['marketdata-worker-02', 'Market data', 'Degraded', '2 min ago', '8', '2', '10:43 AM'],
    ],
    notifications: [
      ['Worker heartbeat delayed', 'Worker alert', '—', '10:43 AM', 'Unread'],
      ['Broker connection restored', 'Broker alert', 'Avery Patel', '10:38 AM', 'Read'],
    ],
    'audit-logs': [
      ['Jordan Lee', 'Sub-Admin', 'Updated strategy', 'Strategy', '192.0.2.12', '10:42 AM'],
      ['Taylor Chen', 'Super Admin', 'Assigned user', 'Assignment', '192.0.2.18', '10:30 AM'],
    ],
    'system-settings': [
      ['Order polling interval', '5 seconds', 'Nov 20, 2026', 'System'],
      ['Session timeout', '30 minutes', 'Nov 18, 2026', 'System'],
    ],
  },
}

export function getDemoRows(userRole: UserRole, section: string): string[][] {
  return demoRows[userRole]?.[section] ?? []
}
