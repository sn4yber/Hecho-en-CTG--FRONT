import { useEffect, useRef } from "react"
import { ROLE_LABELS } from "@/components/AccountCenterModal"
import { AdminPanel } from "@/components/panels/AdminPanel"
import { LiaisonPanel } from "@/components/panels/LiaisonPanel"
import { ProviderPanel } from "@/components/panels/ProviderPanel"
import { Card, DashChrome, Tabs } from "@/components/panels/shared"
import { TouristPanel } from "@/components/panels/TouristPanel"
import type { PlatformData } from "@/components/panels/types"
import { getHostLevel, getShortCode } from "@/services/priceRules"
import type { AccountProfile, AccountRole } from "@/types/accounts"
import type { Booking, Experience } from "@/types/marketplace"
import { formatShortDate } from "@/utils/format"

interface AccountSpaceProps {
  profile: AccountProfile
  platform: PlatformData
  favorites: string[]
  onExit: () => void
  onSwitchRole: (role: AccountRole) => void
  onSignOut: () => void
  onOpenBookings: () => void
  onCompleteBooking: (id: string) => void
  onSelectExperience: (experience: Experience) => void
  onLeaveReview: (experience: Experience, booking: Booking) => void
  onOpenHostOnboarding: () => void
}

function PointsActivity({ account }: { account: AccountProfile }) {
  return (
    <section aria-labelledby="points-history-heading">
      <h3 id="points-history-heading" className="flex min-h-11 items-center font-display text-xl font-extrabold tracking-tight text-tinta">
        Actividad de puntos
      </h3>
      <ul className="mt-4 divide-y divide-border">
        {account.activity.slice(0, 4).map((entry) => (
          <li key={entry.id} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-tinta">{entry.label}</p>
              <time className="text-xs text-tinta-muted" dateTime={entry.createdAt}>
                {formatShortDate(entry.createdAt)}
              </time>
            </div>
            <span className="shrink-0 text-sm font-extrabold text-verde tabular-nums">+{entry.points} pts</span>
          </li>
        ))}
        {account.activity.length === 0 && (
          <li className="py-3 text-sm text-tinta-muted">
            Todavía no hay movimientos. Completa una reserva o publica una reseña verificada para sumar puntos.
          </li>
        )}
      </ul>
      <p className="mt-4 rounded-xl bg-arena-soft px-3 py-2 text-xs leading-relaxed text-tinta-muted">
        Los puntos de esta demostración no tienen valor monetario ni se pueden canjear todavía.
      </p>
    </section>
  )
}

/** Mi espacio: la página de cada cuenta después de entrar (no es una ventana emergente). */
export function AccountSpace({
  profile,
  platform,
  favorites,
  onExit,
  onSwitchRole,
  onSignOut,
  onOpenBookings,
  onCompleteBooking,
  onSelectExperience,
  onLeaveReview,
  onOpenHostOnboarding,
}: AccountSpaceProps) {
  const { experiences, hosts, bookings } = platform
  const titleRef = useRef<HTMLHeadingElement>(null)
  useEffect(() => titleRef.current?.focus({ preventScroll: true }), [])
  const currentBookings =
    profile?.role === "turista"
      ? bookings.filter((booking) => booking.travelerId === profile.id || booking.travelerEmail === profile.email)
      : []
  const host = profile?.role === "prestador" ? hosts.find((item) => item.id === profile.hostId) : undefined
  const savedExperiences = profile?.role === "turista" ? experiences.filter((item) => favorites.includes(item.id)) : []
  // Personalized recommendation for tourist post-login
  const bookedExpIds = new Set(currentBookings.map((b) => b.experienceId))
  const recommendedExperience =
    profile?.role === "turista"
      ? experiences.find((exp) => !bookedExpIds.has(exp.id) && !favorites.includes(exp.id)) ?? experiences[0]
      : undefined

  return (
    <div className="ctg-space">
          <DashChrome.Provider
            key={profile.id + profile.role}
            value={{
              identity: (
                <div className="ctg-dash-id">
                  <button type="button" onClick={onExit} className="ctg-dash-back">← Volver a explorar</button>
                  <div>
                  <p>{ROLE_LABELS[profile.role].panel}</p>
                  <h1 ref={titleRef} tabIndex={-1}>{profile.fullName}</h1>
                  <dl>
                    {host && (
                      <>
                        <div><dt>Nivel</dt><dd>{getHostLevel(host)}</dd></div>
                        <div><dt>Barrio</dt><dd>{host.zone}</dd></div>
                        <div><dt>Código</dt><dd>{getShortCode(host)}</dd></div>
                      </>
                    )}
                    {profile.zone && <div><dt>Zona</dt><dd>{profile.zone}</dd></div>}
                    {(profile.role === "turista" || profile.role === "prestador") && (
                      <div><dt>Puntos</dt><dd>{profile.points.toLocaleString("es-CO")}</dd></div>
                    )}
                  </dl>
                  </div>
                </div>
              ),
              footer: (
                <div className="ctg-dash-foot">
                  <span>{profile.email}</span>
                  {profile.roles.length > 1 && (
                    <button type="button" onClick={() => onSwitchRole(profile.role === "turista" ? "prestador" : "turista")}>
                      Cambiar a modo {profile.role === "turista" ? "prestador" : "turista"}
                    </button>
                  )}
                  <button type="button" onClick={onSignOut}>Cerrar sesión</button>
                </div>
              ),
            }}
          >
            {profile.role === "turista" ? (
              <TouristPanel
                bookings={currentBookings}
                experiences={experiences}
                saved={savedExperiences}
                suggestion={recommendedExperience}
                points={<PointsActivity account={profile} />}
                onOpenBookings={onOpenBookings}
                onExplore={onExit}
                onSelectExperience={onSelectExperience}
                onCompleteBooking={onCompleteBooking}
                onLeaveReview={onLeaveReview}
              />
            ) : profile.role === "enlace" && profile.zone ? (
              <LiaisonPanel zone={profile.zone} platform={platform} />
            ) : profile.role === "administracion" ? (
              <AdminPanel platform={platform} />
            ) : host ? (
              <ProviderPanel
                key={host.id}
                host={host}
                platform={platform}
                onCompleteBooking={onCompleteBooking}
                onOpenExperience={onSelectExperience}
                onPublish={onOpenHostOnboarding}
                points={<PointsActivity account={profile} />}
              />
            ) : (
              <Tabs
                label="Panel de prestador"
                tabs={[
                  {
                    id: "publicar",
                    label: "Publicar",
                    content: (
                      <Card title="Publica tu servicio">
                        <p className="max-w-md text-sm text-tinta-muted">Todavía no tienes un perfil de prestador publicado.</p>
                        <button type="button" onClick={onOpenHostOnboarding} className="ctg-btn ctg-btn--verde mt-4">
                          Publicar mi servicio
                        </button>
                      </Card>
                    ),
                  },
                  { id: "puntos", label: "Puntos", content: <PointsActivity account={profile} /> },
                ]}
              />
            )}
          </DashChrome.Provider>
    </div>
  )
}
