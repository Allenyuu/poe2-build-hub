import { useEffect, useState } from 'react'
import { AlertTriangle, Download, RotateCcw, Trash2, X } from 'lucide-react'
import { baseClasses } from '../data/shared/classes'
import type { BuildGuide } from '../types/build'

interface DeleteBuildModalProps {
  target: BuildGuide | null
  isBuiltIn: boolean
  onClose: () => void
  onConfirm: (opts: { clearProgress: boolean }) => void
  onExportBackup: (target: BuildGuide) => void
}

/**
 * 統一流派刪除二次確認彈窗（區分「自訂流派永久刪除」與「內建流派可還原移除」）
 */
export function DeleteBuildModal({
  target,
  isBuiltIn,
  onClose,
  onConfirm,
  onExportBackup,
}: DeleteBuildModalProps) {
  const [clearProgress, setClearProgress] = useState(false)

  useEffect(() => {
    if (target) setClearProgress(false)
  }, [target])

  useEffect(() => {
    if (!target) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [target, onClose])

  if (!target) return null

  const cls = baseClasses[target.baseClass] ?? baseClasses.mercenary

  return (
    <div
      className="fixed inset-0 z-[75] grid place-items-center bg-black/70 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={isBuiltIn ? '移除內建流派確認' : '刪除自訂流派確認'}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md overflow-hidden rounded-2xl border border-fire/50 bg-panel shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg border border-fire/50 bg-fire/15 text-fire">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <h2 className="text-sm font-black text-bone">
              {isBuiltIn ? '移除內建流派' : '永久刪除自訂流派'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="取消並關閉"
            className="rounded-md p-1 text-mute hover:bg-panel2 hover:text-bone"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3 p-4 text-xs">
          {/* 目標流派預覽 */}
          <div className="flex items-center gap-2 rounded-xl border border-line bg-ink/70 px-3 py-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: cls.color }} />
            <div className="min-w-0 flex-1">
              <div className="truncate font-bold text-bone">{target.title}</div>
              <div className="text-[10px] text-mute">
                {cls.name} · PoE2 {target.version} · {isBuiltIn ? '內建流派' : '自訂流派'}
              </div>
            </div>
          </div>

          {isBuiltIn ? (
            <>
              <p className="leading-relaxed text-bone/90">
                確定要移除內建流派「<span className="font-bold text-gold">{target.title}</span>」？之後隨時可至右上角{' '}
                <span className="font-bold text-bone">⚙️ 設定</span> 中一鍵還原，軟體自動更新後也會維持移除狀態不會復活。
              </p>
              <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-line bg-ink/50 px-3 py-2 text-[11px] text-mute hover:border-gold/40">
                <input
                  type="checkbox"
                  checked={clearProgress}
                  onChange={(e) => setClearProgress(e.target.checked)}
                  className="mt-0.5 accent-fire"
                />
                <span>
                  同步清除此流派的拓荒勾選進度、天賦校準與個人筆記（釘選狀態將一律自動移除；未勾選則保留進度供日後還原續用）
                </span>
              </label>
            </>
          ) : (
            <p className="leading-relaxed text-bone/90">
              確定要永久刪除自訂流派「<span className="font-bold text-fire">{target.title}</span>」？刪除後將無法復原（建議先匯出
              JSON 備份）。
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-ink/50 px-4 py-3 text-xs">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line bg-panel px-3 py-1.5 font-semibold text-mute hover:text-bone"
          >
            取消
          </button>

          {!isBuiltIn && (
            <button
              type="button"
              onClick={() => onExportBackup(target)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-gold/55 bg-gold/15 px-3 py-1.5 font-bold text-gold hover:bg-gold hover:text-ink"
            >
              <Download className="h-3.5 w-3.5" />
              匯出備份
            </button>
          )}

          <button
            type="button"
            onClick={() => onConfirm({ clearProgress })}
            className="inline-flex items-center gap-1.5 rounded-lg bg-fire px-3.5 py-1.5 font-black text-ink transition hover:opacity-90"
          >
            {isBuiltIn ? <RotateCcw className="h-3.5 w-3.5" /> : <Trash2 className="h-3.5 w-3.5" />}
            {isBuiltIn ? '確定移除' : '確定刪除'}
          </button>
        </div>
      </div>
    </div>
  )
}
