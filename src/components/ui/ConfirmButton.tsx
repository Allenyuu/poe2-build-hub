import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { RotateCcw } from 'lucide-react'
import { cx } from '../../lib/styles'

interface ConfirmButtonProps {
  label: string
  confirmText?: string
  confirmLabel?: string
  onConfirm: () => void
  icon?: ReactNode
  compact?: boolean
  className?: string
  title?: string
}

/** 二次確認按鈕：第一次點擊進入「確認」狀態，4 秒內未確認自動還原 */
export function ConfirmButton({
  label,
  confirmText = '確定要重置嗎？',
  confirmLabel = '確定重置',
  onConfirm,
  icon,
  compact,
  className,
  title,
}: ConfirmButtonProps) {
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (!armed) return
    const t = window.setTimeout(() => setArmed(false), 4000)
    return () => window.clearTimeout(t)
  }, [armed])

  if (!armed) {
    return (
      <button
        type="button"
        title={title ?? label}
        onClick={() => setArmed(true)}
        className={cx(
          'inline-flex items-center gap-1.5 rounded-md border border-line bg-panel2 text-xs text-mute transition hover:border-fire/50 hover:text-fire',
          compact ? 'p-1.5' : 'px-2.5 py-1.5',
          className,
        )}
      >
        {icon ?? <RotateCcw className="h-3.5 w-3.5" />}
        {!compact && <span>{label}</span>}
      </button>
    )
  }

  return (
    <div
      className={cx(
        'inline-flex flex-wrap items-center gap-1.5 rounded-md border border-fire/50 bg-fire/10 px-2 py-1 text-xs',
        className,
      )}
      role="alertdialog"
    >
      <span className="text-fire">{confirmText}</span>
      <button
        type="button"
        onClick={() => {
          onConfirm()
          setArmed(false)
        }}
        className="rounded bg-fire px-2 py-0.5 font-semibold text-ink hover:brightness-110"
      >
        {confirmLabel}
      </button>
      <button
        type="button"
        onClick={() => setArmed(false)}
        className="rounded border border-line px-2 py-0.5 text-mute hover:text-bone"
      >
        取消
      </button>
    </div>
  )
}
