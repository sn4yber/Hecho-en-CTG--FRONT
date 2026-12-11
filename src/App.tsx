import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { BookingsDrawer } from "@/components/BookingsDrawer"
import { CoverflowSection, type SheetRect } from "@/components/CoverflowSection"
import { ExperienceCard } from "@/components/ExperienceCard"
import { ExperienceDetailModal } from "@/components/ExperienceDetailModal"
import { FilterBar } from "@/components/FilterBar"
import { Footer } from "@/components/Footer"
import { Header } from "@/components/Header"
import { HeroSection } from "@/components/HeroSection"
import { HostOnboardingModal } from "@/components/HostOnboardingModal"
import { ReviewModal } from "@/components/ReviewModal"
import { TrustSection } from "@/components/TrustSection"
import { useMarketplaceStore } from "@/hooks/useMarketplaceStore"
import type { Booking, Experience, FilterState } from "@/types/marketplace"
import { getAverageRating } from "@/utils/format"
import { useReducedMotion } from "@/utils/templateMotion"

const DEFAULT_FILTERS: FilterState = {
  query: "",
  zone: "Todas",
  category: "Todas",
  date: "",
  minGuests: 1,
  maxPrice: 200000,
  minRating: 0,
  sortBy: "recomendadas",
}

export default function App() {
  const reduced = useReducedMotion()
  const rootRef = useRef<HTMLDivElement | null>(null)
  const heroBgRef = useRef<HTMLDivElement | null>(null)
  const heroEndRef = useRef<HTMLDivElement | null>(null)
  const aboutRef = useRef<HTMLParagraphElement | null>(null)
  const cardElsRef = useRef<(HTMLElement | null)[]>([])

  const [compact, setCompact] = useState(false)
  const [activeNav, setActiveNav] = useState("home")

  const {
    experiences,
    hosts,
    bookings,
    favorites,
    toggleFavorite,
    addExperienceWithHost,
    createBooking,
    completeBooking,
    addReview,
    resetDemoData,
  } = useMarketplaceStore()

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [sheetState, setSheetState] = useState<{
    experienceId: string
    coverflowIndex: number
    fromRect: SheetRect | null
  } | null>(null)
  const [bookingsOpen, setBookingsOpen] = useState(false)
  const [hostModalOpen, setHostModalOpen] = useState(false)
  const [reviewTarget, setReviewTarget] = useState<{
    experience: Experience
    booking?: Booking
  } | null>(null)

  // Scroll reveals ([data-rv] -> [data-in])
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const items = Array.from(el.querySelectorAll("[data-rv]"))
    if (!("IntersectionObserver" in window)) {
      items.forEach((x) => x.setAttribute("data-in", ""))
      return
    }
    const io = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "")
            io.unobserve(e.target)
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    )
    items.forEach((x) => io.observe(x))
    return () => io.disconnect()
  }, [])

  // Nav compact pill + active section spy
  useEffect(() => {
    const el = rootRef.current
    const end = heroEndRef.current
    if (!el || !end) return
    const io = new IntersectionObserver((es) => {
      for (const e of es) setCompact(!e.isIntersecting && e.boundingClientRect.top < 0)
    })
    io.observe(end)

    const spy = new IntersectionObserver(
      (es) => {
        for (const e of es) {
          if (e.isIntersecting) setActiveNav((e.target as HTMLElement).dataset.spy || "home")
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    )
    el.querySelectorAll("[data-spy]").forEach((s) => spy.observe(s))

    return () => {
      io.disconnect()
      spy.disconnect()
    }
  }, [])

  // Hero parallax + scroll-inked About words
  useEffect(() => {
    let raf = 0
    const words = aboutRef.current
      ? (Array.from(aboutRef.current.querySelectorAll(".hj-word")) as HTMLElement[])
      : []
    const frame = () => {
      raf = 0
      const vh = window.innerHeight
      const bg = heroBgRef.current
      if (bg && !reduced) {
        const r = bg.parentElement!.getBoundingClientRect()
        const y = Math.min(Math.max(-r.top, 0), r.height)
        bg.style.transform =
          "translate3d(0," +
          (y * 0.32).toFixed(1) +
          "px,0) scale(" +
          (1 + y / r.height / 12).toFixed(4) +
          ")"
      }
      if (aboutRef.current) {
        const r = aboutRef.current.getBoundingClientRect()
        const p = reduced ? 1 : Math.min(1, Math.max(0, (vh * 0.92 - r.top) / (vh * 0.5)))
        const lit = p * words.length
        words.forEach(
          (w, k) => (w.style.opacity = String(0.18 + 0.82 * Math.min(1, Math.max(0, lit - k))))
        )
      }
    }
    const on = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    frame()
    document.addEventListener("scroll", on, { passive: true, capture: true })
    window.addEventListener("resize", on)
    return () => {
      cancelAnimationFrame(raf)
      document.removeEventListener("scroll", on, { capture: true } as EventListenerOptions)
      window.removeEventListener("resize", on)
    }
  }, [reduced])

  const goSection = useCallback(
    (id: string) => {
      const target = rootRef.current?.querySelector('[data-spy="' + id + '"]') as HTMLElement | null
      target?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" })
    },
    [reduced]
  )

  const rectOf = (el: HTMLElement | null): SheetRect | null => {
    if (!el) return null
    const r = el.getBoundingClientRect()
    return { left: r.left, top: r.top, width: r.width, height: r.height }
  }

  const handleFilterChange = (patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }))
  }

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS)
  }

  const hostsById = useMemo(() => new Map(hosts.map((h) => [h.id, h])), [hosts])

  const zoneCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const exp of experiences) counts[exp.zone] = (counts[exp.zone] ?? 0) + 1
    return counts
  }, [experiences])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const exp of experiences) counts[exp.category] = (counts[exp.category] ?? 0) + 1
    return counts
  }, [experiences])

  const filteredExperiences = useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    const matching = experiences.filter((exp) => {
      if (filters.zone !== "Todas" && exp.zone !== filters.zone) return false
      if (filters.category !== "Todas" && exp.category !== filters.category) return false
      if (filters.date && !exp.availableDates.includes(filters.date)) return false
      if (exp.maxGuests < filters.minGuests) return false
      if (exp.pricePerPerson > filters.maxPrice) return false
      if (filters.minRating > 0) {
        const { avg } = getAverageRating(exp.reviews)
        if (avg < filters.minRating) return false
      }
      if (q) {
        const host = hostsById.get(exp.hostId)
        const haystack = [
          exp.title,
          exp.subtitle,
          exp.zone,
          exp.category,
          host?.name ?? "",
          host?.businessName ?? "",
          host?.role ?? "",
        ]
          .join(" ")
          .toLowerCase()
        if (!haystack.includes(q)) return false
      }
      return true
    })

    return [...matching].sort((a, b) => {
      if (filters.sortBy === "menor-precio") return a.pricePerPerson - b.pricePerPerson
      if (filters.sortBy === "mejor-calificadas") {
        const rA = getAverageRating(a.reviews)
        const rB = getAverageRating(b.reviews)
        if (rB.avg !== rA.avg) return rB.avg - rA.avg
        return rB.count - rA.count
      }
      if (filters.sortBy === "recientes") return b.createdAt.localeCompare(a.createdAt)
      const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured))
      if (featDiff !== 0) return featDiff
      return b.createdAt.localeCompare(a.createdAt)
    })
  }, [experiences, filters, hostsById])

  const selectedExperience = useMemo(
    () => experiences.find((e) => e.id === sheetState?.experienceId) ?? null,
    [experiences, sheetState?.experienceId]
  )

  const selectedHost = selectedExperience ? hostsById.get(selectedExperience.hostId) ?? null : null

  return (
    <div ref={rootRef} className="hj-root">
      <Header
        active={activeNav}
        compact={compact}
        reduced={reduced}
        bookingsCount={bookings.length}
        onGo={goSection}
        onOpenBookings={() => setBookingsOpen(true)}
        onOpenHostOnboarding={() => setHostModalOpen(true)}
      />

      <main>
        <HeroSection
          heroBgRef={heroBgRef}
          heroEndRef={heroEndRef}
          reduced={reduced}
          onExploreClick={() => goSection("catalogo")}
          onOpenHostOnboarding={() => setHostModalOpen(true)}
        />

        {/* Curved 3D Spring Coverflow */}
        <CoverflowSection
          experiences={experiences}
          hostsById={hostsById}
          reduced={reduced}
          hiddenIndex={sheetState ? sheetState.coverflowIndex : -1}
          paused={Boolean(sheetState)}
          cardElsRef={cardElsRef}
          onOpen={(index, el) => {
            const exp = experiences[index]
            if (!exp) return
            setSheetState({
              experienceId: exp.id,
              coverflowIndex: index,
              fromRect: rectOf(el),
            })
          }}
          onViewAllClick={() => goSection("catalogo")}
        />

        {/* Full Interactive Marketplace Catalog */}
        <section
          data-spy="catalogo"
          id="catalogo"
          aria-labelledby="catalog-heading"
          className="mx-auto max-w-7xl px-4 pt-20 sm:px-6 lg:px-8"
        >
          <div className="mb-8 text-center">
            <span className="hj-pill">Catálogo completo</span>
            <h2
              id="catalog-heading"
              className="mt-4 font-display text-3xl font-extrabold tracking-tight text-tinta sm:text-5xl"
            >
              Encuentra tu próxima <span className="hj-serif text-rojo">experiencia local</span>
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-tinta-muted sm:text-base tabular-nums">
              Filtra por barrio, categoría, fecha o presupuesto. Mostrando {filteredExperiences.length} de {experiences.length} experiencias verificadas.
            </p>
          </div>

          <FilterBar
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            zoneCounts={zoneCounts}
            categoryCounts={categoryCounts}
            totalCount={experiences.length}
            filteredCount={filteredExperiences.length}
          />

          {filteredExperiences.length === 0 ? (
            <div className="rounded-[26px] border border-dashed border-border bg-arena-soft p-10 text-center">
              <p className="font-display text-xl font-bold text-tinta">
                No encontramos experiencias con esos filtros
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-tinta-muted">
                Prueba ampliar el tope de precio, cambiar la fecha o explorar todos los barrios de Cartagena.
              </p>
              <button
                type="button"
                onClick={handleResetFilters}
                className="mt-5 rounded-full bg-rojo px-6 py-2.5 text-sm font-semibold text-cal hover:bg-rojo-hover"
              >
                Limpiar filtros
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filteredExperiences.map((exp) => {
                const host = hostsById.get(exp.hostId)
                if (!host) return null
                return (
                  <ExperienceCard
                    key={exp.id}
                    experience={exp}
                    host={host}
                    isFavorite={favorites.includes(exp.id)}
                    onToggleFavorite={toggleFavorite}
                    onSelect={(selected) =>
                      setSheetState({
                        experienceId: selected.id,
                        coverflowIndex: -1,
                        fromRect: null,
                      })
                    }
                  />
                )
              })}
            </div>
          )}
        </section>

        {/* Scroll-inked About + 3-card Bento + Rolling Stats */}
        <TrustSection
          aboutRef={aboutRef}
          totalExperiences={experiences.length}
          totalHosts={hosts.length}
          onOpenHostOnboarding={() => setHostModalOpen(true)}
        />
      </main>

      <Footer
        onResetDemo={() => {
          resetDemoData()
          handleResetFilters()
        }}
        onOpenHostOnboarding={() => setHostModalOpen(true)}
      />

      {/* Morphing TourSheet Detail + Booking Flow */}
      {sheetState && selectedExperience && selectedHost && (
        <ExperienceDetailModal
          experience={selectedExperience}
          host={selectedHost}
          fromRect={sheetState.fromRect}
          reduced={reduced}
          getRect={() =>
            sheetState.coverflowIndex >= 0
              ? rectOf(cardElsRef.current[sheetState.coverflowIndex])
              : null
          }
          isFavorite={favorites.includes(selectedExperience.id)}
          onToggleFavorite={toggleFavorite}
          onClose={() => setSheetState(null)}
          onCreateBooking={createBooking}
          onOpenBookings={() => setBookingsOpen(true)}
          onOpenReview={(exp, bk) => setReviewTarget({ experience: exp, booking: bk })}
        />
      )}

      <BookingsDrawer
        open={bookingsOpen}
        bookings={bookings}
        experiences={experiences}
        onClose={() => setBookingsOpen(false)}
        onCompleteBooking={completeBooking}
        onOpenReview={(exp, bk) => {
          setBookingsOpen(false)
          setReviewTarget({ experience: exp, booking: bk })
        }}
      />

      <ReviewModal
        experience={reviewTarget?.experience ?? null}
        bookingId={reviewTarget?.booking?.id}
        defaultAuthorName={reviewTarget?.booking?.travelerName ?? ""}
        onClose={() => setReviewTarget(null)}
        onSubmitReview={addReview}
      />

      <HostOnboardingModal
        open={hostModalOpen}
        onClose={() => setHostModalOpen(false)}
        onPublish={(payload) => {
          const result = addExperienceWithHost(payload)
          handleResetFilters()
          return result
        }}
        onViewPublished={(exp) =>
          setSheetState({
            experienceId: exp.id,
            coverflowIndex: -1,
            fromRect: null,
          })
        }
      />
    </div>
  )
}
