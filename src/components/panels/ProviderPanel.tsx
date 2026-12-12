import { useState, type FormEvent, type ReactNode } from "react"
import { BookingPass } from "@/components/BookingPass"
import { LocalSealIcon } from "@/components/Icons"
import { QrCode } from "@/components/QrCode"
import { ZONES } from "@/data/seedExperiences"
import { VOICE_SERVICE_ID } from "@/data/seedServices"
import {
  getActivity,
  getHostLevel,
  getOnSiteAmount,
  getPriceLabel,
  getProviderStatus,
  getShortCode,
  isOfferedBy,
  PRICE_RULES,
} from "@/services/priceRules"
import type { Booking, Experience, HostProfile, ProviderLevel, Zone } from "@/types/marketplace"
import { formatCOP, formatShortDate, toLocalISODate } from "@/utils/format"
import { Card, Empty, StatusTag, Tabs, TextReply } from "./shared"
import type { PlatformData } from "./types"

const LEVELS: ProviderLevel[] = ["Reconocido", "Capacitado", "Confiable", "Formalizado"]

interface ProviderPanelProps {
  host: HostProfile
  platform: PlatformData
  onCompleteBooking: (id: string) => void
  onOpenExperience: (experience: Experience) => void
  onPublish: () => void
  /** Actividad de puntos de la cuenta. */
  points: ReactNode
}

export function ProviderPanel({ host, platform, onCompleteBooking, onOpenExperience, onPublish, points }: ProviderPanelProps) {
  const { experiences, bookings, trust } = platform
  const today = toLocalISODate()
  const status = getProviderStatus(host, today)
  const services = experiences.filter((item) => isOfferedBy(item, host.id))
  const own = bookings.filter((item) => item.hostId === host.id)
  const reports = trust.reports.filter((item) => item.hostId === host.id)
  const pendingReplies = reports.filter((item) => item.status !== "descartado" && !item.providerReply).length

  return (
    <Tabs
        label="Panel de prestador"
        notice={
          status !== "Activo" && (
            <p role="status" className="ctg-error mb-5">
              {status === "Pausado"
                ? "Tu perfil está pausado y no aparece en el catálogo. Puedes responder y apelar en Reportes."
                : "Tu perfil está congelado. Confirma que sigues activo en Mi fondo."}
            </p>
          )
        }
        tabs={[
          {
            id: "reservas",
            label: "Mis reservas",
            content: (
              <Bookings
                host={host}
                services={services}
                bookings={own}
                platform={platform}
                onCompleteBooking={onCompleteBooking}
              />
            ),
          },
          {
            id: "perfil",
            label: "Perfil y precio",
            content: (
              <Profile host={host} services={services} platform={platform} onOpen={onOpenExperience} onPublish={onPublish} />
            ),
          },
          { id: "capacitacion", label: "Capacitación", content: <Training host={host} services={services} platform={platform} /> },
          { id: "sello", label: "Mi sello", content: <Seal host={host} /> },
          { id: "fondo", label: "Mi fondo", content: <Fund host={host} bookings={own} platform={platform} /> },
          { id: "reportes", label: "Reportes", badge: pendingReplies, content: <Reports host={host} platform={platform} /> },
          { id: "puntos", label: "Puntos", content: points },
        ]}
      />
  )
}

function Bookings({
  host,
  services,
  bookings,
  platform,
  onCompleteBooking,
}: {
  host: HostProfile
  services: Experience[]
  bookings: Booking[]
  platform: PlatformData
  onCompleteBooking: (id: string) => void
}) {
  const [serviceId, setServiceId] = useState(services[0]?.id ?? "")
  const [walkIn, setWalkIn] = useState<Booking | null>(null)
  const service = services.find((item) => item.id === serviceId) ?? services[0]
  const contributionOnly = Boolean(service?.suggestedContribution)

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_0.7fr]">
      <Card title="Reservas">
        {bookings.length === 0 ? (
          <Empty>Cuando recibas una reserva verás aquí la fecha, las personas y su código.</Empty>
        ) : (
          <ul className="divide-y divide-border">
            {bookings.map((booking) => (
              <li key={booking.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-3 first:pt-0 last:pb-0">
                <span className="w-24 font-display text-xl font-extrabold text-tinta tabular-nums">{booking.code}</span>
                <span className="min-w-0 flex-1 basis-52">
                  <span className="block truncate text-sm font-bold text-tinta">{booking.experienceTitle}</span>
                  <span className="block text-xs text-tinta-muted tabular-nums">
                    {formatShortDate(booking.date)} · {booking.guests} {booking.guests === 1 ? "persona" : "personas"}
                    {booking.walkIn ? " · Sin reserva" : ` · ${booking.travelerName}`}
                  </span>
                  <span className="block text-xs font-semibold text-tinta tabular-nums">
                    Cobra en el lugar: {formatCOP(getOnSiteAmount(booking.totalAmount, booking.deposit ?? 0))}
                  </span>
                </span>
                {booking.status === "confirmada" ? (
                  <button type="button" onClick={() => onCompleteBooking(booking.id)} className="ctg-btn ctg-btn--quiet">
                    Marcar realizada
                  </button>
                ) : (
                  <span className="text-xs font-bold text-verde">Realizada</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      {service && !contributionOnly && (
        <Card title="Cliente sin reserva">
          <p className="text-sm text-tinta-muted">Genera un código para que pueda calificarte.</p>
          {services.length > 1 && (
            <label className="ctg-label mt-3">
              Servicio
              <select value={service.id} onChange={(event) => setServiceId(event.target.value)} className="ctg-input">
                {services.map((item) => (
                  <option key={item.id} value={item.id}>{item.title}</option>
                ))}
              </select>
            </label>
          )}
          <button
            type="button"
            disabled={Boolean(host.paused)}
            onClick={() => setWalkIn(platform.createWalkIn(service, host))}
            className="ctg-btn ctg-btn--verde mt-3 w-full"
          >
            Generar código
          </button>
          {walkIn && (
            <div className="mt-4 border-t border-border pt-4" role="status">
              <BookingPass booking={walkIn} />
            </div>
          )}
        </Card>
      )}
    </div>
  )
}

function Profile({
  host,
  services,
  platform,
  onOpen,
  onPublish,
}: {
  host: HostProfile
  services: Experience[]
  platform: PlatformData
  onOpen: (experience: Experience) => void
  onPublish: () => void
}) {
  const [draft, setDraft] = useState(host)
  const [saved, setSaved] = useState(false)
  const set = (patch: Partial<HostProfile>) => {
    setDraft((previous) => ({ ...previous, ...patch }))
    setSaved(false)
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    platform.updateHost(host.id, {
      name: draft.name.trim() || host.name,
      zone: draft.zone,
      role: draft.role.trim(),
      bio: draft.bio.trim(),
      acceptsTip: draft.acceptsTip,
    })
    setSaved(true)
  }

  return (
    <div className="grid items-start gap-5 lg:grid-cols-2">
      <Card title="Mi perfil">
        <form onSubmit={handleSubmit} className="space-y-3">
          <label className="ctg-label">
            Nombre
            <input value={draft.name} onChange={(event) => set({ name: event.target.value })} className="ctg-input" />
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="ctg-label">
              Barrio
              <select value={draft.zone} onChange={(event) => set({ zone: event.target.value as Zone })} className="ctg-input">
                {ZONES.map((zone) => (
                  <option key={zone}>{zone}</option>
                ))}
              </select>
            </label>
            <label className="ctg-label">
              Servicio
              <input value={draft.role} onChange={(event) => set({ role: event.target.value })} className="ctg-input" />
            </label>
          </div>
          <label className="ctg-label">
            Descripción corta
            <textarea rows={3} value={draft.bio} onChange={(event) => set({ bio: event.target.value })} className="ctg-input" />
          </label>
          <label className="flex min-h-11 items-center gap-2.5 text-sm text-tinta">
            <input
              type="checkbox"
              checked={Boolean(draft.acceptsTip)}
              onChange={(event) => set({ acceptsTip: event.target.checked })}
              className="h-4 w-4 accent-rojo"
            />
            Recibo propina voluntaria
          </label>
          <div className="flex items-center gap-3">
            <button type="submit" className="ctg-btn ctg-btn--primary">Guardar perfil</button>
            <span role="status" className="text-sm font-semibold text-verde">{saved ? "Guardado" : ""}</span>
          </div>
        </form>
      </Card>

      <Card
        title="Precio y qué incluye"
        action={<button type="button" onClick={onPublish} className="ctg-btn ctg-btn--verde">Publicar otro</button>}
      >
        {services.length === 0 ? (
          <Empty>Todavía no tienes servicios publicados.</Empty>
        ) : (
          <div className="space-y-5">
            {services.map((service) => (
              <ServicePrice
                key={service.id}
                service={service}
                hostId={host.id}
                platform={platform}
                onOpen={host.paused ? undefined : () => onOpen(service)}
              />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}

function ServicePrice({
  service,
  hostId,
  platform,
  onOpen,
}: {
  service: Experience
  hostId: string
  platform: PlatformData
  onOpen?: () => void
}) {
  const offer = service.offers?.find((item) => item.hostId === hostId)
  const contribution = Boolean(service.suggestedContribution)
  const [price, setPrice] = useState(String(offer ? offer.price ?? "" : service.pricePerPerson))
  const [includes, setIncludes] = useState(offer ? offer.includes : service.includes.join("\n"))
  const [saved, setSaved] = useState(false)

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const value = Number(price)
    if (!contribution && !(value > 0)) return
    if (offer) {
      platform.updateOffer(service.id, hostId, { includes: includes.trim(), ...(contribution ? {} : { price: value }) })
    } else {
      platform.updateExperience(service.id, {
        pricePerPerson: value,
        includes: includes.split("\n").map((line) => line.trim()).filter(Boolean),
      })
    }
    setSaved(true)
  }

  return (
    <form onSubmit={handleSubmit} onChange={() => setSaved(false)} className="border-t border-border pt-4 first:border-0 first:pt-0">
      <p className="text-sm font-bold text-tinta">{service.title}</p>
      {service.offers && (
        <p className="text-xs text-tinta-muted tabular-nums">
          {contribution ? "Aporte sugerido" : `Rango en ${service.zone}`}: {getPriceLabel(service)}
        </p>
      )}
      {!contribution && (
        <label className="ctg-label mt-3">
          {offer ? "Precio total (COP)" : "Precio por persona (COP)"}
          <input
            type="number"
            inputMode="numeric"
            min={1000}
            step={1000}
            value={price}
            onChange={(event) => setPrice(event.target.value)}
            className="ctg-input tabular-nums"
          />
        </label>
      )}
      <label className="ctg-label mt-3">
        Qué incluye
        <textarea rows={offer ? 2 : 3} value={includes} onChange={(event) => setIncludes(event.target.value)} className="ctg-input" />
      </label>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="submit" className="ctg-btn ctg-btn--quiet">Guardar</button>
        {onOpen && (
          <button type="button" onClick={onOpen} className="min-h-11 text-sm font-bold text-verde underline underline-offset-4">
            Ver en el catálogo
          </button>
        )}
        <span role="status" className="text-sm font-semibold text-verde">{saved ? "Guardado" : ""}</span>
      </div>
    </form>
  )
}

function Training({ host, services, platform }: { host: HostProfile; services: Experience[]; platform: PlatformData }) {
  // Voz del barrio hace solo los módulos 1 y 3.
  const modules = services.some((item) => item.id === VOICE_SERVICE_ID) ? [1, 3] : [1, 2, 3]
  const done = modules.filter((module) => host.completedModules?.includes(module))

  return (
    <Card title="Capacitación" action={<span className="text-sm font-bold text-tinta tabular-nums">{done.length} de {modules.length}</span>}>
      <ul className="divide-y divide-border">
        {modules.map((module) => {
          const complete = done.includes(module)
          return (
            <li key={module} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
              <span>
                <span className="block text-sm font-bold text-tinta">Módulo {module}</span>
                <span className="block text-xs text-tinta-muted">Contenido por cargar</span>
              </span>
              {complete ? (
                <span className="text-sm font-bold text-verde">Completado</span>
              ) : (
                <button
                  type="button"
                  onClick={() => platform.updateHost(host.id, { completedModules: [...(host.completedModules ?? []), module] })}
                  className="ctg-btn ctg-btn--quiet"
                >
                  Marcar completado
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

function Seal({ host }: { host: HostProfile }) {
  const level = getHostLevel(host)
  const code = getShortCode(host)
  const link = `${window.location.origin}/?prestador=${code}`

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[0.8fr_1.2fr]">
      <div className="ctg-poster mx-auto flex w-full max-w-sm flex-col items-center rounded-3xl border border-border bg-cal p-6 text-center">
        <LocalSealIcon className="h-20 w-20" />
        <p className="mt-3 font-display text-2xl font-extrabold leading-tight text-tinta">{host.name}</p>
        <p className="text-sm text-tinta-muted">{host.role} · {host.zone}</p>
        <QrCode value={link} label={`Código QR del perfil de ${host.name}`} className="mt-4 h-52 w-52" />
        <p className="mt-3 font-display text-3xl font-extrabold tracking-wide text-tinta tabular-nums">{code}</p>
        <p className="mt-1 text-sm font-semibold text-verde">Sello Local · {level}</p>
      </div>
      <Card
        title="Mi nivel"
        action={<button type="button" onClick={() => window.print()} className="ctg-btn ctg-btn--primary">Imprimir cartel</button>}
      >
        <ol className="space-y-2">
          {LEVELS.map((item) => (
            <li
              key={item}
              aria-current={item === level ? "step" : undefined}
              className={`rounded-2xl px-4 py-3 text-sm ${item === level ? "bg-verde font-bold text-white" : "bg-arena-soft text-tinta-muted"}`}
            >
              {item}
            </li>
          ))}
        </ol>
        {host.presentedBy && <p className="mt-4 text-sm text-tinta-muted">Te presenta {host.presentedBy}.</p>}
      </Card>
    </div>
  )
}

function Fund({ host, bookings, platform }: { host: HostProfile; bookings: Booking[]; platform: PlatformData }) {
  const reported = new Set(platform.trust.reports.filter((item) => item.status !== "descartado").map((item) => item.code))
  const counted = bookings.filter((item) => item.status === "completada" && !reported.has(item.code))
  const { deadline } = getActivity(host, toLocalISODate())

  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.3fr_0.7fr]">
      <Card title="Mi fondo">
        <p className="font-display text-4xl font-extrabold text-tinta tabular-nums">
          {formatCOP(counted.length * PRICE_RULES.fundPerService)}
        </p>
        <p className="mt-1 text-sm text-tinta-muted tabular-nums">
          Suma {formatCOP(PRICE_RULES.fundPerService)} por cada servicio realizado sin reporte (valor de demostración).
        </p>
        {counted.length === 0 ? (
          <div className="mt-4"><Empty>Todavía no hay movimientos.</Empty></div>
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {counted.map((item) => (
              <li key={item.id} className="flex justify-between gap-3 py-2.5 text-sm">
                <span className="text-tinta">
                  {formatShortDate(item.date)} · <span className="tabular-nums">{item.code}</span>
                </span>
                <span className="font-bold text-verde tabular-nums">+{formatCOP(PRICE_RULES.fundPerService)}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Card title="Sigo activo" action={<StatusTag status={getProviderStatus(host, toLocalISODate())} />}>
        <p className="text-sm text-tinta-muted">
          Confirma cada {PRICE_RULES.activeDays} días. Tu próximo plazo es el {formatShortDate(toLocalISODate(deadline))}.
        </p>
        <button
          type="button"
          onClick={() => platform.updateHost(host.id, { lastActiveAt: toLocalISODate() })}
          className="ctg-btn ctg-btn--verde mt-3 w-full"
        >
          Sigo activo
        </button>
      </Card>
    </div>
  )
}

function Reports({ host, platform }: { host: HostProfile; platform: PlatformData }) {
  const { trust } = platform
  const reports = trust.reports.filter((item) => item.hostId === host.id)
  const canAppeal = host.paused && !reports.some((item) => item.appealedAt)

  return (
    <Card
      title="Reportes sobre mi servicio"
      action={
        host.paused &&
        (canAppeal ? (
          <button type="button" onClick={() => trust.appeal(host.id)} className="ctg-btn ctg-btn--primary">Apelar la pausa</button>
        ) : (
          <span className="text-sm font-bold text-tinta">Apelación en revisión</span>
        ))
      }
    >
      {reports.length === 0 ? (
        <Empty>No tienes reportes.</Empty>
      ) : (
        <ul className="divide-y divide-border">
          {reports.map((report) => (
            <li key={report.id} className="py-4 first:pt-0 last:pb-0">
              <p className="text-xs text-tinta-muted">
                {formatShortDate(report.createdAt)} · {report.code ? "Con código" : "Sin código"} · {report.status}
              </p>
              <p className="mt-1 text-sm text-tinta">{report.comment}</p>
              {report.providerReply ? (
                <p className="mt-2 rounded-2xl bg-arena-soft px-4 py-3 text-sm text-tinta">
                  <strong>Tu réplica:</strong> {report.providerReply}
                </p>
              ) : (
                report.status !== "descartado" && (
                  <TextReply label="Tu réplica" button="Enviar réplica" onSend={(text) => trust.reply(report, text)} />
                )
              )}
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
