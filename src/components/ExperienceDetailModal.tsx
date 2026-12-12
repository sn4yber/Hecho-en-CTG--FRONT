import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
} from "react"
import type { SheetRect } from "@/components/CoverflowSection"
import type { Booking, Experience, HostProfile } from "@/types/marketplace"
import type { AccountProfile } from "@/types/accounts"
import { BookingPass } from "@/components/BookingPass"
import { ServiceOffers } from "@/components/ServiceOffers"
import { getDeposit, getHostLevel, getOnSiteAmount, getPriceLabel, PRICE_RULES } from "@/services/priceRules"
import { formatCOP, formatShortDate, getAverageRating, getInitials } from "@/utils/format"
import {
  CalendarIcon,
  CheckCircleIcon,
  CloseIcon,
  HeartIcon,
  LocalSealIcon,
  MapPinIcon,
  StarIcon,
  VerifiedBadgeIcon,
} from "@/components/Icons"

interface ExperienceDetailModalProps {
  experience: Experience | null
  host: HostProfile | null
  hostsById: Map<string, HostProfile>
  /** Prestador ya elegido, p. ej. al llegar desde el QR de su cartel. */
  initialHostId?: string
  fromRect?: SheetRect | null
  reduced: boolean
  getRect?: () => SheetRect | null
  isFavorite: boolean
  account: AccountProfile | null
  onToggleFavorite: (id: string) => void
  onClose: () => void
  onCreateBooking: (payload: {
    experience: Experience
    host: HostProfile
    date: string
    guests: number
    travelerName: string
    travelerEmail: string
    travelerId: string
    notes?: string
  }) => Booking
  onOpenAccount: () => void
  onOpenBookings: () => void
  onReport: (host: HostProfile) => void
}

export function ExperienceDetailModal({
  experience,
  host: mainHost,
  hostsById,
  initialHostId,
  fromRect,
  reduced,
  getRect,
  isFavorite,
  account,
  onToggleFavorite,
  onClose,
  onCreateBooking,
  onOpenAccount,
  onOpenBookings,
  onReport,
}: ExperienceDetailModalProps) {
  const [st, setSt] = useState<"from" | "open" | "closing">("from")
  const [vp, setVp] = useState({ w: 1280, h: 800 })
  const [rect, setRect] = useState<SheetRect>(() =>
    fromRect ?? { left: 200, top: 120, width: 372, height: 488 }
  )
  const closeBtn = useRef<HTMLButtonElement | null>(null)

  const [pickedHostId, setPickedHostId] = useState(initialHostId)
  // Si el prestador elegido dejó de estar visible, se muestra el primero de la lista.
  const offer = experience?.offers?.find((item) => item.hostId === pickedHostId) ?? experience?.offers?.[0]
  const host = offer ? hostsById.get(offer.hostId) ?? null : mainHost

  const [selectedDate, setSelectedDate] = useState<string>("")
  const [guests, setGuests] = useState<number>(2)
  const [travelerName, setTravelerName] = useState<string>("")
  const [travelerEmail, setTravelerEmail] = useState<string>("")
  const [notes, setNotes] = useState<string>("")
  const [formError, setFormError] = useState<string>("")
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null)

  useLayoutEffect(() => {
    if (!experience) return
    const fit = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    fit()
    window.addEventListener("resize", fit)
    if (fromRect) {
      setRect(fromRect)
    } else {
      const w = Math.min(400, window.innerWidth - 40)
      const h = Math.min(480, window.innerHeight - 80)
      setRect({
        left: (window.innerWidth - w) / 2,
        top: (window.innerHeight - h) / 2,
        width: w,
        height: h,
      })
    }
    setSt("from")
    let r2 = 0
    const r1 = requestAnimationFrame(() => {
      r2 = requestAnimationFrame(() => setSt("open"))
    })
    return () => {
      cancelAnimationFrame(r1)
      cancelAnimationFrame(r2)
      window.removeEventListener("resize", fit)
    }
  }, [experience?.id, fromRect])

  useEffect(() => {
    if (!experience) return
    setSelectedDate(experience.availableDates[0] ?? "2026-12-12")
    setGuests(Math.min(2, experience.maxGuests))
    setTravelerName(account?.role === "turista" ? account.fullName : "")
    setTravelerEmail(account?.role === "turista" ? account.email : "")
    setNotes("")
    setFormError("")
    setConfirmedBooking(null)
  }, [experience?.id, account?.id])

  const handleClose = useCallback(() => {
    const r = getRect?.()
    if (r) setRect(r)
    setSt("closing")
    window.setTimeout(onClose, reduced ? 10 : 620)
  }, [getRect, onClose, reduced])

  useEffect(() => {
    if (st === "open") closeBtn.current?.focus({ preventScroll: true })
  }, [st])

  useEffect(() => {
    if (!experience) return
    const key = (e: KeyboardEvent) => {
      // Un diálogo encima (reporte o cuenta) cierra primero.
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) handleClose()
    }
    window.addEventListener("keydown", key)
    const html = document.documentElement
    const was = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", key)
      html.style.overflow = was
    }
  }, [experience, handleClose])

  if (!experience || !host) return null

  const small = vp.w < 900
  const W = small ? vp.w - 20 : Math.min(1080, vp.w - 40)
  const H = small ? vp.h - 20 : Math.min(720, vp.h - 40)
  const box: CSSProperties =
    st === "open"
      ? { left: (vp.w - W) / 2, top: (vp.h - H) / 2, width: W, height: H, borderRadius: 30 }
      : { ...rect, borderRadius: 26 }

  const reviews = offer ? experience.reviews.filter((item) => item.hostId === offer.hostId) : experience.reviews
  const { avg, count } = getAverageRating(reviews)
  const totalAmount = offer ? offer.price ?? 0 : experience.pricePerPerson * guests
  const deposit = getDeposit(totalAmount)
  const hostAmount = Math.round((totalAmount * experience.priceBreakdown.hostSharePct) / 100)
  const suppliesAmount = Math.round((totalAmount * experience.priceBreakdown.suppliesPct) / 100)
  const platformAmount = totalAmount - hostAmount - suppliesAmount

  const handleBookingSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!account || account.role !== "turista") {
      setFormError("Identifícate con un perfil de turista para reservar.")
      return
    }
    if (!selectedDate) {
      setFormError("Selecciona una fecha disponible.")
      return
    }
    if (!travelerName.trim()) {
      setFormError("Ingresa el nombre del viajero principal.")
      return
    }
    if (!travelerEmail.trim() || !travelerEmail.includes("@")) {
      setFormError("Ingresa un correo válido para enviarte el código de reserva.")
      return
    }
    setFormError("")
    const created = onCreateBooking({
      experience,
      host,
      date: selectedDate,
      guests,
      travelerName: travelerName.trim(),
      travelerEmail: travelerEmail.trim(),
      travelerId: account.id,
      notes: notes.trim() || undefined,
    })
    setConfirmedBooking(created)
  }

  return (
    <>
      <div className="hj-veil" data-st={st} onClick={handleClose} />
      <div
        className="hj-sheet"
        data-st={st}
        style={box}
        role="dialog"
        aria-modal="true"
        aria-label={experience.title}
      >
        {/* Left Media Column */}
        <div className="hj-sheet-media">
          {experience.imageUrl ? (
            <img src={experience.imageUrl} alt={experience.imageAlt} />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center bg-verde">
              <LocalSealIcon className="h-40 w-40 max-md:h-24 max-md:w-24" />
            </div>
          )}
          <div className="hj-sheet-cap">
            <div>
              <span className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-cal/95 px-2.5 py-0.5 text-[11px] font-bold text-tinta">
                <LocalSealIcon className="h-6 w-6 shrink-0" />
                Sello Local · {experience.zone}
                <VerifiedBadgeIcon className="h-4 w-4 shrink-0 text-verde" />
              </span>
              <h3>{experience.title}</h3>
            </div>
            {!offer && <span className="hj-price">{getPriceLabel(experience)}</span>}
          </div>
        </div>

        {/* Close Button */}
        <button
          type="button"
          className="hj-x"
          ref={closeBtn}
          onClick={handleClose}
          aria-label="Cerrar detalle"
        >
          <CloseIcon />
        </button>

        {/* Right Scrollable Detail & Booking Body */}
        <div className="hj-sheet-body">
          <div className="flex flex-wrap items-center justify-between gap-2 pr-10">
            <span className="hj-pill" style={{ height: 32, padding: "0 16px" }}>
              {experience.category}
              {!offer && ` · ${experience.durationHours} h`}
            </span>
            <button
              type="button"
              onClick={() => onToggleFavorite(experience.id)}
              aria-pressed={isFavorite}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                isFavorite
                  ? "border-rojo bg-rojo text-cal"
                  : "border-border bg-cal text-tinta hover:bg-arena-soft"
              }`}
            >
              <HeartIcon filled={isFavorite} className="h-3.5 w-3.5" />
              {isFavorite ? "Guardada" : "Guardar"}
            </button>
          </div>

          <h2 className="mt-4 font-display text-2xl font-extrabold leading-tight text-tinta sm:text-3xl">
            {experience.title}
          </h2>
          {experience.subtitle && (
            <p className="mt-1.5 text-sm leading-relaxed text-tinta-muted">{experience.subtitle}</p>
          )}

          <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-rojo">
            <MapPinIcon className="h-4 w-4 shrink-0" />
            {experience.meetingPoint ? `Punto de encuentro: ${experience.meetingPoint}` : experience.zone}
          </p>

          {offer ? (
            <ServiceOffers
              experience={experience}
              hostsById={hostsById}
              selectedHostId={offer.hostId}
              onSelect={(hostId) => {
                setPickedHostId(hostId)
                setConfirmedBooking(null)
              }}
            />
          ) : (
          <>
          {/* Host Card */}
          <div className="mt-4 rounded-2xl border border-border bg-arena-soft p-4">
            <div className="flex items-start gap-3">
              <div
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold text-cal"
                style={{ backgroundColor: host.avatarColor }}
                aria-hidden="true"
              >
                {getInitials(host.name)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-1">
                  <p className="font-display text-sm font-bold text-tinta">
                    {host.name} · {host.businessName}
                  </p>
                  <span className="rounded border border-border bg-cal px-1.5 py-0.5 text-[10px] font-bold text-tinta">
                    {host.rntOrFormalId || getHostLevel(host)}
                  </span>
                </div>
                <p className="text-xs text-tinta-muted">{host.bio}</p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] font-bold">
                  {host.layers.includes("formal") && <span className="rounded-full bg-rojo px-2 py-0.5 text-cal">Formal</span>}
                  {host.layers.includes("visible") && <span className="rounded-full bg-amarillo px-2 py-0.5 text-tinta">Visible</span>}
                  {host.layers.includes("justo") && <span className="rounded-full bg-verde px-2 py-0.5 text-cal">Justo</span>}
                </div>
                {host.presentedBy && <p className="mt-2 text-xs text-tinta-muted">Presentado por {host.presentedBy}</p>}
              </div>
            </div>
          </div>

          {/* Itinerary & Includes */}
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-tinta">
                Itinerario
              </h4>
              <ol className="mt-2 space-y-1.5 text-xs text-tinta-muted">
                {experience.itinerary.map((step, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="font-bold text-rojo tabular-nums">{idx + 1}.</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div>
              <h4 className="font-display text-sm font-bold uppercase tracking-wider text-tinta">
                Qué incluye
              </h4>
              <ul className="mt-2 space-y-1.5 text-xs text-tinta-muted">
                {experience.includes.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-1.5">
                    <CheckCircleIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-verde" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Fair Price Breakdown */}
          <div className="mt-5 rounded-2xl border border-border bg-cal p-4">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Transparencia de precio justo</span>
              <span className="text-verde">0% cargos ocultos</span>
            </div>
            <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-arena-deep" aria-hidden="true">
              <div className="bg-verde" style={{ width: `${experience.priceBreakdown.hostSharePct}%` }} />
              <div className="bg-amarillo" style={{ width: `${experience.priceBreakdown.suppliesPct}%` }} />
              <div className="bg-rojo" style={{ width: `${experience.priceBreakdown.platformPct}%` }} />
            </div>
            <div className="mt-2 flex flex-wrap justify-between gap-2 text-[11px] text-tinta-muted tabular-nums">
              <span>
                <strong className="text-verde">{experience.priceBreakdown.hostSharePct}%</strong> directo al local
              </span>
              <span>
                <strong className="text-tinta">{experience.priceBreakdown.suppliesPct}%</strong> insumos barrio
              </span>
              <span>
                <strong className="text-tinta">{experience.priceBreakdown.platformPct}%</strong> verificación
              </span>
            </div>
          </div>

          </>
          )}

          {/* Booking Form OR Confirmation */}
          {offer?.price !== null && (
          <div className="mt-5 rounded-2xl border border-border bg-arena-soft p-4">
            {confirmedBooking ? (
              <div className="space-y-3">
                <p role="status" className="inline-flex items-center gap-1.5 text-sm font-bold text-verde">
                  <CheckCircleIcon className="h-5 w-5" />
                  Reserva confirmada con {confirmedBooking.hostName}
                </p>
                <BookingPass booking={confirmedBooking} />
                <p className="text-xs text-tinta-muted tabular-nums">
                  {formatShortDate(confirmedBooking.date)} · {confirmedBooking.guests}{" "}
                  {confirmedBooking.guests === 1 ? "persona" : "personas"} · Reserva pagada:{" "}
                  {formatCOP(confirmedBooking.deposit ?? 0)} (pago simulado)
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleClose()
                      onOpenBookings()
                    }}
                    className="rounded-full bg-tinta px-4 py-2 text-xs font-semibold text-cal"
                  >
                    Ver en Mis reservas
                  </button>
                </div>
              </div>
            ) : account?.role !== "turista" ? (
              <div className="space-y-3">
                <p className="font-display text-lg font-extrabold text-tinta">Identifícate para reservar</p>
                <p className="text-sm leading-relaxed text-tinta-muted">Cada reserva queda vinculada al perfil de la persona que viaja. En esta demo puedes elegir un usuario de prueba.</p>
                <button type="button" onClick={onOpenAccount} className="w-full rounded-full bg-verde py-3 text-sm font-bold text-cal transition hover:bg-[#176332] active:scale-[0.99]">
                  {account ? "Cambiar a perfil de turista" : "Elegir perfil de turista"}
                </button>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="space-y-3">
                <div className="flex items-baseline justify-between">
                  <span className="font-display text-lg font-extrabold text-tinta tabular-nums">
                    {offer ? `Reservar con ${host.name}` : `Reservar · ${formatCOP(experience.pricePerPerson)} / pers.`}
                  </span>
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="sheet-date" className="sr-only">
                      Fecha
                    </label>
                    <div className="relative">
                      <CalendarIcon className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-tinta-muted" />
                      <select
                        id="sheet-date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="w-full rounded-xl border border-border bg-cal py-2 pl-9 pr-3 text-xs font-medium text-tinta"
                      >
                        {experience.availableDates.map((d) => (
                          <option key={d} value={d}>
                            {formatShortDate(d)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label htmlFor="sheet-guests" className="sr-only">
                      Viajeros
                    </label>
                    <select
                      id="sheet-guests"
                      value={guests}
                      onChange={(e) => setGuests(Number(e.target.value))}
                      className="w-full rounded-xl border border-border bg-cal px-3 py-2 text-xs font-medium text-tinta tabular-nums"
                    >
                      {Array.from({ length: experience.maxGuests }, (_, i) => i + 1).map((n) => (
                        <option key={n} value={n}>
                          {n} {n === 1 ? "persona" : "personas"}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    type="text"
                    value={travelerName}
                    readOnly
                    aria-label="Tu nombre completo"
                    className="rounded-xl border border-border bg-arena-soft px-3 py-2 text-xs font-semibold text-tinta"
                  />
                  <input
                    type="email"
                    value={travelerEmail}
                    readOnly
                    aria-label="Correo electrónico"
                    className="rounded-xl border border-border bg-arena-soft px-3 py-2 text-xs font-semibold text-tinta"
                  />
                </div>

                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Nota opcional para el anfitrión (alergias, horario...)"
                  aria-label="Nota opcional"
                  className="w-full rounded-xl border border-border bg-cal px-3 py-2 text-xs text-tinta"
                />

                {!offer && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-tinta-muted tabular-nums">
                    <span>Ingreso directo al anfitrión: {formatCOP(hostAmount)}</span>
                    <span>Insumos y verificación: {formatCOP(suppliesAmount + platformAmount)}</span>
                  </div>
                )}

                <dl className="space-y-1.5 border-t border-border pt-3 text-sm tabular-nums">
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-tinta-muted">Prestador, en el lugar</dt>
                    <dd className="font-bold text-tinta">{formatCOP(getOnSiteAmount(totalAmount, deposit))}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-3">
                    <dt className="text-tinta-muted">Reserva, pago ahora</dt>
                    <dd className="font-display text-lg font-extrabold text-tinta">{formatCOP(deposit)}</dd>
                  </div>
                </dl>
                <p className="text-xs text-tinta-muted tabular-nums">
                  La reserva tiene un tope visible: nunca pagas más de {formatCOP(PRICE_RULES.depositCap)}. En este prototipo el pago es simulado.
                </p>

                {formError && (
                  <p role="alert" className="text-xs font-semibold text-rojo">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  className="ctg-btn ctg-btn--primary w-full"
                >
                  Pagar reserva · {formatCOP(deposit)}
                </button>
              </form>
            )}
          </div>

          )}

          {/* Reviews */}
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <h4 className="font-display text-sm font-bold text-tinta">
                Reseñas verificadas {count > 0 && `(${avg.toFixed(1)} de 5 · ${count})`}
              </h4>
              <span className="text-right text-[11px] font-semibold text-tinta-muted">Calificación con código</span>
            </div>

            {count === 0 ? (
              <p className="mt-2 text-xs text-tinta-muted">
                Aún no hay reseñas {offer ? `de ${host.name}` : "para esta experiencia"}. Se califica con el código de la reserva.
              </p>
            ) : (
              <div className="mt-2 space-y-2">
                {reviews.map((rev) => (
                  <div key={rev.id} className="rounded-xl border border-border bg-cal p-3 text-xs">
                    <div className="flex items-center justify-between font-semibold text-tinta">
                      <span>{rev.authorName}</span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <StarIcon filled className="h-3 w-3 text-amarillo" />
                        {rev.rating}.0
                      </span>
                    </div>
                    {rev.comment && <p className="mt-1 text-tinta-muted">{rev.comment}</p>}
                    {rev.chargedAsPublished !== undefined && (
                      <p className="mt-1 font-semibold text-tinta">
                        {rev.chargedAsPublished ? "Le cobraron lo publicado" : "No le cobraron lo publicado"}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onReport(host)}
            className="mt-5 min-h-11 self-start text-sm font-bold text-rojo underline underline-offset-4"
          >
            Reportar a {host.name}
          </button>

          {experience.imageCredit && (
            <p className="mt-2 text-[11px] text-tinta-muted">
              Foto ilustrativa:{" "}
              <a href={experience.imageCredit.url} target="_blank" rel="noreferrer" className="underline underline-offset-2">
                {experience.imageCredit.author}, {experience.imageCredit.license}, Wikimedia Commons
              </a>
            </p>
          )}
        </div>
      </div>
    </>
  )
}
