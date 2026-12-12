export type Zone =
  | "La Boquilla"
  | "Gran Malecón del Mar"
  | "Crespo"
  | "Marbella"
  | "Getsemaní y Centro"
  | "Tierra Bomba"

export type Category =
  | "Gastronomía"
  | "Naturaleza y Manglar"
  | "Cultura y Música"
  | "Mar y Náutica"
  | "Arte y Oficios"

export type TrustLayer = "formal" | "visible" | "justo"

export interface HostProfile {
  id: string
  name: string
  businessName: string
  role: string
  zone: Zone
  yearsActive: number
  memberSince: string
  bio: string
  phone: string
  rntOrFormalId: string
  layers: TrustLayer[]
  avatarColor: string
}

export interface Review {
  id: string
  authorName: string
  rating: number
  comment: string
  createdAt: string
  verifiedBooking: boolean
}

export interface PriceBreakdown {
  hostSharePct: number
  suppliesPct: number
  platformPct: number
}

export interface Experience {
  id: string
  title: string
  subtitle: string
  zone: Zone
  category: Category
  hostId: string
  pricePerPerson: number // COP
  priceBreakdown: PriceBreakdown
  durationHours: number
  maxGuests: number
  meetingPoint: string
  imageUrl: string
  imageAlt: string
  includes: string[]
  itinerary: string[]
  availableDates: string[] // YYYY-MM-DD
  reviews: Review[]
  featured?: boolean
  createdAt: string
}

export interface Booking {
  id: string
  code: string
  experienceId: string
  /** Account/profile linkage for the future authenticated marketplace. */
  travelerId?: string
  hostId?: string
  experienceTitle: string
  zone: Zone
  hostName: string
  date: string
  guests: number
  pricePerPerson: number
  totalAmount: number
  travelerName: string
  travelerEmail: string
  notes?: string
  status: "confirmada" | "completada"
  reviewed: boolean
  createdAt: string
}

export type SortOption = "recomendadas" | "menor-precio" | "mejor-calificadas" | "recientes"

export interface FilterState {
  query: string
  zone: Zone | "Todas"
  category: Category | "Todas"
  date: string
  minGuests: number
  maxPrice: number
  minRating: number
  sortBy: SortOption
}

