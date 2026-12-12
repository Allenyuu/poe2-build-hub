import { useEffect, useRef, useState } from 'react'
import type { Dispatch, SetStateAction } from 'react'

/** 與 localStorage 同步的 state（JSON 序列化） */
export function usePersistentState<T>(key: string, initial: T | (() => T)): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw !== null) return JSON.parse(raw) as T
    } catch {
      /* ignore corrupted value */
    }
    return typeof initial === 'function' ? (initial as () => T)() : initial
  })

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state))
    } catch {
      /* storage full or disabled */
    }
  }, [key, state])

  return [state, setState]
}

export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia(query).matches : false,
  )
  useEffect(() => {
    const mql = window.matchMedia(query)
    const onChange = () => setMatches(mql.matches)
    onChange()
    mql.addEventListener('change', onChange)
    return () => mql.removeEventListener('change', onChange)
  }, [query])
  return matches
}

export const FOCUS_EVENT = 'poe2-focus'

/** 搜尋結果點擊後會廣播目標 id，讓頁面展開對應的手風琴／切換子分頁 */
export function useFocusEvent(handler: (id: string) => void): void {
  const ref = useRef(handler)
  useEffect(() => {
    ref.current = handler
  })
  useEffect(() => {
    const fn = (e: Event) => ref.current((e as CustomEvent<string>).detail)
    window.addEventListener(FOCUS_EVENT, fn)
    return () => window.removeEventListener(FOCUS_EVENT, fn)
  }, [])
}
