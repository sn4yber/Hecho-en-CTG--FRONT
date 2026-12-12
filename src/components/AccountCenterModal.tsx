import { useEffect, useRef } from "react"
import type { AccountProfile, AccountRole } from "@/types/accounts"
import type { Booking, Experience } from "@/types/marketplace"
import { getInitials } from "@/utils/format"
import {
  CloseIcon,
  GoogleIcon,
  MapPinIcon,
  TicketIcon,
} from "@/components/Icons"
import { AuthScene } from "@/components/auth/AuthScene"
import type { PlatformData } from "@/components/panels/types"

export const ROLE_LABELS: Record<AccountRole, { badge: string; panel: string; enter: string }> = {
  turista: { badge: "Turista", panel: "Cuenta de turista", enter: "Entrar como turista" },
  prestador: { badge: "Prestador local", panel: "Panel de prestador", enter: "Abrir panel de prestador" },
  enlace: { badge: "Enlace local", panel: "Panel de enlace local", enter: "Abrir panel de enlace" },
  administracion: { badge: "Administración", panel: "Panel de administración", enter: "Abrir administración" },
}

export type AccountCenterMode = "login" | "register" | "dashboard"

interface AccountCenterModalProps {
  open: boolean
  mode: AccountCenterMode
  registrationRole: AccountRole
  accounts: AccountProfile[]
  activeAccount: AccountProfile | null
  platform: PlatformData
  favorites: string[]
  onSelectAccount: (id: string) => void
  onLogin: (email: string) => boolean
  onRegister: (role: AccountRole, name: string, email: string) => boolean
  onGoogleAuth: (role: AccountRole, name: string, email: string) => void
  onSwitchRole: (role: AccountRole) => void
  onModeChange: (mode: AccountCenterMode) => void
  onSignOut: () => void
  onClose: () => void
  onOpenBookings: () => void
  onCompleteBooking: (id: string) => void
  onSelectExperience: (experience: Experience) => void
  onLeaveReview: (experience: Experience, booking: Booking) => void
  onOpenHostOnboarding: () => void
}

function Avatar({ account, size = "md" }: { account: AccountProfile; size?: "sm" | "md" | "lg" }) {
  const dimensions =
    size === "lg" ? "h-16 w-16 text-xl" : size === "sm" ? "h-9 w-9 text-xs" : "h-12 w-12 text-base"
  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-display font-extrabold text-white ${dimensions}`}
      style={{ backgroundColor: account.avatarColor }}
      aria-hidden="true"
    >
      {getInitials(account.fullName)}
    </span>
  )
}

export function AccountCenterModal({
  open,
  mode,
  registrationRole,
  accounts,
  activeAccount,
  platform,
  favorites,
  onSelectAccount,
  onLogin,
  onRegister,
  onGoogleAuth,
  onSwitchRole,
  onModeChange,
  onSignOut,
  onClose,
  onOpenBookings,
  onCompleteBooking,
  onSelectExperience,
  onLeaveReview,
  onOpenHostOnboarding,
}: AccountCenterModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  // Sync native <dialog> open/close state
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) {
      dialog.showModal()
    } else if (!open && dialog.open) {
      dialog.close()
    }
  }, [open])

  // Fallback light-dismiss for browsers without <dialog closedby="any">
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return
    let pressedOutside = false
    const isOutside = (event: PointerEvent) => {
      const rect = dialog.getBoundingClientRect()
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      )
    }
    const onPointerDown = (event: PointerEvent) => {
      pressedOutside = isOutside(event)
    }
    const onPointerUp = (event: PointerEvent) => {
      if (pressedOutside && isOutside(event)) {
        dialog.close()
      }
      pressedOutside = false
    }
    dialog.addEventListener("pointerdown", onPointerDown)
    dialog.addEventListener("pointerup", onPointerUp)
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown)
      dialog.removeEventListener("pointerup", onPointerUp)
    }
  }, [])

  const { hosts } = platform
  const profile = activeAccount
  const authMode = !profile && mode !== "dashboard" ? mode : null
  return (
    <dialog
      ref={dialogRef}
      className={authMode ? "ctg-dialog ctg-dialog--glass" : "ctg-dialog"}
      aria-labelledby="account-center-title"
      // Solo si lo cierra la persona: al pasar a Mi espacio el diálogo se cierra por código.
      onClose={() => {
        if (open) onClose()
      }}
      {...({ closedby: "any" } as Record<string, string>)}
    >
      {authMode ? (
        open && (
          <AuthScene
            mode={authMode}
            registrationRole={registrationRole}
            accounts={accounts}
            onSelectAccount={onSelectAccount}
            onLogin={onLogin}
            onRegister={onRegister}
            onGoogleAuth={onGoogleAuth}
            onModeChange={onModeChange}
            onClose={onClose}
          />
        )
      ) : (
      <div className="w-full overflow-hidden rounded-[28px] border border-border bg-arena-soft shadow-2xl">
        {/* Top Bar */}
        <header className="flex items-center justify-between gap-4 border-b border-border bg-cal px-5 py-4 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-verde text-white">
              <TicketIcon className="h-4 w-4" />
            </span>
            <h1 id="account-center-title" className="truncate font-display text-lg font-extrabold text-tinta sm:text-xl">
              Tu cuenta yosoyctg
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar ventana de cuenta"
              className="flex h-11 w-11 items-center justify-center rounded-full text-tinta-muted transition duration-150 ease-out hover:bg-arena-soft hover:text-tinta active:scale-95"
            >
              <CloseIcon className="h-5 w-5" />
            </button>
          </div>
        </header>

        <div className="max-h-[calc(100dvh-104px)] overflow-y-auto">
            <div className="mx-auto max-w-3xl p-5 sm:p-8">
              <p className="text-center text-sm leading-relaxed text-tinta-muted">
                Elige un perfil de prueba o inicia sesión para guardar experiencias y gestionar tus reservas.
              </p>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {accounts.map((account) => {
                  const accountHost = account.hostId ? hosts.find((item) => item.id === account.hostId) : undefined
                  return (
                    <article
                      key={account.id}
                      className="rounded-3xl border border-border bg-cal p-5 transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-lg"
                    >
                      <div className="flex items-start gap-3">
                        <Avatar account={account} />
                        <div className="min-w-0 flex-1">
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide ${
                              account.role === "turista"
                                ? "bg-verde-soft text-verde"
                                : "bg-rojo/10 text-rojo"
                            }`}
                          >
                            {ROLE_LABELS[account.role].badge}
                          </span>
                          <h2 className="mt-2 font-display text-lg font-bold text-tinta">{account.fullName}</h2>
                          <p className="truncate text-xs text-tinta-muted">
                            {account.role === "prestador" ? accountHost?.role ?? "Panel de prestador" : account.email}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onSelectAccount(account.id)}
                        className="mt-4 inline-flex min-h-11 w-full items-center justify-center rounded-full bg-verde px-4 text-sm font-bold text-white transition duration-150 ease-out hover:bg-[#176332] active:scale-[0.985]"
                      >
                        {ROLE_LABELS[account.role].enter}
                      </button>
                    </article>
                  )
                })}
              </div>
            </div>
        </div>
      </div>
      )}
    </dialog>
  )
}
