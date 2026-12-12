import { useState } from "react"
import type { Experience, HostProfile } from "@/types/marketplace"
import { getPriceLabel, getPriceParts } from "@/services/priceRules"
import { getAverageRating } from "@/utils/format"
import { ClockIcon, HeartIcon, MapPinIcon, StarIcon, UsersIcon, VerifiedBadgeIcon } from "@/components/Icons"

interface ExperienceCardProps {
  experience: Experience
  host: HostProfile
  isFavorite: boolean
  onToggleFavorite: (id: string) => void
  onSelect: (experience: Experience) => void
  imageLoading?: "eager" | "lazy"
}

export function ExperienceCard({
  experience,
  host,
  isFavorite,
  onToggleFavorite,
  onSelect,
  imageLoading = "lazy",
}: ExperienceCardProps) {
  const [imgError, setImgError] = useState(!experience.imageUrl)
  const { avg, count } = getAverageRating(experience.reviews)
  const offerCount = experience.offers?.length ?? 0

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-cal transition duration-200 hover:-translate-y-0.5 hover:border-tinta/30 hover:shadow-md">
      {/* 1. Horizontal 4:3 Image + Sello Local Badge + Favorite */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-arena-deep">
        {!imgError ? (
          <img
            src={experience.imageUrl}
            alt={experience.imageAlt}
            loading={imageLoading}
            decoding="async"
            width={900}
            height={600}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-arena-soft p-6 text-center">
            <div className="mb-2 flex h-2 w-16 overflow-hidden rounded-full">
              <span className="flex-1 bg-rojo" />
              <span className="flex-1 bg-amarillo" />
              <span className="flex-1 bg-verde" />
            </div>
            <p className="font-display text-sm font-bold text-tinta">{experience.zone}</p>
            <p className="text-xs text-tinta-muted">{experience.category}</p>
          </div>
        )}

        {/* El check identifica el Sello Local sin repetir texto en cada tarjeta. */}
        <span
          className="pointer-events-none absolute left-3 top-3"
          role="img"
          aria-label="Prestador verificado con Sello Local"
        >
          <VerifiedBadgeIcon className="h-7 w-7 text-verde drop-shadow-sm" />
        </span>

        {/* Quick Favorite Button */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onToggleFavorite(experience.id)
          }}
          aria-pressed={isFavorite}
          aria-label={isFavorite ? `Quitar ${experience.title} de favoritos` : `Guardar ${experience.title} en favoritos`}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border transition ${
            isFavorite
              ? "border-rojo bg-rojo text-cal"
              : "border-cal/40 bg-tinta/45 text-cal backdrop-blur-xs hover:bg-tinta/70"
          }`}
        >
          <HeartIcon filled={isFavorite} className="h-4 w-4" />
        </button>
      </div>

      {/* Card Body */}
      <button
        type="button"
        onClick={() => onSelect(experience)}
        className="flex flex-1 flex-col p-4 text-left focus-visible:outline-rojo"
      >
        {/* 2. Exact Zone + Category */}
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1 font-semibold text-rojo">
            <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
            {experience.zone}
          </span>
          <span className="truncate rounded-md bg-arena-soft px-2 py-0.5 font-medium text-tinta-muted">
            {experience.category}
          </span>
        </div>

        {/* 3. Concise Title + Host Name/Role */}
        <h3 className="mt-2 font-display text-lg font-bold leading-snug text-tinta line-clamp-2 group-hover:text-rojo">
          {experience.title}
        </h3>
        <p className="mt-1 text-xs text-tinta-muted line-clamp-1">
          {offerCount > 1 ? (
            <span className="font-semibold text-tinta">{offerCount} prestadores para comparar</span>
          ) : (
            <>
              Con <span className="font-semibold text-tinta">{host.name}</span>
              {!experience.offers && ` · ${host.role}`}
            </>
          )}
        </p>

        {/* 4. Numeric Rating + Review Count (or clean empty state) */}
        {!experience.offers && <div className="mt-3 flex items-center gap-1.5 text-xs">
          {count > 0 ? (
            <>
              <StarIcon filled className="h-3.5 w-3.5 text-amarillo" />
              <span className="font-bold text-tinta tabular-nums">{avg.toFixed(1)}</span>
              <span className="text-tinta-muted tabular-nums">
                ({count} {count === 1 ? "reseña" : "reseñas"})
              </span>
            </>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-md bg-arena-soft px-2 py-0.5 text-[11px] font-medium text-tinta-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-amarillo" aria-hidden="true" />
              Nueva · Sin reseñas aún
            </span>
          )}
        </div>}

        {/* 5. Transparent Price per Person + Duration / Capacity */}
        <div className="mt-auto flex flex-col gap-2 border-t border-border/80 pt-3.5 mt-4">
          <div>
            <p className="font-display text-lg font-extrabold text-tinta tabular-nums leading-none">
              {getPriceParts(experience)?.total ?? getPriceLabel(experience)}
            </p>
            <p className="mt-0.5 text-[11px] text-tinta-muted">
              {experience.suggestedContribution
                ? "aporte sugerido"
                : experience.offers
                ? `total que pagas · rango en ${experience.zone}`
                : "total que pagas por persona"}
            </p>
            {getPriceParts(experience) && (
              <p className="mt-1 text-[11px] font-semibold text-tinta tabular-nums">
                Precio {getPriceParts(experience)?.price} + comisión {getPriceParts(experience)?.fee}
              </p>
            )}
          </div>
          {!experience.offers && <div className="flex items-center gap-2.5 text-[11px] font-medium text-tinta-muted tabular-nums">
            <span className="inline-flex items-center gap-1">
              <ClockIcon className="h-3.5 w-3.5" />
              {experience.durationHours} h
            </span>
            <span className="inline-flex items-center gap-1">
              <UsersIcon className="h-3.5 w-3.5" />
              Hasta {experience.maxGuests}
            </span>
          </div>}
        </div>
      </button>
    </article>
  )
}

