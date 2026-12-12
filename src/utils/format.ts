import type { Review } from "@/types/marketplace"

export function formatCOP(amount: number): string {
  return new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0,
  }).format(amount)
}

export function formatShortDate(isoDate: string): string {
  if (!isoDate) return ""
  const [year, month, day] = isoDate.split("-").map(Number)
  if (!year || !month || !day) return isoDate
  const date = new Date(year, month - 1, day)
  return new Intl.DateTimeFormat("es-CO", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date)
}

export function getAverageRating(reviews: Review[]): { avg: number; count: number } {
  if (reviews.length === 0) return { avg: 0, count: 0 }
  const sum = reviews.reduce((acc, item) => acc + item.rating, 0)
  return {
    avg: Number((sum / reviews.length).toFixed(1)),
    count: reviews.length,
  }
}

/** Código corto para dictar en voz alta, p. ej. K7-48. */
export function generateBookingCode(taken: string[]): string {
  const letters = "ABCDEFGHJKLMNPQRSTUVWXYZ"
  const digit = () => Math.floor(Math.random() * 10)
  let code = ""
  do {
    code = `${letters[Math.floor(Math.random() * letters.length)]}${digit()}-${digit()}${digit()}`
  } while (taken.includes(code))
  return code
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/)
  if (parts.length === 0) return "YL"
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
}

/** Fecha local YYYY-MM-DD; toISOString() adelanta un día en la noche de Colombia. */
export function toLocalISODate(date = new Date()): string {
  const pad = (value: number) => String(value).padStart(2, "0")
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}
