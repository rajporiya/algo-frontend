import { Link, Outlet, useNavigate, useRouterState } from '@tanstack/react-router'
import {
  Activity,
  Bell,
  BriefcaseBusiness,
  ChartNoAxesCombined,
  ChevronLeft,
  ChevronRight,
  CircleDollarSign,
  ClipboardList,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Shield,
  Users,
  X,
} from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { getApiErrorMessage } from '@/lib/api/axios'
import { cn } from '@/lib/utils/cn'
import { useAuthStore } from '@/stores/auth/auth.store'
import type { UserRole } from '@/types/auth'

const navByRole = {
  'normal-user': [
    { label: 'Home', path: '/user/dashboard', icon: LayoutDashboard },
    { label: 'Strategies', path: '/user/strategies', icon: ChartNoAxesCombined },
    { label: 'Brokers', path: '/user/brokers', icon: BriefcaseBusiness },
    { label: 'Transactions', path: '/user/transactions', icon: CircleDollarSign },
    { label: 'Orders', path: '/user/orders', icon: ClipboardList },
    { label: 'Trades', path: '/user/trades', icon: Activity },
    { label: 'Positions', path: '/user/positions', icon: Gauge },
    { label: 'Backtesting', path: '/user/backtesting', icon: ChartNoAxesCombined },
    { label: 'Risk Management', path: '/user/risk-management', icon: Shield },
    { label: 'Notifications', path: '/user/notifications', icon: Bell },
    { label: 'Settings', path: '/user/settings', icon: Settings },
  ],
  'sub-admin': [
    { label: 'Dashboard', path: '/sub-admin/dashboard', icon: LayoutDashboard },
    { label: 'Assigned Users', path: '/sub-admin/assigned-users', icon: Users },
    { label: 'Strategies', path: '/sub-admin/strategies', icon: ChartNoAxesCombined },
    { label: 'Brokers', path: '/sub-admin/brokers', icon: BriefcaseBusiness },
    { label: 'Trading Activity', path: '/sub-admin/trading-activity', icon: Activity },
    { label: 'Orders', path: '/sub-admin/orders', icon: ClipboardList },
    { label: 'Positions', path: '/sub-admin/positions', icon: Gauge },
    { label: 'Notifications', path: '/sub-admin/notifications', icon: Bell },
    { label: 'Settings', path: '/sub-admin/settings', icon: Settings },
  ],
  'super-admin': [
    { label: 'Dashboard', path: '/super-admin/dashboard', icon: LayoutDashboard },
    { label: 'Users', path: '/super-admin/users', icon: Users },
    { label: 'Sub-Admins', path: '/super-admin/sub-admins', icon: Shield },
    { label: 'User Assignments', path: '/super-admin/assignments', icon: ClipboardList },
    { label: 'Brokers', path: '/super-admin/brokers', icon: BriefcaseBusiness },
    { label: 'Strategies', path: '/super-admin/strategies', icon: ChartNoAxesCombined },
    { label: 'Trading Monitor', path: '/super-admin/trading-monitor', icon: Activity },
    { label: 'Orders', path: '/super-admin/orders', icon: ClipboardList },
    { label: 'Trades', path: '/super-admin/trades', icon: CircleDollarSign },
    { label: 'Positions', path: '/super-admin/positions', icon: Gauge },
    { label: 'Risk Management', path: '/super-admin/risk-management', icon: Shield },
    { label: 'Worker Monitoring', path: '/super-admin/workers', icon: Activity },
    { label: 'Notifications', path: '/super-admin/notifications', icon: Bell },
    { label: 'Audit Logs', path: '/super-admin/audit-logs', icon: ClipboardList },
    { label: 'System Settings', path: '/super-admin/system-settings', icon: Settings },
  ],
} satisfies Record<UserRole, { label: string; path: string; icon: typeof LayoutDashboard }[]>

const roleLabel: Record<UserRole, string> = {
  'normal-user': 'Trader',
  'sub-admin': 'Sub-Admin',
  'super-admin': 'Super Admin',
}

export function AppLayout({ panelRole }: { panelRole: UserRole }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const user = useAuthStore((state) => state.user)
  const signOut = useAuthStore((state) => state.signOut)
  const navigate = useNavigate()
  const pathname = useRouterState({ select: (state) => state.location.pathname })
  const nav = navByRole[panelRole]

  async function handleSignOut() {
    try {
      await signOut()
    } catch (error) {
      toast.error(getApiErrorMessage(error))
    } finally {
      await navigate({ href: '/auth/login' })
    }
  }

  return (
    <div className="min-h-screen bg-page">
      <header className="fixed inset-x-0 top-0 z-30 flex h-16 items-center justify-between bg-brand px-4 text-white shadow-sm md:px-6">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/15 hover:text-white md:hidden"
            aria-label="Open navigation"
            onClick={() => setMobileOpen(true)}
          >
            <Menu className="size-5" />
          </Button>
          <span className="text-lg font-bold tracking-tight">
            zippix<span className="font-normal">.trade</span>
          </span>
          <span className="hidden rounded-full bg-white/15 px-2.5 py-1 text-xs text-white/90 sm:inline-flex">
            {roleLabel[panelRole]}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/15 hover:text-white"
            aria-label="Notifications"
          >
            <Bell className="size-5" />
          </Button>
          <div className="hidden text-right sm:block">
            <div className="text-sm font-medium">{user?.name ?? 'Account'}</div>
            <div className="text-xs text-white/75">{user?.email}</div>
          </div>
          <span className="flex size-9 items-center justify-center rounded-full bg-white/20 text-sm font-semibold">
            {user?.name?.slice(0, 1) ?? 'A'}
          </span>
        </div>
      </header>

      {mobileOpen && (
        <button
          type="button"
          className="fixed inset-0 z-40 bg-slate-950/40 md:hidden"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}
      <aside
        className={cn(
          'fixed bottom-0 left-0 top-16 z-50 flex w-64 flex-col border-r border-line bg-white transition-transform md:z-20 md:translate-x-0',
          collapsed && 'md:w-[76px]',
          mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'
        )}
      >
        <div className="flex h-12 items-center justify-between px-4 text-xs font-semibold uppercase tracking-wide text-muted">
          {!collapsed && <span>Workspace</span>}
          <Button
            variant="ghost"
            size="icon"
            className="hidden size-8 md:inline-flex"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />}
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="size-8 md:hidden"
            aria-label="Close navigation"
            onClick={() => setMobileOpen(false)}
          >
            <X className="size-4" />
          </Button>
        </div>
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-3">
          {nav.map(({ label, path, icon: Icon }) => {
            const active =
              pathname === path ||
              (path !== `/${panelRole}/dashboard` && pathname.startsWith(`${path}/`))
            return (
              <Link
                key={path}
                to={path}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? label : undefined}
                className={cn(
                  'flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition-colors',
                  active
                    ? 'bg-sky-50 font-medium text-brand'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-ink',
                  collapsed && 'md:justify-center md:px-0'
                )}
              >
                <Icon className="size-[18px] shrink-0" />
                <span className={cn(collapsed && 'md:hidden')}>{label}</span>
              </Link>
            )
          })}
        </nav>
        <div className="border-t border-line p-3">
          <button
            type="button"
            className={cn(
              'flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm text-slate-600 hover:bg-red-50 hover:text-red-700',
              collapsed && 'md:justify-center md:px-0'
            )}
            onClick={() => void handleSignOut()}
          >
            <LogOut className="size-[18px] shrink-0" />
            <span className={cn(collapsed && 'md:hidden')}>Sign out</span>
          </button>
        </div>
      </aside>

      <main
        className={cn(
          'min-h-screen pt-16 transition-[padding] md:pl-64',
          collapsed && 'md:pl-[76px]'
        )}
      >
        <div className="mx-auto max-w-[1600px] p-4 md:p-7">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
