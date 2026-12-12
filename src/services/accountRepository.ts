import { DEMO_ACCOUNTS } from "@/data/demoAccounts"
import type { AccountProfile, AccountRepository } from "@/types/accounts"

const ACCOUNTS_KEY = "yosoyctg_accounts_demo_v1"
const SESSION_KEY = "yosoyctg_account_session_demo_v1"

function readAccounts(): AccountProfile[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY)
    if (!raw) return DEMO_ACCOUNTS.map((account) => ({ ...account, activity: [...account.activity] }))
    const saved = JSON.parse(raw) as AccountProfile[]
    const knownIds = new Set(saved.map((account) => account.id))
    return [...saved, ...DEMO_ACCOUNTS.filter((account) => !knownIds.has(account.id))]
  } catch {
    return DEMO_ACCOUNTS.map((account) => ({ ...account, activity: [...account.activity] }))
  }
}

function writeAccounts(accounts: AccountProfile[]) {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
  } catch {
    // The demo remains usable when browser storage is disabled.
  }
}

export const demoAccountRepository: AccountRepository = {
  list: readAccounts,
  getActive() {
    try {
      const activeId = window.localStorage.getItem(SESSION_KEY)
      return activeId ? readAccounts().find((account) => account.id === activeId) ?? null : null
    } catch {
      return null
    }
  },
  select(accountId) {
    const account = readAccounts().find((item) => item.id === accountId)
    if (!account) return null
    try {
      window.localStorage.setItem(SESSION_KEY, account.id)
    } catch {
      // The in-memory session still works for this page load.
    }
    return account
  },
  clearSession() {
    try {
      window.localStorage.removeItem(SESSION_KEY)
    } catch {
      // Ignore restricted storage.
    }
  },
  createAccount(role, fullName, email) {
    const accounts = readAccounts()
    if (accounts.some((account) => account.email.toLowerCase() === email.toLowerCase())) return null
    const account: AccountProfile = {
      id: `demo-${role}-${Date.now()}`,
      role,
      roles: [role],
      authProvider: "email",
      fullName: fullName.trim(),
      email: email.trim().toLowerCase(),
      joinedAt: new Date().toISOString().slice(0, 10),
      points: 0,
      avatarColor: role === "prestador" ? "#C1272D" : "#1F7A3E",
      activity: [],
    }
    writeAccounts([...accounts, account])
    return account
  },
  signInWithGoogle(role, fullName, email) {
    const normalizedEmail = email.trim().toLowerCase()
    const accounts = readAccounts()
    const existing = accounts.find((account) => account.email.toLowerCase() === normalizedEmail)
    if (existing) {
      const updated: AccountProfile = {
        ...existing,
        authProvider: "google",
        fullName: existing.fullName || fullName.trim(),
      }
      writeAccounts(accounts.map((account) => (account.id === existing.id ? updated : account)))
      return updated
    }
    const account: AccountProfile = {
      id: `demo-google-${role}-${Date.now()}`,
      role,
      roles: [role],
      authProvider: "google",
      fullName: fullName.trim(),
      email: normalizedEmail,
      joinedAt: new Date().toISOString().slice(0, 10),
      points: 0,
      avatarColor: role === "prestador" ? "#C1272D" : "#1F7A3E",
      activity: [],
    }
    writeAccounts([...accounts, account])
    return account
  },
  findByEmail(email) {
    return readAccounts().find((account) => account.email.toLowerCase() === email.trim().toLowerCase()) ?? null
  },
  setRole(accountId, role) {
    const accounts = readAccounts()
    let updated: AccountProfile | null = null
    writeAccounts(accounts.map((account) => {
      if (account.id !== accountId || !account.roles.includes(role)) return account
      updated = { ...account, role }
      return updated
    }))
    return updated
  },
  createProvider(hostId, fullName, email) {
    const accounts = readAccounts()
    const existing = accounts.find((account) => account.email.toLowerCase() === email.toLowerCase() || account.hostId === hostId)
    if (existing) {
      const updated = { ...existing, role: "prestador" as const, roles: [...new Set([...existing.roles, "prestador" as const])], hostId }
      writeAccounts(accounts.map((account) => account.id === existing.id ? updated : account))
      return updated
    }
    const account: AccountProfile = {
      id: `demo-provider-${hostId}`,
      role: "prestador",
      roles: ["prestador"],
      fullName,
      email,
      hostId,
      joinedAt: new Date().toISOString().slice(0, 10),
      points: 0,
      avatarColor: "#C1272D",
      activity: [],
    }
    writeAccounts([...accounts, account])
    return account
  },
  awardPoints(accountId, points, label) {
    const accounts = readAccounts()
    let updated: AccountProfile | null = null
    const next = accounts.map((account) => {
      if (account.id !== accountId) return account
      updated = {
        ...account,
        points: account.points + points,
        activity: [
          { id: `reward-${Date.now()}-${accountId}`, label, points, createdAt: new Date().toISOString().slice(0, 10) },
          ...account.activity,
        ],
      }
      return updated
    })
    writeAccounts(next)
    return updated
  },
}
