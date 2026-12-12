import { useState } from "react"
import { getHostLevel, getProviderStatus } from "@/services/priceRules"
import { liaisonName } from "@/data/seedServices"
import type { Zone } from "@/types/marketplace"
import { toLocalISODate } from "@/utils/format"
import { Card, Empty, StatusTag, Tabs, TextReply } from "./shared"
import type { PlatformData } from "./types"

export function LiaisonPanel({ zone, platform }: { zone: Zone; platform: PlatformData }) {
  const { hosts, trust } = platform
  const mine = hosts.filter((host) => host.presentedBy === liaisonName(zone))
  const ids = new Set(mine.map((host) => host.id))
  const notices = trust.reports.filter((item) => ids.has(item.hostId) && item.status === "abierto" && !item.liaisonContext)

  return (
    <div className="mt-5">
      <Tabs
        label="Panel de enlace local"
        tabs={[
          {
            id: "prestadores",
            label: "Mis prestadores",
            badge: notices.length,
            content: <Providers zone={zone} platform={platform} />,
          },
          { id: "invitar", label: "Invitar prestador", content: <Invite zone={zone} /> },
          {
            id: "asistido",
            label: "Registro asistido",
            content: (
              <Card title="Registro asistido">
                <p className="max-w-xl text-sm text-tinta-muted">
                  Registra a alguien que está contigo. El perfil queda presentado por ti y la persona autoriza el uso de sus datos.
                </p>
                <button type="button" onClick={platform.onAssistedRegistration} className="ctg-btn ctg-btn--verde mt-4">
                  Empezar registro
                </button>
              </Card>
            ),
          },
        ]}
      />
    </div>
  )
}

function Providers({ zone, platform }: { zone: Zone; platform: PlatformData }) {
  const { hosts, trust } = platform
  const mine = hosts.filter((host) => host.presentedBy === liaisonName(zone))

  return (
    <Card title={`Presentados en ${zone}`}>
      {mine.length === 0 ? (
        <Empty>Aún no hay prestadores presentados en esta zona.</Empty>
      ) : (
        <ul className="divide-y divide-border">
          {mine.map((host) => {
            const reports = trust.reports.filter((item) => item.hostId === host.id && item.status !== "descartado")
            return (
              <li key={host.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <span className="min-w-0 flex-1 basis-48">
                    <span className="block truncate text-sm font-bold text-tinta">{host.name}</span>
                    <span className="block truncate text-xs text-tinta-muted">{host.role}</span>
                  </span>
                  <span className="text-sm text-tinta">{getHostLevel(host)}</span>
                  <StatusTag status={getProviderStatus(host, toLocalISODate())} />
                </div>
                {reports.map((report) => (
                  <div key={report.id} className="mt-3 rounded-2xl bg-arena-soft px-4 py-3">
                    <p className="text-sm text-tinta">
                      <strong>Aviso de reporte:</strong> {report.comment}
                    </p>
                    {report.liaisonContext ? (
                      <p className="mt-1 text-sm text-tinta-muted">Tu contexto: {report.liaisonContext}</p>
                    ) : (
                      <TextReply
                        label="Contexto para la administración (tú no decides)"
                        button="Enviar contexto"
                        onSend={(text) => trust.addContext(report, text)}
                      />
                    )}
                  </div>
                ))}
              </li>
            )
          })}
        </ul>
      )}
    </Card>
  )
}

function Invite({ zone }: { zone: Zone }) {
  const [copied, setCopied] = useState(false)
  const link = `${window.location.origin}/?invitacion=${encodeURIComponent(zone)}`
  const message = `Te invito a publicar tu servicio en yosoyctg. Entra aquí: ${link}`

  return (
    <Card title="Invitar prestador">
      <label className="ctg-label">
        Enlace de invitación para {zone}
        <input readOnly value={link} onFocus={(event) => event.target.select()} className="ctg-input" />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <a href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noreferrer" className="ctg-btn ctg-btn--verde">
          Enviar por WhatsApp
        </a>
        <button
          type="button"
          onClick={() => navigator.clipboard?.writeText(link).then(() => setCopied(true))}
          className="ctg-btn ctg-btn--quiet"
        >
          Copiar enlace
        </button>
        <span role="status" className="text-sm font-semibold text-verde">{copied ? "Copiado" : ""}</span>
      </div>
    </Card>
  )
}
