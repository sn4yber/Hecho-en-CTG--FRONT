import { useEffect, useState } from "react"

export function readFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

/** Estado que sobrevive a la recarga en este navegador. */
export function usePersistentState<T>(key: string, initial: () => T) {
  const [value, setValue] = useState<T>(initial)
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Sin almacenamiento, la demo sigue funcionando en memoria.
    }
  }, [key, value])
  return [value, setValue] as const
}
