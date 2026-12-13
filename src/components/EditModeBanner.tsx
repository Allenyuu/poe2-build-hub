import { Check, Pencil } from 'lucide-react'
import { useBuild } from '../context/BuildContext'

/** 低調的編輯中狀態條（僅在自訂流派開啟編輯模式時顯示） */
export function EditModeBanner({ hint }: { hint?: string }) {
  const { editMode, setEditMode } = useBuild()
  if (!editMode) return null

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gas/45 bg-gas/10 px-2.5 py-1.5 text-[11px]">
      <div className="flex min-w-0 items-center gap-1.5 text-gas">
        <span className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-gas" />
        <Pencil className="h-3 w-3 shrink-0" />
        <span className="font-bold">編輯中（自動存檔）</span>
        {hint && <span className="hidden truncate text-bone/75 sm:inline">· {hint}</span>}
      </div>
      <button
        type="button"
        onClick={() => setEditMode(false)}
        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-gas/60 bg-gas px-2 py-0.5 text-[11px] font-bold text-ink hover:opacity-90"
      >
        <Check className="h-3 w-3" />
        完成編輯
      </button>
    </div>
  )
}
