export interface DashboardStat {
  label: string
  value: string
  change?: string
  trend?: 'up' | 'down'
}

export interface PerformancePoint {
  date: string
  pnl: number
}

export interface DashboardSummary {
  stats: DashboardStat[]
  performance: PerformancePoint[]
  activity: { id: string; title: string; detail: string; time: string }[]
}
