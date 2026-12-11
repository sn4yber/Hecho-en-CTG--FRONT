import { useEffect, useLayoutEffect, useRef, useState } from "react"

export function springStep(
  x: number,
  v: number,
  target: number,
  dt: number,
  k = 170,
  c = 24
): [number, number] {
  const nv = v + ((target - x) * k - v * c) * dt
  return [x + nv * dt, nv]
}

export function loopOffset(i: number, pos: number, n: number) {
  return ((((i - pos) % n) + n + n / 2) % n) - n / 2
}

export function cardPose(d: number, gap1: number, gap2: number) {
  const a = Math.abs(d)
  const s = d < 0 ? -1 : 1
  const x = s * (gap1 * Math.min(a, 1) + gap2 * Math.max(a - 1, 0))
  const scale = 1 - 0.14 * Math.min(a, 1) - 0.11 * Math.min(Math.max(a - 1, 0), 1.5)
  const rotate = s * (15 * Math.min(a, 1) + 5 * Math.min(Math.max(a - 1, 0), 1.5))
  const z = -a * 10
  const opacity = a <= 2.05 ? 1 : Math.max(0, 1 - (a - 2.05) / 0.35)
  return { x, scale, rotate, z, opacity }
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)")
    const f = () => setReduced(m.matches)
    f()
    m.addEventListener("change", f)
    return () => m.removeEventListener("change", f)
  }, [])
  return reduced
}

export function useInView(ref: { current: Element | null }, margin = "0px 0px -12% 0px") {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || seen) return
    if (!("IntersectionObserver" in window)) return setSeen(true)
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setSeen(true)
          io.disconnect()
        }
      },
      { rootMargin: margin, threshold: 0.2 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin, seen])
  return seen
}

export const Arrow = ({ dir = 1 }: { dir?: number }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={dir < 0 ? { transform: "scaleX(-1)" } : undefined}
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
)

const STRIP = "01234567890123456789".split("").map((c, i) => <span key={i}>{c}</span>)

export function Roll({ value, on, delay = 0 }: { value: string; on: boolean; delay?: number }) {
  let k = 0
  return (
    <span className="hj-roll" aria-label={value} role="text">
      {value.split("").map((ch, i) => {
        if (!/\d/.test(ch)) return <span key={i} aria-hidden="true">{ch}</span>
        const at = k++
        return (
          <span key={i} className="hj-col" aria-hidden="true">
            <span
              className="hj-strip"
              style={{
                transform: "translateY(" + (on ? -(10 + +ch) : 0) + "em)",
                transitionDelay: delay + at * 110 + "ms",
              }}
            >
              {STRIP}
            </span>
          </span>
        )
      })}
    </span>
  )
}

export function MorphPhrase({ phrases, reduced }: { phrases: string[]; reduced: boolean }) {
  const [i, setI] = useState(0)
  const [prev, setPrev] = useState(-1)
  const [widths, setWidths] = useState([] as number[])
  const wrap = useRef<HTMLSpanElement | null>(null)
  const measure = useRef<HTMLSpanElement | null>(null)

  useLayoutEffect(() => {
    const m = measure.current
    if (!m) return
    const read = () =>
      setWidths(Array.from(m.children).map((c) => (c as HTMLElement).getBoundingClientRect().width))
    read()
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts
    fonts?.ready.then(read)
    window.addEventListener("resize", read)
    return () => window.removeEventListener("resize", read)
  }, [phrases])

  useEffect(() => {
    if (reduced || phrases.length < 2) return
    let visible = true
    const io = new IntersectionObserver((es) => (visible = es[0]?.isIntersecting ?? true))
    if (wrap.current) io.observe(wrap.current)
    const t = window.setInterval(() => {
      if (!visible || document.hidden) return
      setI((c) => {
        setPrev(c)
        return (c + 1) % phrases.length
      })
    }, 3400)
    return () => {
      window.clearInterval(t)
      io.disconnect()
    }
  }, [reduced, phrases.length])

  const letters = (s: string, out: boolean) =>
    s.split("").map((ch, k) => (
      <span key={k} className="hj-ch" style={{ animationDelay: (out ? k * 14 : 120 + k * 32) + "ms" }}>
        {ch}
      </span>
    ))

  return (
    <span
      className="hj-morph hj-serif"
      ref={wrap}
      style={widths[i] ? { width: widths[i] } : undefined}
      aria-live="off"
    >
      <span className="hj-measure" ref={measure} aria-hidden="true">
        {phrases.map((p) => (
          <span key={p}>{p}</span>
        ))}
      </span>
      {prev >= 0 && prev !== i && (
        <span key={"o" + prev + "-" + i} data-out="" aria-hidden="true">
          {letters(phrases[prev], true)}
        </span>
      )}
      <span key={"i" + i} data-in={prev >= 0 ? "" : undefined}>
        {prev >= 0 ? letters(phrases[i], false) : phrases[i]}
      </span>
    </span>
  )
}

