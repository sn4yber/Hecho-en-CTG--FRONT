import { useEffect, useRef, useState } from "react"
import { CATEGORIES, UPCOMING_DATES, ZONES } from "@/data/seedExperiences"
import type { Category, FilterState, SortOption, Zone } from "@/types/marketplace"
import { formatCOP, formatShortDate } from "@/utils/format"
import {
  CalendarIcon,
  CloseIcon,
  MapPinIcon,
  SearchIcon,
  StarIcon,
  UsersIcon,
} from "@/components/Icons"

interface FilterBarProps {
  filters: FilterState
  onFilterChange: (patch: Partial<FilterState>) => void
  onResetFilters: () => void
  zoneCounts: Record<string, number>
  categoryCounts: Record<string, number>
  totalCount: number
  filteredCount: number
}

type ActivePanel = "where" | "when" | "who" | "more" | null

const WEEKDAYS = ["Do", "Lu", "Ma", "Mi", "Ju", "Vi", "Sá"]
const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
]

function formatIso(year: number, month: number, day: number) {
  return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
}

function CalendarMonth({
  year,
  month,
  selectedDate,
  availableDatesSet,
  onSelectDate,
}: {
  year: number
  month: number
  selectedDate: string
  availableDatesSet: Set<string>
  onSelectDate: (iso: string) => void
}) {
  const totalDays = new Date(year, month + 1, 0).getDate()
  const firstDay = new Date(year, month, 1).getDay()
  const blanks = Array.from({ length: firstDay }, (_, i) => i)
  const days = Array.from({ length: totalDays }, (_, i) => i + 1)

  return (
    <div className="min-w-[230px] flex-1">
      <div className="mb-2.5 text-center font-display text-xs font-bold text-tinta">
        {MONTH_NAMES[month]} {year}
      </div>
      <div className="mb-1 grid grid-cols-7 text-center">
        {WEEKDAYS.map((d) => (
          <span key={d} className="py-0.5 text-[10px] font-semibold text-tinta-muted">
            {d}
          </span>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {blanks.map((b) => (
          <div key={`b-${b}`} className="h-8" />
        ))}
        {days.map((day) => {
          const iso = formatIso(year, month, day)
          const isPast = iso < "2026-12-11"
          const isSelected = selectedDate === iso
          const hasSessions = availableDatesSet.has(iso)
          return (
            <div key={day} className="flex flex-col items-center">
              <button
                type="button"
                disabled={isPast}
                onClick={() => onSelectDate(isSelected ? "" : iso)}
                className={`relative flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold tabular-nums transition ${
                  isSelected
                    ? "bg-tinta font-bold text-cal shadow-xs"
                    : isPast
                    ? "cursor-not-allowed text-tinta-muted/30"
                    : hasSessions
                    ? "bg-arena-soft font-bold text-tinta hover:bg-amarillo/30"
                    : "text-tinta hover:bg-arena-soft"
                }`}
              >
                {day}
                {hasSessions && !isSelected && (
                  <span
                    className="absolute bottom-1 h-1 w-1 rounded-full bg-verde"
                    aria-hidden="true"
                  />
                )}
              </button>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export function FilterBar({
  filters,
  onFilterChange,
  onResetFilters,
  zoneCounts,
  categoryCounts,
  totalCount,
  filteredCount,
}: FilterBarProps) {
  const [activePanel, setActivePanel] = useState<ActivePanel>(null)
  const [adults, setAdults] = useState<number>(Math.max(1, filters.minGuests))
  const [childrenCount, setChildrenCount] = useState<number>(0)
  const [viewDate, setViewDate] = useState(() => new Date(2026, 11, 1)) // Dic 2026
  const containerRef = useRef<HTMLDivElement>(null)

  const availableDatesSet = new Set(UPCOMING_DATES)

  useEffect(() => {
    const total = adults + childrenCount
    if (total !== filters.minGuests) {
      onFilterChange({ minGuests: total })
    }
  }, [adults, childrenCount])

  useEffect(() => {
    if (filters.minGuests === 1 && adults + childrenCount !== 1) {
      setAdults(1)
      setChildrenCount(0)
    }
  }, [filters.minGuests])

  useEffect(() => {
    if (!activePanel) return
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setActivePanel(null)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePanel(null)
    }
    document.addEventListener("mousedown", handleClickOutside)
    document.addEventListener("touchstart", handleClickOutside)
    document.addEventListener("keydown", handleEscape)
    return () => {
      document.removeEventListener("mousedown", handleClickOutside)
      document.removeEventListener("touchstart", handleClickOutside)
      document.removeEventListener("keydown", handleEscape)
    }
  }, [activePanel])

  const togglePanel = (panel: ActivePanel) => {
    setActivePanel((prev) => (prev === panel ? null : panel))
  }

  const hasMoreFilters =
    filters.maxPrice < 200000 || filters.minRating > 0 || filters.sortBy !== "recomendadas"

  const hasAnyFilter =
    filters.query.trim() !== "" ||
    filters.zone !== "Todas" ||
    filters.category !== "Todas" ||
    filters.date !== "" ||
    filters.minGuests > 1 ||
    hasMoreFilters

  const whereSummary =
    filters.query.trim() && filters.zone !== "Todas"
      ? `${filters.zone} · "${filters.query.trim()}"`
      : filters.query.trim()
      ? `"${filters.query.trim()}"`
      : filters.zone !== "Todas"
      ? filters.zone
      : "Barrio o actividad"

  const whenSummary = filters.date ? formatShortDate(filters.date) : "Cualquier fecha"
  const whoSummary =
    filters.minGuests > 1 ? `${filters.minGuests} viajeros` : "1+ viajero"

  const m1Year = viewDate.getFullYear()
  const m1Month = viewDate.getMonth()
  const m2Date = new Date(m1Year, m1Month + 1, 1)
  const canPrev = viewDate > new Date(2026, 11, 1)

  return (
    <div ref={containerRef} className="relative mb-9 space-y-5">
      {/* ═══ Segmented Pill Search Engine (Emauus-inspired) ═══ */}
      <div className="relative mx-auto max-w-5xl">
        <div className="flex flex-col items-stretch gap-1 rounded-3xl border border-border bg-cal p-2 shadow-[0_18px_44px_-18px_rgba(42,27,20,0.22)] md:flex-row md:items-center md:rounded-full">
          {/* Segment 1: Dónde / Qué */}
          <button
            type="button"
            onClick={() => togglePanel("where")}
            aria-expanded={activePanel === "where"}
            className={`flex flex-[1.35] items-center gap-3 rounded-2xl px-4 py-2.5 text-left transition md:rounded-full ${
              activePanel === "where"
                ? "bg-arena-soft ring-2 ring-tinta"
                : "hover:bg-arena-soft"
            }`}
          >
            <MapPinIcon className="h-4 w-4 shrink-0 text-rojo" />
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-tinta-muted">
                Dónde o qué
              </span>
              <span className="block truncate text-[13px] font-bold text-tinta">
                {whereSummary}
              </span>
            </div>
          </button>

          <span className="hidden h-7 w-px bg-border md:block" aria-hidden="true" />

          {/* Segment 2: Cuándo */}
          <button
            type="button"
            onClick={() => togglePanel("when")}
            aria-expanded={activePanel === "when"}
            className={`flex flex-1 items-center gap-3 rounded-2xl px-4 py-2.5 text-left transition md:rounded-full ${
              activePanel === "when"
                ? "bg-arena-soft ring-2 ring-tinta"
                : "hover:bg-arena-soft"
            }`}
          >
            <CalendarIcon className="h-4 w-4 shrink-0 text-rojo" />
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-tinta-muted">
                Cuándo
              </span>
              <span className="block truncate text-[13px] font-bold text-tinta">
                {whenSummary}
              </span>
            </div>
          </button>

          <span className="hidden h-7 w-px bg-border md:block" aria-hidden="true" />

          {/* Segment 3: Viajeros */}
          <button
            type="button"
            onClick={() => togglePanel("who")}
            aria-expanded={activePanel === "who"}
            className={`flex flex-[0.9] items-center gap-3 rounded-2xl px-4 py-2.5 text-left transition md:rounded-full ${
              activePanel === "who"
                ? "bg-arena-soft ring-2 ring-tinta"
                : "hover:bg-arena-soft"
            }`}
          >
            <UsersIcon className="h-4 w-4 shrink-0 text-rojo" />
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-tinta-muted">
                Viajeros
              </span>
              <span className="block truncate text-[13px] font-bold text-tinta tabular-nums">
                {whoSummary}
              </span>
            </div>
          </button>

          <span className="hidden h-7 w-px bg-border md:block" aria-hidden="true" />

          {/* Segment 4: Presupuesto y orden */}
          <button
            type="button"
            onClick={() => togglePanel("more")}
            aria-expanded={activePanel === "more"}
            className={`flex flex-[0.95] items-center justify-between gap-2 rounded-2xl px-4 py-2.5 text-left transition md:rounded-full ${
              activePanel === "more"
                ? "bg-arena-soft ring-2 ring-tinta"
                : "hover:bg-arena-soft"
            }`}
          >
            <div className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.1em] text-tinta-muted">
                Filtros
              </span>
              <span className="block truncate text-[13px] font-bold text-tinta tabular-nums">
                {filters.maxPrice < 200000
                  ? `Hasta ${formatCOP(filters.maxPrice)}`
                  : filters.minRating > 0
                  ? `${filters.minRating}+ ★`
                  : "Precio y nota"}
              </span>
            </div>
            {hasMoreFilters && (
              <span className="h-2 w-2 shrink-0 rounded-full bg-rojo" aria-hidden="true" />
            )}
          </button>

          {/* Search CTA */}
          <button
            type="button"
            onClick={() => setActivePanel(null)}
            className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-rojo px-6 text-xs font-bold text-cal shadow-sm transition hover:bg-rojo-hover active:scale-95 md:rounded-full"
          >
            <SearchIcon className="h-4 w-4" />
            <span className="tabular-nums">Ver ({filteredCount})</span>
          </button>
        </div>

        {/* ── POPOVER 1: DÓNDE O QUÉ (Keyword + Zonas con conteo) ── */}
        {activePanel === "where" && (
          <div className="absolute left-0 top-[calc(100%+10px)] z-30 w-full max-w-xl rounded-3xl border border-border bg-cal p-5 shadow-2xl animate-[dialog-pop_180ms_cubic-bezier(0.16,1,0.3,1)_both]">
            <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
              <span className="font-display text-sm font-bold text-tinta">
                Busca por barrio, actividad o anfitrión
              </span>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                aria-label="Cerrar panel de búsqueda"
                className="grid h-7 w-7 place-items-center rounded-full text-tinta-muted hover:bg-arena-soft hover:text-tinta"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="relative">
              <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-muted" />
              <input
                type="search"
                autoFocus
                value={filters.query}
                onChange={(e) => onFilterChange({ query: e.target.value })}
                placeholder="Ej. La Boquilla, canoa, Martha, tambor..."
                className="w-full rounded-2xl border border-border bg-arena-soft py-2.5 pl-10 pr-4 text-sm text-tinta placeholder:text-tinta-muted/70 focus:border-rojo focus:outline-none"
              />
            </div>

            <div className="mt-4">
              <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-tinta-muted">
                Zonas en Cartagena
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onFilterChange({ zone: "Todas" })}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                    filters.zone === "Todas"
                      ? "border-tinta bg-tinta text-cal"
                      : "border-border bg-arena-soft text-tinta hover:border-tinta/40"
                  }`}
                >
                  Todas las zonas <span className="opacity-75 tabular-nums">({totalCount})</span>
                </button>
                {ZONES.map((zone: Zone) => {
                  const active = filters.zone === zone
                  const count = zoneCounts[zone] ?? 0
                  return (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => onFilterChange({ zone: active ? "Todas" : zone })}
                      className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "border-rojo bg-rojo text-cal"
                          : "border-border bg-cal text-tinta hover:border-tinta/40 hover:bg-arena-soft"
                      }`}
                    >
                      {zone} <span className="opacity-75 tabular-nums">({count})</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <button
                type="button"
                onClick={() => onFilterChange({ query: "", zone: "Todas" })}
                className="text-xs font-semibold text-tinta-muted underline hover:text-tinta"
              >
                Limpiar búsqueda
              </button>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                className="rounded-full bg-tinta px-4 py-1.5 text-xs font-bold text-cal"
              >
                Listo
              </button>
            </div>
          </div>
        )}

        {/* ── POPOVER 2: CUÁNDO (Calendario interactivo) ── */}
        {activePanel === "when" && (
          <div className="absolute left-1/2 top-[calc(100%+10px)] z-30 w-[min(580px,calc(100vw-32px))] -translate-x-1/2 rounded-3xl border border-border bg-cal p-5 shadow-2xl animate-[dialog-pop_180ms_cubic-bezier(0.16,1,0.3,1)_both]">
            <div className="mb-3 flex items-center justify-between border-b border-border pb-3">
              <div>
                <span className="font-display text-sm font-bold text-tinta">
                  {filters.date ? formatShortDate(filters.date) : "Elige una fecha disponible"}
                </span>
                <p className="text-[11px] text-tinta-muted">
                  Los puntos verdes indican salidas confirmadas con prestadores locales.
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    canPrev &&
                    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1))
                  }
                  disabled={!canPrev}
                  aria-label="Mes anterior"
                  className="grid h-7 w-7 place-items-center rounded-full text-sm font-bold hover:bg-arena-soft disabled:opacity-25"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1))
                  }
                  aria-label="Mes siguiente"
                  className="grid h-7 w-7 place-items-center rounded-full text-sm font-bold hover:bg-arena-soft"
                >
                  ›
                </button>
                <button
                  type="button"
                  onClick={() => setActivePanel(null)}
                  aria-label="Cerrar calendario"
                  className="ml-1 grid h-7 w-7 place-items-center rounded-full text-tinta-muted hover:bg-arena-soft hover:text-tinta"
                >
                  <CloseIcon className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-5 md:flex-row">
              <CalendarMonth
                year={m1Year}
                month={m1Month}
                selectedDate={filters.date}
                availableDatesSet={availableDatesSet}
                onSelectDate={(iso) => onFilterChange({ date: iso })}
              />
              <div className="hidden w-px bg-border md:block" />
              <div className="hidden flex-1 md:flex">
                <CalendarMonth
                  year={m2Date.getFullYear()}
                  month={m2Date.getMonth()}
                  selectedDate={filters.date}
                  availableDatesSet={availableDatesSet}
                  onSelectDate={(iso) => onFilterChange({ date: iso })}
                />
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <button
                type="button"
                onClick={() => onFilterChange({ date: "" })}
                className="text-xs font-semibold text-tinta-muted underline hover:text-tinta"
              >
                Cualquier fecha
              </button>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                className="rounded-full bg-tinta px-4 py-1.5 text-xs font-bold text-cal"
              >
                Listo
              </button>
            </div>
          </div>
        )}

        {/* ── POPOVER 3: QUIÉNES (Stepper de viajeros) ── */}
        {activePanel === "who" && (
          <div className="absolute right-0 top-[calc(100%+10px)] z-30 w-full max-w-xs rounded-3xl border border-border bg-cal p-5 shadow-2xl animate-[dialog-pop_180ms_cubic-bezier(0.16,1,0.3,1)_both] md:right-48">
            <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
              <span className="font-display text-sm font-bold text-tinta">¿Cuántos viajan?</span>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                aria-label="Cerrar selector de viajeros"
                className="grid h-7 w-7 place-items-center rounded-full text-tinta-muted hover:bg-arena-soft hover:text-tinta"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-xs font-bold text-tinta">Adultos</span>
                  <span className="text-[11px] text-tinta-muted">Desde 13 años</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={adults <= 1}
                    onClick={() => setAdults(Math.max(1, adults - 1))}
                    aria-label="Restar adulto"
                    className="grid h-7 w-7 place-items-center rounded-full border border-border text-xs font-bold text-tinta hover:border-tinta disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="w-4 text-center text-xs font-bold tabular-nums">{adults}</span>
                  <button
                    type="button"
                    disabled={adults + childrenCount >= 12}
                    onClick={() => setAdults(Math.min(12 - childrenCount, adults + 1))}
                    aria-label="Sumar adulto"
                    className="grid h-7 w-7 place-items-center rounded-full border border-border text-xs font-bold text-tinta hover:border-tinta disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <span className="block text-xs font-bold text-tinta">Niños</span>
                  <span className="text-[11px] text-tinta-muted">0 – 12 años</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={childrenCount <= 0}
                    onClick={() => setChildrenCount(Math.max(0, childrenCount - 1))}
                    aria-label="Restar niño"
                    className="grid h-7 w-7 place-items-center rounded-full border border-border text-xs font-bold text-tinta hover:border-tinta disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="w-4 text-center text-xs font-bold tabular-nums">
                    {childrenCount}
                  </span>
                  <button
                    type="button"
                    disabled={adults + childrenCount >= 12}
                    onClick={() => setChildrenCount(Math.min(12 - adults, childrenCount + 1))}
                    aria-label="Sumar niño"
                    className="grid h-7 w-7 place-items-center rounded-full border border-border text-xs font-bold text-tinta hover:border-tinta disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
              <button
                type="button"
                onClick={() => {
                  setAdults(1)
                  setChildrenCount(0)
                }}
                className="text-xs font-semibold text-tinta-muted underline hover:text-tinta"
              >
                Restablecer
              </button>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                className="rounded-full bg-tinta px-4 py-1.5 text-xs font-bold text-cal"
              >
                Listo
              </button>
            </div>
          </div>
        )}

        {/* ── POPOVER 4: PRESUPUESTO, CALIFICACIÓN Y ORDEN ── */}
        {activePanel === "more" && (
          <div className="absolute right-0 top-[calc(100%+10px)] z-30 w-full max-w-md rounded-3xl border border-border bg-cal p-5 shadow-2xl animate-[dialog-pop_180ms_cubic-bezier(0.16,1,0.3,1)_both]">
            <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
              <span className="font-display text-sm font-bold text-tinta">
                Precio justo, calificación y orden
              </span>
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                aria-label="Cerrar filtros avanzados"
                className="grid h-7 w-7 place-items-center rounded-full text-tinta-muted hover:bg-arena-soft hover:text-tinta"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-tinta-muted">
                  Tope por persona
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[200000, 80000, 100000, 120000, 150000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onFilterChange({ maxPrice: val })}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition ${
                        filters.maxPrice === val
                          ? "border-tinta bg-tinta text-cal"
                          : "border-border bg-arena-soft text-tinta hover:border-tinta/40"
                      }`}
                    >
                      {val === 200000 ? "Sin tope" : `Hasta ${formatCOP(val)}`}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-tinta-muted">
                  Calificación mínima
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[0, 4, 4.5, 4.8].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onFilterChange({ minRating: val })}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold tabular-nums transition ${
                        filters.minRating === val
                          ? "border-tinta bg-tinta text-cal"
                          : "border-border bg-arena-soft text-tinta hover:border-tinta/40"
                      }`}
                    >
                      {val === 0 ? (
                        "Todas las notas"
                      ) : (
                        <>
                          <StarIcon filled className="h-3 w-3 text-amarillo" />
                          {val}+
                        </>
                      )}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-[11px] font-bold uppercase tracking-[0.1em] text-tinta-muted">
                  Ordenar por
                </span>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(
                    [
                      ["recomendadas", "Recomendadas"],
                      ["menor-precio", "Menor precio"],
                      ["mejor-calificadas", "Mejor calificadas"],
                      ["recientes", "Más recientes"],
                    ] as [SortOption, string][]
                  ).map(([val, label]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => onFilterChange({ sortBy: val })}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                        filters.sortBy === val
                          ? "border-rojo bg-rojo text-cal"
                          : "border-border bg-arena-soft text-tinta hover:border-tinta/40"
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-end border-t border-border pt-3">
              <button
                type="button"
                onClick={() => setActivePanel(null)}
                className="rounded-full bg-tinta px-4 py-1.5 text-xs font-bold text-cal"
              >
                Aplicar
              </button>
            </div>
          </div>
        )}
      </div>

      {/* ═══ Quick Category & Zone Strip ═══ */}
      <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
        <div
          className="flex w-full items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar sm:w-auto"
          role="group"
          aria-label="Filtrar por categoría"
        >
          <button
            type="button"
            onClick={() => onFilterChange({ category: "Todas" })}
            aria-pressed={filters.category === "Todas"}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              filters.category === "Todas"
                ? "bg-amarillo text-tinta shadow-xs"
                : "bg-arena-soft text-tinta-muted hover:text-tinta"
            }`}
          >
            Todas ({totalCount})
          </button>
          {CATEGORIES.map((category: Category) => {
            const active = filters.category === category
            const count = categoryCounts[category] ?? 0
            return (
              <button
                key={category}
                type="button"
                onClick={() => onFilterChange({ category: active ? "Todas" : category })}
                aria-pressed={active}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-amarillo text-tinta shadow-xs"
                    : "bg-arena-soft text-tinta-muted hover:text-tinta"
                }`}
              >
                {category} <span className="tabular-nums opacity-75">({count})</span>
              </button>
            )
          })}
        </div>

        {hasAnyFilter && (
          <button
            type="button"
            onClick={onResetFilters}
            className="shrink-0 text-xs font-bold text-rojo underline-offset-2 hover:underline"
          >
            Limpiar todos los filtros ({filteredCount})
          </button>
        )}
      </div>
    </div>
  )
}
