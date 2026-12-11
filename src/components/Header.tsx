import { useEffect, useRef, useState } from "react"
import { springStep } from "@/utils/templateMotion"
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
  reduced,
  bookingsCount,
  onGo,
  onOpenBookings,
  onOpenHostOnboarding,
}: HeaderProps) {
  const row = useRef<HTMLDivElement | null>(null)
  const ink = useRef<HTMLDivElement | null>(null)
  const [hover, setHover] = useState("")
  const [open, setOpen] = useState(false)
  const s = useRef({ l: 0, r: 0, vl: 0, vr: 0, tl: 0, tr: 0, raf: 0, init: false })

  const target = hover || (compact ? active : "")

  useEffect(() => {
    const el = row.current
    const pill = ink.current
    if (!el || !pill) return
    const link = el.querySelector('[data-id="' + target + '"]') as HTMLElement | null
    const W = el.clientWidth
    const st = s.current
    if (link) {
      st.tl = link.offsetLeft
      st.tr = W - (link.offsetLeft + link.offsetWidth)
    } else {
      const mid = st.init ? st.l + (W - st.l - st.r) / 2 : W / 2
      st.tl = mid
      st.tr = W - mid
    }
    const paint = () =>
      (pill.style.clipPath =
        "inset(0 " + st.r.toFixed(2) + "px 0 " + st.l.toFixed(2) + "px round 999px)")

    if (!st.init || reduced) {
      st.l = st.tl
      st.r = st.tr
      st.init = true
      paint()
      return
    }
    const goingRight = st.tl > st.l
    let last = performance.now()
    cancelAnimationFrame(st.raf)
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000)
      last = now
      ;[st.l, st.vl] = springStep(st.l, st.vl, st.tl, dt, goingRight ? 150 : 420, goingRight ? 17 : 34)
      ;[st.r, st.vr] = springStep(st.r, st.vr, st.tr, dt, goingRight ? 420 : 150, goingRight ? 34 : 17)
      paint()
      if (Math.abs(st.l - st.tl) + Math.abs(st.r - st.tr) + Math.abs(st.vl) + Math.abs(st.vr) > 0.3) {
        st.raf = requestAnimationFrame(tick)
      }
    }
    st.raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(st.raf)
  }, [target, reduced, compact])

  const items = (copy: boolean) =>
    LINKS.map((l) => (
      <a
        key={l.id}
        href={"#" + l.id}
        data-id={copy ? undefined : l.id}
        className="hj-link"
        tabIndex={copy ? -1 : undefined}
        aria-current={!copy && active === l.id ? "true" : undefined}
        onMouseEnter={copy ? undefined : () => setHover(l.id)}
        onFocus={copy ? undefined : () => setHover(l.id)}
        onBlur={copy ? undefined : () => setHover("")}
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
          <span className="flex h-6 w-1.5 flex-col overflow-hidden rounded-full" aria-hidden="true">
            <span className="flex-1 bg-rojo" />
            <span className="flex-1 bg-amarillo" />
            <span className="flex-1 bg-verde" />
          </span>
          <span>
            yosoy<span className="text-rojo">ctg</span>
          </span>
        </a>

        <div className="hj-links" ref={row} onMouseLeave={() => setHover("")}>
          {items(false)}
          <div className="hj-links-ink" ref={ink} aria-hidden="true">
            {items(true)}
          </div>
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
