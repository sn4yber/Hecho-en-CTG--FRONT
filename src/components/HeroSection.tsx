import type { RefObject } from "react"
import { Arrow, MorphPhrase } from "@/utils/templateMotion"

const PHRASES = [
  "Con Sello Local.",
  "Del Barrio a Tu Viaje.",
  "A Precio Justo.",
  "Sin Letra Pequeña.",
]

interface HeroSectionProps {
  heroBgRef: RefObject<HTMLDivElement>
  heroEndRef: RefObject<HTMLDivElement>
  reduced: boolean
  onExploreClick: () => void
  onOpenHostOnboarding: () => void
}

export function HeroSection({
  heroBgRef,
  heroEndRef,
  reduced,
  onExploreClick,
  onOpenHostOnboarding,
}: HeroSectionProps) {
  return (
    <section className="hj-hero" data-spy="home" id="hj-home" style={{ height: "100svh" }}>
      <div className="hj-hero-bg" ref={heroBgRef}>
        <img
          src="https://images.unsplash.com/photo-1583531352515-8884af319dc1?auto=format&fit=crop&w=1800&q=75"
          srcSet="https://images.unsplash.com/photo-1583531352515-8884af319dc1?auto=format&fit=crop&w=640&q=75 640w, https://images.unsplash.com/photo-1583531352515-8884af319dc1?auto=format&fit=crop&w=1000&q=75 1000w, https://images.unsplash.com/photo-1583531352515-8884af319dc1?auto=format&fit=crop&w=1400&q=75 1400w, https://images.unsplash.com/photo-1583531352515-8884af319dc1?auto=format&fit=crop&w=1800&q=75 1800w"
          sizes="100vw"
          alt="Atardecer sobre la costa y murallas de Cartagena de Indias"
          width={1600}
          height={900}
          fetchPriority="high"
          loading="eager"
          decoding="async"
        />
      </div>
      <div className="hj-hero-tint" />

      <h1 className="hj-h1">
        <span>
          <span className="hj-rise" style={{ animationDelay: "220ms" }}>
            Cartagena
          </span>{" "}
          <span className="hj-rise" style={{ animationDelay: "360ms" }}>
            <MorphPhrase phrases={PHRASES} reduced={reduced} />
          </span>
        </span>
        <span>
          {"Turismo real en los barrios.".split(" ").map((w, k) => (
            <span key={k}>
              <span className="hj-rise" style={{ animationDelay: 520 + k * 85 + "ms" }}>
                {w}
              </span>{" "}
            </span>
          ))}
        </span>
      </h1>

      <div className="hj-hero-foot">
        <p className="hj-rise" style={{ animationDelay: "900ms" }}>
          Conecta con guías, cocineras, lancheros y artistas verificados de La Boquilla, Crespo, Marbella y el Gran Malecón del Mar. Tarifa publicada, cero regateos y reseñas reales.
        </p>

        <div className="hj-hero-actions hj-rise" style={{ animationDelay: "1040ms" }}>
          <button type="button" className="hj-cta" onClick={onExploreClick}>
            <span className="hj-cta-t">
              <span>Explorar experiencias</span>
              <span aria-hidden="true">Ver catálogo local</span>
            </span>
            <span className="hj-cta-dot" aria-hidden="true">
              <Arrow />
            </span>
          </button>

          <button type="button" className="hj-cta-ghost" onClick={onOpenHostOnboarding}>
            Registrarme como prestador
          </button>
        </div>
      </div>

      <div
        ref={heroEndRef}
        style={{ position: "absolute", left: 0, right: 0, bottom: 70, height: 1 }}
        aria-hidden="true"
      />
    </section>
  )
}
