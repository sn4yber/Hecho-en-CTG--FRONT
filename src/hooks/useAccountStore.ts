import { useCallback, useState } from "react"
import type { AccountProfile, AccountRole } from "@/types/accounts"
import { demoAccountRepository } from "@/services/accountRepository"

export function useAccountStore() {
  const [accounts, setAccounts] = useState(() => demoAccountRepository.list())
  const [activeAccount, setActiveAccount] = useState<AccountProfile | null>(() => demoAccountRepository.getActive())

  const sync = useCallback((nextActive?: AccountProfile | null) => {
    setAccounts(demoAccountRepository.list())
    if (nextActive !== undefined) setActiveAccount(nextActive)
  }, [])

  const selectAccount = useCallback((accountId: string) => {
    const account = demoAccountRepository.select(accountId)
    sync(account)
    return account
  }, [sync])

  const signInWithEmail = useCallback((email: string) => {
    const account = demoAccountRepository.findByEmail(email)
    const selected = account ? demoAccountRepository.select(account.id) : null
    sync(selected)
    return selected
  }, [sync])

  const registerAccount = useCallback((role: AccountRole, fullName: string, email: string) => {
    const account = demoAccountRepository.createAccount(role, fullName, email)
    if (!account) return null
    const selected = demoAccountRepository.select(account.id)
    sync(selected)
    return selected
  }, [sync])

  const signInWithGoogle = useCallback((role: AccountRole, fullName: string, email: string) => {
    const account = demoAccountRepository.signInWithGoogle(role, fullName, email)
    const selected = demoAccountRepository.select(account.id)
    sync(selected)
    return selected
  }, [sync])

  const switchRole = useCallback((role: AccountRole) => {
    if (!activeAccount) return null
    const updated = demoAccountRepository.setRole(activeAccount.id, role)
    sync(updated)
    return updated
  }, [activeAccount, sync])

  const signOut = useCallback(() => {
    demoAccountRepository.clearSession()
    setActiveAccount(null)
  }, [])

  const createProviderAccount = useCallback((hostId: string, fullName: string, email: string) => {
    const account = demoAccountRepository.createProvider(hostId, fullName, email)
    const selected = demoAccountRepository.select(account.id)
    sync(selected)
    return selected
  }, [sync])

  const awardPoints = useCallback((accountId: string | undefined, points: number, label: string) => {
    if (!accountId || points <= 0) return
    const updated = demoAccountRepository.awardPoints(accountId, points, label)
    if (updated?.id === activeAccount?.id) setActiveAccount(updated)
    setAccounts(demoAccountRepository.list())
  }, [activeAccount?.id])

  return { accounts, activeAccount, selectAccount, signInWithEmail, registerAccount, signInWithGoogle, switchRole, signOut, createProviderAccount, awardPoints }
}
