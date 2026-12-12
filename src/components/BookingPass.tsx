import { QrCode } from "@/components/QrCode"
import { getOnSiteAmount } from "@/services/priceRules"
import type { Booking } from "@/types/marketplace"
import { formatCOP } from "@/utils/format"

/** El código que se muestra al llegar y que habilita una sola calificación. */
export function BookingPass({ booking }: { booking: Booking }) {
  return (
    <div className="flex items-center gap-4 sm:gap-5">
      <QrCode
        value={booking.code}
        label={`Código QR de la reserva ${booking.code}`}
        className="h-28 w-28 shrink-0 rounded-xl border border-border sm:h-32 sm:w-32"
      />
      <div className="min-w-0">
        <p className="font-display text-4xl font-extrabold leading-none tracking-tight text-tinta tabular-nums">
          {booking.code}
        </p>
        <ul className="mt-3 space-y-1 text-xs text-tinta-muted">
          <li className="text-sm font-bold text-tinta tabular-nums">
            Pagas {formatCOP(getOnSiteAmount(booking.totalAmount, booking.deposit ?? 0))} en el lugar
          </li>
          <li className="tabular-nums">
            Comisión ya pagada: {formatCOP(booking.deposit ?? 0)} · Total: {formatCOP(getOnSiteAmount(booking.totalAmount, booking.deposit ?? 0) + (booking.deposit ?? 0))}
          </li>
          <li>Muéstralo al prestador</li>
          <li>Sirve una sola vez, para calificar</li>
        </ul>
      </div>
    </div>
  )
}
