import type { ReactNode } from "react"
import { getDeposit, getOnSiteAmount, getPriceLabel, getPriceParts } from "@/services/priceRules"
import type { Booking, Experience } from "@/types/marketplace"
import { formatCOP, formatShortDate } from "@/utils/format"
import { Card, Tabs } from "./shared"

interface TouristPanelProps {
  bookings: Booking[]
  experiences: Experience[]
  saved: Experience[]
  suggestion?: Experience
  points: ReactNode
  onOpenBookings: () => void
  onExplore: () => void
  onSelectExperience: (experience: Experience) => void
  onCompleteBooking: (id: string) => void
  onLeaveReview: (experience: Experience, booking: Booking) => void
}

export function TouristPanel({
  bookings,
  experiences,
  saved,
  suggestion,
  points,
  onOpenBookings,
  onExplore,
  onSelectExperience,
  onCompleteBooking,
  onLeaveReview,
}: TouristPanelProps) {
  return (
    <Tabs
      label="Mi espacio de viajero"
      tabs={[
        {
          id: "reservas",
          label: "Mis reservas",
          content: bookings.length ? (
            <Card
              title="Mis reservas"
              action={
                <button type="button" onClick={onOpenBookings} className="ctg-btn ctg-btn--quiet">
                  Ver códigos y QR
                </button>
              }
            >
              <ul className="space-y-3">
                {bookings.map((booking) => {
                  const experience = experiences.find((item) => item.id === booking.experienceId)
                  return (
                    <li key={booking.id} className="ctg-ticket">
                      <div className="ctg-ticket-code">
                        <span>Tu código</span>
                        <strong>{booking.code}</strong>
                      </div>
                      <div className="ctg-ticket-body">
                        <p className="text-sm font-bold text-tinta">{booking.experienceTitle}</p>
                        <p className="text-xs text-tinta-muted tabular-nums">
                          {booking.zone} · {formatShortDate(booking.date)} · {booking.guests}{" "}
                          {booking.guests === 1 ? "persona" : "personas"}
                        </p>
                        <p className="mt-1 text-xs font-semibold text-tinta tabular-nums">
                          {booking.status === "completada" ? "Realizada" : "Confirmada"} · En el lugar{" "}
                          {formatCOP(getOnSiteAmount(booking.totalAmount, booking.deposit ?? getDeposit(booking.totalAmount)))}
                          {" + comisión "}
                          {formatCOP(booking.deposit ?? getDeposit(booking.totalAmount))}
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          {booking.status === "confirmada" && (
                            <button type="button" onClick={() => onCompleteBooking(booking.id)} className="ctg-btn ctg-btn--verde">
                              Marcar realizada
                            </button>
                          )}
                          {booking.status === "completada" && !booking.reviewed && experience && (
                            <button type="button" onClick={() => onLeaveReview(experience, booking)} className="ctg-btn ctg-btn--primary">
                              Calificar
                            </button>
                          )}
                          {experience && (
                            <button type="button" onClick={() => onSelectExperience(experience)} className="ctg-btn ctg-btn--quiet">
                              Ver experiencia
                            </button>
                          )}
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </Card>
          ) : (
            <Card title="Tu primera reserva">
              <p className="max-w-md text-sm leading-relaxed text-tinta-muted">
                Cuando reserves, aquí tendrás tu código para mostrarlo al prestador y calificar después.
              </p>
              {suggestion && (
                <button type="button" onClick={() => onSelectExperience(suggestion)} className="ctg-feature">
                  <img src={suggestion.imageUrl} alt="" />
                  <span>
                    <small>{suggestion.zone} · {getPriceParts(suggestion) ? `Total ${getPriceParts(suggestion)?.total}` : getPriceLabel(suggestion)}</small>
                    <strong>{suggestion.title}</strong>
                  </span>
                </button>
              )}
              <button type="button" onClick={onExplore} className="ctg-btn ctg-btn--quiet mt-4">
                Ver todas las experiencias
              </button>
            </Card>
          ),
        },
        {
          id: "guardadas",
          label: "Guardadas",
          content: (
            <Card title="Experiencias guardadas">
              {saved.length ? (
                <ul className="divide-y divide-border">
                  {saved.map((item) => (
                    <li key={item.id}>
                      <button type="button" onClick={() => onSelectExperience(item)} className="ctg-row">
                        <img src={item.imageUrl} alt="" />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-bold text-tinta">{item.title}</span>
                          <span className="block text-xs text-tinta-muted">{item.zone} · {getPriceParts(item) ? `Total ${getPriceParts(item)?.total}` : getPriceLabel(item)}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <>
                  <p className="text-sm text-tinta-muted">Toca el corazón en una experiencia del catálogo para guardarla aquí.</p>
                  <button type="button" onClick={onExplore} className="ctg-btn ctg-btn--quiet mt-4">Ir al catálogo</button>
                </>
              )}
            </Card>
          ),
        },
        { id: "puntos", label: "Puntos", content: points },
      ]}
    />
  )
}
