import type { TrustStore } from "@/hooks/useTrustStore"
import type { Booking, Experience, HostProfile, ServiceOffer } from "@/types/marketplace"

/** Lo que los paneles de cuenta leen y cambian de la plataforma. */
export interface PlatformData {
  experiences: Experience[]
  hosts: HostProfile[]
  bookings: Booking[]
  trust: TrustStore
  updateHost: (hostId: string, patch: Partial<HostProfile>) => void
  updateExperience: (experienceId: string, patch: Partial<Experience>) => void
  updateOffer: (experienceId: string, hostId: string, patch: Partial<ServiceOffer>) => void
  createWalkIn: (experience: Experience, host: HostProfile) => Booking
  onAssistedRegistration: () => void
}
