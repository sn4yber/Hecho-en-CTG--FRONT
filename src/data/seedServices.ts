import type { Category, Experience, HostProfile, ImageCredit, ProviderLevel, Zone } from "@/types/marketplace"
import { CARTAGENA_IMAGES } from "@/data/cartagenaImages"

/**
 * Sección 3 del documento de fronting (12/12/2026): 32 prestadores en 11 servicios.
 * Los precios son los del equipo; nombres, niveles y calificaciones son de ejemplo.
 */
type Row = [name: string, level: ProviderLevel, price: number | null, rating: number]

interface ServiceSeed {
  id: string
  title: string
  zone: Zone
  category: Category
  includes: string
  imageUrl: string
  imageAlt: string
  imageCredit?: ImageCredit
  rows: Row[]
  suggestedContribution?: { min: number; max: number }
}

export const VOICE_SERVICE_ID = "srv-voz-del-barrio"
export const liaisonName = (zone: Zone) => `Enlace local de ${zone}`

const SERVICES: ServiceSeed[] = [
  {
    id: "srv-masajes-bocagrande",
    title: "Masajes en playa (30 min)",
    zone: "Bocagrande",
    category: "Playa y Descanso",
    includes: "Masaje de 30 minutos",
    imageUrl: CARTAGENA_IMAGES.tierraBombaBeach,
    imageAlt: "Playa de arena y vegetación caribeña en Cartagena",
    rows: [
      ["Masajes A", "Reconocido", 40000, 4.3],
      ["Masajes B", "Confiable", 50000, 4.8],
      ["Masajes C", "Capacitado", 60000, 4.5],
      ["Masajes D", "Reconocido", 80000, 4.0],
    ],
  },
  {
    id: "srv-carpas-boquilla",
    title: "Carpa completa",
    zone: "La Boquilla",
    category: "Playa y Descanso",
    includes: "Parasol, 2 sillas y mesa",
    imageUrl: CARTAGENA_IMAGES.boquillaBeach,
    imageAlt: "Carpas de playa instaladas junto al mar en Cartagena",
    rows: [
      ["Carpas A", "Capacitado", 45000, 4.4],
      ["Carpas B", "Confiable", 50000, 4.7],
      ["Carpas C", "Formalizado", 50000, 4.9],
    ],
  },
  {
    id: "srv-almuerzo-boquilla",
    title: "Almuerzo típico",
    zone: "La Boquilla",
    category: "Gastronomía",
    includes: "Un almuerzo típico",
    imageUrl: CARTAGENA_IMAGES.cartagenaFood,
    imageAlt: "Arroz de mariscos, preparación tradicional del Caribe cartagenero",
    rows: [
      ["Cocina A", "Reconocido", 40000, 4.2],
      ["Cocina B", "Capacitado", 45000, 4.5],
      ["Cocina C", "Confiable", 50000, 4.8],
    ],
  },
  {
    id: "srv-lancha-baru",
    title: "Lancha ida y vuelta a la isla",
    zone: "Barú",
    category: "Mar y Náutica",
    includes: "Lancha de ida y vuelta",
    imageUrl: "/experiences/lancha.webp",
    imageAlt: "Lancha frente a Playa Blanca, en Barú",
    imageCredit: { author: "David Shankbone", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:021_Our_Playa_Blanca_boat.JPG" },
    rows: [
      ["Lancha A", "Capacitado", 70000, 4.3],
      ["Lancha B", "Confiable", 90000, 4.6],
      ["Lancha C", "Formalizado", 120000, 4.9],
    ],
  },
  {
    id: "srv-coche-centro",
    title: "Paseo en coche (30 min)",
    zone: "Centro",
    category: "Cultura y Música",
    includes: "Paseo de 30 minutos",
    imageUrl: "/experiences/coche.webp",
    imageAlt: "Coche de paseo en el centro amurallado de noche",
    imageCredit: { author: "Sergiodbotero", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Noches_ciudad_amurallada_2.JPG" },
    rows: [
      ["Coche A", "Capacitado", 80000, 4.4],
      ["Coche B", "Formalizado", 90000, 4.8],
      ["Coche C", "Confiable", 100000, 4.6],
    ],
  },
  {
    id: "srv-recorrido-centro",
    title: "Recorrido guiado grupal",
    zone: "Centro",
    category: "Cultura y Música",
    includes: "Recorrido guiado en grupo",
    imageUrl: CARTAGENA_IMAGES.cartagenaStreet,
    imageAlt: "Calle y fachadas tradicionales de Cartagena de Indias",
    rows: [
      ["Guía A", "Capacitado", 80000, 4.5],
      ["Guía B", "Confiable", 120000, 4.8],
      ["Guía C", "Capacitado", 150000, 4.4],
    ],
  },
  {
    id: "srv-alojamiento-getsemani",
    title: "Alojamiento por noche",
    zone: "Getsemaní",
    category: "Alojamiento",
    includes: "Una noche de alojamiento",
    imageUrl: "/experiences/alojamiento.webp",
    imageAlt: "Casas coloniales en una calle de Getsemaní",
    imageCredit: { author: "Joe Ross from Lansing, Michigan", license: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Getsemani_Street_Scene,_Cartagena,_Colombia_(24585540985).jpg" },
    rows: [
      ["Apartamento A", "Formalizado", 200000, 4.6],
      ["Apartamento B", "Formalizado", 300000, 4.9],
      ["Apartamento C", "Confiable", 380000, 4.7],
    ],
  },
  {
    id: "srv-scooter-tierrabomba",
    title: "Alquiler de scooter (30 min)",
    zone: "Tierra Bomba",
    category: "Playa y Descanso",
    includes: "Scooter por 30 minutos",
    imageUrl: "/experiences/scooter.webp",
    imageAlt: "Persona en moto por una playa",
    imageCredit: { author: "Artem Beliaikin from Moscow, Russia", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:Young_woman_driving_a_scooter_at_the_beach_with_black_sand._Bali_island._(45564641431).jpg" },
    rows: [
      ["Scooter A", "Reconocido", 15000, 4.2],
      ["Scooter B", "Capacitado", 20000, 4.5],
      ["Scooter C", "Capacitado", 25000, 4.4],
    ],
  },
  {
    id: "srv-trenzas-crespo",
    title: "Trenzado de cabello (peinado medio)",
    zone: "Crespo",
    category: "Arte y Oficios",
    includes: "Trenzado de un peinado medio",
    imageUrl: CARTAGENA_IMAGES.cartagenaBraids,
    imageAlt: "Mujer afrocaribeña luce trenzas largas con cuentas decorativas",
    rows: [
      ["Trenzas A", "Reconocido", 30000, 4.3],
      ["Trenzas B", "Capacitado", 50000, 4.6],
      ["Trenzas C", "Confiable", 60000, 4.8],
    ],
  },
  {
    id: "srv-artesanias-sandiego",
    title: "Artesanías (sombrero o manilla)",
    zone: "San Diego",
    category: "Arte y Oficios",
    includes: "Un sombrero o una manilla",
    imageUrl: CARTAGENA_IMAGES.handmadeCraft,
    imageAlt: "Pieza artesanal tejida a mano con fibras naturales de Bolívar",
    rows: [
      ["Artesanías A", "Reconocido", 10000, 4.2],
      ["Artesanías B", "Capacitado", 20000, 4.5],
      ["Artesanías C", "Capacitado", 25000, 4.6],
    ],
  },
  {
    id: VOICE_SERVICE_ID,
    title: "Voz del barrio: relato del barrio",
    zone: "San Diego",
    category: "Cultura y Música",
    includes: "Relato del barrio",
    imageUrl: "/experiences/voz-del-barrio.webp",
    imageAlt: "Calle de barrio en Cartagena",
    imageCredit: { author: "Joe Ross from Lansing, Michigan", license: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Getsemani_Street,_Cartagena,_Colombia_(24502732261).jpg" },
    rows: [["Voz del barrio A", "Reconocido", null, 4.7]],
    suggestedContribution: { min: 5000, max: 15000 },
  },
]

const AVATAR_COLORS = ["#1F7A3E", "#C1272D", "#5A4000", "#2A1B14"]

const hostId = (name: string) =>
  `host-${name.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, "-")}`

export const SERVICE_HOSTS: HostProfile[] = SERVICES.flatMap((service) =>
  service.rows.map(([name, level], index): HostProfile => ({
    id: hostId(name),
    name,
    businessName: name,
    role: service.title,
    zone: service.zone,
    yearsActive: 0,
    memberSince: "2026",
    bio: "",
    phone: "",
    rntOrFormalId: "",
    layers: level === "Formalizado" ? ["formal", "visible"] : ["visible"],
    avatarColor: AVATAR_COLORS[index % AVATAR_COLORS.length],
    level,
    presentedBy: liaisonName(service.zone),
    acceptsTip: true,
  }))
).map((host, index) => ({ ...host, shortCode: `YSC-${String(index + 1).padStart(3, "0")}` }))

export function createServiceExperiences(availableDates: string[]): Experience[] {
  return SERVICES.map((service) => {
    const prices = service.rows.flatMap(([, , price]) => price ?? [])
    return {
      id: service.id,
      title: service.title,
      subtitle: "",
      zone: service.zone,
      category: service.category,
      hostId: hostId(service.rows[0][0]),
      pricePerPerson: prices.length ? Math.min(...prices) : service.suggestedContribution?.min ?? 0,
      priceBreakdown: { hostSharePct: 0, suppliesPct: 0, platformPct: 0 },
      durationHours: 0,
      maxGuests: 12,
      meetingPoint: "",
      imageUrl: service.imageUrl,
      imageAlt: service.imageAlt,
      imageCredit: service.imageCredit,
      includes: [service.includes],
      itinerary: [],
      availableDates,
      reviews: [],
      createdAt: "2026-12-12",
      suggestedContribution: service.suggestedContribution,
      offers: service.rows.map(([name, , price, baseRating]) => ({
        hostId: hostId(name),
        price,
        baseRating,
        includes: service.includes,
      })),
    }
  })
}
