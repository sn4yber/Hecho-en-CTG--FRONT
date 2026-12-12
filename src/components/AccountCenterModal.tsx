import { useEffect, useRef } from "react"
import type { AccountProfile, AccountRole } from "@/types/accounts"
import type { Booking, Experience, HostProfile } from "@/types/marketplace"
import { formatCOP, formatShortDate, getInitials } from "@/utils/format"
import {
  CloseIcon,
  GoogleIcon,
  MapPinIcon,
  TicketIcon,
} from "@/components/Icons"
import { AuthScene } from "@/components/auth/AuthScene"
import { AdminPanel } from "@/components/panels/AdminPanel"
import { LiaisonPanel } from "@/components/panels/LiaisonPanel"
import { ProviderPanel } from "@/components/panels/ProviderPanel"
import type { PlatformData } from "@/components/panels/types"
import { getPriceLabel } from "@/services/priceRules"

const ROLE_LABELS: Record<AccountRole, { badge: string; panel: string; enter: string }> = {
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

function PointsActivity({ account }: { account: AccountProfile }) {
  return (
    <section className="rounded-3xl border border-border bg-cal p-5 sm:p-6" aria-labelledby="points-history-heading">
      <div className="flex items-start justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-verde">Reward points · Demo</span>
          <h3 id="points-history-heading" className="mt-1 font-display text-lg font-bold text-tinta">
            Actividad de puntos
          </h3>
        </div>
        <span className="rounded-full bg-amarillo/20 px-3 py-1 text-xs font-bold text-amarillo-ink tabular-nums">
          {account.points.toLocaleString("es-CO")} pts
        </span>
      </div>
      <ul className="mt-4 divide-y divide-border">
        {account.activity.slice(0, 4).map((entry) => (
          <li key={entry.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-tinta">{entry.label}</p>
              <time className="text-xs text-tinta-muted" dateTime={entry.createdAt}>
                {formatShortDate(entry.createdAt)}
              </time>
            </div>
            <span className="shrink-0 text-sm font-extrabold text-verde tabular-nums">+{entry.points} pts</span>
          </li>
        ))}
        {account.activity.length === 0 && (
          <li className="py-3 text-sm text-tinta-muted">
            Todavía no hay movimientos. Completa una reserva o publica una reseña verificada para sumar puntos.
          </li>
        )}
      </ul>
      <p className="mt-4 rounded-xl bg-arena-soft px-3 py-2 text-xs leading-relaxed text-tinta-muted">
        Los puntos de esta demostración no tienen valor monetario ni se pueden canjear todavía.
      </p>
    </section>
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

  const { experiences, hosts, bookings } = platform
  const profile = activeAccount
  const authMode = !profile && mode !== "dashboard" ? mode : null
  const currentBookings =
    profile?.role === "turista"
      ? bookings.filter((booking) => booking.travelerId === profile.id || booking.travelerEmail === profile.email)
      : []
  const host = profile?.role === "prestador" ? hosts.find((item) => item.id === profile.hostId) : undefined
  const savedExperiences = profile?.role === "turista" ? experiences.filter((item) => favorites.includes(item.id)) : []
  // Personalized recommendation for tourist post-login
  const bookedExpIds = new Set(currentBookings.map((b) => b.experienceId))
  const recommendedExperience =
    profile?.role === "turista"
      ? experiences.find((exp) => !bookedExpIds.has(exp.id) && !favorites.includes(exp.id)) ?? experiences[0]
      : undefined

  return (
    <dialog
      ref={dialogRef}
      className={authMode ? "ctg-dialog ctg-dialog--glass" : "ctg-dialog"}
      aria-labelledby="account-center-title"
      onClose={onClose}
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
            {profile ? (
              <Avatar account={profile} size="sm" />
            ) : (
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-verde text-white">
                <TicketIcon className="h-4 w-4" />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-rojo">
                yosoyctg · {profile ? "espacio activo" : "acceso local"}
              </p>
              <h1 id="account-center-title" className="truncate font-display text-lg font-extrabold text-tinta sm:text-xl">
                {profile
                  ? profile.role === "enlace" || profile.role === "administracion"
                    ? ROLE_LABELS[profile.role].badge
                    : `Hola, ${profile.role === "prestador" ? profile.fullName : profile.fullName.split(" ")[0]}`
                  : "Tu cuenta yosoyctg"}
              </h1>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {profile && (
              <button
                type="button"
                onClick={onSignOut}
                className="hidden min-h-10 rounded-full border border-border px-4 text-xs font-bold text-tinta transition duration-150 ease-out hover:border-rojo/40 hover:bg-arena-soft active:scale-[0.985] sm:inline-flex sm:items-center"
              >
                Cerrar sesión
              </button>
            )}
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
          {!profile ? (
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
          ) : (
            /* Authenticated Post-Login Dashboard */
            <div className="p-4 sm:p-7">
              <div className="flex flex-col justify-between gap-4 rounded-3xl bg-tinta p-5 text-white sm:flex-row sm:items-center sm:p-7">
                <div className="flex items-center gap-4">
                  <Avatar account={profile} size="lg" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white">
                        {ROLE_LABELS[profile.role].panel}
                      </span>
                      {profile.authProvider === "google" && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-tinta">
                          <GoogleIcon className="h-3 w-3" />
                          Google
                        </span>
                      )}
                    </div>
                    <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight sm:text-3xl">
                      {profile.fullName}
                    </h2>
                    <p className="mt-1 truncate text-sm text-white/70">{profile.email}</p>
                    {host && (
                      <p className="mt-1 inline-flex items-center gap-1 text-xs text-white/75">
                        <MapPinIcon className="h-3.5 w-3.5" />
                        {host.zone} · {host.businessName}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-col items-stretch gap-2.5 sm:items-end">
                  {(profile.role === "turista" || profile.role === "prestador") && (
                  <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 sm:min-w-44">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">Reward points</p>
                    <p className="mt-1 font-display text-3xl font-extrabold tabular-nums">
                      {profile.points.toLocaleString("es-CO")}
                    </p>
                    <p className="text-xs text-white/70">puntos disponibles</p>
                  </div>
                  )}
                  {profile.roles.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onSwitchRole(profile.role === "turista" ? "prestador" : "turista")}
                      className="min-h-9 rounded-full border border-white/25 px-3.5 text-xs font-bold text-white transition hover:bg-white/10"
                    >
                      Cambiar a {profile.role === "turista" ? "modo prestador" : "modo turista"} ↔
                    </button>
                  )}
                </div>
              </div>

              {profile.role === "turista" ? (
                <div className="mt-5 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
                  <div className="space-y-5">
                    <div className="grid grid-cols-3 gap-3">
                      <Metric label="Reservas" value={String(currentBookings.length)} />
                      <Metric label="Guardadas" value={String(savedExperiences.length)} />
                      <Metric
                        label="Reseñas"
                        value={String(currentBookings.filter((item) => item.reviewed).length)}
                      />
                    </div>

                    <section className="rounded-3xl border border-border bg-cal p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-rojo">Tu recorrido</p>
                          <h3 className="mt-1 font-display text-lg font-bold text-tinta">Mis reservas</h3>
                        </div>
                        <button
                          type="button"
                          onClick={onOpenBookings}
                          className="min-h-9 rounded-full border border-border px-3.5 text-xs font-bold text-tinta transition hover:border-verde hover:text-verde"
                        >
                          Ver todas
                        </button>
                      </div>

                      {currentBookings.length ? (
                        <div className="mt-4 space-y-3">
                          {currentBookings.slice(0, 4).map((booking) => {
                            const exp = experiences.find((item) => item.id === booking.experienceId)
                            return (
                              <div key={booking.id} className="rounded-2xl border border-border/70 bg-arena-soft p-3.5">
                                <BookingLine booking={booking} />
                                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border/60 pt-2.5">
                                  <span className="text-xs font-semibold text-tinta tabular-nums">
                                    {formatCOP(booking.totalAmount)} · {booking.guests}{" "}
                                    {booking.guests === 1 ? "viajero" : "viajeros"}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    {exp && (
                                      <button
                                        type="button"
                                        onClick={() => onSelectExperience(exp)}
                                        className="min-h-8 rounded-full border border-border bg-cal px-3 text-xs font-bold text-tinta transition hover:border-tinta/40"
                                      >
                                        Ver
                                      </button>
                                    )}
                                    {booking.status === "confirmada" && (
                                      <button
                                        type="button"
                                        onClick={() => onCompleteBooking(booking.id)}
                                        className="min-h-8 rounded-full bg-verde px-3 text-xs font-bold text-white transition hover:bg-[#176332]"
                                      >
                                        Marcar realizada
                                      </button>
                                    )}
                                    {booking.status === "completada" && !booking.reviewed && exp && (
                                      <button
                                        type="button"
                                        onClick={() => onLeaveReview(exp, booking)}
                                        className="min-h-8 rounded-full bg-amarillo px-3 text-xs font-extrabold text-tinta transition hover:brightness-95"
                                      >
                                        Dejar reseña (+pts)
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      ) : (
                        <div className="mt-4 rounded-2xl bg-arena-soft p-4">
                          <p className="text-sm leading-relaxed text-tinta-muted">
                            Aún no tienes reservas. Explora los barrios de Cartagena y reserva directo con un anfitrión local.
                          </p>
                          <button
                            type="button"
                            onClick={onClose}
                            className="mt-3 inline-flex min-h-10 items-center rounded-full bg-verde px-4 text-xs font-bold text-white transition hover:bg-[#176332]"
                          >
                            Explorar experiencias →
                          </button>
                        </div>
                      )}
                    </section>

                    <section className="rounded-3xl border border-border bg-cal p-5">
                      <h3 className="font-display text-lg font-bold text-tinta">Experiencias guardadas</h3>
                      {savedExperiences.length ? (
                        <ul className="mt-3 divide-y divide-border">
                          {savedExperiences.slice(0, 4).map((item) => (
                            <li key={item.id}>
                              <button
                                type="button"
                                onClick={() => onSelectExperience(item)}
                                className="flex min-h-12 w-full items-center justify-between gap-3 py-2.5 text-left transition hover:text-verde"
                              >
                                <span className="min-w-0">
                                  <span className="block truncate text-sm font-semibold text-tinta">{item.title}</span>
                                  <span className="mt-0.5 block text-xs text-tinta-muted">
                                    {item.zone} · {getPriceLabel(item)}
                                  </span>
                                </span>
                                <span className="shrink-0 text-xs font-bold text-verde">Abrir →</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="mt-2 text-sm text-tinta-muted">
                          Toca el corazón en cualquier experiencia del catálogo para guardarla aquí.
                        </p>
                      )}
                    </section>
                  </div>

                  <div className="space-y-5">
                    {recommendedExperience && (
                      <section className="rounded-3xl border border-border bg-cal p-5">
                        <span className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-verde">
                          Siguiente plan sugerido
                        </span>
                        <h3 className="mt-1 font-display text-lg font-bold text-tinta">
                          {recommendedExperience.title}
                        </h3>
                        <p className="mt-1 text-xs text-tinta-muted">
                          {recommendedExperience.zone} · {getPriceLabel(recommendedExperience)}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectExperience(recommendedExperience)}
                          className="mt-3 inline-flex min-h-10 items-center rounded-full bg-tinta px-4 text-xs font-bold text-white transition hover:bg-tinta/90"
                        >
                          Descubrir experiencia →
                        </button>
                      </section>
                    )}
                    <PointsActivity account={profile} />
                  </div>
                </div>
              ) : profile.role === "enlace" && profile.zone ? (
                <LiaisonPanel zone={profile.zone} platform={platform} />
              ) : profile.role === "administracion" ? (
                <AdminPanel platform={platform} />
              ) : host ? (
                <>
                  <ProviderPanel
                    key={host.id}
                    host={host}
                    platform={platform}
                    onCompleteBooking={onCompleteBooking}
                    onOpenExperience={onSelectExperience}
                    onPublish={onOpenHostOnboarding}
                  />
                  <div className="mt-5">
                    <PointsActivity account={profile} />
                  </div>
                </>
              ) : (
                <div className="mt-5 rounded-3xl border border-border bg-cal p-6">
                  <p className="text-sm text-tinta-muted">Todavía no tienes un perfil de prestador publicado.</p>
                  <button type="button" onClick={onOpenHostOnboarding} className="ctg-btn ctg-btn--verde mt-4">
                    Publicar mi servicio
                  </button>
                </div>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
                <p className="text-[11px] text-tinta-muted">
                  Panel de demostración · los puntos y métricas son de prueba
                </p>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="min-h-11 rounded-full border border-border bg-cal px-4 text-xs font-bold text-tinta transition hover:border-rojo hover:text-rojo sm:hidden"
                >
                  Cerrar sesión
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
      )}
    </dialog>
  )
}

function Metric({ label, value, compact = false }: { label: string; value: string; compact?: boolean }) {
  return (
    <div className="min-w-0 rounded-2xl border border-border bg-cal p-3 sm:p-4">
      <p className="text-[10px] font-bold uppercase tracking-wide text-tinta-muted">{label}</p>
      <p
        className={`mt-1 truncate font-display font-extrabold leading-tight text-tinta tabular-nums ${
          compact ? "text-sm sm:text-base" : "text-2xl"
        }`}
      >
        {value}
      </p>
    </div>
  )
}

function BookingLine({ booking }: { booking: Booking }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-tinta">{booking.experienceTitle}</p>
        <p className="mt-1 inline-flex items-center gap-1 text-xs text-tinta-muted">
          <MapPinIcon className="h-3.5 w-3.5" />
          {booking.zone} · {formatShortDate(booking.date)}
        </p>
      </div>
      <span
        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${
          booking.status === "completada" ? "bg-verde-soft text-verde" : "bg-amarillo/20 text-amarillo-ink"
        }`}
      >
        {booking.status === "completada" ? "Realizada" : "Confirmada"}
      </span>
    </div>
  )
}
