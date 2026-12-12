import { useEffect, useRef, useState } from 'react'
import { NotebookPen, Save, Trash2, X } from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { ConfirmButton } from './ui/ConfirmButton'
import { cx } from '../lib/styles'

interface NotesDrawerProps {
  open: boolean
  onClose: () => void
}

/** 右側滑出式個人筆記抽屜（跨所有分頁隨時可用，依流派自動存至 user-data.json） */
export function NotesDrawer({ open, onClose }: NotesDrawerProps) {
  const { build } = useBuild()
  const [notes, setNotes] = useBuildState<string>('notes', '')
  const [savedNotice, setSavedNotice] = useState(false)
  const mounted = useRef(false)

  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true
      return
    }
    setSavedNotice(true)
    const t = window.setTimeout(() => setSavedNotice(false), 1400)
    return () => window.clearTimeout(t)
  }, [notes])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="個人實戰筆記">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-[1px]" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-gold/40 bg-[#101319] shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div className="flex min-w-0 items-center gap-2">
            <NotebookPen className="h-4 w-4 shrink-0 text-gold" />
            <div className="min-w-0">
              <h2 className="truncate text-sm font-bold text-gold">個人實戰筆記</h2>
              <p className="truncate text-[11px] text-dim">{build.shortTitle}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] text-dim">
              <Save className={cx('h-3 w-3', savedNotice ? 'text-gas' : 'text-dim')} />
              {savedNotice ? <span className="text-gas">已存檔</span> : `${notes.length} 字`}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="關閉筆記抽屜"
              className="rounded-md p-1 text-mute hover:bg-panel2 hover:text-bone"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-3.5">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder={build.notesPlaceholder}
            aria-label="個人實戰筆記輸入區"
            autoFocus
            className="w-full flex-1 resize-none rounded-lg border border-line bg-ink/85 p-3 text-sm leading-relaxed text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
          />
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <span className="text-[11px] text-dim">自動寫入本機存檔，依流派獨立隔離</span>
            {notes.length > 0 && (
              <ConfirmButton
                label="清空"
                confirmText="清空此流派筆記？"
                confirmLabel="確定"
                icon={<Trash2 className="h-3.5 w-3.5" />}
                onConfirm={() => setNotes('')}
              />
            )}
          </div>
        </div>
      </aside>
    </div>
  )
}
