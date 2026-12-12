export type AccountRole = "turista" | "prestador"
export type AuthProvider = "email" | "google"

export interface RewardActivity {
  id: string
  label: string
  points: number
  createdAt: string
}

export interface AccountProfile {
  id: string
  role: AccountRole
  roles: AccountRole[]
  authProvider?: AuthProvider
  fullName: string
  email: string
  hostId?: string
  joinedAt: string
  points: number
  avatarColor: string
  activity: RewardActivity[]
}

export interface AccountRepository {
  list(): AccountProfile[]
  getActive(): AccountProfile | null
  select(accountId: string): AccountProfile | null
  clearSession(): void
  createAccount(role: AccountRole, fullName: string, email: string): AccountProfile | null
  signInWithGoogle(role: AccountRole, fullName: string, email: string): AccountProfile
  findByEmail(email: string): AccountProfile | null
  setRole(accountId: string, role: AccountRole): AccountProfile | null
  createProvider(hostId: string, fullName: string, email: string): AccountProfile
  awardPoints(accountId: string, points: number, label: string): AccountProfile | null
}
