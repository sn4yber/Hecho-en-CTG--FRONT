import { useEffect, useRef, useState, type FormEvent } from "react"
import type { HostProfile } from "@/types/marketplace"
import { CloseIcon } from "@/components/Icons"

interface ReportModalProps {
  host: HostProfile
  /** Código de una reserva propia con este prestador, si existe. */
  defaultCode: string
  isValidCode: (code: string) => boolean
  onClose: () => void
  onSubmit: (report: { comment: string; code?: string }) => void
}

export function ReportModal({ host, defaultCode, isValidCode, onClose, onSubmit }: ReportModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [comment, setComment] = useState("")
  const [code, setCode] = useState(defaultCode)
  const [error, setError] = useState("")
  const [sent, setSent] = useState(false)

  useEffect(() => dialogRef.current?.showModal(), [])

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    const typed = code.trim().toUpperCase()
    if (!comment.trim()) return setError("Cuéntanos qué pasó para poder revisarlo.")
    if (typed && !isValidCode(typed)) {
      return setError("Ese código no corresponde a una reserva tuya con este prestador. Corrígelo o deja el campo vacío.")
    }
    onSubmit({ comment: comment.trim(), code: typed || undefined })
    setSent(true)
  }

  return (
    <dialog ref={dialogRef} className="ctg-dialog ctg-dialog--form" aria-labelledby="report-title" onClose={onClose}>
      {sent ? (
        <div role="status" className="rounded-[28px] border border-border bg-cal p-6 text-tinta">
          <h2 id="report-title" className="font-display text-2xl font-bold">Reporte enviado</h2>
          <p className="mt-2 text-sm text-tinta-muted">La administración lo revisará.</p>
          <button type="button" autoFocus onClick={() => dialogRef.current?.close()} className="ctg-btn ctg-btn--quiet mt-5">
            Cerrar
          </button>
        </div>
      ) : (
      <form onSubmit={handleSubmit} className="space-y-4 rounded-[28px] border border-border bg-cal p-6 text-tinta">
        <div className="flex items-start justify-between gap-4">
          <h2 id="report-title" className="font-display text-2xl font-bold">Reportar a {host.name}</h2>
          <button type="button" onClick={() => dialogRef.current?.close()} aria-label="Cerrar reporte" className="ctg-icon-btn">
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
        <div>
          <label htmlFor="report-comment" className="ctg-label">¿Qué pasó?</label>
          <textarea
            id="report-comment"
            rows={4}
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            className="ctg-input"
          />
        </div>
        <div>
          <label htmlFor="report-code" className="ctg-label">Código de tu reserva (opcional)</label>
          <input
            id="report-code"
            value={code}
            onChange={(event) => setCode(event.target.value)}
            placeholder="K7-48"
            autoCapitalize="characters"
            autoComplete="off"
            aria-describedby="report-code-help"
            className="ctg-input uppercase tabular-nums"
          />
          <p id="report-code-help" className="mt-1.5 text-xs text-tinta-muted">
            Una pausa necesita dos reportes con código de personas distintas.
          </p>
        </div>
        {error && <p role="alert" className="ctg-error">{error}</p>}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <a href="tel:123" className="text-sm font-bold text-rojo underline underline-offset-4">Emergencia: llamar al 123</a>
          <button type="submit" className="ctg-btn ctg-btn--primary">Enviar reporte</button>
        </div>
      </form>
      )}
    </dialog>
  )
}
