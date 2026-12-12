export type Zone =
  | "La Boquilla"
  | "Gran Malecón del Mar"
  | "Crespo"
  | "Marbella"
  | "Centro"
  | "Getsemaní"
  | "San Diego"
  | "Bocagrande"
  | "Tierra Bomba"
  | "Bocachica"
  | "Barú"

export type Category =
  | "Gastronomía"
  | "Naturaleza y Manglar"
  | "Cultura y Música"
  | "Mar y Náutica"
  | "Arte y Oficios"
  | "Playa y Descanso"
  | "Alojamiento"

export type TrustLayer = "formal" | "visible" | "justo"

export type ProviderLevel = "Reconocido" | "Capacitado" | "Confiable" | "Formalizado"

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
  level?: ProviderLevel
  /** Enlace local que lo presenta. */
  presentedBy?: string
  /** Código corto del cartel: identifica al prestador, no a una reserva. */
  shortCode?: string
  paused?: boolean
  completedModules?: number[]
  /** Última vez que confirmó "sigo activo" (YYYY-MM-DD). */
  lastActiveAt?: string
  acceptsTip?: boolean
}

/** Oferta de un prestador dentro de un servicio que varios ofrecen en la misma zona. */
export interface ServiceOffer {
  hostId: string
  /** Precio total del servicio en COP; null cuando funciona con aporte sugerido. */
  price: number | null
  /** Calificación de ejemplo del documento de fronting. */
  baseRating: number | null
  includes: string
  /** Precio que la administración aceptó aunque supere el tope de revisión. */
  acceptedPrice?: number
}

export interface Review {
  id: string
  authorName: string
  rating: number
  comment: string
  createdAt: string
  verifiedBooking: boolean
  /** Prestador calificado cuando la experiencia reúne varias ofertas. */
  hostId?: string
  chargedAsPublished?: boolean
}

export interface PriceBreakdown {
  hostSharePct: number
  suppliesPct: number
  platformPct: number
}

export interface ImageCredit {
  author: string
  license: string
  url: string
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
  imageCredit?: ImageCredit
  includes: string[]
  itinerary: string[]
  availableDates: string[] // YYYY-MM-DD
  reviews: Review[]
  featured?: boolean
  createdAt: string
  /** Presente cuando es un servicio con varios prestadores para comparar. */
  offers?: ServiceOffer[]
  suggestedContribution?: { min: number; max: number }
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
  /** Valor pagado al reservar (10 % del precio). */
  deposit?: number
  /** Código que generó el prestador para alguien que llegó sin reserva. */
  walkIn?: boolean
}

export type ReportStatus = "abierto" | "confirmado" | "descartado"

export interface ProviderReport {
  id: string
  hostId: string
  /** Sin código se lee, pero no suma para pausar. */
  code?: string
  reporterId: string
  comment: string
  status: ReportStatus
  liaisonContext?: string
  providerReply?: string
  appealedAt?: string
  createdAt: string
}

export interface AuditEntry {
  id: string
  at: string
  actor: "Administración" | "Prestador" | "Enlace local"
  action: string
  hostId: string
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

