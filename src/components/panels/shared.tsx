import { createContext, useContext, useId, useState, type KeyboardEvent, type ReactNode } from "react"

export interface TabSpec {
  id: string
  label: string
  /** Pendientes que merecen atención en esa pestaña. */
  badge?: number
  content: ReactNode
}

/** Lo que rodea a las pestañas: quién soy (arriba), salir (abajo) y avisos sobre el contenido. */
export const DashChrome = createContext<{ identity: ReactNode; footer: ReactNode; notice?: ReactNode }>({
  identity: null,
  footer: null,
})

/** Navegación del espacio de cada rol: barra lateral en escritorio, fila de botones en móvil. */
export function Tabs({ label, tabs, notice }: { label: string; tabs: TabSpec[]; notice?: ReactNode }) {
  const chrome = useContext(DashChrome)
  const [activeId, setActiveId] = useState(tabs[0].id)
  const prefix = useId()
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs[0]

  const handleKey = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = /^Arrow(Right|Down)$/.test(event.key) ? 1 : /^Arrow(Left|Up)$/.test(event.key) ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = tabs[(tabs.indexOf(active) + step + tabs.length) % tabs.length]
    setActiveId(next.id)
    document.getElementById(`${prefix}-${next.id}`)?.focus()
  }

  return (
    <div className="ctg-dash">
      <aside className="ctg-dash-rail">
        {chrome.identity}
        <div className="ctg-dash-nav" role="tablist" aria-label={label} onKeyDown={handleKey}>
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
            >
              {tab.label}
              {Boolean(tab.badge) && <span>{tab.badge}</span>}
            </button>
          ))}
        </div>
        {chrome.footer}
      </aside>
      <div id={`${prefix}-panel`} role="tabpanel" aria-labelledby={`${prefix}-${active.id}`} tabIndex={0} className="ctg-dash-main">
        {chrome.notice}
        {notice}
        <div key={active.id} className="ctg-panel-enter">{active.content}</div>
      </div>
    </div>
  )
}

export function Card({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="min-w-0">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl font-extrabold tracking-tight text-tinta">{title}</h3>
        {action}
      </div>
      <div className="mt-3">{children}</div>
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
