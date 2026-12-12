import { useCallback } from "react"
import { SEED_EXPERIENCES, SEED_HOSTS } from "@/data/seedExperiences"
import { getDeposit } from "@/services/priceRules"
import type { Booking, Experience, HostProfile, Review, ServiceOffer, Zone } from "@/types/marketplace"
import { generateBookingCode, toLocalISODate } from "@/utils/format"
import { readFromStorage, usePersistentState } from "@/utils/storage"

const STORAGE_KEYS = {
  experiences: "yosoyctg_experiences_v1",
  hosts: "yosoyctg_hosts_v1",
  bookings: "yosoyctg_bookings_v1",
  favorites: "yosoyctg_favorites_v1",
} as const

/** Conserva lo guardado en el navegador y suma lo que el catálogo base trajo después. */
function readWithSeeds<T extends { id: string }>(key: string, seeds: T[]): T[] {
  const saved = readFromStorage<T[]>(key, [])
  const known = new Set(saved.map((item) => item.id))
  const seedsById = new Map(seeds.map((item) => [item.id, item]))
  const refreshed = saved.map((item) => {
    const seed = seedsById.get(item.id)
    if (!seed || !("imageUrl" in item) || !("imageUrl" in seed)) return item
    const seedMedia = seed as T & { imageUrl: unknown; imageAlt?: unknown }
    return {
      ...item,
      imageUrl: seedMedia.imageUrl,
      ...("imageAlt" in seedMedia ? { imageAlt: seedMedia.imageAlt } : {}),
    } as T
  })
  return [...refreshed, ...seeds.filter((item) => !known.has(item.id))]
}

/** "Getsemaní y Centro" se separó en dos zonas. */
const withCurrentZone = <T extends { zone: Zone }>(item: T): T =>
  (item.zone as string) === "Getsemaní y Centro" ? { ...item, zone: "Getsemaní" } : item

type NewHost = Omit<HostProfile, "id" | "memberSince" | "layers" | "avatarColor">

/** Un prestador que suma su precio a un servicio que otros ya ofrecen en su zona. */
export interface JoinServicePayload {
  accountEmail: string
  existingHostId?: string
  host: NewHost
  experienceId: string
  price: number | null
  includes: string
}

/** Lo guardado antes de que existiera la foto de un servicio la recibe ahora. */
function withSeedPhoto(item: Experience): Experience {
  if (item.imageUrl) return item
  const seed = SEED_EXPERIENCES.find((other) => other.id === item.id)
  return seed
    ? { ...item, imageUrl: seed.imageUrl, imageAlt: seed.imageAlt, imageCredit: seed.imageCredit }
    : item
}

export interface NewHostAndExperiencePayload {
  accountEmail: string
  /** Si quien publica ya tiene perfil, la experiencia se suma a ese perfil. */
  existingHostId?: string
  host: NewHost
  experience: Omit<
    Experience,
    "id" | "hostId" | "reviews" | "createdAt" | "priceBreakdown"
  > & {
    hostSharePct?: number
  }
}

export interface NewReview {
  authorName: string
  rating: number
  comment: string
  hostId?: string
  chargedAsPublished?: boolean
}

export interface CreateBookingPayload {
  experience: Experience
  host: HostProfile
  date: string
  guests: number
  travelerName: string
  travelerEmail: string
  travelerId: string
  notes?: string
}

/** Sin RNT el prestador empieza en Reconocido y solo gana la capa Visible. */
function createHost(profile: NewHost): HostProfile {
  const formal = Boolean(profile.rntOrFormalId)
  const id = Date.now()
  return {
    ...profile,
    id: `host-${id}`,
    memberSince: String(new Date().getFullYear()),
    layers: formal ? ["formal", "visible"] : ["visible"],
    avatarColor: "#C1272D",
    level: formal ? "Formalizado" : "Reconocido",
    shortCode: `YSC-${String(id).slice(-5)}`,
    lastActiveAt: toLocalISODate(),
  }
}

export function useMarketplaceStore() {
  const [experiences, setExperiences] = usePersistentState<Experience[]>(STORAGE_KEYS.experiences, () =>
    readWithSeeds(STORAGE_KEYS.experiences, SEED_EXPERIENCES).map(withCurrentZone).map(withSeedPhoto)
  )
  const [hosts, setHosts] = usePersistentState<HostProfile[]>(STORAGE_KEYS.hosts, () =>
    readWithSeeds(STORAGE_KEYS.hosts, SEED_HOSTS).map(withCurrentZone)
  )
  const [bookings, setBookings] = usePersistentState<Booking[]>(STORAGE_KEYS.bookings, () =>
    readFromStorage(STORAGE_KEYS.bookings, [])
  )
  const [favorites, setFavorites] = usePersistentState<string[]>(STORAGE_KEYS.favorites, () =>
    readFromStorage(STORAGE_KEYS.favorites, [])
  )

  const toggleFavorite = useCallback((experienceId: string) => {
    setFavorites((prev) =>
      prev.includes(experienceId)
        ? prev.filter((id) => id !== experienceId)
        : [...prev, experienceId]
    )
  }, [])

  const addExperienceWithHost = useCallback((payload: NewHostAndExperiencePayload) => {
    const existing = hosts.find((host) => host.id === payload.existingHostId)
    const newHost = existing ?? createHost(payload.host)
    const hostId = newHost.id

    const hostSharePct = payload.experience.hostSharePct ?? 85
    const platformPct = 6
    const suppliesPct = Math.max(0, 100 - hostSharePct - platformPct)

    const newExperience: Experience = {
      id: `exp-${Date.now()}`,
      title: payload.experience.title,
      subtitle: payload.experience.subtitle,
      zone: payload.experience.zone,
      category: payload.experience.category,
      hostId,
      pricePerPerson: payload.experience.pricePerPerson,
      priceBreakdown: {
        hostSharePct,
        suppliesPct,
        platformPct,
      },
      durationHours: payload.experience.durationHours,
      maxGuests: payload.experience.maxGuests,
      meetingPoint: payload.experience.meetingPoint,
      imageUrl: payload.experience.imageUrl,
      imageAlt: payload.experience.imageAlt,
      includes: payload.experience.includes,
      itinerary: payload.experience.itinerary,
      availableDates: payload.experience.availableDates,
      reviews: [],
      featured: true,
      createdAt: toLocalISODate(),
    }

    if (!existing) setHosts((prev) => [newHost, ...prev])
    setExperiences((prev) => [newExperience, ...prev])

    return { host: newHost, experience: newExperience }
  }, [hosts])

  const joinService = useCallback((payload: JoinServicePayload) => {
    const experience = experiences.find((item) => item.id === payload.experienceId)
    if (!experience?.offers) return null
    const existing = hosts.find((host) => host.id === payload.existingHostId)
    const host = existing ?? createHost(payload.host)
    const offer: ServiceOffer = {
      hostId: host.id,
      price: payload.price,
      baseRating: null,
      includes: payload.includes,
    }
    const updated = { ...experience, offers: [...experience.offers, offer] }
    if (!existing) setHosts((prev) => [host, ...prev])
    setExperiences((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    return { host, experience: updated }
  }, [experiences, hosts])

  const updateHost = useCallback((hostId: string, patch: Partial<HostProfile>) => {
    setHosts((prev) => prev.map((host) => (host.id === hostId ? { ...host, ...patch } : host)))
  }, [])

  const updateExperience = useCallback((experienceId: string, patch: Partial<Experience>) => {
    setExperiences((prev) => prev.map((item) => (item.id === experienceId ? { ...item, ...patch } : item)))
  }, [])

  const updateOffer = useCallback((experienceId: string, hostId: string, patch: Partial<ServiceOffer>) => {
    setExperiences((prev) =>
      prev.map((item) =>
        item.id === experienceId
          ? { ...item, offers: item.offers?.map((o) => (o.hostId === hostId ? { ...o, ...patch } : o)) }
          : item
      )
    )
  }, [])

  const createBooking = useCallback((payload: CreateBookingPayload): Booking => {
    // El precio de un servicio es total; el de una experiencia es por persona.
    const offer = payload.experience.offers?.find((item) => item.hostId === payload.host.id)
    const pricePerPerson = offer?.price ?? payload.experience.pricePerPerson
    const totalAmount = offer ? pricePerPerson : pricePerPerson * payload.guests
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      code: generateBookingCode(bookings.map((item) => item.code)),
      experienceId: payload.experience.id,
      travelerId: payload.travelerId,
      hostId: payload.host.id,
      experienceTitle: payload.experience.title,
      zone: payload.experience.zone,
      hostName: payload.host.name,
      date: payload.date,
      guests: payload.guests,
      pricePerPerson,
      totalAmount,
      deposit: getDeposit(totalAmount),
      travelerName: payload.travelerName,
      travelerEmail: payload.travelerEmail,
      notes: payload.notes,
      status: "confirmada",
      reviewed: false,
      createdAt: toLocalISODate(),
    }

    setBookings((prev) => [newBooking, ...prev])
    return newBooking
  }, [bookings])

  /** Quien llegó sin reserva también puede calificar: el prestador le da un código. */
  const createWalkIn = useCallback((experience: Experience, host: HostProfile) => {
    const price = experience.offers?.find((item) => item.hostId === host.id)?.price ?? experience.pricePerPerson
    const today = toLocalISODate()
    const booking: Booking = {
      id: `bk-${Date.now()}`,
      code: generateBookingCode(bookings.map((item) => item.code)),
      experienceId: experience.id,
      hostId: host.id,
      experienceTitle: experience.title,
      zone: experience.zone,
      hostName: host.name,
      date: today,
      guests: 1,
      pricePerPerson: price,
      totalAmount: price,
      travelerName: "",
      travelerEmail: "",
      status: "confirmada",
      reviewed: false,
      createdAt: today,
      walkIn: true,
    }
    setBookings((prev) => [booking, ...prev])
    return booking
  }, [bookings])

  /** Une un código sin reserva a la cuenta de quien lo recibió. Cada código sirve una vez. */
  const claimCode = useCallback((code: string, traveler: { id: string; name: string; email: string }) => {
    const booking = bookings.find(
      (item) => item.code === code.trim().toUpperCase() && item.walkIn && !item.travelerId
    )
    if (!booking) return null
    const claimed: Booking = {
      ...booking,
      travelerId: traveler.id,
      travelerName: traveler.name,
      travelerEmail: traveler.email,
      status: "completada",
    }
    setBookings((prev) => prev.map((item) => (item.id === booking.id ? claimed : item)))
    return claimed
  }, [bookings])

  const completeBooking = useCallback((bookingId: string) => {
    setBookings((prev) =>
      prev.map((bk) => (bk.id === bookingId ? { ...bk, status: "completada" } : bk))
    )
  }, [])

  const addReview = useCallback(
    (
      experienceId: string,
      reviewData: NewReview,
      bookingId?: string
    ) => {
      const newReview: Review = {
        id: `rev-${Date.now()}`,
        authorName: reviewData.authorName.trim() || "Viajero verificado",
        rating: reviewData.rating,
        comment: reviewData.comment.trim(),
        createdAt: toLocalISODate(),
        verifiedBooking: Boolean(bookingId),
        hostId: reviewData.hostId,
        chargedAsPublished: reviewData.chargedAsPublished,
      }

      setExperiences((prev) =>
        prev.map((exp) =>
          exp.id === experienceId ? { ...exp, reviews: [newReview, ...exp.reviews] } : exp
        )
      )

      if (bookingId) {
        setBookings((prev) =>
          prev.map((bk) =>
            bk.id === bookingId ? { ...bk, status: "completada", reviewed: true } : bk
          )
        )
      }
    },
    []
  )

  const resetDemoData = useCallback(() => {
    setExperiences(SEED_EXPERIENCES)
    setHosts(SEED_HOSTS)
    setBookings([])
    setFavorites([])
    try {
      Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key))
    } catch {
      // Ignore
    }
  }, [])

  return {
    experiences,
    hosts,
    bookings,
    favorites,
    toggleFavorite,
    addExperienceWithHost,
    joinService,
    updateHost,
    updateExperience,
    updateOffer,
    createBooking,
    createWalkIn,
    claimCode,
    completeBooking,
    addReview,
    resetDemoData,
  }
}

