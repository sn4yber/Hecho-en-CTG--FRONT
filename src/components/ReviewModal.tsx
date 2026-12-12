import { useEffect, useState, type FormEvent } from "react"
import type { Booking, Experience } from "@/types/marketplace"
import { CloseIcon, StarIcon } from "@/components/Icons"

interface ReviewModalProps {
  experience: Experience | null
  booking?: Booking
  defaultAuthorName?: string
  authorNameLocked?: boolean
  onClose: () => void
  onSubmitReview: (
    experienceId: string,
    data: { authorName: string; rating: number; comment: string; chargedAsPublished?: boolean },
    bookingId?: string
  ) => void
}

const RATING_LABELS: Record<number, string> = {
  1: "Por mejorar",
  2: "Regular",
  3: "Buena",
  4: "Muy buena",
  5: "Excelente, tal como se prometió",
}

export function ReviewModal({
  experience,
  booking,
  defaultAuthorName = "",
  authorNameLocked = false,
  onClose,
  onSubmitReview,
}: ReviewModalProps) {
  const [rating, setRating] = useState<number>(5)
  const [authorName, setAuthorName] = useState<string>(defaultAuthorName)
  const [comment, setComment] = useState<string>("")
  const [charged, setCharged] = useState<boolean | null>(null)
  const [error, setError] = useState<string>("")

  useEffect(() => {
    setRating(5)
    setAuthorName(defaultAuthorName)
    setComment("")
    setCharged(null)
    setError("")
  }, [experience?.id, booking?.id, defaultAuthorName])

  useEffect(() => {
    if (!experience) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [experience, onClose])

  if (!experience) return null

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!authorName.trim()) {
      setError("Escribe tu nombre para publicar la reseña.")
      return
    }
    if (charged === null) {
      setError("Responde si te cobraron lo publicado.")
      return
    }
    onSubmitReview(experience.id, { authorName, rating, comment, chargedAsPublished: charged }, booking?.id)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-tinta/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-border bg-cal p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-verde">
              Capa 3 · Reputación real
            </p>
            <h2 id="review-modal-title" className="mt-1 font-display text-2xl font-bold text-tinta">
              Califica tu experiencia
            </h2>
            <p className="mt-0.5 text-sm text-tinta-muted">
              {experience.title}
              {booking && ` · ${booking.hostName} · Código ${booking.code}`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana de calificación"
            className="rounded-full p-1.5 text-tinta-muted hover:bg-arena-soft hover:text-tinta"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <fieldset>
            <legend className="text-sm font-semibold text-tinta">¿Te cobraron lo publicado?</legend>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[true, false].map((value) => (
                <label
                  key={String(value)}
                  className="ctg-btn ctg-btn--quiet cursor-pointer has-checked:border-tinta has-checked:bg-tinta has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-rojo"
                >
                  <input
                    type="radio"
                    name="charged-as-published"
                    checked={charged === value}
                    onChange={() => setCharged(value)}
                    className="sr-only"
                  />
                  {value ? "Sí" : "No"}
                </label>
              ))}
            </div>
            {charged === false && (
              <p className="mt-2 text-xs text-tinta-muted">Tu respuesta también se envía como reporte con código.</p>
            )}
          </fieldset>

          {/* Star Selector */}
          <div>
            <span className="block text-sm font-semibold text-tinta">Tu puntuación</span>
            <div className="mt-2 flex items-center gap-2" role="group" aria-label="Seleccionar de 1 a 5 estrellas">
              {[1, 2, 3, 4, 5].map((value) => {
                const active = value <= rating
                return (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setRating(value)}
                    aria-label={`${value} ${value === 1 ? "estrella" : "estrellas"}`}
                    aria-pressed={rating === value}
                    className="rounded-lg p-1.5 transition hover:scale-105 hover:bg-arena-soft"
                  >
                    <StarIcon
                      filled={active}
                      className={`h-7 w-7 ${active ? "text-amarillo" : "text-border"}`}
                    />
                  </button>
                )
              })}
              <span className="ml-2 text-xs font-medium text-tinta-muted">
                {RATING_LABELS[rating]}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="review-author" className="block text-sm font-semibold text-tinta">
              {authorNameLocked ? "Perfil identificado" : "Tu nombre"}
            </label>
            <input
              id="review-author"
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              readOnly={authorNameLocked}
              placeholder={authorNameLocked ? undefined : "Ej. Laura Mendoza"}
              className="mt-1.5 w-full rounded-xl border border-border bg-cal px-3.5 py-2.5 text-sm text-tinta placeholder:text-tinta-muted/60"
            />
          </div>

          <div>
            <label htmlFor="review-comment" className="block text-sm font-semibold text-tinta">
              Comentario (opcional)
            </label>
            <textarea
              id="review-comment"
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Cuenta qué tal estuvo el recorrido, la puntualidad y la transparencia del precio..."
              className="mt-1.5 w-full rounded-xl border border-border bg-cal px-3.5 py-2.5 text-sm text-tinta placeholder:text-tinta-muted/60"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-lg bg-rojo/10 px-3 py-2 text-xs font-medium text-rojo">
              {error}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
            <a href="tel:123" className="mr-auto text-sm font-bold text-rojo underline underline-offset-4">
              Emergencia: llamar al 123
            </a>
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-tinta hover:bg-arena-soft"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-full bg-verde px-5 py-2 text-sm font-semibold text-cal transition hover:bg-verde/90"
            >
              Enviar
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

