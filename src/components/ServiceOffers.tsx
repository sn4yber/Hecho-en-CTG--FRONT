import type { ReactNode } from "react"
import type { Experience, HostProfile } from "@/types/marketplace"
import { evaluateOffers, getDeposit, getHostLevel, getOfferRating } from "@/services/priceRules"
import { formatCOP } from "@/utils/format"
import { FairPrice } from "@/components/FairPrice"
import { CheckCircleIcon, StarIcon } from "@/components/Icons"

interface ServiceOffersProps {
  experience: Experience
  hostsById: Map<string, HostProfile>
  selectedHostId: string
  onSelect: (hostId: string) => void
}

export function PriceRangeBar({ experience, hostId }: { experience: Experience; hostId: string }) {
  const { offers = [], zone } = experience
  const { range, underReview } = evaluateOffers(offers)
  const priced = offers.flatMap((offer) => (offer.price === null ? [] : [{ hostId: offer.hostId, price: offer.price }]))
  if (!range || priced.length === 0) return null

  const low = Math.min(...priced.map((offer) => offer.price))
  const high = Math.max(...priced.map((offer) => offer.price))
  const position = (price: number) => (high === low ? 50 : ((price - low) / (high - low)) * 100)
  const own = priced.find((offer) => offer.hostId === hostId)

  return (
    <div>
      <p className="text-sm text-tinta">
        Rango de precio del prestador en {zone}:{" "}
        <strong className="font-display text-base font-extrabold tabular-nums">
          {formatCOP(range.min)} a {formatCOP(range.max)}
        </strong>
      </p>
      <div className="relative mx-2.5 mt-4 h-5" aria-hidden="true">
        <span className="absolute inset-x-0 top-1/2 border-t-2 border-dashed border-border" />
        <span
          className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-verde/35"
          style={{ left: `${position(range.min)}%`, right: `${100 - position(range.max)}%` }}
        />
        {priced
          .filter((offer) => offer.hostId !== hostId)
          .map((offer) => (
            <span
              key={offer.hostId}
              className={`absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${
                underReview.has(offer.hostId) ? "border border-dashed border-tinta-muted bg-cal" : "bg-verde"
              }`}
              style={{ left: `${position(offer.price)}%` }}
            />
          ))}
        {own && (
          <span
            className={`ctg-range-dot absolute top-1/2 h-5 w-5 rounded-full border-[3px] ${
              underReview.has(own.hostId) ? "border-dashed border-tinta-muted bg-cal" : "border-cal bg-rojo shadow"
            }`}
            style={{ left: `${position(own.price)}%` }}
          />
        )}
      </div>
    </div>
  )
}

/** Compara a quienes prestan el mismo servicio en la zona y elige con quién reservar. */
export function ServiceOffers({ experience, hostsById, selectedHostId, onSelect }: ServiceOffersProps) {
  const offers = experience.offers ?? []
  const { underReview } = evaluateOffers(offers)
  const selected = offers.find((offer) => offer.hostId === selectedHostId)
  const provider = hostsById.get(selectedHostId)
  const contribution = experience.suggestedContribution

  return (
    <div className="mt-5">
      <PriceRangeBar experience={experience} hostId={selectedHostId} />

      <fieldset className="mt-4">
        <legend className="font-display text-base font-bold text-tinta">
          {offers.length === 1 ? "Quién lo presta" : "Elige con quién"}
        </legend>
        <div className="mt-2 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-cal">
          {offers.map((offer) => {
            const host = hostsById.get(offer.hostId)
            if (!host) return null
            const inReview = underReview.has(offer.hostId)
            const rating = getOfferRating(offer, experience.reviews)
            return (
              <label key={offer.hostId} className="ctg-offer">
                <input
                  type="radio"
                  name="service-offer"
                  value={offer.hostId}
                  checked={offer.hostId === selectedHostId}
                  onChange={() => onSelect(offer.hostId)}
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold text-tinta">{host.name}</span>
                  <span className="mt-0.5 flex items-center gap-2 text-xs text-tinta-muted">
                    {getHostLevel(host)}
                    <span className="inline-flex items-center gap-1 font-semibold text-tinta tabular-nums">
                      {rating === null ? (
                        "Sin calificaciones"
                      ) : (
                        <>
                          <StarIcon filled className="h-3.5 w-3.5 text-amarillo" />
                          <span className="sr-only">Calificación</span>
                          {rating.toFixed(1).replace(".", ",")}
                        </>
                      )}
                    </span>
                  </span>
                </span>
                <span className="text-right">
                  <span
                    className={`block font-display text-base font-extrabold text-tinta tabular-nums ${
                      inReview ? "rounded-lg border border-dashed border-tinta-muted px-2" : ""
                    }`}
                  >
                    {offer.price === null ? "Aporte" : formatCOP(offer.price)}
                  </span>
                  {offer.price !== null && (
                    <span className="mt-0.5 block text-[11px] font-semibold text-tinta-muted tabular-nums">
                      + {formatCOP(getDeposit(offer.price))} comisión
                    </span>
                  )}
                  {inReview && <span className="mt-0.5 block text-[11px] font-semibold text-amarillo-ink">en revisión</span>}
                </span>
              </label>
            )
          })}
        </div>
      </fieldset>

      {selected && provider && (
        <>
        {!contribution && selected.price !== null && (
          <div className="mt-4 rounded-2xl border border-border bg-arena-soft p-4">
            <FairPrice price={selected.price} />
          </div>
        )}
        <dl className="mt-4 grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
          <Detail term="Presentado por">{provider.presentedBy}</Detail>
          <Detail term="Qué incluye">
            <span className="inline-flex items-start gap-1.5">
              <CheckCircleIcon className="mt-0.5 h-4 w-4 shrink-0 text-verde" />
              {selected.includes}
            </span>
          </Detail>
          {contribution && (
            <Detail term="Aporte sugerido, sin comisión">
              <span className="tabular-nums">{`${formatCOP(contribution.min)} a ${formatCOP(contribution.max)}`}</span>
            </Detail>
          )}
          {provider.acceptsTip && !contribution && <Detail term="Propina">Voluntaria</Detail>}
          {provider.bio && <Detail term="Sobre el prestador">{provider.bio}</Detail>}
        </dl>
        </>
      )}
    </div>
  )
}

function Detail({ term, children }: { term: string; children?: ReactNode }) {
  if (!children) return null
  return (
    <div>
      <dt className="text-xs text-tinta-muted">{term}</dt>
      <dd className="mt-0.5 font-semibold text-tinta">{children}</dd>
    </div>
  )
}
