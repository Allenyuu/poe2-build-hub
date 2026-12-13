import { useState } from 'react'
import { Plus, Sparkles, X } from 'lucide-react'
import { useBuild } from '../context/BuildContext'
import { THEME_PRESETS } from '../data/builds/factory'
import { ASCENDANCIES_BY_CLASS } from '../data/shared/ascendanciesCatalog'
import { baseClassList } from '../data/shared/classes'
import type { BaseClassId } from '../types/build'
import { cx } from '../lib/styles'

const QUICK_TAGS = ['低造價', '清圖', '打王', '暴擊', '異常狀態', '持續傷', '雙武器組', '召喚']

export function NewBuildModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean
  onClose: () => void
  onCreated?: (buildId: string) => void
}) {
  const { createCustomBuild } = useBuild()
  const [title, setTitle] = useState('')
  const [baseClass, setBaseClass] = useState<BaseClassId>('mercenary')
  const [selectedAscIds, setSelectedAscIds] = useState<string[]>([ASCENDANCIES_BY_CLASS.mercenary[0].id])
  const [tags, setTags] = useState<string[]>(['低造價', '清圖'])
  const [tagInput, setTagInput] = useState('')
  const [themeId, setThemeId] = useState(THEME_PRESETS[0].id)

  if (!open) return null

  const ascOptions = ASCENDANCIES_BY_CLASS[baseClass] ?? []
  const activeTheme = THEME_PRESETS.find((t) => t.id === themeId) ?? THEME_PRESETS[0]

  const handleSelectClass = (cid: BaseClassId) => {
    setBaseClass(cid)
    const nextAscs = ASCENDANCIES_BY_CLASS[cid] ?? []
    setSelectedAscIds(nextAscs[0] ? [nextAscs[0].id] : [])
  }

  const toggleAsc = (id: string) => {
    setSelectedAscIds((prev) => {
      if (prev.includes(id)) return prev.length > 1 ? prev.filter((x) => x !== id) : prev
      return [...prev, id]
    })
  }

  const toggleTag = (tg: string) => {
    setTags((prev) => (prev.includes(tg) ? prev.filter((x) => x !== tg) : prev.length < 5 ? [...prev, tg] : prev))
  }

  const addCustomTag = () => {
    const clean = tagInput.trim()
    if (!clean || tags.includes(clean) || tags.length >= 5) return
    setTags((prev) => [...prev, clean])
    setTagInput('')
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const created = createCustomBuild({
      title: title.trim() || `${baseClassList.find((c) => c.id === baseClass)?.name ?? '自訂'}流派`,
      baseClass,
      ascendancyIds: selectedAscIds,
      tags,
      theme: activeTheme.theme,
    })
    setTitle('')
    onClose()
    onCreated?.(created.id)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="新增自訂流派"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] w-full max-w-md space-y-3 overflow-y-auto rounded-xl border border-gold/50 bg-panel p-4 shadow-2xl"
      >
        <div className="flex items-center justify-between gap-2 border-b border-line pb-2">
          <div className="flex items-center gap-1.5 text-sm font-black text-gold">
            <Sparkles className="h-4 w-4" />
            新增自訂流派
          </div>
          <button type="button" onClick={onClose} className="rounded p-1 text-dim hover:text-bone">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 流派名稱 */}
        <div>
          <label className="mb-1 block text-[11px] font-bold text-bone">流派名稱</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例：遊俠銳眼・閃電箭矢速刷流"
            autoFocus
            className="h-9 w-full rounded-lg border border-line bg-ink px-2.5 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
          />
        </div>

        {/* 基礎職業 */}
        <div>
          <label className="mb-1 block text-[11px] font-bold text-bone">基礎職業</label>
          <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-5">
            {baseClassList.map((cls) => {
              const selected = cls.id === baseClass
              return (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => handleSelectClass(cls.id)}
                  className={cx(
                    'flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-xs font-bold transition',
                    selected ? 'border-gold bg-gold/18 text-gold' : 'border-line bg-ink text-mute hover:text-bone',
                  )}
                >
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: cls.color }} />
                  <span>{cls.name}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 昇華分支 */}
        <div>
          <label className="mb-1 block text-[11px] font-bold text-bone">昇華分支（可複選供切換）</label>
          <div className="flex flex-wrap gap-1.5">
            {ascOptions.map((asc) => {
              const selected = selectedAscIds.includes(asc.id)
              return (
                <button
                  key={asc.id}
                  type="button"
                  onClick={() => toggleAsc(asc.id)}
                  className={cx(
                    'rounded-lg border px-2.5 py-1 text-xs font-semibold transition',
                    selected ? 'border-fire bg-fire/18 text-fire' : 'border-line bg-ink text-mute hover:text-bone',
                  )}
                >
                  {asc.name} <span className="text-[10px] opacity-75">{asc.en}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* 定位標籤 */}
        <div>
          <label className="mb-1 block text-[11px] font-bold text-bone">定位標籤（最多 5 個）</label>
          <div className="mb-1.5 flex flex-wrap gap-1">
            {QUICK_TAGS.map((tg) => (
              <button
                key={tg}
                type="button"
                onClick={() => toggleTag(tg)}
                className={cx(
                  'rounded-full border px-2 py-0.5 text-[11px] transition',
                  tags.includes(tg) ? 'border-gas bg-gas/18 font-bold text-gas' : 'border-line bg-ink text-mute hover:text-bone',
                )}
              >
                #{tg}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={tagInput}
              onChange={(e) => setTagInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addCustomTag()
                }
              }}
              placeholder="自訂標籤…"
              className="h-7 min-w-0 flex-1 rounded-md border border-line bg-ink px-2 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
            />
            <button
              type="button"
              onClick={addCustomTag}
              className="inline-flex items-center gap-1 rounded-md border border-line bg-ink px-2 text-[11px] text-mute hover:border-gold/50 hover:text-gold"
            >
              <Plus className="h-3 w-3" />
              加入
            </button>
          </div>
        </div>

        {/* 主題色 */}
        <div>
          <label className="mb-1 block text-[11px] font-bold text-bone">主題配色</label>
          <div className="flex flex-wrap gap-1.5">
            {THEME_PRESETS.map((tp) => (
              <button
                key={tp.id}
                type="button"
                onClick={() => setThemeId(tp.id)}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition',
                  themeId === tp.id ? 'border-gold bg-gold/15 text-bone' : 'border-line bg-ink text-mute hover:text-bone',
                )}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tp.theme.gold }} />
                {tp.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-line pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line bg-ink px-3 py-1.5 text-xs text-mute hover:text-bone"
          >
            取消
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-lg bg-gold px-3.5 py-1.5 text-xs font-black text-ink hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            建立並進入編輯模式
          </button>
        </div>
      </form>
    </div>
  )
}
