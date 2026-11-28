export type UserRole = 'normal-user' | 'sub-admin' | 'super-admin'

export interface AuthUser {
  id: string
  name: string
  email: string
  role: UserRole
}

export interface AuthResponse {
  user: AuthUser
}
