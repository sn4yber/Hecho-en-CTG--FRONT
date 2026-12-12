import type { Experience, HostProfile, ProviderLevel, ProviderReport, Review, ServiceOffer } from "@/types/marketplace"
import { formatCOP, getAverageRating } from "@/utils/format"

/** Sección 4 del documento de fronting. Cambiar aquí, no en las vistas. */
export const PRICE_RULES = {
  depositRate: 0.1,
  minOffersForRange: 3,
  reviewMultiplier: 1.4,
  reportsToPause: 2,
  activeDays: 90,
  /**
   * El documento dice "Pagas $50.000 en el lugar" (precio completo) y también
   * "cobra el resto en el lugar". false = la reserva va aparte; true = se descuenta.
   */
  depositIsDeducted: false,
  /** Cuántas opiniones pesa la calificación de ejemplo al sumar reseñas reales. */
  baseRatingWeight: 10,
  /** Provisional: el documento no define cuánto suma cada servicio al fondo. */
  fundPerService: 1000,
} as const

export const getDeposit = (total: number) => Math.round(total * PRICE_RULES.depositRate)

export const getOnSiteAmount = (total: number, deposit: number) =>
  PRICE_RULES.depositIsDeducted ? total - deposit : total

export function getMedian(values: number[]): number {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

export interface OfferPrices {
  /** hostId de las ofertas cuyo precio está en revisión. */
  underReview: Set<string>
  median: number
  /** null cuando hay menos de tres precios válidos. */
  range: { min: number; max: number } | null
}

/**
 * Un precio en revisión sale de la mediana y del rango, así que se repite
 * hasta que ninguno más supere el tope.
 */
export function evaluateOffers(offers: ServiceOffer[]): OfferPrices {
  const underReview = new Set<string>()
  const priced = offers.flatMap((o) => (o.price === null ? [] : [{ ...o, price: o.price }]))
  const valid = () => priced.filter((o) => !underReview.has(o.hostId))
  let median = getMedian(valid().map((o) => o.price))
  for (;;) {
    const flagged = valid().filter(
      (o) => o.acceptedPrice !== o.price && o.price > median * PRICE_RULES.reviewMultiplier
    )
    if (flagged.length === 0) break
    flagged.forEach((o) => underReview.add(o.hostId))
    median = getMedian(valid().map((o) => o.price))
  }
  const prices = valid().map((o) => o.price)
  const range =
    prices.length >= PRICE_RULES.minOffersForRange ? { min: Math.min(...prices), max: Math.max(...prices) } : null
  return { underReview, median, range }
}

export function getOfferRating(offer: ServiceOffer, reviews: Review[]): number | null {
  const own = reviews.filter((r) => r.hostId === offer.hostId)
  const weight = offer.baseRating === null ? 0 : PRICE_RULES.baseRatingWeight
  if (own.length + weight === 0) return null
  const sum = own.reduce((acc, r) => acc + r.rating, (offer.baseRating ?? 0) * weight)
  return Math.round((sum / (own.length + weight)) * 10) / 10
}

/** Para filtrar y ordenar: en un servicio cuenta su prestador mejor calificado. */
export function getExperienceRating(experience: Experience): { avg: number; count: number } {
  if (!experience.offers) return getAverageRating(experience.reviews)
  const ratings = experience.offers.flatMap((o) => getOfferRating(o, experience.reviews) ?? [])
  return { avg: ratings.length ? Math.max(...ratings) : 0, count: experience.reviews.length }
}

export function getPriceLabel(experience: Experience): string {
  const { offers, suggestedContribution } = experience
  if (suggestedContribution) return `${formatCOP(suggestedContribution.min)} a ${formatCOP(suggestedContribution.max)}`
  if (!offers) return formatCOP(experience.pricePerPerson)
  const { range } = evaluateOffers(offers)
  return range ? `${formatCOP(range.min)} a ${formatCOP(range.max)}` : `Desde ${formatCOP(experience.pricePerPerson)}`
}

export const getHostLevel = (host: HostProfile): ProviderLevel =>
  host.level ?? (host.rntOrFormalId ? "Formalizado" : "Reconocido")

export const getShortCode = (host: HostProfile) => host.shortCode ?? `YSC-${host.id.replace("host-", "").toUpperCase()}`

export function getProviderStatus(host: HostProfile, today: string): "Activo" | "Pausado" | "Congelado" {
  if (host.paused) return "Pausado"
  return getActivity(host, today).frozen ? "Congelado" : "Activo"
}

/** Lo que ve el turista: sin prestadores pausados ni congelados. null si no queda ninguno. */
export function toPublicExperience(
  experience: Experience,
  hostsById: Map<string, HostProfile>,
  today: string
): Experience | null {
  const isVisible = (hostId: string) => {
    const host = hostsById.get(hostId)
    return Boolean(host && !host.paused && !getActivity(host, today).frozen)
  }
  if (!experience.offers) return isVisible(experience.hostId) ? experience : null
  const offers = experience.offers.filter((offer) => isVisible(offer.hostId))
  if (offers.length === 0) return null
  const prices = offers.flatMap((offer) => offer.price ?? [])
  return {
    ...experience,
    offers,
    hostId: offers[0].hostId,
    pricePerPerson: prices.length ? Math.min(...prices) : experience.pricePerPerson,
  }
}

export const isOfferedBy = (experience: Experience, hostId: string | undefined) =>
  Boolean(hostId) && (experience.offers ? experience.offers.some((o) => o.hostId === hostId) : experience.hostId === hostId)

/** Personas distintas con código entre los reportes abiertos: lo que exige una pausa. */
export function countValidReporters(reports: ProviderReport[], hostId: string): number {
  return new Set(
    reports.filter((r) => r.hostId === hostId && r.status === "abierto" && r.code).map((r) => r.reporterId)
  ).size
}

export function getActivity(host: HostProfile, today: string) {
  const deadline = new Date(`${host.lastActiveAt ?? today}T00:00:00`)
  deadline.setDate(deadline.getDate() + PRICE_RULES.activeDays)
  return { deadline, frozen: deadline.getTime() < new Date(`${today}T00:00:00`).getTime() }
}

export const getClientTotal = (price: number) => {
  const fee = getDeposit(price)
  return getOnSiteAmount(price, fee) + fee
}

/** Los tres valores que ve el cliente en una tarjeta. null si es un aporte voluntario (sin comisión). */
export function getPriceParts(experience: Experience): { price: string; fee: string; total: string } | null {
  if (experience.suggestedContribution) return null
  const range = experience.offers ? evaluateOffers(experience.offers).range : null
  const min = range?.min ?? experience.pricePerPerson
  const max = range?.max ?? experience.pricePerPerson
  const prefix = experience.offers && !range ? "Desde " : ""
  const label = (value: (price: number) => number) =>
    prefix + (value(min) === value(max) ? formatCOP(value(min)) : `${formatCOP(value(min))} a ${formatCOP(value(max))}`)
  return { price: label((p) => p), fee: label(getDeposit), total: label(getClientTotal) }
}
