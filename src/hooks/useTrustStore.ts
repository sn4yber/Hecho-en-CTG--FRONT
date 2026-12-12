import { useCallback } from "react"
import type { AuditEntry, HostProfile, ProviderReport, ServiceOffer } from "@/types/marketplace"
import { toLocalISODate } from "@/utils/format"
import { readFromStorage, usePersistentState } from "@/utils/storage"

const KEYS = { reports: "yosoyctg_reports_v1", audit: "yosoyctg_audit_v1" } as const

interface TrustStoreDeps {
  updateHost: (hostId: string, patch: Partial<HostProfile>) => void
  updateOffer: (experienceId: string, hostId: string, patch: Partial<ServiceOffer>) => void
}

/** Reportes, pausas y apelaciones. Cada decisión deja una línea en el registro auditable. */
export function useTrustStore({ updateHost, updateOffer }: TrustStoreDeps) {
  const [reports, setReports] = usePersistentState<ProviderReport[]>(KEYS.reports, () => readFromStorage(KEYS.reports, []))
  const [audit, setAudit] = usePersistentState<AuditEntry[]>(KEYS.audit, () => readFromStorage(KEYS.audit, []))

  const log = useCallback((actor: AuditEntry["actor"], hostId: string, action: string) => {
    setAudit((prev) => [
      { id: `audit-${Date.now()}-${prev.length}`, at: new Date().toISOString(), actor, hostId, action },
      ...prev,
    ])
  }, [])

  const patchReports = useCallback(
    (match: (report: ProviderReport) => boolean, patch: Partial<ProviderReport>) =>
      setReports((prev) => prev.map((report) => (match(report) ? { ...report, ...patch } : report))),
    []
  )

  const submitReport = useCallback(
    (report: Pick<ProviderReport, "hostId" | "code" | "reporterId" | "comment">) =>
      setReports((prev) => [
        { ...report, id: `rep-${Date.now()}`, status: "abierto", createdAt: toLocalISODate() },
        ...prev,
      ]),
    []
  )

  const confirmPause = useCallback((hostId: string) => {
    patchReports((r) => r.hostId === hostId && r.status === "abierto", { status: "confirmado" })
    updateHost(hostId, { paused: true })
    log("Administración", hostId, "Confirmó la pausa")
  }, [log, patchReports, updateHost])

  const discardReports = useCallback((hostId: string) => {
    patchReports((r) => r.hostId === hostId && r.status === "abierto", { status: "descartado" })
    log("Administración", hostId, "Descartó los reportes")
  }, [log, patchReports])

  const addContext = useCallback((report: ProviderReport, text: string) => {
    patchReports((r) => r.id === report.id, { liaisonContext: text })
    log("Enlace local", report.hostId, "Aportó contexto a un reporte")
  }, [log, patchReports])

  const reply = useCallback((report: ProviderReport, text: string) => {
    patchReports((r) => r.id === report.id, { providerReply: text })
    log("Prestador", report.hostId, "Respondió un reporte")
  }, [log, patchReports])

  const appeal = useCallback((hostId: string) => {
    patchReports((r) => r.hostId === hostId && r.status === "confirmado", { appealedAt: toLocalISODate() })
    log("Prestador", hostId, "Apeló la pausa")
  }, [log, patchReports])

  const resolveAppeal = useCallback((hostId: string, lift: boolean) => {
    patchReports((r) => r.hostId === hostId && Boolean(r.appealedAt), {
      appealedAt: undefined,
      ...(lift ? { status: "descartado" as const } : {}),
    })
    if (lift) updateHost(hostId, { paused: false })
    log("Administración", hostId, lift ? "Aceptó la apelación y levantó la pausa" : "Mantuvo la pausa tras la apelación")
  }, [log, patchReports, updateHost])

  const acceptPrice = useCallback((experienceId: string, hostId: string, price: number) => {
    updateOffer(experienceId, hostId, { acceptedPrice: price })
    log("Administración", hostId, "Aceptó el precio en revisión")
  }, [log, updateOffer])

  return { reports, audit, submitReport, confirmPause, discardReports, addContext, reply, appeal, resolveAppeal, acceptPrice }
}

export type TrustStore = ReturnType<typeof useTrustStore>
