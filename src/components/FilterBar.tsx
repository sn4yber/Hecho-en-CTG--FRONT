import { CATEGORIES, UPCOMING_DATES, ZONES } from "@/data/seedExperiences"
import type { Category, FilterState, SortOption, Zone } from "@/types/marketplace"
import { formatCOP, formatShortDate } from "@/utils/format"
import { SearchIcon } from "@/components/Icons"

interface FilterBarProps {
  filters: FilterState
  onFilterChange: (patch: Partial<FilterState>) => void
  onResetFilters: () => void
  zoneCounts: Record<string, number>
  categoryCounts: Record<string, number>
  totalCount: number
  filteredCount: number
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
  const hasActiveFilters =
    filters.query.trim() !== "" ||
    filters.zone !== "Todas" ||
    filters.category !== "Todas" ||
    filters.date !== "" ||
    filters.minGuests > 1 ||
    filters.maxPrice < 200000 ||
    filters.minRating > 0

  return (
    <div className="mb-8 space-y-4 rounded-[26px] border border-border bg-cal p-5 shadow-xs">
      {/* Top Search + Quick Controls */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <label htmlFor="catalog-search" className="sr-only">
            Buscar por actividad, barrio o anfitrión
          </label>
          <SearchIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-muted" />
          <input
            id="catalog-search"
            type="search"
            value={filters.query}
            onChange={(e) => onFilterChange({ query: e.target.value })}
            placeholder="Busca por barrio, actividad o anfitrión (ej. La Boquilla, canoa, Martha...)"
            className="w-full rounded-full border border-border bg-arena-soft py-2.5 pl-10 pr-4 text-sm text-tinta placeholder:text-tinta-muted/75 focus:border-rojo focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Número de viajeros"
            value={filters.minGuests}
            onChange={(e) => onFilterChange({ minGuests: Number(e.target.value) })}
            className="rounded-full border border-border bg-arena-soft px-3.5 py-2 text-xs font-semibold text-tinta tabular-nums"
          >
            <option value={1}>1+ viajero</option>
            <option value={2}>2+ viajeros</option>
            <option value={4}>4+ viajeros</option>
            <option value={6}>6+ viajeros</option>
          </select>

          <select
            aria-label="Fecha disponible"
            value={filters.date}
            onChange={(e) => onFilterChange({ date: e.target.value })}
            className="rounded-full border border-border bg-arena-soft px-3.5 py-2 text-xs font-semibold text-tinta"
          >
            <option value="">Cualquier fecha</option>
            {UPCOMING_DATES.map((date) => (
              <option key={date} value={date}>
                {formatShortDate(date)}
              </option>
            ))}
          </select>

          <select
            aria-label="Precio máximo"
            value={filters.maxPrice}
            onChange={(e) => onFilterChange({ maxPrice: Number(e.target.value) })}
            className="rounded-full border border-border bg-arena-soft px-3.5 py-2 text-xs font-semibold text-tinta tabular-nums"
          >
            <option value={200000}>Sin tope de precio</option>
            <option value={80000}>Hasta {formatCOP(80000)}</option>
            <option value={100000}>Hasta {formatCOP(100000)}</option>
            <option value={120000}>Hasta {formatCOP(120000)}</option>
            <option value={150000}>Hasta {formatCOP(150000)}</option>
          </select>

          <select
            aria-label="Calificación mínima"
            value={filters.minRating}
            onChange={(e) => onFilterChange({ minRating: Number(e.target.value) })}
            className="rounded-full border border-border bg-arena-soft px-3.5 py-2 text-xs font-semibold text-tinta tabular-nums"
          >
            <option value={0}>Todas las notas</option>
            <option value={4}>4.0+ ★</option>
            <option value={4.5}>4.5+ ★</option>
            <option value={4.8}>4.8+ ★</option>
          </select>

          <select
            aria-label="Ordenar por"
            value={filters.sortBy}
            onChange={(e) => onFilterChange({ sortBy: e.target.value as SortOption })}
            className="rounded-full border border-border bg-arena-soft px-3.5 py-2 text-xs font-semibold text-tinta"
          >
            <option value="recomendadas">Recomendadas</option>
            <option value="menor-precio">Menor precio</option>
            <option value="mejor-calificadas">Mejor calificadas</option>
            <option value="recientes">Más recientes</option>
          </select>
        </div>
      </div>

      {/* Zone Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar" role="group" aria-label="Filtrar por zona">
        <button
          type="button"
          onClick={() => onFilterChange({ zone: "Todas" })}
          aria-pressed={filters.zone === "Todas"}
          className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
            filters.zone === "Todas"
              ? "border-tinta bg-tinta text-cal"
              : "border-border bg-arena-soft text-tinta hover:border-tinta/40"
          }`}
        >
          Todas las zonas <span className="ml-1 opacity-75 tabular-nums">({totalCount})</span>
        </button>
        {ZONES.map((zone: Zone) => {
          const active = filters.zone === zone
          const count = zoneCounts[zone] ?? 0
          return (
            <button
              key={zone}
              type="button"
              onClick={() => onFilterChange({ zone: active ? "Todas" : zone })}
              aria-pressed={active}
              className={`shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? "border-rojo bg-rojo text-cal"
                  : "border-border bg-cal text-tinta hover:border-tinta/40 hover:bg-arena-soft"
              }`}
            >
              {zone} <span className="ml-1 opacity-75 tabular-nums">({count})</span>
            </button>
          )
        })}
      </div>

      {/* Category Pills + Reset */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar" role="group" aria-label="Filtrar por categoría">
          <button
            type="button"
            onClick={() => onFilterChange({ category: "Todas" })}
            aria-pressed={filters.category === "Todas"}
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
              filters.category === "Todas"
                ? "bg-amarillo text-tinta"
                : "bg-arena-soft text-tinta-muted hover:text-tinta"
            }`}
          >
            Todas las categorías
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
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? "bg-amarillo text-tinta"
                    : "bg-arena-soft text-tinta-muted hover:text-tinta"
                }`}
              >
                {category} <span className="tabular-nums opacity-75">({count})</span>
              </button>
            )
          })}
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="text-xs font-bold text-rojo underline-offset-2 hover:underline"
          >
            Limpiar filtros ({filteredCount})
          </button>
        )}
      </div>
    </div>
  )
}
