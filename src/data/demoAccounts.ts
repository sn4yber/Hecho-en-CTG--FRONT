import type { AccountProfile } from "@/types/accounts"

/** Seed data for the browser-only account demo. Replace through AccountRepository in production. */
export const DEMO_ACCOUNTS: AccountProfile[] = [
  {
    id: "demo-tourist-valentina",
    role: "turista",
    roles: ["turista"],
    fullName: "Valentina Rojas",
    email: "valentina.rojas@example.com",
    joinedAt: "2026-10-12",
    points: 240,
    avatarColor: "#1F7A3E",
    activity: [
      { id: "tourist-points-1", label: "Experiencia local completada", points: 120, createdAt: "2026-12-03" },
      { id: "tourist-points-2", label: "Reseña verificada publicada", points: 40, createdAt: "2026-11-28" },
      { id: "tourist-points-3", label: "Exploraste un nuevo barrio", points: 80, createdAt: "2026-11-18" },
    ],
  },
  {
    id: "demo-provider-martha",
    role: "prestador",
    roles: ["prestador"],
    fullName: "Martha Valdelamar",
    email: "martha.valdelamar@example.com",
    hostId: "host-martha",
    joinedAt: "2025-08-01",
    points: 500,
    avatarColor: "#C1272D",
    activity: [
      { id: "provider-points-1", label: "Experiencia local verificada", points: 250, createdAt: "2026-12-02" },
      { id: "provider-points-2", label: "Reserva atendida", points: 150, createdAt: "2026-11-27" },
      { id: "provider-points-3", label: "Precio y disponibilidad actualizados", points: 100, createdAt: "2026-11-20" },
    ],
  },
]
