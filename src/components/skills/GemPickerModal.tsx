import { useMemo, useState } from 'react'
import { Plus, Search, X } from 'lucide-react'
import {
  CATALOG_ATTR_META,
  CATALOG_CATEGORY_LABELS,
  SKILLS_CATALOG,
} from '../../data/shared/skillsCatalog'
import type { CatalogGem, CatalogGemAttr, CatalogGemCategory } from '../../data/shared/skillsCatalog'
import type { GemTag } from '../../types/build'
import { cx, gemTagStyles } from '../../lib/styles'

export type GemPickerMode = 'active' | 'spirit' | 'support'

export interface PickedGem {
  name: string
  en: string
  alias?: string
  tag: GemTag
  tier?: string
}

interface Props {
  open: boolean
  mode: GemPickerMode
  title: string
  onPick: (gem: PickedGem) => void
  onClose: () => void
}

const ACTIVE_CATS: CatalogGemCategory[] = ['crossbow', 'bow', 'melee', 'spell']

export function GemPickerModal({ open, mode, title, onPick, onClose }: Props) {
  const [query, setQuery] = useState('')
  const [attrFilter, setAttrFilter] = useState<'all' | CatalogGemAttr>('all')
  const [catFilter, setCatFilter] = useState<'all' | CatalogGemCategory>('all')

  const basePool = useMemo<CatalogGem[]>(() => {
    if (mode === 'support') return SKILLS_CATALOG.filter((g) => g.category === 'support')
    if (mode === 'spirit') return SKILLS_CATALOG.filter((g) => g.category === 'spirit')
    return SKILLS_CATALOG.filter((g) => g.category !== 'support' && g.category !== 'spirit')
  }, [mode])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return basePool.filter((g) => {
      if (attrFilter !== 'all' && g.attr !== attrFilter) return false
      if (mode === 'active' && catFilter !== 'all' && g.category !== catFilter) return false
      if (!q) return true
      const hay = `${g.name} ${g.en} ${g.alias ?? ''} ${CATALOG_CATEGORY_LABELS[g.category]}`.toLowerCase()
      return hay.includes(q)
    })
  }, [basePool, attrFilter, catFilter, mode, query])

  if (!open) return null

  const cleanQ = query.trim()

  const pickItem = (g: PickedGem) => {
    onPick(g)
    setQuery('')
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-gold/50 bg-panel shadow-2xl"
      >
        {/* 頂部標題列 */}
        <div className="flex items-center justify-between gap-2 border-b border-line px-3.5 py-2.5">
          <span className="text-xs font-black text-gold">{title}</span>
          <button type="button" onClick={onClose} className="rounded p-1 text-dim hover:text-bone">
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* 搜尋與屬性／分類篩選 */}
        <div className="space-y-2 border-b border-line bg-ink/50 p-3">
          <label className="relative flex items-center">
            <Search className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-dim" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="搜尋中文、英文或舊稱（找不到也可直接建立自訂寶石）…"
              autoFocus
              className="h-8 w-full rounded-lg border border-line bg-panel pl-8 pr-2.5 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
            />
          </label>

          {/* 屬性色篩選（力紅／敏綠／智藍／混黃） */}
          <div className="flex flex-wrap items-center gap-1">
            <button
              type="button"
              onClick={() => setAttrFilter('all')}
              className={cx(
                'rounded-full border px-2 py-0.5 text-[10px] font-bold transition',
                attrFilter === 'all' ? 'border-gold bg-gold text-ink' : 'border-line bg-panel text-mute hover:text-bone',
              )}
            >
              全屬性
            </button>
            {(['str', 'dex', 'int', 'hybrid'] as CatalogGemAttr[]).map((a) => {
              const m = CATALOG_ATTR_META[a]
              const active = attrFilter === a
              return (
                <button
                  key={a}
                  type="button"
                  onClick={() => setAttrFilter(a)}
                  className={cx(
                    'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold transition',
                    active ? 'border-bone text-bone' : 'border-line bg-panel text-mute hover:text-bone',
                  )}
                  style={active ? { backgroundColor: m.bg, borderColor: m.color, color: m.color } : undefined}
                >
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: m.color }} />
                  {m.label}
                </button>
              )
            })}

            {mode === 'active' && (
              <>
                <span className="mx-0.5 text-line">|</span>
                <button
                  type="button"
                  onClick={() => setCatFilter('all')}
                  className={cx(
                    'rounded-full border px-2 py-0.5 text-[10px] font-bold',
                    catFilter === 'all' ? 'border-ice bg-ice/20 text-ice' : 'border-line bg-panel text-mute',
                  )}
                >
                  全武器
                </button>
                {ACTIVE_CATS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCatFilter(c)}
                    className={cx(
                      'rounded-full border px-2 py-0.5 text-[10px] font-semibold',
                      catFilter === c ? 'border-ice bg-ice/20 text-ice' : 'border-line bg-panel text-mute hover:text-bone',
                    )}
                  >
                    {CATALOG_CATEGORY_LABELS[c]}
                  </button>
                ))}
              </>
            )}
          </div>

          {/* 自訂寶石防卡死入口 */}
          {cleanQ && (
            <button
              type="button"
              onClick={() =>
                pickItem({
                  name: cleanQ,
                  en: cleanQ,
                  tag: mode === 'support' ? 'utility' : mode === 'spirit' ? 'fire' : 'phys',
                })
              }
              className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-gas/60 bg-gas/15 px-3 py-1.5 text-xs font-bold text-gas hover:bg-gas hover:text-ink"
            >
              <Plus className="h-3.5 w-3.5" />
              以「{cleanQ}」加入自訂寶石
            </button>
          )}
        </div>

        {/* 寶石點選清單 */}
        <div className="no-scrollbar flex-1 overflow-y-auto p-2.5">
          <div className="grid gap-1.5 sm:grid-cols-2">
            {filtered.map((g) => {
              const am = CATALOG_ATTR_META[g.attr]
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => pickItem({ name: g.name, en: g.en, alias: g.alias, tag: g.tag, tier: g.tier })}
                  className="flex items-center justify-between gap-2 rounded-lg border border-line bg-ink/70 px-2.5 py-2 text-left transition hover:border-gold/60 hover:bg-gold/10"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: am.color }} />
                      <span className={cx('truncate text-xs font-bold', gemTagStyles[g.tag].text)}>{g.name}</span>
                      {g.tier && <span className="rounded bg-panel px-1 text-[9px] text-dim">{g.tier}</span>}
                    </div>
                    <div className="mt-0.5 truncate pl-4 text-[10px] text-mute">
                      {g.en}
                      {g.alias ? ` · 舊:${g.alias}` : ''}
                    </div>
                  </div>
                  <Plus className="h-3.5 w-3.5 shrink-0 text-dim" />
                </button>
              )
            })}
          </div>
          {filtered.length === 0 && !cleanQ && (
            <p className="py-6 text-center text-xs text-dim">沒有符合篩選條件的寶石，可直接輸入名稱建立自訂寶石。</p>
          )}
        </div>
      </div>
    </div>
  )
}
