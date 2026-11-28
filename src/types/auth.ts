export type UserRole = 'normal-user' | 'sub-admin' | 'super-admin'

const roleDashboardPaths: Record<UserRole, string> = {
  'normal-user': '/user/dashboard',
  'sub-admin': '/sub-admin/dashboard',
  'super-admin': '/super-admin/dashboard',
}

export function getRoleDashboardPath(role: UserRole): string {
  return roleDashboardPaths[role]
}

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
  isActive: boolean
  isBlocked: boolean
}

export interface AuthResponse {
  user: AuthUser
}
