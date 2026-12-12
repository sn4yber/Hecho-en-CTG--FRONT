import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as RMouseEvent,
  type PointerEvent as RPointerEvent,
} from "react"
import type { Experience, HostProfile } from "@/types/marketplace"
import { getClientTotal, getDeposit } from "@/services/priceRules"
import { formatCOP, getAverageRating } from "@/utils/format"
import { Arrow, cardPose, loopOffset, springStep } from "@/utils/templateMotion"
import { LocalSealIcon, StarIcon, VerifiedBadgeIcon } from "@/components/Icons"

export type SheetRect = { left: number; top: number; width: number; height: number }

interface CoverflowSectionProps {
  experiences: Experience[]
  hostsById: Map<string, HostProfile>
  reduced: boolean
  hiddenIndex: number
  paused: boolean
  onOpen: (index: number, el: HTMLElement) => void
  onViewAllClick: () => void
  cardElsRef: { current: (HTMLElement | null)[] }
}

export function CoverflowSection({
  experiences,
  hostsById,
  reduced,
  hiddenIndex,
  paused,
  onOpen,
  onViewAllClick,
  cardElsRef,
}: CoverflowSectionProps) {
  const n = experiences.length
  const stage = useRef<HTMLDivElement | null>(null)
  const cards = useRef<(HTMLDivElement | null)[]>([])
  const m = useRef({
    pos: Math.min(2, Math.max(0, n - 1)),
    v: 0,
    target: Math.min(2, Math.max(0, n - 1)),
    k: 1,
    gap1: 330,
    gap2: 236,
    raf: 0,
    last: 0,
    drag: false,
    sx: 0,
    sp: 0,
    moved: 0,
    vx: 0,
    lx: 0,
    lt: 0,
    hover: false,
    visible: true,
  })
  const [active, setActive] = useState(Math.min(2, Math.max(0, n - 1)))
  const [h, setH] = useState(520)

  const paint = useCallback(() => {
    const st = m.current
    for (let i = 0; i < n; i++) {
      const el = cards.current[i]
      if (!el) continue
      const d = loopOffset(i, st.pos, n)
      const p = cardPose(d, st.gap1, st.gap2)
      el.style.transform =
        "translate3d(" +
        p.x.toFixed(2) +
        "px,0," +
        p.z.toFixed(1) +
        "px) rotateY(" +
        p.rotate.toFixed(2) +
        "deg) scale(" +
        (p.scale * st.k).toFixed(4) +
        ")"
      el.style.opacity = String(p.opacity)
      el.style.zIndex = String(100 - Math.round(Math.abs(d) * 10))
      el.style.pointerEvents = p.opacity < 0.5 ? "none" : ""
      if (Math.abs(d) < 0.5) el.setAttribute("data-center", "")
      else el.removeAttribute("data-center")
    }
  }, [n])

  const run = useCallback(() => {
    const st = m.current
    cancelAnimationFrame(st.raf)
    st.last = performance.now()
    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - st.last) / 1000)
      st.last = now
      if (!st.drag) {
        if (reduced) {
          st.pos = st.target
          st.v = 0
        } else {
          ;[st.pos, st.v] = springStep(st.pos, st.v, st.target, dt, 120, 21)
        }
      }
      paint()
      if (st.drag || Math.abs(st.pos - st.target) > 0.0005 || Math.abs(st.v) > 0.0005) {
        st.raf = requestAnimationFrame(tick)
      } else {
        st.pos = st.target
        paint()
      }
    }
    st.raf = requestAnimationFrame(tick)
  }, [paint, reduced])

  const go = useCallback(
    (t: number) => {
      const st = m.current
      st.target = t
      setActive(((Math.round(t) % n) + n) % n)
      run()
    },
    [n, run]
  )

  const step = useCallback((dir: number) => go(Math.round(m.current.target) + dir), [go])

  const goTo = useCallback(
    (i: number) => {
      const st = m.current
      const r = Math.round(st.target)
      go(r + Math.round(loopOffset(i, r, n)))
    },
    [go, n]
  )

  useLayoutEffect(() => {
    const el = stage.current
    if (!el) return
    const fit = () => {
      const W = el.clientWidth
      const st = m.current
      const cw = W < 760 ? Math.min(330, W * 0.68) : Math.max(250, Math.min(372, W * 0.258))
      st.k = cw / 372
      st.gap1 = W < 760 ? cw * 0.74 : cw * 0.875
      st.gap2 = W < 760 ? cw * 0.56 : cw * 0.7
      setH(Math.round(488 * st.k + 24))
      paint()
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [paint])

  useEffect(() => {
    const el = stage.current
    if (!el || n < 2) return
    const io = new IntersectionObserver((es) => (m.current.visible = es[0]?.isIntersecting ?? true))
    io.observe(el)
    const t = window.setInterval(() => {
      const st = m.current
      if (reduced || paused || st.hover || st.drag || !st.visible || document.hidden) return
      step(1)
    }, 4800)
    return () => {
      window.clearInterval(t)
      io.disconnect()
    }
  }, [reduced, paused, step, n])

  useEffect(() => () => cancelAnimationFrame(m.current.raf), [])

  const down = (e: RPointerEvent) => {
    if (e.button !== 0) return
    const st = m.current
    st.drag = true
    st.sx = e.clientX
    st.sp = st.pos
    st.moved = 0
    st.vx = 0
    st.lx = e.clientX
    st.lt = performance.now()
    run()
  }

  const move = (e: RPointerEvent) => {
    const st = m.current
    if (!st.drag) return
    const dx = e.clientX - st.sx
    st.moved = Math.max(st.moved, Math.abs(dx))
    if (st.moved > 6) {
      stage.current?.setAttribute("data-drag", "")
      if (!stage.current?.hasPointerCapture(e.pointerId)) {
        stage.current?.setPointerCapture(e.pointerId)
      }
    }
    st.pos = st.sp - dx / st.gap1
    const now = performance.now()
    const dt = Math.max(1, now - st.lt)
    st.vx = 0.8 * ((e.clientX - st.lx) / dt) + 0.2 * st.vx
    st.lx = e.clientX
    st.lt = now
  }

  const up = () => {
    const st = m.current
    if (!st.drag) return
    st.drag = false
    stage.current?.removeAttribute("data-drag")
    if (st.moved > 6) {
      st.v = (-st.vx * 1000) / st.gap1
      go(Math.round(st.pos - st.vx * 0.35))
      window.setTimeout(() => (st.moved = 0), 0)
    } else {
      run()
    }
  }

  const clickCard = (i: number, e: RMouseEvent) => {
    if (m.current.moved > 6) return
    const card = cards.current[i]
    if (i === active && card && Math.abs(m.current.pos - m.current.target) < 0.05) {
      cardElsRef.current[i] = card
      onOpen(i, card)
    } else {
      goTo(i)
    }
    e.stopPropagation()
  }

  if (n === 0) return null

  const activeExp = experiences[active] ?? experiences[0]

  return (
    <section className="hj-tours" data-spy="tours" id="hj-tours">
      <div
        className="relative mx-auto mb-5 h-24 w-24"
        data-rv=""
        role="img"
        aria-label="Sello Local verificado en Cartagena"
      >
        <LocalSealIcon className="h-full w-full" />
        <VerifiedBadgeIcon className="absolute -bottom-1 -right-1 h-7 w-7 text-verde drop-shadow-sm" />
      </div>
      <h2 className="hj-h2" data-rv="" style={{ "--rd": "90ms" } as CSSProperties}>
        Experiencias <span className="hj-serif">con identidad</span>
        <br />
        en <span className="hj-serif">cada barrio</span>
      </h2>

      <div data-rv="" style={{ "--rd": "180ms" } as CSSProperties}>
        <div
          className="hj-stage"
          ref={stage}
          style={{ height: h }}
          tabIndex={0}
          role="region"
          aria-roledescription="carrusel"
          aria-label="Experiencias destacadas"
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
          onMouseEnter={() => (m.current.hover = true)}
          onMouseLeave={() => (m.current.hover = false)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1)
            else if (e.key === "ArrowLeft") step(-1)
            else if (e.key === "Enter" && e.target === stage.current) {
              const c = cards.current[active]
              if (c) {
                cardElsRef.current[active] = c
                onOpen(active, c)
              }
            } else return
            e.preventDefault()
          }}
        >
          {experiences.map((exp, i) => {
            const host = hostsById.get(exp.hostId)
            const { avg, count } = getAverageRating(exp.reviews)
            return (
              <div
                key={exp.id}
                ref={(el) => {
                  cards.current[i] = el
                  cardElsRef.current[i] = el
                }}
                className="hj-card"
                data-hide={hiddenIndex === i ? "" : undefined}
                role="group"
                aria-roledescription="diapositiva"
                aria-label={i + 1 + " de " + n + ": " + exp.title}
                aria-hidden={i !== active ? "true" : undefined}
                onClick={(e) => clickCard(i, e)}
              >
                <img
                  className="hj-card-img"
                  src={exp.imageUrl}
                  alt={exp.imageAlt}
                  draggable={false}
                  loading={Math.abs(i - active) <= 2 ? "eager" : "lazy"}
                  fetchPriority={i === active ? "high" : undefined}
                  decoding="async"
                  width={372}
                  height={488}
                />
                <img
                  className="hj-card-blur"
                  src={exp.imageUrl}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  loading="lazy"
                  decoding="async"
                  width={372}
                  height={488}
                />
                <div className="hj-card-shade" />

                <div className="hj-card-top">
                  <span className="hj-verified-mark" role="img" aria-label="Experiencia verificada con Sello Local">
                    <VerifiedBadgeIcon className="h-7 w-7 text-verde drop-shadow-sm" />
                  </span>
                  {count > 0 ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-tinta/75 px-2.5 py-1 text-[11px] font-bold text-cal backdrop-blur-xs tabular-nums">
                      <StarIcon filled className="h-3 w-3 text-amarillo" />
                      {avg.toFixed(1)}
                    </span>
                  ) : (
                    <span className="rounded-full bg-amarillo px-2.5 py-1 text-[10px] font-bold text-tinta">
                      Nueva
                    </span>
                  )}
                </div>

                <div className="hj-card-body">
                  <div className="hj-card-head">
                    <h3>{exp.title}</h3>
                    <span className="hj-price">{formatCOP(getClientTotal(exp.pricePerPerson))}</span>
                  </div>
                  <p>{host ? `Con ${host.name} · ${exp.subtitle}` : exp.subtitle}</p>
                  <p className="tabular-nums">
                    Precio {formatCOP(exp.pricePerPerson)} + comisión {formatCOP(getDeposit(exp.pricePerPerson))}
                  </p>
                  <div className="hj-chips">
                    <span>{exp.zone}</span>
                    <span>{exp.durationHours} h</span>
                    <span>Hasta {exp.maxGuests} pers.</span>
                  </div>
                  <button
                    type="button"
                    className="hj-explore"
                    tabIndex={i === active ? 0 : -1}
                    aria-label={"Explorar " + exp.title}
                  >
                    Ver detalle y reservar
                    <Arrow />
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        <span className="hj-live" aria-live="polite">
          {activeExp.title + ", " + "total " + formatCOP(getClientTotal(activeExp.pricePerPerson)) + ", " + activeExp.zone}
        </span>

        <div className="hj-ctrl" data-rv="">
          <button
            type="button"
            className="hj-arrow"
            data-soft=""
            aria-label="Experiencia anterior"
            onClick={() => step(-1)}
          >
            <Arrow dir={-1} />
          </button>
          <button type="button" className="hj-more" onClick={onViewAllClick}>
            Explorar todo el catálogo ({n})
          </button>
          <button
            type="button"
            className="hj-arrow"
            aria-label="Siguiente experiencia"
            onClick={() => step(1)}
          >
            <Arrow />
          </button>
        </div>
      </div>
    </section>
  )
}

