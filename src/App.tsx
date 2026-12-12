import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { BookingsDrawer } from "@/components/BookingsDrawer"
import { AccountCenterModal, type AccountCenterMode } from "@/components/AccountCenterModal"
import { CoverflowSection, type SheetRect } from "@/components/CoverflowSection"
import { ExperienceCarousel } from "@/components/ExperienceCarousel"
import { ExperienceDetailModal } from "@/components/ExperienceDetailModal"
import { FilterBar } from "@/components/FilterBar"
import { Footer } from "@/components/Footer"
import { Header } from "@/components/Header"
import { HeroSection } from "@/components/HeroSection"
import { HostOnboardingModal } from "@/components/HostOnboardingModal"
import type { PlatformData } from "@/components/panels/types"
import { ReportModal } from "@/components/ReportModal"
import { ReviewModal } from "@/components/ReviewModal"
import { AccountSpace } from "@/components/AccountSpace"
import { TrustSection } from "@/components/TrustSection"
import { useMarketplaceStore } from "@/hooks/useMarketplaceStore"
import { useAccountStore } from "@/hooks/useAccountStore"
import { useTrustStore } from "@/hooks/useTrustStore"
import { liaisonName } from "@/data/seedServices"
import { ZONES } from "@/data/seedExperiences"
import { getExperienceRating, getShortCode, isOfferedBy, toPublicExperience } from "@/services/priceRules"
import { DEMO_REWARD_RULES } from "@/services/rewardRules"
import type { AccountRole } from "@/types/accounts"
import type { Booking, Experience, FilterState, HostProfile, Zone } from "@/types/marketplace"
import { toLocalISODate } from "@/utils/format"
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
    joinService,
    updateHost,
    updateExperience,
    updateOffer,
    createWalkIn,
    claimCode,
    createBooking,
    completeBooking,
    addReview,
  } = useMarketplaceStore()
  const accountStore = useAccountStore()
  const trust = useTrustStore({ updateHost, updateOffer })

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS)
  const [sheetState, setSheetState] = useState<{
    experienceId: string
    coverflowIndex: number
    fromRect: SheetRect | null
    hostId?: string
  } | null>(null)
  const [reportHost, setReportHost] = useState<HostProfile | null>(null)
  const [assisted, setAssisted] = useState(false)
  /** Zona de quien llegó por el enlace de invitación de un enlace local. */
  const [invitedZone, setInvitedZone] = useState<Zone | null>(null)
  const [bookingsOpen, setBookingsOpen] = useState(false)
  const [accountMode, setAccountMode] = useState<AccountCenterMode | null>(() =>
    window.location.hash === "#mi-espacio" ? "dashboard" : null
  )
  const [registrationRole, setRegistrationRole] = useState<AccountRole>("turista")
  const [hostModalOpen, setHostModalOpen] = useState(false)
  const [reviewTarget, setReviewTarget] = useState<{
    experience: Experience
    booking?: Booking
  } | null>(null)

  const openRegister = () => {
    setRegistrationRole("turista")
    setAccountMode("register")
  }

  const openHostOnboarding = () => {
    const role = accountStore.activeAccount?.role
    if (role === "enlace" || role === "administracion") {
      setAccountMode("dashboard")
      return
    }
    if (!accountStore.activeAccount) {
      setRegistrationRole("prestador")
      setAccountMode("register")
      return
    }
    setHostModalOpen(true)
  }

  // Enlaces que salen de la plataforma: invitación por WhatsApp y QR del cartel.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const zone = ZONES.find((item) => item === params.get("invitacion"))
    const code = params.get("prestador")?.toUpperCase()
    if (zone) {
      setInvitedZone(zone)
      openHostOnboarding()
    } else if (code) {
      const host = hosts.find((item) => getShortCode(item) === code)
      const experience = experiences.find((item) => isOfferedBy(item, host?.id))
      if (host && experience) {
        setSheetState({ experienceId: experience.id, hostId: host.id, coverflowIndex: -1, fromRect: null })
      }
    }
  }, [])

  // Tras crear la cuenta desde una invitación, sigue directo el registro del servicio.
  useEffect(() => {
    const account = accountStore.activeAccount
    if (!invitedZone || account?.role !== "prestador" || account.hostId) return
    setAccountMode(null)
    setHostModalOpen(true)
  }, [invitedZone, accountStore.activeAccount])

  const signOut = () => {
    accountStore.signOut()
    setAccountMode(null)
  }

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

  const publicExperiences = useMemo(() => {
    const today = toLocalISODate()
    return experiences.flatMap((item) => toPublicExperience(item, hostsById, today) ?? [])
  }, [experiences, hostsById])
  // El carrusel de portada muestra experiencias propias, no listas de precios.
  const signatureExperiences = useMemo(() => publicExperiences.filter((item) => !item.offers), [publicExperiences])

  const zoneCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const exp of publicExperiences) counts[exp.zone] = (counts[exp.zone] ?? 0) + 1
    return counts
  }, [publicExperiences])

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const exp of publicExperiences) counts[exp.category] = (counts[exp.category] ?? 0) + 1
    return counts
  }, [publicExperiences])

  const filteredExperiences = useMemo(() => {
    const q = filters.query.trim().toLowerCase()
    const matching = publicExperiences.filter((exp) => {
      if (filters.zone !== "Todas" && exp.zone !== filters.zone) return false
      if (filters.category !== "Todas" && exp.category !== filters.category) return false
      if (filters.date && !exp.availableDates.includes(filters.date)) return false
      if (exp.maxGuests < filters.minGuests) return false
      if (exp.pricePerPerson > filters.maxPrice) return false
      if (filters.minRating > 0) {
        const { avg } = getExperienceRating(exp)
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
          ...(exp.offers ?? []).map((offer) => hostsById.get(offer.hostId)?.name ?? ""),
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
        const rA = getExperienceRating(a)
        const rB = getExperienceRating(b)
        if (rB.avg !== rA.avg) return rB.avg - rA.avg
        return rB.count - rA.count
      }
      if (filters.sortBy === "recientes") return b.createdAt.localeCompare(a.createdAt)
      const featDiff = Number(Boolean(b.featured)) - Number(Boolean(a.featured))
      if (featDiff !== 0) return featDiff
      return b.createdAt.localeCompare(a.createdAt)
    })
  }, [publicExperiences, filters, hostsById])

  const selectedExperience = useMemo(
    () => publicExperiences.find((e) => e.id === sheetState?.experienceId) ?? null,
    [publicExperiences, sheetState?.experienceId]
  )

  const selectedHost = selectedExperience ? hostsById.get(selectedExperience.hostId) ?? null : null

  const accountBookings = useMemo(() => {
    const account = accountStore.activeAccount
    if (!account || account.role === "enlace" || account.role === "administracion") return []
    if (account.role === "turista") {
      return bookings.filter((booking) => booking.travelerId === account.id || booking.travelerEmail === account.email)
    }
    const hostName = hosts.find((host) => host.id === account.hostId)?.name
    return bookings.filter((booking) => booking.hostId === account.hostId || (hostName && booking.hostName === hostName))
  }, [accountStore.activeAccount, bookings, hosts])

  const handleToggleFavorite = (experienceId: string) => {
    if (accountStore.activeAccount?.role !== "turista") {
      setAccountMode(accountStore.activeAccount ? "dashboard" : "login")
      return
    }
    toggleFavorite(experienceId)
  }

  const handleCompleteBooking = (bookingId: string) => {
    const booking = bookings.find((item) => item.id === bookingId)
    if (!booking || booking.status === "completada") return
    completeBooking(bookingId)
    accountStore.awardPoints(booking.travelerId, DEMO_REWARD_RULES.touristCompletion, "Experiencia reservada completada")
    const hostId = booking.hostId ?? hosts.find((host) => host.name === booking.hostName)?.id
    const providerAccount = accountStore.accounts.find((account) => account.role === "prestador" && account.hostId === hostId)
    accountStore.awardPoints(providerAccount?.id, DEMO_REWARD_RULES.providerCompletion, "Reserva local completada")
  }

  const handleSubmitReview = (
    experienceId: string,
    data: { authorName: string; rating: number; comment: string; chargedAsPublished?: boolean },
    bookingId?: string
  ) => {
    const booking = bookings.find((item) => item.id === bookingId)
    addReview(experienceId, { ...data, hostId: booking?.hostId }, bookingId)
    if (!booking || booking.reviewed) return
    if (data.chargedAsPublished === false && booking.hostId) {
      trust.submitReport({
        hostId: booking.hostId,
        code: booking.code,
        reporterId: booking.travelerId ?? booking.id,
        comment: data.comment.trim() || "No le cobraron lo publicado.",
      })
    }
    accountStore.awardPoints(booking.travelerId, DEMO_REWARD_RULES.touristVerifiedReview, "Reseña verificada publicada")
    const hostId = booking.hostId ?? hosts.find((host) => host.name === booking.hostName)?.id
    const providerAccount = accountStore.accounts.find((account) => account.role === "prestador" && account.hostId === hostId)
    accountStore.awardPoints(providerAccount?.id, DEMO_REWARD_RULES.providerVerifiedReview, "Reseña verificada recibida")
  }

  const platform: PlatformData = {
    experiences,
    hosts,
    bookings,
    trust,
    updateHost,
    updateExperience,
    updateOffer,
    createWalkIn,
    onAssistedRegistration: () => {
      setAccountMode(null)
      setAssisted(true)
      setHostModalOpen(true)
    },
  }

  const account = accountStore.activeAccount
  const reportBookings = bookings.filter((item) => item.hostId === reportHost?.id && item.travelerId === account?.id && account)
  const isReportCode = (code: string) =>
    bookings.some(
      (item) =>
        item.code === code &&
        item.hostId === reportHost?.id &&
        (item.travelerId ? item.travelerId === account?.id : item.walkIn)
    ) && !trust.reports.some((report) => report.code === code)

  const spaceAccount = accountMode === "dashboard" ? accountStore.activeAccount : null
  const spaceOpen = Boolean(spaceAccount)

  // Mi espacio es una página: tiene su dirección, "atrás" la cierra y el sitio conserva su posición.
  useEffect(() => {
    if (!spaceOpen) return
    const siteScroll = window.scrollY
    window.history.pushState({ ctgSpace: true }, "", "#mi-espacio")
    window.scrollTo({ top: 0, behavior: "instant" })
    const onBack = () => setAccountMode(null)
    window.addEventListener("popstate", onBack)
    return () => {
      window.removeEventListener("popstate", onBack)
      if (window.location.hash === "#mi-espacio") {
        window.history.replaceState(null, "", window.location.pathname + window.location.search)
      }
      requestAnimationFrame(() => window.scrollTo({ top: siteScroll, behavior: "instant" }))
    }
  }, [spaceOpen])

  return (
    <div ref={rootRef} className="hj-root">
      {spaceAccount && (
        <AccountSpace
          key={spaceAccount.id}
          profile={spaceAccount}
          platform={platform}
          favorites={favorites}
          onExit={() => setAccountMode(null)}
          onSwitchRole={(role) => {
            accountStore.switchRole(role)
          }}
          onSignOut={() => {
            signOut()
          }}
          onOpenBookings={() => {
            setAccountMode(null)
            setBookingsOpen(true)
          }}
          onCompleteBooking={handleCompleteBooking}
          onSelectExperience={(experience) => {
            setAccountMode(null)
            setSheetState({ experienceId: experience.id, coverflowIndex: -1, fromRect: null })
          }}
          onLeaveReview={(experience, booking) => {
            setAccountMode(null)
            setReviewTarget({ experience, booking })
          }}
          onOpenHostOnboarding={() => {
            setAccountMode(null)
            setHostModalOpen(true)
          }}
        />
      )}
      <div hidden={spaceOpen}>
      <Header
        active={activeNav}
        compact={compact}
        reduced={reduced}
        bookingsCount={accountBookings.length}
        hasAccount={Boolean(accountStore.activeAccount)}
        accountName={accountStore.activeAccount?.fullName}
        accountEmail={accountStore.activeAccount?.email}
        accountRole={accountStore.activeAccount?.role}
        accountRoles={accountStore.activeAccount?.roles}
        onGo={goSection}
        onOpenLogin={() => setAccountMode("login")}
        onOpenRegister={openRegister}
        onOpenAccount={() => setAccountMode("dashboard")}
        onOpenBookings={() => setBookingsOpen(true)}
        onOpenHostOnboarding={openHostOnboarding}
        onSignOut={signOut}
        onSwitchRole={(role) => accountStore.switchRole(role)}
      />

      <main>
        <HeroSection
          heroBgRef={heroBgRef}
          heroEndRef={heroEndRef}
          reduced={reduced}
          onExploreClick={() => goSection("catalogo")}
          onOpenHostOnboarding={openHostOnboarding}
        />

        {/* Curved 3D Spring Coverflow */}
        <CoverflowSection
          experiences={signatureExperiences}
          hostsById={hostsById}
          reduced={reduced}
          hiddenIndex={sheetState ? sheetState.coverflowIndex : -1}
          paused={Boolean(sheetState)}
          cardElsRef={cardElsRef}
          onOpen={(index, el) => {
            const exp = signatureExperiences[index]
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
          {accountStore.activeAccount && (
            <div className="ctg-panel-enter mb-10 flex flex-col justify-between gap-4 rounded-[24px] border border-border bg-arena-soft px-5 py-4 sm:flex-row sm:items-center sm:px-6">
              <div className="min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-verde">
                  Sesión activa ·{" "}
                  {{ turista: "Turista", prestador: "Prestador local", enlace: "Enlace local", administracion: "Administración" }[
                    accountStore.activeAccount.role
                  ]}
                </p>
                <p className="mt-0.5 truncate font-display text-lg font-extrabold text-tinta">
                  Hola, {accountStore.activeAccount.fullName.split(" ")[0]} —{" "}
                  {(accountStore.activeAccount.role === "turista" || accountStore.activeAccount.role === "prestador") && (
                  <span className="font-sans text-sm font-medium text-tinta-muted tabular-nums">
                    {accountBookings.length} {accountBookings.length === 1 ? "reserva" : "reservas"} ·{" "}
                    {favorites.length} {favorites.length === 1 ? "guardada" : "guardadas"} ·{" "}
                    {accountStore.activeAccount.points.toLocaleString("es-CO")} pts
                  </span>
                  )}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {accountStore.activeAccount.role === "turista" && (
                  <button
                    type="button"
                    onClick={() => setBookingsOpen(true)}
                    className="min-h-10 rounded-full border border-border bg-cal px-4 text-xs font-bold text-tinta transition duration-150 ease-out hover:border-verde hover:text-verde active:scale-[0.985]"
                  >
                    Mis reservas ({accountBookings.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setAccountMode("dashboard")}
                  className="min-h-10 rounded-full bg-tinta px-4 text-xs font-bold text-white transition duration-150 ease-out hover:bg-tinta/90 active:scale-[0.985]"
                >
                  Mi espacio
                </button>
              </div>
            </div>
          )}
          <div className="mb-8 text-center">
            <span className="hj-pill">Catálogo completo</span>
            <h2
              id="catalog-heading"
              className="mt-4 font-display text-3xl font-extrabold tracking-tight text-tinta sm:text-5xl"
            >
              Encuentra tu próxima <span className="hj-serif text-rojo">experiencia local</span>
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-tinta-muted sm:text-base tabular-nums">
              Filtra por barrio, categoría, fecha o presupuesto. Mostrando {filteredExperiences.length} de {publicExperiences.length} experiencias verificadas.
            </p>
          </div>

          <FilterBar
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            zoneCounts={zoneCounts}
            categoryCounts={categoryCounts}
            totalCount={publicExperiences.length}
            filteredCount={filteredExperiences.length}
          />

          {filteredExperiences.length === 0 ? (
            <div className="rounded-[26px] border border-dashed border-border bg-arena-soft p-10 text-center">
              <p className="font-display text-xl font-bold text-tinta">
                {filters.zone !== "Todas" && !zoneCounts[filters.zone]
                  ? "Aún no hay prestadores presentados en esta zona"
                  : "No encontramos experiencias con esos filtros"}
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
            <ExperienceCarousel
              experiences={filteredExperiences}
              hostsById={hostsById}
              favorites={favorites}
              reduced={reduced}
              onToggleFavorite={handleToggleFavorite}
              onSelect={(selected) =>
                setSheetState({
                  experienceId: selected.id,
                  coverflowIndex: -1,
                  fromRect: null,
                })
              }
            />
          )}
        </section>

        {/* Scroll-inked About + 3-card Bento + Rolling Stats */}
        <TrustSection
          aboutRef={aboutRef}
          totalExperiences={publicExperiences.length}
          totalHosts={hosts.length}
          totalZones={Object.keys(zoneCounts).length}
          onExplore={() => goSection("catalogo")}
          onOpenHostOnboarding={openHostOnboarding}
        />
      </main>

      <Footer onOpenHostOnboarding={openHostOnboarding} />
      </div>

      {/* Morphing TourSheet Detail + Booking Flow */}
      {sheetState && selectedExperience && selectedHost && (
        <ExperienceDetailModal
          experience={selectedExperience}
          host={selectedHost}
          hostsById={hostsById}
          initialHostId={sheetState.hostId}
          onReport={setReportHost}
          fromRect={sheetState.fromRect}
          reduced={reduced}
          getRect={() =>
            sheetState.coverflowIndex >= 0
              ? rectOf(cardElsRef.current[sheetState.coverflowIndex])
              : null
          }
          isFavorite={favorites.includes(selectedExperience.id)}
          account={accountStore.activeAccount}
          onToggleFavorite={handleToggleFavorite}
          onClose={() => setSheetState(null)}
          onCreateBooking={createBooking}
          onOpenAccount={() => setAccountMode(accountStore.activeAccount ? "dashboard" : "login")}
          onOpenBookings={() => setBookingsOpen(true)}
        />
      )}

      <BookingsDrawer
        open={bookingsOpen}
        bookings={accountBookings}
        experiences={experiences}
        onClose={() => setBookingsOpen(false)}
        onCompleteBooking={handleCompleteBooking}
        onClaimCode={(code) =>
          account?.role === "turista" &&
          Boolean(claimCode(code, { id: account.id, name: account.fullName, email: account.email }))
        }
        onOpenReview={(exp, bk) => {
          setBookingsOpen(false)
          setReviewTarget({ experience: exp, booking: bk })
        }}
      />

      <ReviewModal
        experience={reviewTarget?.experience ?? null}
        booking={reviewTarget?.booking}
        defaultAuthorName={accountStore.activeAccount?.fullName ?? reviewTarget?.booking?.travelerName ?? ""}
        authorNameLocked={Boolean(reviewTarget?.booking)}
        onClose={() => setReviewTarget(null)}
        onSubmitReview={handleSubmitReview}
      />

      {reportHost && (
        <ReportModal
          host={reportHost}
          defaultCode={reportBookings.find((item) => isReportCode(item.code))?.code ?? ""}
          isValidCode={isReportCode}
          onClose={() => setReportHost(null)}
          onSubmit={(report) => {
            trust.submitReport({ ...report, hostId: reportHost.id, reporterId: account?.id ?? "sin-cuenta" })
          }}
        />
      )}

      <HostOnboardingModal
        open={hostModalOpen}
        currentHost={assisted ? null : hosts.find((item) => item.id === account?.hostId) ?? null}
        assisted={assisted}
        presentedBy={
          assisted && account?.zone ? liaisonName(account.zone) : invitedZone ? liaisonName(invitedZone) : undefined
        }
        initialZone={(assisted ? account?.zone : invitedZone) ?? undefined}
        experiences={publicExperiences}
        onJoinService={(payload) => {
          const result = joinService(payload)
          if (result && !assisted && !payload.existingHostId) {
            accountStore.createProviderAccount(result.host.id, result.host.name, payload.accountEmail)
          }
          if (result) handleResetFilters()
          return result
        }}
        providerName={accountStore.activeAccount?.fullName ?? ""}
        providerEmail={accountStore.activeAccount?.email ?? ""}
        onClose={() => {
          setHostModalOpen(false)
          setAssisted(false)
          setInvitedZone(null)
        }}
        onPublish={(payload) => {
          const result = addExperienceWithHost(payload)
          if (!assisted && !payload.existingHostId) {
            accountStore.createProviderAccount(result.host.id, result.host.name, payload.accountEmail)
          }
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

      <AccountCenterModal
        open={accountMode !== null && !spaceOpen}
        mode={accountMode ?? "login"}
        registrationRole={registrationRole}
        accounts={accountStore.accounts}
        activeAccount={accountStore.activeAccount}
        platform={platform}
        favorites={favorites}
        onSelectAccount={(id) => {
          accountStore.selectAccount(id)
          setAccountMode("dashboard")
        }}
        onLogin={(email) => {
          const account = accountStore.signInWithEmail(email)
          if (account) setAccountMode("dashboard")
          return Boolean(account)
        }}
        onRegister={(role, name, email) => {
          const account = accountStore.registerAccount(role, name, email)
          if (account) setAccountMode("dashboard")
          return Boolean(account)
        }}
        onGoogleAuth={(role, name, email) => {
          const account = accountStore.signInWithGoogle(role, name, email)
          setAccountMode("dashboard")
        }}
        onSwitchRole={(role) => {
          accountStore.switchRole(role)
        }}
        onModeChange={setAccountMode}
        onSignOut={() => {
          signOut()
        }}
        onClose={() => setAccountMode(null)}
        onOpenBookings={() => {
          setAccountMode(null)
          setBookingsOpen(true)
        }}
        onCompleteBooking={handleCompleteBooking}
        onSelectExperience={(experience) => {
          setAccountMode(null)
          setSheetState({ experienceId: experience.id, coverflowIndex: -1, fromRect: null })
        }}
        onLeaveReview={(experience, booking) => {
          setAccountMode(null)
          setReviewTarget({ experience, booking })
        }}
        onOpenHostOnboarding={() => {
          setAccountMode(null)
          setHostModalOpen(true)
        }}
      />
    </div>
  )
}
