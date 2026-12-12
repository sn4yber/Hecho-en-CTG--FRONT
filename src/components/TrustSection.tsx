import { useRef, useState, type CSSProperties, type RefObject } from "react"
import { getClientTotal, getDeposit, PRICE_RULES } from "@/services/priceRules"
import { formatCOP } from "@/utils/format"
import { Roll, useInView } from "@/utils/templateMotion"

const ABOUT_TEXT =
  "Cartagena es más que la ciudad amurallada — también es La Boquilla, Crespo, Tierra Bomba y Barú. Elige tu zona, compara los precios del barrio y conoce el total antes de reservar."

// Precios de ejemplo de los datos del demo; la reserva la calculan las reglas de precio.
const EJEMPLOS = [
  { label: "Carpa en La Boquilla", price: 50000 },
  { label: "Lancha a Barú", price: 90000 },
  { label: "Recorrido en el Centro", price: 120000 },
]

const DEPOSIT_PCT = `${Math.round(PRICE_RULES.depositRate * 100)}%`

interface TrustSectionProps {
  aboutRef: RefObject<HTMLParagraphElement>
  totalExperiences: number
  totalHosts: number
  totalZones: number
  onExplore: () => void
  onOpenHostOnboarding: () => void
}

export function TrustSection({
  aboutRef,
  totalExperiences,
  totalHosts,
  totalZones,
  onExplore,
  onOpenHostOnboarding,
}: TrustSectionProps) {
  const statsRef = useRef<HTMLDivElement | null>(null)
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
    { value: `${totalExperiences}`, label: "Experiencias publicadas" },
    { value: `${totalZones}`, label: "Zonas con prestadores" },
    { value: `${totalHosts}`, label: "Prestadores locales" },
    { value: "4", label: "Niveles del Sello, hasta Formalizado" },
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
      <section className="hj-bento" aria-label="Sello Local y reserva">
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
              Mira el rango de precio de tu zona y reserva. Recibes un código con QR para <b>calificar o reportar si te cobran distinto.</b>
            </p>
            <p data-off={allIn ? "" : undefined} aria-hidden={allIn}>
              Un enlace local de tu barrio te invita. Publicas tu precio, haces tres módulos cortos y <b>recibes tu sello con QR.</b>
            </p>
          </div>

          <button
            type="button"
            className="hj-tailor"
            onClick={allIn ? onExplore : onOpenHostOnboarding}
          >
            <span className="hj-tailor-t">
              <span style={{ transform: allIn ? "none" : "translateY(-100%)" }} aria-hidden={!allIn}>
                Ver experiencias
              </span>
              <span style={{ transform: allIn ? "none" : "translateY(-100%)" }} aria-hidden={allIn}>
                Sumar mi emprendimiento
              </span>
            </span>
          </button>
        </div>

        {/* Card 2: Photo + Glassmorphic Expandable Pill */}
        <div className="hj-tile hj-photo" data-rv="" style={{ "--rd": "110ms" } as CSSProperties}>
          <img
            src="/experiences/boquilla.jpg"
            alt="Playa de La Boquilla con quioscos de palma y una lancha en la arena"
            loading="lazy"
            width={900}
            height={862}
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
                <span>Capa 1 · Rojo</span>Formal · De Reconocido a Formalizado
              </div>
              <div>
                <span>Capa 2 · Amarillo</span>Visible · Perfil, zona y QR
              </div>
              <div>
                <span>Capa 3 · Verde</span>Justo · Precio total y rango
              </div>
              <div>
                <span>Resultado</span>Aquí me conoces
              </div>
            </span>
          </button>
        </div>

        {/* Card 3: Reserva: porcentaje y ejemplos */}
        <div className="hj-tile hj-statc" data-rv="" style={{ "--rd": "220ms" } as CSSProperties}>
          <div className="hj-big">
            {DEPOSIT_PCT}
          </div>
          <h4>Comisión del {DEPOSIT_PCT}, a la vista</h4>
          <p>
            Ves todo desde el principio: al reservar pagas nuestra comisión y en el lugar, el precio del prestador. La comisión es siempre el {DEPOSIT_PCT}, sin importar el precio.
          </p>
          <table className="hj-ejemplos">
            <thead>
              <tr>
                <th scope="col">Ejemplo</th>
                <th scope="col">Precio</th>
                <th scope="col">Comisión</th>
                <th scope="col">Total</th>
              </tr>
            </thead>
            <tbody>
              {EJEMPLOS.map((e) => (
                <tr key={e.label}>
                  <th scope="row">{e.label}</th>
                  <td>{formatCOP(e.price)}</td>
                  <td>{formatCOP(getDeposit(e.price))}</td>
                  <td>{formatCOP(getClientTotal(e.price))}</td>
                </tr>
              ))}
            </tbody>
          </table>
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
