import { useEffect, useId, useRef, useState } from "react"
import type { AccountProfile, AccountRole } from "@/types/accounts"
import type { Booking, Experience, HostProfile } from "@/types/marketplace"
import { formatCOP, formatShortDate, getAverageRating, getInitials } from "@/utils/format"
import {
  CheckCircleIcon,
  CloseIcon,
  EyeIcon,
  EyeOffIcon,
  GoogleIcon,
  MapPinIcon,
  PlusIcon,
  TicketIcon,
  VerifiedBadgeIcon,
} from "@/components/Icons"

export type AccountCenterMode = "login" | "register" | "dashboard"

interface AccountCenterModalProps {
  open: boolean
  mode: AccountCenterMode
  registrationRole: AccountRole
  accounts: AccountProfile[]
  activeAccount: AccountProfile | null
  bookings: Booking[]
  experiences: Experience[]
  hosts: HostProfile[]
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

interface GoogleDemoAccount {
  name: string
  email: string
  hint: string
}

const GOOGLE_DEMO_PROFILES: GoogleDemoAccount[] = [
  {
    name: "Camila Mendoza",
    email: "camila.mendoza@gmail.com",
    hint: "Cuenta personal · Google",
  },
  {
    name: "Mateo Arango",
    email: "mateo.arango@gmail.com",
    hint: "Cuenta Google Workspace",
  },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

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
  bookings,
  experiences,
  hosts,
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
  const nameInputRef = useRef<HTMLInputElement | null>(null)
  const emailInputRef = useRef<HTMLInputElement | null>(null)
  const passwordInputRef = useRef<HTMLInputElement | null>(null)

  const formId = useId().replace(/:/g, "")

  const [authName, setAuthName] = useState("")
  const [authEmail, setAuthEmail] = useState("")
  const [authPassword, setAuthPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [authRole, setAuthRole] = useState<AccountRole>(registrationRole)
  const [authError, setAuthError] = useState("")
  const [touched, setTouched] = useState<{ name?: boolean; email?: boolean; password?: boolean }>({})
  const [submitted, setSubmitted] = useState(false)
  const [googleChooserOpen, setGoogleChooserOpen] = useState(false)
  const [customGoogleEmail, setCustomGoogleEmail] = useState("")
  const [customGoogleError, setCustomGoogleError] = useState("")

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

  // Reset form state on mode or open change
  useEffect(() => {
    setAuthError("")
    setAuthName("")
    setAuthEmail("")
    setAuthPassword("")
    setShowPassword(false)
    setTouched({})
    setSubmitted(false)
    setGoogleChooserOpen(false)
    setCustomGoogleEmail("")
    setCustomGoogleError("")
    setAuthRole(registrationRole)
  }, [mode, registrationRole, open])

  const isRegister = mode === "register"
  const nameError =
    isRegister && (touched.name || submitted) && authName.trim().length < 2
      ? "Escribe tu nombre y apellido (mínimo 2 caracteres)."
      : ""
  const emailError =
    (touched.email || submitted) && !EMAIL_PATTERN.test(authEmail.trim())
      ? "Ingresa un correo válido, por ejemplo tu@correo.com."
      : ""
  const passwordError =
    (touched.password || submitted) &&
    (isRegister ? authPassword.length < 8 : authPassword.length === 0)
      ? isRegister
        ? "Usa al menos 8 caracteres para proteger tu cuenta."
        : "Ingresa tu contraseña para continuar."
      : ""

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    setAuthError("")

    const invalidName = isRegister && authName.trim().length < 2
    const invalidEmail = !EMAIL_PATTERN.test(authEmail.trim())
    const invalidPassword = isRegister ? authPassword.length < 8 : authPassword.length === 0

    if (invalidName) {
      nameInputRef.current?.focus()
      return
    }
    if (invalidEmail) {
      emailInputRef.current?.focus()
      return
    }
    if (invalidPassword) {
      passwordInputRef.current?.focus()
      return
    }

    if (isRegister) {
      const created = onRegister(authRole, authName, authEmail)
      if (!created) {
        setAuthError("Ya existe una cuenta con ese correo. Inicia sesión para continuar.")
        emailInputRef.current?.focus()
      }
      return
    }

    const ok = onLogin(authEmail)
    if (!ok) {
      setAuthError("No encontramos ese correo. Regístrate o entra con uno de los perfiles de prueba.")
      emailInputRef.current?.focus()
    }
  }

  const handleCustomGoogleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = customGoogleEmail.trim()
    if (!EMAIL_PATTERN.test(trimmed)) {
      setCustomGoogleError("Ingresa un correo de Google válido.")
      return
    }
    const derivedName = trimmed
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase())
    onGoogleAuth(authRole, derivedName || "Viajero Google", trimmed)
  }

  const profile = activeAccount
  const currentBookings = profile
    ? profile.role === "turista"
      ? bookings.filter((booking) => booking.travelerId === profile.id || booking.travelerEmail === profile.email)
      : bookings.filter(
          (booking) =>
            booking.hostId === profile.hostId ||
            hosts.find((host) => host.id === profile.hostId)?.name === booking.hostName
        )
    : []
  const host = profile?.role === "prestador" ? hosts.find((item) => item.id === profile.hostId) : undefined
  const myExperiences = profile?.role === "prestador" ? experiences.filter((item) => item.hostId === profile.hostId) : []
  const savedExperiences = profile?.role === "turista" ? experiences.filter((item) => favorites.includes(item.id)) : []
  const grossBookings = currentBookings.reduce((total, booking) => total + booking.totalAmount, 0)
  const reviewValues = myExperiences.flatMap((item) => item.reviews)
  const rating = getAverageRating(reviewValues)

  // Personalized recommendation for tourist post-login
  const bookedExpIds = new Set(currentBookings.map((b) => b.experienceId))
  const recommendedExperience =
    profile?.role === "turista"
      ? experiences.find((exp) => !bookedExpIds.has(exp.id) && !favorites.includes(exp.id)) ?? experiences[0]
      : undefined

  return (
    <dialog
      ref={dialogRef}
      className="ctg-dialog"
      aria-labelledby="account-center-title"
      onClose={onClose}
      {...({ closedby: "any" } as Record<string, string>)}
    >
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
                  ? `Hola, ${profile.fullName.split(" ")[0]}`
                  : mode === "register"
                    ? "Crea tu cuenta"
                    : mode === "login"
                      ? "Inicia sesión"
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
          {!profile && (mode === "register" || mode === "login") ? (
            <div className="grid md:grid-cols-[0.86fr_1.14fr]">
              {/* Editorial Left Column */}
              <aside
                className={`relative hidden flex-col justify-between overflow-hidden p-8 text-white md:flex ${
                  isRegister ? "bg-tinta" : "bg-[#195E31]"
                }`}
              >
                <div className="flex gap-1.5" aria-hidden="true">
                  <span className="h-1.5 w-10 rounded-full bg-amarillo" />
                  <span className="h-1.5 w-6 rounded-full bg-rojo" />
                  <span className="h-1.5 w-6 rounded-full bg-verde" />
                </div>

                <div className="my-auto py-8">
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">
                    {isRegister ? "Cartagena desde sus barrios" : "Qué bueno tenerte de vuelta"}
                  </p>
                  <h2 className="mt-3 font-display text-3xl font-extrabold leading-[1.12] tracking-tight">
                    {isRegister ? (
                      <>
                        Turismo real, <span className="hj-serif text-amarillo">trato directo</span> y precio justo.
                      </>
                    ) : (
                      <>
                        Tus planes locales <span className="hj-serif text-amarillo">te esperan</span>.
                      </>
                    )}
                  </h2>
                  <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/80">
                    {isRegister
                      ? "Reserva con anfitriones verificados de Getsemaní, San Basilio o La Boquilla, o publica tu propio oficio."
                      : "Retoma tus reservas confirmadas, experiencias guardadas y puntos acumulados en segundos."}
                  </p>
                </div>

                <ul className="space-y-2.5 border-t border-white/15 pt-5 text-xs text-white/85">
                  <li className="flex items-center gap-2">
                    <CheckCircleIcon className="h-4 w-4 shrink-0 text-amarillo" />
                    <span>Reservas con desglose transparente al 100%</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircleIcon className="h-4 w-4 shrink-0 text-amarillo" />
                    <span>Anfitriones individuales con Sello Local</span>
                  </li>
                </ul>
              </aside>

              {/* Right Form Panel */}
              <div className="ctg-panel-enter bg-cal p-5 sm:p-8" key={`${mode}-${googleChooserOpen ? "google" : "form"}`}>
                {/* Mode Switcher */}
                <div
                  className="mb-6 grid grid-cols-2 rounded-2xl border border-border bg-arena-soft p-1"
                  role="tablist"
                  aria-label="Tipo de acceso"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "login"}
                    onClick={() => onModeChange("login")}
                    className={`min-h-10 rounded-xl text-xs font-extrabold transition duration-150 ease-out ${
                      mode === "login"
                        ? "bg-cal text-tinta shadow-sm"
                        : "text-tinta-muted hover:text-tinta"
                    }`}
                  >
                    Iniciar sesión
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === "register"}
                    onClick={() => onModeChange("register")}
                    className={`min-h-10 rounded-xl text-xs font-extrabold transition duration-150 ease-out ${
                      mode === "register"
                        ? "bg-cal text-tinta shadow-sm"
                        : "text-tinta-muted hover:text-tinta"
                    }`}
                  >
                    Crear cuenta
                  </button>
                </div>

                {googleChooserOpen ? (
                  <div className="space-y-4">
                    <div>
                      <button
                        type="button"
                        onClick={() => setGoogleChooserOpen(false)}
                        className="text-xs font-bold text-tinta-muted transition hover:text-tinta"
                      >
                        ← Volver al formulario
                      </button>
                      <div className="mt-3 flex items-center gap-2.5">
                        <GoogleIcon className="h-5 w-5 shrink-0" />
                        <h2 className="font-display text-xl font-extrabold text-tinta">
                          Continuar con Google
                        </h2>
                      </div>
                      <p className="mt-1 text-sm text-tinta-muted">
                        Elige una cuenta de Google para entrar al instante en este prototipo.
                      </p>
                    </div>

                    <div className="space-y-2.5">
                      {GOOGLE_DEMO_PROFILES.map((googleAcc) => (
                        <button
                          key={googleAcc.email}
                          type="button"
                          onClick={() => onGoogleAuth(authRole, googleAcc.name, googleAcc.email)}
                          className="flex min-h-14 w-full items-center gap-3 rounded-2xl border border-border bg-arena-soft/60 px-4 py-2.5 text-left transition duration-150 ease-out hover:border-verde hover:bg-verde-soft/50 active:scale-[0.99]"
                        >
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tinta font-display text-xs font-extrabold text-white">
                            {getInitials(googleAcc.name)}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-bold text-tinta">{googleAcc.name}</span>
                            <span className="block truncate text-xs text-tinta-muted">{googleAcc.email}</span>
                          </span>
                          <span className="text-xs font-extrabold text-verde">Elegir →</span>
                        </button>
                      ))}
                    </div>

                    <form className="border-t border-border pt-4" onSubmit={handleCustomGoogleSubmit} noValidate>
                      <label htmlFor={`${formId}-google-email`} className="block text-xs font-bold text-tinta">
                        O usa otro correo de Google
                      </label>
                      <div className="mt-1.5 flex gap-2">
                        <input
                          id={`${formId}-google-email`}
                          type="email"
                          inputMode="email"
                          autoComplete="email"
                          spellCheck={false}
                          autoCapitalize="none"
                          value={customGoogleEmail}
                          onChange={(event) => {
                            setCustomGoogleEmail(event.target.value)
                            if (customGoogleError) setCustomGoogleError("")
                          }}
                          placeholder="tunombre@gmail.com"
                          className="min-h-12 flex-1 rounded-xl border border-border bg-arena-soft/50 px-3.5 text-base text-tinta outline-none transition focus:border-verde focus:bg-cal focus:ring-2 focus:ring-verde/15"
                        />
                        <button
                          type="submit"
                          className="min-h-12 shrink-0 rounded-xl bg-tinta px-4 text-xs font-extrabold text-white transition duration-150 ease-out hover:bg-tinta/90 active:scale-[0.985]"
                        >
                          Entrar
                        </button>
                      </div>
                      {customGoogleError && (
                        <p role="alert" className="mt-1.5 text-xs font-semibold text-rojo">
                          {customGoogleError}
                        </p>
                      )}
                    </form>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div>
                      <h2 className="font-display text-2xl font-extrabold tracking-tight text-tinta">
                        {isRegister ? "Regístrate en yosoyctg" : "Bienvenido de vuelta"}
                      </h2>
                      <p className="mt-1 text-sm text-tinta-muted">
                        {isRegister
                          ? "Crea tu perfil para reservar experiencias o compartir tu oficio."
                          : "Ingresa con Google o con el correo de tu cuenta."}
                      </p>
                    </div>

                    {/* Google OAuth Button */}
                    <button
                      type="button"
                      onClick={() => setGoogleChooserOpen(true)}
                      className="flex min-h-12 w-full items-center justify-center gap-3 rounded-2xl border border-border bg-cal px-4 text-sm font-bold text-tinta shadow-xs transition duration-150 ease-out hover:border-tinta/30 hover:bg-arena-soft active:scale-[0.985]"
                    >
                      <GoogleIcon className="h-5 w-5 shrink-0" />
                      <span>Continuar con Google</span>
                    </button>

                    <div className="relative flex items-center py-0.5" aria-hidden="true">
                      <span className="h-px flex-1 bg-border" />
                      <span className="px-3 text-[11px] font-semibold uppercase tracking-wider text-tinta-muted">
                        o con tu correo
                      </span>
                      <span className="h-px flex-1 bg-border" />
                    </div>

                    <form method="post" noValidate className="space-y-4" onSubmit={handleSubmit}>
                      {isRegister && (
                        <fieldset>
                          <legend className="mb-2 text-xs font-bold text-tinta">¿Cómo quieres empezar?</legend>
                          <div className="grid grid-cols-2 gap-2.5">
                            {(["turista", "prestador"] as AccountRole[]).map((role) => {
                              const selected = authRole === role
                              return (
                                <label
                                  key={role}
                                  className={`flex min-h-[72px] cursor-pointer flex-col justify-center rounded-2xl border p-3 transition duration-150 ease-out ${
                                    selected
                                      ? "border-verde bg-verde-soft ring-1 ring-verde"
                                      : "border-border bg-arena-soft/50 hover:border-verde/50"
                                  }`}
                                >
                                  <input
                                    type="radio"
                                    name="accountRole"
                                    value={role}
                                    checked={selected}
                                    onChange={() => setAuthRole(role)}
                                    className="sr-only"
                                  />
                                  <span className="text-sm font-extrabold text-tinta">
                                    {role === "turista" ? "Quiero explorar" : "Quiero ofrecer"}
                                  </span>
                                  <span className="mt-0.5 text-[11px] leading-snug text-tinta-muted">
                                    {role === "turista"
                                      ? "Reservas, favoritos y puntos"
                                      : "Perfil local y experiencias"}
                                  </span>
                                </label>
                              )
                            })}
                          </div>
                        </fieldset>
                      )}

                      {isRegister && (
                        <div>
                          <label htmlFor={`${formId}-name`} className="block text-xs font-bold text-tinta">
                            Nombre completo <span className="text-rojo" aria-hidden="true">*</span>
                          </label>
                          <input
                            ref={nameInputRef}
                            id={`${formId}-name`}
                            name="name"
                            type="text"
                            autoComplete="name"
                            enterKeyHint="next"
                            required
                            value={authName}
                            aria-invalid={Boolean(nameError)}
                            aria-describedby={nameError ? `${formId}-name-error` : undefined}
                            onBlur={() => setTouched((prev) => ({ ...prev, name: true }))}
                            onChange={(event) => {
                              setAuthName(event.target.value)
                              if (authError) setAuthError("")
                            }}
                            placeholder="Ej. Valeria Gómez"
                            className={`mt-1.5 min-h-12 w-full rounded-xl border bg-arena-soft/40 px-4 text-base text-tinta outline-none transition focus:bg-cal focus:ring-2 ${
                              nameError
                                ? "border-rojo focus:border-rojo focus:ring-rojo/15"
                                : "border-border focus:border-verde focus:ring-verde/15"
                            }`}
                          />
                          {nameError && (
                            <p id={`${formId}-name-error`} className="mt-1.5 text-xs font-semibold text-rojo">
                              {nameError}
                            </p>
                          )}
                        </div>
                      )}

                      <div>
                        <label htmlFor={`${formId}-email`} className="block text-xs font-bold text-tinta">
                          Correo electrónico <span className="text-rojo" aria-hidden="true">*</span>
                        </label>
                        <input
                          ref={emailInputRef}
                          id={`${formId}-email`}
                          name="email"
                          type="email"
                          inputMode="email"
                          autoComplete="username"
                          spellCheck={false}
                          autoCapitalize="none"
                          enterKeyHint="next"
                          required
                          value={authEmail}
                          aria-invalid={Boolean(emailError)}
                          aria-describedby={emailError ? `${formId}-email-error` : undefined}
                          onBlur={() => setTouched((prev) => ({ ...prev, email: true }))}
                          onChange={(event) => {
                            setAuthEmail(event.target.value)
                            if (authError) setAuthError("")
                          }}
                          placeholder="tu@correo.com"
                          className={`mt-1.5 min-h-12 w-full rounded-xl border bg-arena-soft/40 px-4 text-base text-tinta outline-none transition focus:bg-cal focus:ring-2 ${
                            emailError
                              ? "border-rojo focus:border-rojo focus:ring-rojo/15"
                              : "border-border focus:border-verde focus:ring-verde/15"
                          }`}
                        />
                        {emailError && (
                          <p id={`${formId}-email-error`} className="mt-1.5 text-xs font-semibold text-rojo">
                            {emailError}
                          </p>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <label htmlFor={`${formId}-password`} className="block text-xs font-bold text-tinta">
                            Contraseña <span className="text-rojo" aria-hidden="true">*</span>
                          </label>
                          {isRegister && (
                            <span id={`${formId}-password-hint`} className="text-[11px] text-tinta-muted">
                              Mínimo 8 caracteres
                            </span>
                          )}
                        </div>
                        <div className="relative mt-1.5">
                          <input
                            ref={passwordInputRef}
                            id={`${formId}-password`}
                            name="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete={isRegister ? "new-password" : "current-password"}
                            minLength={isRegister ? 8 : 1}
                            enterKeyHint="done"
                            required
                            value={authPassword}
                            aria-invalid={Boolean(passwordError)}
                            aria-describedby={
                              [
                                isRegister ? `${formId}-password-hint` : "",
                                passwordError ? `${formId}-password-error` : "",
                              ]
                                .filter(Boolean)
                                .join(" ") || undefined
                            }
                            onBlur={() => setTouched((prev) => ({ ...prev, password: true }))}
                            onChange={(event) => {
                              setAuthPassword(event.target.value)
                              if (authError) setAuthError("")
                            }}
                            placeholder={isRegister ? "Crea una contraseña segura" : "Tu contraseña"}
                            className={`min-h-12 w-full rounded-xl border bg-arena-soft/40 pl-4 pr-12 text-base text-tinta outline-none transition focus:bg-cal focus:ring-2 ${
                              passwordError
                                ? "border-rojo focus:border-rojo focus:ring-rojo/15"
                                : "border-border focus:border-verde focus:ring-verde/15"
                            }`}
                          />
                          <button
                            type="button"
                            aria-pressed={showPassword}
                            aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                            onClick={() => setShowPassword((prev) => !prev)}
                            className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-tinta-muted transition hover:bg-arena-soft hover:text-tinta"
                          >
                            {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
                          </button>
                        </div>
                        {passwordError && (
                          <p id={`${formId}-password-error`} className="mt-1.5 text-xs font-semibold text-rojo">
                            {passwordError}
                          </p>
                        )}
                      </div>

                      {authError && (
                        <p role="alert" className="rounded-xl bg-rojo/10 px-3.5 py-2.5 text-xs font-semibold text-rojo">
                          {authError}
                        </p>
                      )}

                      <button
                        type="submit"
                        className={`min-h-12 w-full rounded-full text-sm font-extrabold text-white transition duration-150 ease-out active:scale-[0.985] ${
                          isRegister
                            ? "bg-verde hover:bg-[#176332]"
                            : "bg-tinta hover:bg-tinta/90"
                        }`}
                      >
                        {isRegister ? "Crear cuenta" : "Iniciar sesión"}
                      </button>
                    </form>

                    {!isRegister && (
                      <div className="border-t border-border pt-4">
                        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-tinta-muted">
                          Acceso rápido de prueba
                        </p>
                        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                          {accounts.slice(0, 2).map((account) => (
                            <button
                              key={account.id}
                              type="button"
                              onClick={() => onSelectAccount(account.id)}
                              className="flex min-h-12 items-center gap-2.5 rounded-xl border border-border bg-arena-soft/60 px-3 text-left transition duration-150 ease-out hover:border-verde/50 hover:bg-verde-soft/40 active:scale-[0.99]"
                            >
                              <Avatar account={account} size="sm" />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-xs font-bold text-tinta">{account.fullName}</span>
                                <span className="block text-[10px] text-tinta-muted">
                                  {account.role === "turista" ? "Turista" : "Prestador"}
                                </span>
                              </span>
                              <span className="text-xs font-extrabold text-verde">→</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <p className="text-center text-[11px] leading-relaxed text-tinta-muted">
                      Prototipo local: tu perfil se guarda en este navegador para probar reservas, reseñas y puntos.
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : !profile ? (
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
                              account.role === "prestador"
                                ? "bg-rojo/10 text-rojo"
                                : "bg-verde-soft text-verde"
                            }`}
                          >
                            {account.role === "prestador" ? "Prestador local" : "Turista"}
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
                        {account.role === "turista" ? "Entrar como turista" : "Abrir panel de prestador"}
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
                        {profile.role === "turista" ? "Cuenta de turista" : "Panel de prestador"}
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
                  <div className="rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 sm:min-w-44">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">Reward points</p>
                    <p className="mt-1 font-display text-3xl font-extrabold tabular-nums">
                      {profile.points.toLocaleString("es-CO")}
                    </p>
                    <p className="text-xs text-white/70">puntos disponibles</p>
                  </div>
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
                                    {item.zone} · {formatCOP(item.pricePerPerson)}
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
                          {recommendedExperience.zone} · {recommendedExperience.durationHours}h ·{" "}
                          {formatCOP(recommendedExperience.pricePerPerson)}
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
              ) : (
                <div className="mt-5 grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
                  <div className="space-y-5">
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <Metric label="Experiencias" value={String(myExperiences.length)} />
                      <Metric label="Reservas" value={String(currentBookings.length)} />
                      <Metric label="Ventas demo" value={formatCOP(grossBookings)} compact />
                      <Metric label="Calificación" value={rating.count ? `${rating.avg.toFixed(1)} ★` : "Nueva"} />
                    </div>
                    <section className="rounded-3xl border border-border bg-cal p-5">
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-rojo">Tu oferta</p>
                          <h3 className="mt-1 font-display text-lg font-bold text-tinta">Mis experiencias</h3>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="inline-flex items-center gap-1 rounded-full bg-verde-soft px-2.5 py-1 text-[10px] font-bold text-verde">
                            <VerifiedBadgeIcon className="h-3.5 w-3.5" />
                            Sello Local
                          </span>
                          <button
                            type="button"
                            onClick={onOpenHostOnboarding}
                            className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-verde px-3.5 text-xs font-bold text-white transition hover:bg-[#176332]"
                          >
                            <PlusIcon className="h-3.5 w-3.5" />
                            Publicar
                          </button>
                        </div>
                      </div>
                      {myExperiences.length ? (
                        <div className="mt-4 space-y-2">
                          {myExperiences.map((item) => (
                            <button
                              type="button"
                              key={item.id}
                              onClick={() => onSelectExperience(item)}
                              className="flex w-full items-center justify-between gap-3 rounded-2xl bg-arena-soft p-3 text-left transition hover:bg-verde-soft"
                            >
                              <span className="min-w-0">
                                <span className="block truncate text-sm font-bold text-tinta">{item.title}</span>
                                <span className="mt-0.5 block text-xs text-tinta-muted">
                                  {item.zone} · {formatCOP(item.pricePerPerson)} por persona
                                </span>
                              </span>
                              <span className="shrink-0 text-xs font-bold text-verde">Ver →</span>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-4 text-sm text-tinta-muted">
                          Todavía no tienes experiencias publicadas. Comparte tu oficio con viajeros.
                        </p>
                      )}
                    </section>
                    <section className="rounded-3xl border border-border bg-cal p-5">
                      <h3 className="font-display text-lg font-bold text-tinta">Reservas de tus experiencias</h3>
                      {currentBookings.length ? (
                        <div className="mt-3 space-y-3">
                          {currentBookings.map((booking) => (
                            <div key={booking.id} className="rounded-2xl bg-arena-soft p-4">
                              <BookingLine booking={booking} />
                              <div className="mt-3 flex items-center justify-between gap-3">
                                <span className="text-xs text-tinta-muted">Viajero: {booking.travelerName}</span>
                                {booking.status === "confirmada" ? (
                                  <button
                                    type="button"
                                    onClick={() => onCompleteBooking(booking.id)}
                                    className="min-h-10 rounded-full bg-verde px-4 text-xs font-bold text-white transition hover:bg-[#176332]"
                                  >
                                    Marcar realizada
                                  </button>
                                ) : (
                                  <span className="text-xs font-bold text-verde">Completada</span>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="mt-3 rounded-2xl bg-arena-soft p-4 text-sm leading-relaxed text-tinta-muted">
                          Cuando recibas reservas, aquí podrás revisarlas y marcar la experiencia como realizada.
                        </p>
                      )}
                    </section>
                  </div>
                  <PointsActivity account={profile} />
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
