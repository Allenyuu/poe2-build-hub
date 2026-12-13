import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { AlertTriangle, Check, Info, X } from 'lucide-react'
import { cx } from '../lib/styles'

export type ToastKind = 'ok' | 'info' | 'warn'

export interface ToastAction {
  label: string
  onClick: () => void
}

export interface ToastOptions {
  action?: ToastAction
  durationMs?: number
}

export interface ToastMessage {
  id: string
  kind: ToastKind
  text: string
  action?: ToastAction
}

interface ToastContextValue {
  pushToast: (text: string, kind?: ToastKind, options?: ToastOptions) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export const TOAST_EVENT = 'poe2:toast'

export function emitGlobalToast(text: string, kind: ToastKind = 'ok') {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent<{ text: string; kind: ToastKind }>(TOAST_EVENT, { detail: { text, kind } }))
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastMessage[]>([])

  const dismiss = useCallback((id: string) => {
    setItems((prev) => prev.filter((x) => x.id !== id))
  }, [])

  const pushToast = useCallback(
    (text: string, kind: ToastKind = 'ok', options?: ToastOptions) => {
      const clean = text.trim()
      if (!clean) return
      const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
      const duration = options?.durationMs ?? (options?.action ? 5200 : 2600)
      setItems((prev) => [...prev.slice(-2), { id, kind, text: clean, action: options?.action }])
      window.setTimeout(() => {
        setItems((prev) => prev.filter((x) => x.id !== id))
      }, duration)
    },
    [],
  )

  useEffect(() => {
    const onEvt = (e: Event) => {
      const detail = (e as CustomEvent<{ text: string; kind?: ToastKind }>).detail
      if (detail?.text) pushToast(detail.text, detail.kind ?? 'ok')
    }
    window.addEventListener(TOAST_EVENT, onEvt)
    return () => window.removeEventListener(TOAST_EVENT, onEvt)
  }, [pushToast])

  const value = useMemo<ToastContextValue>(() => ({ pushToast }), [pushToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* 右下角輕量懸浮 Toast（固定定位，絕不撐破或抖動版面） */}
      {items.length > 0 && (
        <div
          aria-live="polite"
          className="pointer-events-none fixed bottom-4 right-4 z-[70] flex max-w-[min(90vw,380px)] flex-col gap-1.5"
        >
          {items.map((item) => (
            <div
              key={item.id}
              className={cx(
                'pointer-events-auto flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium shadow-xl backdrop-blur-md transition',
                item.kind === 'ok'
                  ? 'border-gas/45 bg-panel/95 text-bone'
                  : item.kind === 'warn'
                    ? 'border-fire/50 bg-panel/95 text-bone'
                    : 'border-gold/45 bg-panel/95 text-bone',
              )}
            >
              {item.kind === 'ok' ? (
                <Check className="h-3.5 w-3.5 shrink-0 text-gas" />
              ) : item.kind === 'warn' ? (
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-fire" />
              ) : (
                <Info className="h-3.5 w-3.5 shrink-0 text-gold" />
              )}
              <span className="min-w-0 flex-1 leading-snug">{item.text}</span>
              {item.action && (
                <button
                  type="button"
                  onClick={() => {
                    item.action?.onClick()
                    dismiss(item.id)
                  }}
                  className="shrink-0 rounded-md border border-gold/60 bg-gold/18 px-2 py-0.5 text-[11px] font-bold text-gold transition hover:bg-gold hover:text-ink"
                >
                  {item.action.label}
                </button>
              )}
              <button
                type="button"
                onClick={() => dismiss(item.id)}
                className="rounded p-0.5 text-dim hover:text-bone"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside <ToastProvider>')
  return ctx
}
