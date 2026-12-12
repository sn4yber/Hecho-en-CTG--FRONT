import { useState } from "react"
import { PlusIcon, TicketIcon } from "@/components/Icons"

interface HeaderProps {
  active: string
  compact: boolean
  reduced: boolean
  bookingsCount: number
  onGo: (id: string) => void
  onOpenBookings: () => void
  onOpenHostOnboarding: () => void
}

const LINKS = [
  { id: "home", label: "Inicio" },
  { id: "tours", label: "Destacadas", badge: "Sello" },
  { id: "catalogo", label: "Catálogo" },
  { id: "experiences", label: "Modelo" },
]

export function Header({
  active,
  compact,
  bookingsCount,
  onGo,
  onOpenBookings,
  onOpenHostOnboarding,
}: HeaderProps) {
  const [hover, setHover] = useState("")
  const [open, setOpen] = useState(false)

  const highlighted = hover || (compact ? active : "")
  const items = () =>
    LINKS.map((l) => (
      <a
        key={l.id}
        href={"#" + l.id}
        className={`hj-link${highlighted === l.id ? " is-hovered" : ""}`}
        aria-current={active === l.id ? "true" : undefined}
        onMouseEnter={() => setHover(l.id)}
        onFocus={() => setHover(l.id)}
        onBlur={() => setHover("")}
        onClick={(e) => {
          e.preventDefault()
          onGo(l.id)
        }}
      >
        {l.label}
        {l.badge && <span className="hj-badge">{l.badge}</span>}
      </a>
    ))

  return (
    <div className="hj-navwrap">
      <nav className="hj-nav" data-compact={compact ? "" : undefined} aria-label="Navegación principal">
        <a
          className="hj-brand"
          href="#home"
          onClick={(e) => {
            e.preventDefault()
            onGo("home")
          }}
        >
          <img
            src="/logo-yosoyctg.webp"
            alt="YosoyCTG"
            width={1000}
            height={184}
            decoding="async"
          />
        </a>

        <div className="hj-links" onMouseLeave={() => setHover("")}>
          {items()}
        </div>

        <div className="hj-nav-actions">
          <button
            type="button"
            onClick={onOpenBookings}
            className="hj-login"
            style={{
              background: compact ? "var(--soft)" : "rgba(255,255,255,0.16)",
              color: compact ? "var(--ink)" : "#fff",
            }}
          >
            <TicketIcon className="h-4 w-4" />
            <span>Reservas</span>
            {bookingsCount > 0 && (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-verde px-1 text-[10px] font-bold text-cal tabular-nums">
                {bookingsCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenHostOnboarding}
            className="hj-login"
            style={{
              background: "var(--blue)",
              color: "#fff",
            }}
          >
            <PlusIcon className="h-4 w-4" />
            <span>Soy prestador</span>
          </button>
        </div>

        <button
          type="button"
          className="hj-menu"
          aria-label="Menú"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <i />
          <i />
        </button>

        <div className="hj-drop" data-open={open ? "" : undefined}>
          {LINKS.map((l) => (
            <a
              key={l.id}
              href={"#" + l.id}
              tabIndex={open ? 0 : -1}
              aria-current={active === l.id ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault()
                setOpen(false)
                onGo(l.id)
              }}
            >
              <span>{l.label}</span>
              {l.badge && <span className="hj-badge">{l.badge}</span>}
            </a>
          ))}
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => {
              setOpen(false)
              onOpenBookings()
            }}
          >
            <span>Mis reservas</span>
            <span className="hj-badge" style={{ background: "var(--verde)" }}>
              {bookingsCount}
            </span>
          </button>
          <button
            type="button"
            tabIndex={open ? 0 : -1}
            onClick={() => {
              setOpen(false)
              onOpenHostOnboarding()
            }}
            style={{ color: "var(--blue)", fontWeight: 700 }}
          >
            <span>Publicar como prestador local</span>
            <span>+</span>
          </button>
        </div>
      </nav>
    </div>
  )
}
