import { useCallback, useEffect, useRef, useState } from "react"
import type { Experience, HostProfile } from "@/types/marketplace"
import { ExperienceCard } from "@/components/ExperienceCard"

interface ExperienceCarouselProps {
  experiences: Experience[]
  hostsById: Map<string, HostProfile>
  favorites: string[]
  reduced: boolean
  onToggleFavorite: (id: string) => void
  onSelect: (experience: Experience) => void
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-5 w-5"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "left" ? <path d="m15 18-6-6 6-6" /> : <path d="m9 18 6-6-6-6" />}
    </svg>
  )
}

export function ExperienceCarousel({
  experiences,
  hostsById,
  favorites,
  reduced,
  onToggleFavorite,
  onSelect,
}: ExperienceCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null)
  const [canScrollBack, setCanScrollBack] = useState(false)
  const [canScrollForward, setCanScrollForward] = useState(false)
  const [showAll, setShowAll] = useState(false)

  const updateEdges = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setCanScrollBack(track.scrollLeft > 4)
    setCanScrollForward(track.scrollLeft + track.clientWidth < track.scrollWidth - 4)
  }, [])

  useEffect(() => {
    updateEdges()
    window.addEventListener("resize", updateEdges)
    return () => window.removeEventListener("resize", updateEdges)
  }, [experiences.length, showAll, updateEdges])

  const scroll = (direction: -1 | 1) => {
    const track = trackRef.current
    if (!track) return
    track.scrollBy({
      left: direction * Math.max(track.clientWidth * 0.78, 280),
      behavior: reduced ? "instant" : "smooth",
    })
  }

  const cards = experiences.map((experience, index) => {
    const host = hostsById.get(experience.hostId)
    if (!host) return null
    return (
      <div
        key={experience.id}
        className={showAll ? "min-w-0" : "w-[min(84vw,320px)] flex-none snap-start sm:w-[288px] lg:w-[304px]"}
      >
        <ExperienceCard
          experience={experience}
          host={host}
          isFavorite={favorites.includes(experience.id)}
          onToggleFavorite={onToggleFavorite}
          onSelect={onSelect}
          imageLoading={index < 3 ? "eager" : "lazy"}
        />
      </div>
    )
  })

  return (
    <section className="mt-7" aria-labelledby="local-experiences-heading">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-verde">
            Del barrio, con sello local
          </span>
          <h3
            id="local-experiences-heading"
            className="mt-1 font-display text-xl font-bold tracking-tight text-tinta sm:text-2xl"
          >
            Ideas locales para tu próxima salida
          </h3>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {!showAll && (
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                aria-label="Ver experiencias anteriores"
                disabled={!canScrollBack}
                onClick={() => scroll(-1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-cal text-tinta transition duration-200 hover:border-verde hover:bg-verde hover:text-white active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:border-border disabled:hover:bg-cal disabled:hover:text-tinta"
              >
                <Chevron direction="left" />
              </button>
              <button
                type="button"
                aria-label="Ver más experiencias"
                disabled={!canScrollForward}
                onClick={() => scroll(1)}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-border bg-cal text-tinta transition duration-200 hover:border-verde hover:bg-verde hover:text-white active:scale-95 disabled:cursor-default disabled:opacity-35 disabled:hover:border-border disabled:hover:bg-cal disabled:hover:text-tinta"
              >
                <Chevron direction="right" />
              </button>
            </div>
          )}
          <button
            type="button"
            aria-expanded={showAll}
            onClick={() => setShowAll((value) => !value)}
            className="inline-flex h-11 items-center gap-2 rounded-full bg-verde px-4 text-sm font-bold text-white transition duration-200 hover:bg-[#176332] active:scale-[0.98]"
          >
            {showAll ? "Ver menos" : `Ver todo (${experiences.length})`}
            <svg viewBox="0 0 24 24" className={`h-4 w-4 transition-transform duration-200 ${showAll ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>

      {showAll ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{cards}</div>
      ) : (
        <>
          <div
            ref={trackRef}
            role="region"
            aria-label="Experiencias locales disponibles"
            tabIndex={0}
            onScroll={updateEdges}
            className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain px-4 pb-5 scroll-smooth focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-verde sm:mx-0 sm:px-0"
          >
            {cards}
          </div>
          <p className="-mt-1 text-xs font-medium text-tinta-muted sm:hidden">
            Desliza para descubrir más experiencias
          </p>
        </>
      )}
    </section>
  )
}
