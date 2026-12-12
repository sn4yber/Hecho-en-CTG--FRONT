import { useEffect, useState, type FormEvent } from "react"
import { QrCode } from "@/components/QrCode"
import { getOnSiteAmount } from "@/services/priceRules"
import type { Booking, Experience } from "@/types/marketplace"
import { formatCOP, formatShortDate } from "@/utils/format"
import { CheckCircleIcon, CloseIcon, MapPinIcon, StarIcon, TicketIcon } from "@/components/Icons"

interface BookingsDrawerProps {
  open: boolean
  bookings: Booking[]
  experiences: Experience[]
  onClose: () => void
  onCompleteBooking: (bookingId: string) => void
  onOpenReview: (experience: Experience, booking: Booking) => void
  /** Une un código recibido sin reserva; false si no existe o ya se usó. */
  onClaimCode: (code: string) => boolean
}

export function BookingsDrawer({
  open,
  bookings,
  experiences,
  onClose,
  onCompleteBooking,
  onOpenReview,
  onClaimCode,
}: BookingsDrawerProps) {
  useEffect(() => {
    if (!open) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-40 flex justify-end bg-tinta/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bookings-drawer-title"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col border-l border-border bg-arena-soft shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-border bg-cal px-5 py-4">
          <div className="flex items-center gap-2.5">
            <TicketIcon className="h-5 w-5 text-verde" />
            <div>
              <h2 id="bookings-drawer-title" className="font-display text-lg font-bold text-tinta">
                Mis reservas
              </h2>
              <p className="text-xs text-tinta-muted">
                {bookings.length === 0
                  ? "Aún no tienes reservas"
                  : `${bookings.length} ${bookings.length === 1 ? "reserva guardada" : "reservas guardadas"}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar panel de reservas"
            className="rounded-full p-1.5 text-tinta-muted hover:bg-arena-soft hover:text-tinta"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border bg-cal p-6 text-center">
              <p className="font-display text-base font-bold text-tinta">
                Tu itinerario en Cartagena está vacío
              </p>
              <p className="mt-1.5 text-sm text-tinta-muted">
                Explora una experiencia en La Boquilla, Crespo o el Gran Malecón del Mar y reserva con precio justo.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-4 rounded-full bg-rojo px-4 py-2 text-xs font-semibold text-cal hover:bg-rojo-hover"
              >
                Explorar catálogo
              </button>
            </div>
          ) : (
            bookings.map((booking) => {
              const exp = experiences.find((item) => item.id === booking.experienceId)
              return (
                <article
                  key={booking.id}
                  className="rounded-2xl border border-border bg-cal p-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-2xl font-extrabold leading-none tracking-tight text-tinta tabular-nums">
                      {booking.code}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        booking.status === "completada"
                          ? "bg-verde-soft text-verde"
                          : "bg-amarillo/20 text-amarillo-ink"
                      }`}
                    >
                      <CheckCircleIcon className="h-3 w-3" />
                      {booking.status === "completada" ? "Completada" : "Confirmada"}
                    </span>
                  </div>

                  <h3 className="mt-2 font-display text-base font-bold text-tinta">
                    {booking.experienceTitle}
                  </h3>
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-rojo">
                    <MapPinIcon className="h-3.5 w-3.5" />
                    {booking.zone} · Con {booking.hostName}
                  </p>

                  <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-arena-soft p-2.5 text-xs">
                    <div>
                      <span className="text-tinta-muted">Fecha</span>
                      <p className="font-semibold text-tinta">{formatShortDate(booking.date)}</p>
                    </div>
                    <div>
                      <span className="text-tinta-muted">Viajeros</span>
                      <p className="font-semibold text-tinta tabular-nums">
                        {booking.guests} {booking.guests === 1 ? "persona" : "personas"}
                      </p>
                    </div>
                    <div className="col-span-2 flex items-center justify-between border-t border-border pt-2">
                      <span className="text-tinta-muted">Prestador, en el lugar</span>
                      <span className="font-display text-sm font-extrabold text-tinta tabular-nums">
                        {formatCOP(getOnSiteAmount(booking.totalAmount, booking.deposit ?? 0))}
                      </span>
                    </div>
                    {booking.deposit !== undefined && (
                      <div className="col-span-2 flex items-center justify-between">
                        <span className="text-tinta-muted">Comisión, ya pagada</span>
                        <span className="font-semibold text-tinta tabular-nums">{formatCOP(booking.deposit)}</span>
                      </div>
                    )}
                    {booking.deposit !== undefined && (
                      <div className="col-span-2 flex items-center justify-between">
                        <span className="font-bold text-tinta">Total</span>
                        <span className="font-bold text-tinta tabular-nums">
                          {formatCOP(getOnSiteAmount(booking.totalAmount, booking.deposit) + booking.deposit)}
                        </span>
                      </div>
                    )}
                  </div>

                  {!booking.reviewed && (
                    <details className="mt-3 text-xs text-tinta-muted">
                      <summary className="min-h-8 cursor-pointer font-bold text-tinta">Mostrar QR al prestador</summary>
                      <QrCode
                        value={booking.code}
                        label={`Código QR de la reserva ${booking.code}`}
                        className="mt-1 h-40 w-40 rounded-xl border border-border"
                      />
                      <p className="mt-2">Sirve una sola vez, para calificar.</p>
                    </details>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {booking.status !== "completada" && (
                      <button
                        type="button"
                        onClick={() => onCompleteBooking(booking.id)}
                        className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-tinta hover:bg-arena-soft"
                      >
                        Marcar realizada
                      </button>
                    )}

                    {exp && booking.status === "completada" && !booking.reviewed && (
                      <button
                        type="button"
                        onClick={() => onOpenReview(exp, booking)}
                        className="inline-flex items-center gap-1 rounded-full bg-verde px-3.5 py-1.5 text-xs font-semibold text-cal hover:bg-verde/90"
                      >
                        <StarIcon filled className="h-3.5 w-3.5 text-amarillo" />
                        Calificar experiencia
                      </button>
                    )}

                    {booking.reviewed && (
                      <span className="text-xs font-medium text-verde">
                        Código usado · Reseña publicada
                      </span>
                    )}
                  </div>
                </article>
              )
            })
          )}
          <ClaimCode onClaim={onClaimCode} />
        </div>
      </div>
    </div>
  )
}

function ClaimCode({ onClaim }: { onClaim: (code: string) => boolean }) {
  const [code, setCode] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (onClaim(code)) {
      setCode("")
      setError("")
    } else {
      setError("Ese código no existe o ya se usó. Revísalo con el prestador.")
    }
  }

  return (
    <form onSubmit={handleSubmit} className="border-t border-border pt-4">
      <label htmlFor="claim-code" className="ctg-label">¿Te atendieron sin reserva?</label>
      <p className="mt-0.5 text-xs text-tinta-muted">Escribe el código que te dio el prestador para calificarlo.</p>
      <div className="flex items-end gap-2">
        <input
          id="claim-code"
          value={code}
          onChange={(event) => {
            setCode(event.target.value)
            setError("")
          }}
          placeholder="K7-48"
          autoCapitalize="characters"
          autoComplete="off"
          className="ctg-input uppercase tabular-nums"
        />
        <button type="submit" disabled={!code.trim()} className="ctg-btn ctg-btn--verde">Usar código</button>
      </div>
      {error && <p role="alert" className="ctg-error mt-2">{error}</p>}
    </form>
  )
}

