import { useEffect, useState, type FormEvent } from "react"
import { CATEGORIES, UPCOMING_DATES, ZONES } from "@/data/seedExperiences"
import type { NewHostAndExperiencePayload } from "@/hooks/useMarketplaceStore"
import type { Category, Experience, HostProfile, Zone } from "@/types/marketplace"
import { formatCOP } from "@/utils/format"
import { CheckCircleIcon, CloseIcon, ShieldCheckIcon } from "@/components/Icons"

interface HostOnboardingModalProps {
  open: boolean
  providerName: string
  providerEmail: string
  onClose: () => void
  onPublish: (payload: NewHostAndExperiencePayload) => { host: HostProfile; experience: Experience }
  onViewPublished: (experience: Experience) => void
}

const IMAGE_PRESETS = [
  {
    label: "Manglar y canoa",
    url: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Cocina tradicional",
    url: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Mar y playa",
    url: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=900&q=80",
  },
  {
    label: "Música y cultura",
    url: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=900&q=80",
  },
]

export function HostOnboardingModal({
  open,
  providerName,
  providerEmail,
  onClose,
  onPublish,
  onViewPublished,
}: HostOnboardingModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1)

  // Step 1: Host Profile & Formalization
  const [name, setName] = useState("")
  const [accountEmail, setAccountEmail] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [role, setRole] = useState("")
  const [zone, setZone] = useState<Zone>("La Boquilla")
  const [yearsActive, setYearsActive] = useState<number>(3)
  const [phone, setPhone] = useState("")
  const [rntOrFormalId, setRntOrFormalId] = useState("")
  const [bio, setBio] = useState("")
  const [checkIdentity, setCheckIdentity] = useState(true)
  const [checkFairPrice, setCheckFairPrice] = useState(true)
  const [checkSafePoint, setCheckSafePoint] = useState(true)

  // Step 2: Experience Details
  const [title, setTitle] = useState("")
  const [subtitle, setSubtitle] = useState("")
  const [category, setCategory] = useState<Category>("Cultura y Música")
  const [pricePerPerson, setPricePerPerson] = useState<number>(85000)
  const [durationHours, setDurationHours] = useState<number>(2.5)
  const [maxGuests, setMaxGuests] = useState<number>(8)
  const [meetingPoint, setMeetingPoint] = useState("")
  const [includesText, setIncludesText] = useState(
    "Guía anfitrión del barrio\nHidratación natural\nMateriales de la actividad"
  )
  const [itineraryText, setItineraryText] = useState(
    "Bienvenida en punto de encuentro acordado\nDesarrollo práctico de la experiencia en el barrio\nCierre con conversación local y recomendaciones"
  )
  const [imageUrl, setImageUrl] = useState(IMAGE_PRESETS[0].url)

  const [error, setError] = useState("")
  const [publishedExp, setPublishedExp] = useState<Experience | null>(null)

  useEffect(() => {
    if (!open) return
    setName(providerName)
    setAccountEmail(providerEmail)
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [open, onClose, providerName, providerEmail])

  if (!open) return null

  const resetForm = () => {
    setStep(1)
    setName(providerName)
    setAccountEmail(providerEmail)
    setBusinessName("")
    setRole("")
    setZone("La Boquilla")
    setYearsActive(3)
    setPhone("")
    setRntOrFormalId("")
    setBio("")
    setTitle("")
    setSubtitle("")
    setCategory("Cultura y Música")
    setPricePerPerson(85000)
    setDurationHours(2.5)
    setMaxGuests(8)
    setMeetingPoint("")
    setError("")
    setPublishedExp(null)
  }

  const handleClose = () => {
    resetForm()
    onClose()
  }

  const handleNextStep = (e: FormEvent) => {
    e.preventDefault()
    if (!providerName.trim() || !providerEmail.trim() || !businessName.trim() || !role.trim()) {
      setError("Completa tu emprendimiento y oficio local.")
      return
    }
    if (!rntOrFormalId.trim()) {
      setError("Ingresa tu número RNT o registro formal (ej. RNT-CTG-10294).")
      return
    }
    if (!checkIdentity || !checkFairPrice || !checkSafePoint) {
      setError("Debes aceptar los 3 compromisos del Sello Local para continuar.")
      return
    }
    setError("")
    setStep(2)
  }

  const handlePublishSubmit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !subtitle.trim() || !meetingPoint.trim()) {
      setError("Completa el título, descripción corta y punto de encuentro.")
      return
    }
    if (pricePerPerson < 20000) {
      setError("Ingresa un precio justo por persona válido (mínimo $20.000 COP).")
      return
    }

    const includes = includesText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)
    const itinerary = itineraryText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean)

    const { experience } = onPublish({
      accountEmail: providerEmail.trim().toLowerCase(),
      host: {
        name: providerName.trim(),
        businessName: businessName.trim(),
        role: role.trim(),
        zone,
        yearsActive,
        phone: phone.trim() || "+57 300 000 0000",
        rntOrFormalId: rntOrFormalId.trim().toUpperCase(),
        bio:
          bio.trim() ||
          `Anfitrión formal de ${zone} comprometido con el turismo cercano y a precio justo.`,
      },
      experience: {
        title: title.trim(),
        subtitle: subtitle.trim(),
        zone,
        category,
        pricePerPerson,
        hostSharePct: 85,
        durationHours,
        maxGuests,
        meetingPoint: meetingPoint.trim(),
        imageUrl: imageUrl.trim() || IMAGE_PRESETS[0].url,
        imageAlt: `${title.trim()} en ${zone}`,
        includes: includes.length > 0 ? includes : ["Guía local verificado"],
        itinerary: itinerary.length > 0 ? itinerary : ["Encuentro y recorrido guiado"],
        availableDates: UPCOMING_DATES.slice(0, 4),
      },
    })

    setError("")
    setPublishedExp(experience)
    setStep(3)
  }

  const hostNet = Math.round(pricePerPerson * 0.85)

  return (
    <div
      className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-tinta/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="host-modal-title"
      onClick={handleClose}
    >
      <div
        className="my-4 w-full max-w-2xl overflow-hidden rounded-3xl border border-border bg-cal shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border bg-arena-soft px-6 py-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-rojo">
              Portal de Prestadores Locales · yosoyctg
            </p>
            <h2 id="host-modal-title" className="mt-0.5 font-display text-xl font-extrabold text-tinta sm:text-2xl">
              {step === 1 && "Paso 1: Regístrate y obtén el sello"}
              {step === 2 && "Paso 2: Publica tu experiencia"}
              {step === 3 && "¡Tu experiencia ya está en el mapa!"}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Cerrar registro de prestador"
            className="rounded-full p-1.5 text-tinta-muted hover:bg-cal hover:text-tinta"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Stepper Indicator */}
        <div className="grid grid-cols-3 border-b border-border bg-cal text-center text-xs font-semibold">
          <div className={`py-2.5 ${step >= 1 ? "border-b-2 border-rojo text-rojo" : "text-tinta-muted"}`}>
            1. Formalización
          </div>
          <div className={`py-2.5 ${step >= 2 ? "border-b-2 border-amarillo text-amarillo-ink" : "text-tinta-muted"}`}>
            2. Experiencia y tarifa
          </div>
          <div className={`py-2.5 ${step === 3 ? "border-b-2 border-verde text-verde" : "text-tinta-muted"}`}>
            3. Visible y Justo
          </div>
        </div>

        {/* Step 1 Form */}
        {step === 1 && (
          <form onSubmit={handleNextStep} className="space-y-4 p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2 flex items-center gap-3 rounded-2xl border border-border bg-arena-soft p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-verde font-display text-sm font-extrabold text-white">{providerName.slice(0, 1).toUpperCase()}</span>
                <span className="min-w-0"><span className="block text-[10px] font-extrabold uppercase tracking-[.14em] text-verde">Cuenta identificada</span><span className="block truncate text-sm font-bold text-tinta">{providerName}</span><span className="block truncate text-xs text-tinta-muted">{providerEmail}</span></span>
              </div>

              <div>
                <label htmlFor="host-business" className="block text-xs font-semibold text-tinta">
                  Nombre de tu emprendimiento *
                </label>
                <input
                  id="host-business"
                  type="text"
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Ej. Sabores de La Boquilla"
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3.5 py-2 text-sm text-tinta"
                />
              </div>

              <div>
                <label htmlFor="host-role" className="block text-xs font-semibold text-tinta">
                  Oficio o rol local *
                </label>
                <input
                  id="host-role"
                  type="text"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="Ej. Guía nativo, cocinera, lanchero"
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3.5 py-2 text-sm text-tinta"
                />
              </div>

              <div>
                <label htmlFor="host-zone" className="block text-xs font-semibold text-tinta">
                  Barrio o zona principal *
                </label>
                <select
                  id="host-zone"
                  value={zone}
                  onChange={(e) => setZone(e.target.value as Zone)}
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3 py-2 text-sm text-tinta"
                >
                  {ZONES.map((z) => (
                    <option key={z} value={z}>
                      {z}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="host-rnt" className="block text-xs font-semibold text-tinta">
                  RNT o registro de formalización *
                </label>
                <input
                  id="host-rnt"
                  type="text"
                  value={rntOrFormalId}
                  onChange={(e) => setRntOrFormalId(e.target.value)}
                  placeholder="Ej. RNT-CTG-45012"
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3.5 py-2 text-sm text-tinta"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="host-years" className="block text-xs font-semibold text-tinta">
                    Años de oficio
                  </label>
                  <input
                    id="host-years"
                    type="number"
                    min={1}
                    max={60}
                    value={yearsActive}
                    onChange={(e) => setYearsActive(Number(e.target.value))}
                    className="mt-1 w-full rounded-xl border border-border bg-cal px-3 py-2 text-sm text-tinta tabular-nums"
                  />
                </div>
                <div>
                  <label htmlFor="host-phone" className="block text-xs font-semibold text-tinta">
                    WhatsApp / Tel.
                  </label>
                  <input
                    id="host-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="310 000 0000"
                    className="mt-1 w-full rounded-xl border border-border bg-cal px-3 py-2 text-sm text-tinta"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="host-bio" className="block text-xs font-semibold text-tinta">
                Cuéntale al viajero quién eres y qué hace único a tu barrio
              </label>
              <textarea
                id="host-bio"
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Ej. Llevo 8 años navegando la ciénaga con turistas y enseñando pesca responsable..."
                className="mt-1 w-full rounded-xl border border-border bg-cal px-3.5 py-2 text-sm text-tinta"
              />
            </div>

            {/* Formalization Checklist */}
            <fieldset className="space-y-2 rounded-2xl border border-border bg-arena-soft p-4">
              <legend className="px-1 text-xs font-bold uppercase tracking-wider text-tinta">
                Checklist Capa 1 · Formalización
              </legend>
              <label className="flex items-start gap-2.5 text-xs text-tinta">
                <input
                  type="checkbox"
                  checked={checkIdentity}
                  onChange={(e) => setCheckIdentity(e.target.checked)}
                  className="mt-0.5 accent-rojo"
                />
                <span>Acredito identidad verificable y registro formal o asociación comunitaria activa.</span>
              </label>
              <label className="flex items-start gap-2.5 text-xs text-tinta">
                <input
                  type="checkbox"
                  checked={checkFairPrice}
                  onChange={(e) => setCheckFairPrice(e.target.checked)}
                  className="mt-0.5 accent-rojo"
                />
                <span>Publico tarifa fija en pesos colombianos sin cobros sorpresa ni regateos.</span>
              </label>
              <label className="flex items-start gap-2.5 text-xs text-tinta">
                <input
                  type="checkbox"
                  checked={checkSafePoint}
                  onChange={(e) => setCheckSafePoint(e.target.checked)}
                  className="mt-0.5 accent-rojo"
                />
                <span>Defino un punto de encuentro claro y seguro en mi barrio o el Gran Malecón del Mar.</span>
              </label>
            </fieldset>

            {error && (
              <p role="alert" className="rounded-lg bg-rojo/10 px-3 py-2 text-xs font-medium text-rojo">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={handleClose}
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-tinta hover:bg-arena-soft"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="rounded-full bg-rojo px-6 py-2 text-sm font-semibold text-cal hover:bg-rojo-hover"
              >
                Continuar a mi experiencia →
              </button>
            </div>
          </form>
        )}

        {/* Step 2 Form */}
        {step === 2 && (
          <form onSubmit={handlePublishSubmit} className="space-y-4 p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="exp-title" className="block text-xs font-semibold text-tinta">
                  Título de la experiencia *
                </label>
                <input
                  id="exp-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ej. Taller de bullerengue y merienda caribeña en La Boquilla"
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3.5 py-2 text-sm text-tinta"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="exp-subtitle" className="block text-xs font-semibold text-tinta">
                  Resumen corto (1 frase) *
                </label>
                <input
                  id="exp-subtitle"
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="Ej. Vive la música afrocaribeña en patio familiar con cantadoras locales."
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3.5 py-2 text-sm text-tinta"
                />
              </div>

              <div>
                <label htmlFor="exp-category" className="block text-xs font-semibold text-tinta">
                  Categoría *
                </label>
                <select
                  id="exp-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as Category)}
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3 py-2 text-sm text-tinta"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="exp-price" className="block text-xs font-semibold text-tinta">
                  Precio por persona (COP) *
                </label>
                <input
                  id="exp-price"
                  type="number"
                  step={1000}
                  min={20000}
                  value={pricePerPerson}
                  onChange={(e) => setPricePerPerson(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3.5 py-2 text-sm text-tinta tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="exp-duration" className="block text-xs font-semibold text-tinta">
                  Duración (horas)
                </label>
                <input
                  id="exp-duration"
                  type="number"
                  step={0.5}
                  min={1}
                  max={10}
                  value={durationHours}
                  onChange={(e) => setDurationHours(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3.5 py-2 text-sm text-tinta tabular-nums"
                />
              </div>

              <div>
                <label htmlFor="exp-guests" className="block text-xs font-semibold text-tinta">
                  Cupo máximo por salida
                </label>
                <input
                  id="exp-guests"
                  type="number"
                  min={1}
                  max={25}
                  value={maxGuests}
                  onChange={(e) => setMaxGuests(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3.5 py-2 text-sm text-tinta tabular-nums"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="exp-meeting" className="block text-xs font-semibold text-tinta">
                  Punto de encuentro exacto en {zone} *
                </label>
                <input
                  id="exp-meeting"
                  type="text"
                  value={meetingPoint}
                  onChange={(e) => setMeetingPoint(e.target.value)}
                  placeholder={`Ej. Parque principal de ${zone}, frente al parador`}
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3.5 py-2 text-sm text-tinta"
                />
              </div>
            </div>

            {/* Live Fair Price Preview */}
            <div className="rounded-xl border border-verde/30 bg-verde-soft p-3.5 text-xs">
              <p className="font-bold text-verde">
                Vista previa de precio justo: recibes {formatCOP(hostNet)} directos por persona (85%)
              </p>
              <p className="mt-0.5 text-tinta-muted">
                El 9% cubre insumos locales y el 6% sostiene la plataforma y verificación.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="exp-includes" className="block text-xs font-semibold text-tinta">
                  ¿Qué incluye? (una línea por ítem)
                </label>
                <textarea
                  id="exp-includes"
                  rows={3}
                  value={includesText}
                  onChange={(e) => setIncludesText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3 py-2 text-xs text-tinta"
                />
              </div>

              <div>
                <label htmlFor="exp-itinerary" className="block text-xs font-semibold text-tinta">
                  Itinerario (una línea por paso)
                </label>
                <textarea
                  id="exp-itinerary"
                  rows={3}
                  value={itineraryText}
                  onChange={(e) => setItineraryText(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border bg-cal px-3 py-2 text-xs text-tinta"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-tinta">Fotografía de portada</span>
              <div className="mt-1.5 flex flex-wrap gap-2">
                {IMAGE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setImageUrl(preset.url)}
                    className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
                      imageUrl === preset.url
                        ? "border-tinta bg-tinta text-cal"
                        : "border-border bg-arena-soft text-tinta hover:border-tinta/40"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p role="alert" className="rounded-lg bg-rojo/10 px-3 py-2 text-xs font-medium text-rojo">
                {error}
              </p>
            )}

            <div className="flex justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="rounded-full border border-border px-4 py-2 text-sm font-semibold text-tinta hover:bg-arena-soft"
              >
                ← Volver
              </button>
              <button
                type="submit"
                className="rounded-full bg-verde px-6 py-2 text-sm font-semibold text-cal hover:bg-verde/90"
              >
                Publicar con Sello Local
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Confirmation */}
        {step === 3 && publishedExp && (
          <div className="space-y-5 p-6 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-verde-soft text-verde">
              <ShieldCheckIcon className="h-8 w-8" />
            </div>

            <div>
              <h3 className="font-display text-2xl font-extrabold text-tinta">
                ¡Felicidades, {name}!
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-tinta-muted">
                Tu perfil y tu experiencia <strong className="text-tinta">"{publishedExp.title}"</strong> ya aparecen en{" "}
                <strong className="text-tinta">{publishedExp.zone}</strong> para que viajeros te encuentren y reserven.
              </p>
            </div>

            <div className="mx-auto flex max-w-sm flex-wrap justify-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-rojo px-3 py-1 text-xs font-semibold text-cal">
                <CheckCircleIcon className="h-3.5 w-3.5" /> Capa 1 · Formal
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amarillo px-3 py-1 text-xs font-semibold text-tinta">
                <CheckCircleIcon className="h-3.5 w-3.5" /> Capa 2 · Visible
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-verde px-3 py-1 text-xs font-semibold text-cal">
                <CheckCircleIcon className="h-3.5 w-3.5" /> Capa 3 · Justo
              </span>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  const created = publishedExp
                  handleClose()
                  onViewPublished(created)
                }}
                className="rounded-full bg-tinta px-6 py-2.5 text-sm font-semibold text-cal hover:bg-tinta/90"
              >
                Ver mi experiencia publicada
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="rounded-full border border-border px-5 py-2.5 text-sm font-semibold text-tinta hover:bg-arena-soft"
              >
                Ir al catálogo
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

