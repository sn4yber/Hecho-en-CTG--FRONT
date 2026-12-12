import { countValidReporters, evaluateOffers, PRICE_RULES } from "@/services/priceRules"
import { formatCOP, formatShortDate } from "@/utils/format"
import { Card, Empty, Tabs } from "./shared"
import type { PlatformData } from "./types"

export function AdminPanel({ platform }: { platform: PlatformData }) {
  const { hosts, experiences, trust } = platform
  const hostName = (id: string) => hosts.find((host) => host.id === id)?.name ?? "Prestador eliminado"

  const openByHost = [...new Set(trust.reports.filter((item) => item.status === "abierto").map((item) => item.hostId))]
  const appeals = [...new Set(trust.reports.filter((item) => item.appealedAt).map((item) => item.hostId))]
  const prices = experiences.flatMap((experience) => {
    if (!experience.offers) return []
    const { underReview, median } = evaluateOffers(experience.offers)
    return experience.offers
      .filter((offer) => underReview.has(offer.hostId))
      .map((offer) => ({ experience, offer, median }))
  })

  return (
    <div className="mt-5">
      <Tabs
        label="Panel de administración"
        tabs={[
          {
            id: "reportes",
            label: "Reportes",
            badge: openByHost.length,
            content: (
              <Card title="Panel de reportes">
                {openByHost.length === 0 ? (
                  <Empty>No hay reportes abiertos.</Empty>
                ) : (
                  <ul className="divide-y divide-border">
                    {openByHost.map((hostId) => {
                      const valid = countValidReporters(trust.reports, hostId)
                      const enough = valid >= PRICE_RULES.reportsToPause
                      return (
                        <li key={hostId} className="py-4 first:pt-0 last:pb-0">
                          <p className="text-sm font-bold text-tinta">{hostName(hostId)}</p>
                          <p className="text-xs text-tinta-muted tabular-nums">
                            {valid} de {PRICE_RULES.reportsToPause} reportes con código de personas distintas
                          </p>
                          <ul className="mt-2 space-y-2">
                            {trust.reports
                              .filter((item) => item.hostId === hostId && item.status === "abierto")
                              .map((report) => (
                                <li key={report.id} className="rounded-2xl bg-arena-soft px-4 py-3 text-sm text-tinta">
                                  <span className="block text-xs text-tinta-muted">
                                    {formatShortDate(report.createdAt)} · {report.code ? `Código ${report.code}` : "Sin código"}
                                  </span>
                                  {report.comment}
                                  {report.liaisonContext && <span className="mt-1 block">Enlace local: {report.liaisonContext}</span>}
                                  {report.providerReply && <span className="mt-1 block">Réplica: {report.providerReply}</span>}
                                </li>
                              ))}
                          </ul>
                          <div className="mt-3 flex flex-wrap gap-2">
                            <button type="button" disabled={!enough} onClick={() => trust.confirmPause(hostId)} className="ctg-btn ctg-btn--primary">
                              Confirmar pausa
                            </button>
                            <button type="button" onClick={() => trust.discardReports(hostId)} className="ctg-btn ctg-btn--quiet">
                              Descartar
                            </button>
                          </div>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </Card>
            ),
          },
          {
            id: "precios",
            label: "Precios en revisión",
            badge: prices.length,
            content: (
              <Card title="Precios en revisión">
                {prices.length === 0 ? (
                  <Empty>No hay precios en revisión.</Empty>
                ) : (
                  <ul className="divide-y divide-border">
                    {prices.map(({ experience, offer, median }) => (
                      <li key={`${experience.id}-${offer.hostId}`} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                        <span className="min-w-0">
                          <span className="block text-sm font-bold text-tinta">
                            {hostName(offer.hostId)} · {formatCOP(offer.price ?? 0)}
                          </span>
                          <span className="block text-xs text-tinta-muted tabular-nums">
                            {experience.title}, {experience.zone}. Mediana: {formatCOP(median)}
                          </span>
                        </span>
                        <button
                          type="button"
                          onClick={() => trust.acceptPrice(experience.id, offer.hostId, offer.price ?? 0)}
                          className="ctg-btn ctg-btn--quiet"
                        >
                          Aceptar precio
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            ),
          },
          {
            id: "apelaciones",
            label: "Apelaciones",
            badge: appeals.length,
            content: (
              <Card title="Réplica y apelación">
                {appeals.length === 0 ? (
                  <Empty>No hay apelaciones pendientes. La segunda instancia está por definir.</Empty>
                ) : (
                  <ul className="divide-y divide-border">
                    {appeals.map((hostId) => (
                      <li key={hostId} className="py-4 first:pt-0 last:pb-0">
                        <p className="text-sm font-bold text-tinta">{hostName(hostId)}</p>
                        {trust.reports
                          .filter((item) => item.hostId === hostId && item.appealedAt)
                          .map((report) => (
                            <p key={report.id} className="mt-2 rounded-2xl bg-arena-soft px-4 py-3 text-sm text-tinta">
                              {report.comment}
                              <span className="mt-1 block">Réplica: {report.providerReply ?? "sin respuesta"}</span>
                            </p>
                          ))}
                        <div className="mt-3 flex flex-wrap gap-2">
                          <button type="button" onClick={() => trust.resolveAppeal(hostId, true)} className="ctg-btn ctg-btn--verde">
                            Levantar la pausa
                          </button>
                          <button type="button" onClick={() => trust.resolveAppeal(hostId, false)} className="ctg-btn ctg-btn--quiet">
                            Mantener la pausa
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            ),
          },
          {
            id: "registro",
            label: "Registro auditable",
            content: (
              <Card title="Registro auditable">
                {trust.audit.length === 0 ? (
                  <Empty>Cada decisión quedará registrada aquí.</Empty>
                ) : (
                  <ul className="divide-y divide-border">
                    {trust.audit.map((entry) => (
                      <li key={entry.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2.5 text-sm">
                        <span className="text-tinta">
                          <strong>{entry.actor}:</strong> {entry.action} · {hostName(entry.hostId)}
                        </span>
                        <time dateTime={entry.at} className="text-xs text-tinta-muted tabular-nums">
                          {new Date(entry.at).toLocaleString("es-CO", { dateStyle: "medium", timeStyle: "short" })}
                        </time>
                      </li>
                    ))}
                  </ul>
                )}
              </Card>
            ),
          },
        ]}
      />
    </div>
  )
}
