import { useRef, useState, type CSSProperties, type RefObject } from "react"
import { ZONES } from "@/data/seedExperiences"
import { Roll, useInView } from "@/utils/templateMotion"

const ABOUT_TEXT =
  "Cartagena es más que la ciudad amurallada — también es La Boquilla, Crespo, Marbella y el Gran Malecón del Mar. Cada capa del Sello Local convierte el oficio del barrio en confianza formal, visible y a precio justo."

const BARS = [
  { label: "Directo al local", value: 85, dots: 12 },
  { label: "Insumos barrio", value: 9, dots: 4 },
  { label: "Verificación", value: 6, dots: 3 },
]

interface TrustSectionProps {
  aboutRef: RefObject<HTMLParagraphElement>
  totalExperiences: number
  totalHosts: number
  onOpenHostOnboarding: () => void
}

export function TrustSection({
  aboutRef,
  totalExperiences,
  totalHosts,
  onOpenHostOnboarding,
}: TrustSectionProps) {
  const bentoRef = useRef<HTMLDivElement | null>(null)
  const statsRef = useRef<HTMLDivElement | null>(null)
  const bentoOn = useInView(bentoRef)
  const statsOn = useInView(statsRef)

  const [allIn, setAllIn] = useState(true)
  const [moving, setMoving] = useState(false)
  const [mfy, setMfy] = useState(false)

  const flip = () => {
    setMoving(true)
    setAllIn((v) => !v)
    window.setTimeout(() => setMoving(false), 260)
  }

  const stats = [
    { value: `${totalExperiences}+`, label: "Experiencias con sello local" },
    { value: `${ZONES.length} Zonas`, label: "Barrios y Gran Malecón" },
    { value: `${totalHosts}`, label: "Prestadores locales" },
    { value: "85%", label: "Ingreso directo al local" },
  ]

  return (
    <>
      {/* Scroll-inked About Statement */}
      <section className="hj-about" data-spy="experiences" id="hj-about">
        <span className="hj-pill" data-rv="">
          Tres capas de confianza
        </span>
        <p ref={aboutRef} aria-label={ABOUT_TEXT}>
          {ABOUT_TEXT.split(" ").map((w, k) => (
            <span key={k} aria-hidden="true">
              <span className="hj-word">{w}</span>{" "}
            </span>
          ))}
        </p>
      </section>

      {/* 3-Card Interactive Bento */}
      <section className="hj-bento" ref={bentoRef} aria-label="Modelo de formalización y precio justo">
        {/* Card 1: Dark Card with Spring Toggle */}
        <div className="hj-tile hj-darkc" data-rv="">
          <div className="hj-darkc-top">
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <span className="h-3 w-3 rounded-full bg-rojo" />
              <span className="h-3 w-3 rounded-full bg-amarillo" />
              <span className="h-3 w-3 rounded-full bg-verde" />
            </div>
            <span className="hj-switch">
              <span className="hj-switch-l" aria-hidden="true">
                <span style={{ transform: allIn ? "none" : "translateY(-100%)" }}>para viajeros</span>
                <span style={{ transform: allIn ? "none" : "translateY(-100%)" }}>para locales</span>
              </span>
              <button
                type="button"
                className="hj-track"
                role="switch"
                aria-checked={allIn}
                aria-label="Alternar vista viajeros y prestadores locales"
                data-moving={moving ? "" : undefined}
                onClick={flip}
              >
                <span className="hj-knob" />
              </button>
            </span>
          </div>

          <div className="hj-darkc-copy">
            <p data-off={allIn ? undefined : ""} aria-hidden={!allIn}>
              Sin regateos ni sorpresas al llegar: reservas con tarifa pública, punto de encuentro claro y <b>anfitriones formalizados del barrio.</b>
            </p>
            <p data-off={allIn ? "" : undefined} aria-hidden={allIn}>
              Deja de ser invisible: obtén tu insignia Formal, Visible y Justo para recibir reservas y construir <b>reputación verificada.</b>
            </p>
          </div>

          <button
            type="button"
            className="hj-tailor"
            onClick={onOpenHostOnboarding}
          >
            <span className="hj-tailor-t">
              <span style={{ transform: allIn ? "none" : "translateY(-100%)" }}>
                Sumar mi emprendimiento
              </span>
              <span style={{ transform: allIn ? "none" : "translateY(-100%)" }} aria-hidden="true">
                Registrarme ahora
              </span>
            </span>
          </button>
        </div>

        {/* Card 2: Photo + Glassmorphic Expandable Pill */}
        <div className="hj-tile hj-photo" data-rv="" style={{ "--rd": "110ms" } as CSSProperties}>
          <img
            src="/experiences/1544551763-46a013bb70d5.webp"
            alt="Pescador y guía local navegando en La Boquilla"
            loading="lazy"
            width={720}
            height={900}
          />
          <button
            type="button"
            className="hj-mfy"
            aria-expanded={mfy}
            onClick={() => setMfy((v) => !v)}
            onMouseLeave={() => setMfy(false)}
          >
            <span className="hj-mfy-h">
              Las 3 capas del Sello
              <span className="hj-mfy-plus" aria-hidden="true" />
            </span>
            <span className="hj-mfy-b">
              <div>
                <span>Capa 1 · Rojo</span>Formal · RNT o asociación
              </div>
              <div>
                <span>Capa 2 · Amarillo</span>Visible · Barrios y Malecón
              </div>
              <div>
                <span>Capa 3 · Verde</span>Justo · Tarifa y reseñas
              </div>
              <div>
                <span>Resultado</span>Confianza verificable
              </div>
            </span>
          </button>
        </div>

        {/* Card 3: Rolling Counter + Dot-Bar Breakdown */}
        <div className="hj-tile hj-statc" data-rv="" style={{ "--rd": "220ms" } as CSSProperties}>
          <div className="hj-big">
            <Roll value="85%" on={bentoOn} delay={250} />
          </div>
          <h4>Precio justo desglosado</h4>
          <p>
            Cada reserva muestra exactamente cuánto llega al anfitrión comunitario antes de pagar.
          </p>
          <div className="hj-bars">
            {BARS.map((b, r) => (
              <div className="hj-bar" key={b.label}>
                <span>{b.label}</span>
                <span className="hj-dots" data-on={bentoOn ? "" : undefined} aria-hidden="true">
                  {Array.from({ length: b.dots }, (_, k) => (
                    <i key={k} style={{ transitionDelay: 400 + r * 150 + k * 45 + "ms" }} />
                  ))}
                </span>
                <span>
                  <Roll value={String(b.value) + "%"} on={bentoOn} delay={450 + r * 150} />
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Rolling Counters Strip */}
      <section className="hj-stats" ref={statsRef} aria-label="En números">
        {stats.map((s, k) => (
          <div
            className="hj-stat"
            key={s.label}
            data-rv=""
            style={{ "--rd": k * 90 + "ms" } as CSSProperties}
          >
            <strong>
              <Roll value={s.value} on={statsOn} delay={k * 140} />
            </strong>
            <span>{s.label}</span>
          </div>
        ))}
      </section>
    </>
  )
}
