import { getDeposit, getOnSiteAmount, PRICE_RULES } from "@/services/priceRules"
import { formatCOP } from "@/utils/format"

export const COMMISSION_PCT = `${Math.round(PRICE_RULES.depositRate * 100)} %`

/** Precio justo a la vista: lo del prestador, nuestra comisión y lo que paga el cliente. */
export function FairPrice({ price }: { price: number }) {
  const fee = getDeposit(price)
  const onSite = getOnSiteAmount(price, fee)
  return (
    <dl className="space-y-1.5 text-sm tabular-nums">
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-tinta-muted">Precio del prestador, en el lugar</dt>
        <dd className="font-bold text-tinta">{formatCOP(onSite)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-3">
        <dt className="text-tinta-muted">+ Comisión Yo soy CTG ({COMMISSION_PCT}), al reservar</dt>
        <dd className="font-bold text-tinta">{formatCOP(fee)}</dd>
      </div>
      <div className="flex items-baseline justify-between gap-3 border-t border-border pt-1.5">
        <dt className="font-bold text-tinta">Total que pagas</dt>
        <dd className="font-display text-lg font-extrabold text-tinta">{formatCOP(onSite + fee)}</dd>
      </div>
    </dl>
  )
}
