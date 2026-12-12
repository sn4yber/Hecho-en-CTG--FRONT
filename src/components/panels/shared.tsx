import { useId, useState, type KeyboardEvent, type ReactNode } from "react"

export interface TabSpec {
  id: string
  label: string
  /** Pendientes que merecen atención en esa pestaña. */
  badge?: number
  content: ReactNode
}

export function Tabs({ label, tabs }: { label: string; tabs: TabSpec[] }) {
  const [activeId, setActiveId] = useState(tabs[0].id)
  const prefix = useId()
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0]

  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0
    if (!step) return
    const next = tabs[(tabs.indexOf(active) + step + tabs.length) % tabs.length]
    setActiveId(next.id)
    document.getElementById(`${prefix}-${next.id}`)?.focus()
  }

  return (
    <div>
      <div className="ctg-tabs" role="tablist" aria-label={label} onKeyDown={handleKey}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={`${prefix}-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={tab === active}
            aria-controls={`${prefix}-panel`}
            tabIndex={tab === active ? 0 : -1}
            onClick={() => setActiveId(tab.id)}
            className="ctg-tab"
          >
            {tab.label}
            {Boolean(tab.badge) && (
              <span className="ml-2 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-rojo px-1 text-[11px] font-bold text-white tabular-nums">
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>
      <div id={`${prefix}-panel`} role="tabpanel" aria-labelledby={`${prefix}-${active.id}`} tabIndex={0} className="pt-5" key={active.id}>
        {active.content}
      </div>
    </div>
  )
}

export function Card({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-cal p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-lg font-bold text-tinta">{title}</h3>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  )
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl bg-arena-soft p-4 text-sm leading-relaxed text-tinta-muted">{children}</p>
}

const STATUS_TONE = {
  Activo: "bg-verde-soft text-verde",
  Pausado: "bg-rojo/10 text-rojo-hover",
  Congelado: "bg-arena-deep text-tinta",
} as const

export function StatusTag({ status }: { status: keyof typeof STATUS_TONE }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${STATUS_TONE[status]}`}>{status}</span>
}

/** Un texto corto que se envía una vez: contexto del enlace o réplica del prestador. */
export function TextReply({ label, button, onSend }: { label: string; button: string; onSend: (text: string) => void }) {
  const [text, setText] = useState("")
  const id = useId()
  return (
    <form
      className="mt-3"
      onSubmit={(event) => {
        event.preventDefault()
        onSend(text.trim())
      }}
    >
      <label htmlFor={id} className="ctg-label">{label}</label>
      <textarea id={id} rows={2} value={text} onChange={(event) => setText(event.target.value)} className="ctg-input" />
      <button type="submit" disabled={!text.trim()} className="ctg-btn ctg-btn--quiet mt-2">{button}</button>
    </form>
  )
}
