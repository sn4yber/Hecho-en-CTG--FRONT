import { useEffect, useRef, useState } from "react"
import type { AccountRole } from "@/types/accounts"
import { PlusIcon, TicketIcon, UserCircleIcon } from "@/components/Icons"

interface HeaderProps {
  active: string
  compact: boolean
  reduced: boolean
  bookingsCount: number
  hasAccount: boolean
  accountName?: string
  accountEmail?: string
  accountRole?: AccountRole
  accountRoles?: AccountRole[]
  onGo: (id: string) => void
  onOpenLogin: () => void
  onOpenRegister: () => void
  onOpenAccount: () => void
  onOpenBookings: () => void
  onOpenHostOnboarding: () => void
  onSignOut: () => void
  onSwitchRole: (role: AccountRole) => void
}

const LINKS = [
  { id: "home", label: "Inicio" },
  { id: "tours", label: "Destacadas", badge: "Sello" },
  { id: "catalogo", label: "Catálogo" },
  { id: "experiences", label: "Modelo" },
]

function MiniChevron() {
  return <svg viewBox="0 0 20 20" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="m5 7.5 5 5 5-5" /></svg>
}

export function Header({
  active,
  compact,
  bookingsCount,
  hasAccount,
  accountName,
  accountEmail,
  accountRole = "turista",
  accountRoles = [],
  onGo,
  onOpenLogin,
  onOpenRegister,
  onOpenAccount,
  onOpenBookings,
  onOpenHostOnboarding,
  onSignOut,
  onSwitchRole,
}: HeaderProps) {
  const [hover, setHover] = useState("")
  const [open, setOpen] = useState(false)
  const [profileMenuOpen, setProfileMenuOpen] = useState(false)
  const profileMenuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!profileMenuOpen) return
    const onPointerDown = (event: PointerEvent) => {
      if (!profileMenuRef.current?.contains(event.target as Node)) setProfileMenuOpen(false)
    }
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setProfileMenuOpen(false)
    document.addEventListener("pointerdown", onPointerDown)
    document.addEventListener("keydown", onKeyDown)
    return () => {
      document.removeEventListener("pointerdown", onPointerDown)
      document.removeEventListener("keydown", onKeyDown)
    }
  }, [profileMenuOpen])

  const canOffer = accountRole === "turista" || accountRole === "prestador"
  const panelLabel = {
    turista: "Mi perfil",
    prestador: "Panel de prestador",
    enlace: "Panel de enlace local",
    administracion: "Panel de administración",
  }[accountRole]
  const highlighted = hover || (compact ? active : "")
  const run = (action: () => void) => {
    setOpen(false)
    setProfileMenuOpen(false)
    action()
  }
  const items = () =>
    LINKS.map((link) => (
      <a
        key={link.id}
        href={"#" + link.id}
        className={`hj-link${highlighted === link.id ? " is-hovered" : ""}`}
        aria-current={active === link.id ? "true" : undefined}
        onMouseEnter={() => setHover(link.id)}
        onFocus={() => setHover(link.id)}
        onBlur={() => setHover("")}
        onClick={(event) => {
          event.preventDefault()
          run(() => onGo(link.id))
        }}
      >
        {link.label}
        {link.badge && <span className="hj-badge">{link.badge}</span>}
      </a>
    ))

  return (
    <div className="hj-navwrap">
      <nav className="hj-nav" data-compact={compact ? "" : undefined} aria-label="Navegación principal">
        <a className="hj-brand" href="#home" onClick={(event) => { event.preventDefault(); onGo("home") }}>
          <img src="/logo-yosoyctg.webp" alt="YosoyCTG" width={1000} height={184} decoding="async" />
        </a>

        <div className="hj-links" onMouseLeave={() => setHover("")}>{items()}</div>

        <div className="hj-nav-actions">
          {!hasAccount ? (
            <>
              <button type="button" onClick={onOpenLogin} className="hj-login" style={{ background: compact ? "var(--soft)" : "rgba(255,255,255,0.16)", color: compact ? "var(--ink)" : "#fff" }}>Iniciar sesión</button>
              <button type="button" onClick={onOpenRegister} className="hj-login" style={{ background: "var(--blue)", color: "#fff" }}>Regístrate</button>
            </>
          ) : (
            <>
              {canOffer && (
                <button type="button" onClick={() => run(onOpenHostOnboarding)} className="hj-login" style={{ background: "var(--verde)", color: "#fff" }}>
                  <PlusIcon className="h-4 w-4" /><span>Prestar un servicio</span>
                </button>
              )}
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  onClick={() => setProfileMenuOpen((value) => !value)}
                  className="flex h-11 items-center gap-2 rounded-full border border-white/30 bg-white/15 px-2.5 text-white transition duration-150 ease-out hover:bg-white/25 active:scale-[0.985] data-[compact]:border-border data-[compact]:bg-cal data-[compact]:text-tinta data-[compact]:hover:bg-arena-soft"
                  data-compact={compact ? "" : undefined}
                  aria-label={`Abrir menú de cuenta de ${accountName ?? "usuario"}`}
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amarillo font-display text-xs font-extrabold text-tinta">{accountName?.slice(0, 1).toUpperCase() ?? <UserCircleIcon className="h-5 w-5" />}</span>
                  <MiniChevron />
                  {bookingsCount > 0 && <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-rojo px-1 text-[10px] font-bold text-white tabular-nums">{bookingsCount}</span>}
                </button>

                {profileMenuOpen && (
                  <div className="ctg-menu-enter absolute right-0 top-[calc(100%+12px)] z-[60] w-[min(350px,calc(100vw-24px))] overflow-hidden rounded-[26px] border border-border bg-cal text-tinta shadow-2xl" role="menu" aria-label="Menú de cuenta">
                    <div className="border-b border-border px-5 py-4">
                      <p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-rojo">Tu espacio local</p>
                      <p className="mt-1 font-display text-base font-extrabold">{accountName}</p>
                      <p className="truncate text-xs text-tinta-muted">{accountEmail}</p>
                    </div>
                    <div className="p-2.5">
                      <button role="menuitem" type="button" onClick={() => run(onOpenAccount)} className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm font-semibold transition hover:bg-arena-soft"><span>{panelLabel}</span><span className="text-tinta-muted">→</span></button>
                      {accountRole === "turista" && <button role="menuitem" type="button" onClick={() => run(onOpenBookings)} className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm font-medium transition hover:bg-arena-soft"><span>Mis viajes y reservas</span><span className="text-xs text-tinta-muted">{bookingsCount}</span></button>}
                      {canOffer && <button role="menuitem" type="button" onClick={() => run(onOpenAccount)} className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm font-medium transition hover:bg-arena-soft"><span>{accountRole === "prestador" ? "Experiencias y Reward Points" : "Favoritos y Reward Points"}</span><span className="text-tinta-muted">→</span></button>}
                      {accountRoles.length > 1 && <button role="menuitem" type="button" onClick={() => run(() => onSwitchRole(accountRole === "turista" ? "prestador" : "turista"))} className="flex min-h-11 w-full items-center justify-between rounded-xl px-3 text-left text-sm font-medium transition hover:bg-arena-soft"><span>Cambiar a {accountRole === "turista" ? "prestador" : "turista"}</span><span className="text-tinta-muted">↔</span></button>}
                    </div>
                    {canOffer && <div className="border-y border-border px-3 py-3">
                      <button role="menuitem" type="button" onClick={() => run(onOpenHostOnboarding)} className="flex w-full items-center justify-between gap-3 rounded-2xl bg-verde-soft p-3.5 text-left transition hover:bg-[#dff0e4]">
                        <span className="min-w-0"><span className="block text-sm font-extrabold text-verde">{accountRole === "prestador" ? "Publica otra experiencia" : "Presta un servicio local"}</span><span className="mt-1 block text-xs leading-relaxed text-tinta-muted">Comparte tu oficio y recibe reservas desde tu barrio.</span></span>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-verde text-white"><PlusIcon className="h-4 w-4" /></span>
                      </button>
                    </div>}
                    <button role="menuitem" type="button" onClick={() => run(onSignOut)} className="m-2.5 flex min-h-11 w-[calc(100%-20px)] items-center rounded-xl px-3 text-left text-sm font-semibold text-tinta-muted transition hover:bg-arena-soft hover:text-rojo">Cerrar sesión</button>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        <button type="button" className="hj-menu" aria-label="Menú" aria-expanded={open} onClick={() => setOpen((value) => !value)}><i /><i /></button>

        <div className="hj-drop" data-open={open ? "" : undefined}>
          {LINKS.map((link) => <a key={link.id} href={"#" + link.id} tabIndex={open ? 0 : -1} aria-current={active === link.id ? "true" : undefined} onClick={(event) => { event.preventDefault(); run(() => onGo(link.id)) }}><span>{link.label}</span>{link.badge && <span className="hj-badge">{link.badge}</span>}</a>)}
          {hasAccount ? (
            <>
              <button type="button" tabIndex={open ? 0 : -1} onClick={() => run(onOpenAccount)}><span>Hola, {accountName?.split(" ")[0]} · Mi cuenta</span><UserCircleIcon className="h-4 w-4" /></button>
              {accountRole === "turista" && <button type="button" tabIndex={open ? 0 : -1} onClick={() => run(onOpenBookings)}><span>Mis viajes y reservas</span><span className="hj-badge">{bookingsCount}</span></button>}
              {canOffer && <button type="button" tabIndex={open ? 0 : -1} onClick={() => run(onOpenHostOnboarding)} className="!bg-verde-soft !text-verde"><span>Prestar un servicio</span><PlusIcon className="h-4 w-4" /></button>}
              <button type="button" tabIndex={open ? 0 : -1} onClick={() => run(onSignOut)}><span>Cerrar sesión</span></button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 p-2">
              <button type="button" tabIndex={open ? 0 : -1} onClick={() => run(onOpenLogin)} className="!justify-center !rounded-full !border !border-border !bg-cal !text-tinta">Iniciar sesión</button>
              <button type="button" tabIndex={open ? 0 : -1} onClick={() => run(onOpenRegister)} className="!justify-center !rounded-full !bg-rojo !text-white">Regístrate</button>
            </div>
          )}
        </div>
      </nav>
    </div>
  )
}
