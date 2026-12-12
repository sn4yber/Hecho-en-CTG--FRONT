import { useCallback, useEffect, useState } from "react"
import { SEED_EXPERIENCES, SEED_HOSTS } from "@/data/seedExperiences"
import type { Booking, Experience, HostProfile, Review } from "@/types/marketplace"
import { generateBookingCode } from "@/utils/format"

const STORAGE_KEYS = {
  experiences: "yosoyctg_experiences_v1",
  hosts: "yosoyctg_hosts_v1",
  bookings: "yosoyctg_bookings_v1",
  favorites: "yosoyctg_favorites_v1",
} as const

function readFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export interface NewHostAndExperiencePayload {
  accountEmail: string
  host: Omit<HostProfile, "id" | "memberSince" | "layers" | "avatarColor">
  experience: Omit<
    Experience,
    "id" | "hostId" | "reviews" | "createdAt" | "priceBreakdown"
  > & {
    hostSharePct?: number
  }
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

export function useMarketplaceStore() {
  const [experiences, setExperiences] = useState<Experience[]>(() =>
    readFromStorage(STORAGE_KEYS.experiences, SEED_EXPERIENCES)
  )
  const [hosts, setHosts] = useState<HostProfile[]>(() =>
    readFromStorage(STORAGE_KEYS.hosts, SEED_HOSTS)
  )
  const [bookings, setBookings] = useState<Booking[]>(() =>
    readFromStorage(STORAGE_KEYS.bookings, [])
  )
  const [favorites, setFavorites] = useState<string[]>(() =>
    readFromStorage(STORAGE_KEYS.favorites, [])
  )

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.experiences, JSON.stringify(experiences))
    } catch {
      // Ignore storage quota errors in restricted environments
    }
  }, [experiences])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.hosts, JSON.stringify(hosts))
    } catch {
      // Ignore storage quota errors
    }
  }, [hosts])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.bookings, JSON.stringify(bookings))
    } catch {
      // Ignore storage quota errors
    }
  }, [bookings])

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites))
    } catch {
      // Ignore storage quota errors
    }
  }, [favorites])

  const toggleFavorite = useCallback((experienceId: string) => {
    setFavorites((prev) =>
      prev.includes(experienceId)
        ? prev.filter((id) => id !== experienceId)
        : [...prev, experienceId]
    )
  }, [])

  const addExperienceWithHost = useCallback((payload: NewHostAndExperiencePayload) => {
    const hostId = `host-${Date.now()}`
    const newHost: HostProfile = {
      ...payload.host,
      id: hostId,
      memberSince: "2026",
      layers: ["formal", "visible", "justo"],
      avatarColor: "#C1272D",
    }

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
      createdAt: new Date().toISOString().slice(0, 10),
    }

    setHosts((prev) => [newHost, ...prev])
    setExperiences((prev) => [newExperience, ...prev])

    return { host: newHost, experience: newExperience }
  }, [])

  const createBooking = useCallback((payload: CreateBookingPayload): Booking => {
    const totalAmount = payload.experience.pricePerPerson * payload.guests
    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      code: generateBookingCode(),
      experienceId: payload.experience.id,
      travelerId: payload.travelerId,
      hostId: payload.host.id,
      experienceTitle: payload.experience.title,
      zone: payload.experience.zone,
      hostName: payload.host.name,
      date: payload.date,
      guests: payload.guests,
      pricePerPerson: payload.experience.pricePerPerson,
      totalAmount,
      travelerName: payload.travelerName,
      travelerEmail: payload.travelerEmail,
      notes: payload.notes,
      status: "confirmada",
      reviewed: false,
      createdAt: new Date().toISOString().slice(0, 10),
    }

    setBookings((prev) => [newBooking, ...prev])
    return newBooking
  }, [])

  const completeBooking = useCallback((bookingId: string) => {
    setBookings((prev) =>
      prev.map((bk) => (bk.id === bookingId ? { ...bk, status: "completada" } : bk))
    )
  }, [])

  const addReview = useCallback(
    (
      experienceId: string,
      reviewData: { authorName: string; rating: number; comment: string },
      bookingId?: string
    ) => {
      const newReview: Review = {
        id: `rev-${Date.now()}`,
        authorName: reviewData.authorName.trim() || "Viajero verificado",
        rating: reviewData.rating,
        comment: reviewData.comment.trim(),
        createdAt: new Date().toISOString().slice(0, 10),
        verifiedBooking: Boolean(bookingId),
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
    createBooking,
    completeBooking,
    addReview,
    resetDemoData,
  }
}

