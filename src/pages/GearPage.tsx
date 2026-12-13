import { useState } from 'react'
import {
  Check,
  ChevronDown,
  Copy,
  FlaskConical,
  Hammer,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useGlobalState } from '../context/StoreContext'
import { useFocusEvent } from '../hooks/hooks'
import { COMMON_AFFIX_SUGGESTIONS, COMMON_CHARM_PRESETS } from '../data/shared/ascendanciesCatalog'
import { DISTILLED_EMOTIONS } from '../data/shared/endgame'
import type { AnointRecipe, EmotionTier, VendorSearch } from '../types/build'
import { EditModeBanner } from '../components/EditModeBanner'
import { AtlasEndgameSection } from '../components/gear/AtlasEndgameSection'
import { TradeMarketSection } from '../components/gear/TradeMarketSection'
import { WaystoneRegexSection } from '../components/gear/WaystoneRegexSection'
import { Badge, Card, SubTabs } from '../components/ui/Card'
import { Checklist } from '../components/ui/Checklist'
import { ConfirmButton } from '../components/ui/ConfirmButton'
import { HL, Rich } from '../components/ui/Highlight'
import { copyText, uid } from '../lib/browser'
import { iconMap } from '../lib/icons'
import { accentStyles, cx } from '../lib/styles'
import { collectText } from '../lib/text'

type GearSubTab = 'loadout' | 'market' | 'atlas'
type ClientLang = 'zh' | 'en'
type VendorOverrides = Record<string, { zh?: string; en?: string }>

export function GearPage() {
  const { build, editMode } = useBuild()
  const [subTab, setSubTab] = useState<GearSubTab>('loadout')
  const [openDrawer, setOpenDrawer] = useState<'none' | 'checklist' | 'anoint' | 'charms' | 'craft'>('none')

  useFocusEvent((id) => {
    if (id.startsWith('trade-') || id === 'trade-hub') {
      setSubTab('market')
    } else if (id === 'waystone-regex' || id === 'atlas-endgame-strategy' || id.startsWith('atlas-')) {
      setSubTab('atlas')
    } else {
      setSubTab('loadout')
      if (id === 'vendor-checklist') setOpenDrawer('checklist')
      else if (id === 'anoint-recipes' || id.startsWith('anoint-')) setOpenDrawer('anoint')
      else if (id === 'charms-flasks' || id.startsWith('charm-') || id.startsWith('flask-')) setOpenDrawer('charms')
      else if (id.startsWith('craft-')) setOpenDrawer('craft')
    }
  })

  const toggleDrawer = (k: 'checklist' | 'anoint' | 'charms' | 'craft') =>
    setOpenDrawer((cur) => (cur === k ? 'none' : k))

  return (
    <div className="space-y-3">
      <EditModeBanner hint="可點選增刪各部位 T1／T2 詞綴、腰帶護符與項鍊塗油液態情感配方" />
      <SubTabs
        ariaLabel="裝備與異界子分頁"
        value={subTab}
        onChange={setSubTab}
        items={[
          { id: 'loadout', label: '商店與配裝' },
          { id: 'market', label: '官方市集', badge: build.tradePresets.length },
          { id: 'atlas', label: '異界攻略' },
        ]}
      />

      {subTab === 'loadout' && (
        <div className="space-y-3">
          <CompactVendorSearchBar />
          <CollapsibleVendorChecklist
            open={openDrawer === 'checklist'}
            onToggle={() => toggleDrawer('checklist')}
          />
          <CompactAffixGrid />

          {/* 精簡折疊區：塗油 / 護符藥水 / 4 步做弓 */}
          <div className="space-y-2">
            {((build.anointRecipes?.length ?? 0) > 0 || editMode) && (
              <CollapsibleAnointDrawer
                recipes={build.anointRecipes ?? []}
                open={openDrawer === 'anoint'}
                onToggle={() => toggleDrawer('anoint')}
              />
            )}
            {(build.charmsAndFlasks || editMode) && (
              <CollapsibleCharmsDrawer
                open={openDrawer === 'charms'}
                onToggle={() => toggleDrawer('charms')}
              />
            )}
            <CollapsibleCraftDrawer
              open={openDrawer === 'craft'}
              onToggle={() => toggleDrawer('craft')}
            />
          </div>
        </div>
      )}

      {subTab === 'market' && <TradeMarketSection />}

      {subTab === 'atlas' && (
        <div className="space-y-3">
          <WaystoneRegexSection />
          <AtlasEndgameSection />
        </div>
      )}
    </div>
  )
}

/* ============================================================================
 *  1. 商店搜尋 Regex 一鍵複製條
 * ========================================================================== */

function CompactVendorSearchBar() {
  const { build } = useBuild()
  const { items } = build.vendorRegex
  const [lang, setLang] = useGlobalState<ClientLang>('vendorLang', 'zh')
  const [overrides, setOverrides] = useBuildState<VendorOverrides>('vendor-overrides', {})
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  const hasAnyOverride = Object.keys(overrides).length > 0
  const getValue = (item: VendorSearch) => overrides[item.id]?.[lang] ?? item[lang]

  const handleCopy = async (item: VendorSearch) => {
    if (!(await copyText(getValue(item)))) return
    setCopiedId(item.id)
    window.setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1500)
  }

  const saveEdit = (item: VendorSearch) => {
    const cleaned = draft.trim()
    setOverrides((prev) => {
      const next = { ...prev }
      const entry = { ...(next[item.id] ?? {}) }
      if (!cleaned || cleaned === item[lang]) delete entry[lang]
      else entry[lang] = cleaned
      if (Object.keys(entry).length === 0) delete next[item.id]
      else next[item.id] = entry
      return next
    })
    setEditingId(null)
  }

  return (
    <Card accent="gold" searchText={`商店字串 Regex ${collectText(items)}`}>
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-gold">商店 Regex 一鍵複製</span>
        <div className="flex items-center gap-1.5">
          <div className="inline-flex rounded-full border border-line bg-ink p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setLang('zh')
                setEditingId(null)
              }}
              className={cx('rounded-full px-2 py-0.5 font-bold', lang === 'zh' ? 'bg-gold text-ink' : 'text-mute')}
            >
              繁中
            </button>
            <button
              type="button"
              onClick={() => {
                setLang('en')
                setEditingId(null)
              }}
              className={cx('rounded-full px-2 py-0.5 font-bold', lang === 'en' ? 'bg-gold text-ink' : 'text-mute')}
            >
              EN
            </button>
          </div>
          {hasAnyOverride && (
            <ConfirmButton
              label="還原"
              confirmText="還原預設字串？"
              confirmLabel="確定"
              onConfirm={() => {
                setOverrides({})
                setEditingId(null)
              }}
            />
          )}
        </div>
      </div>

      <div className="grid gap-1.5 sm:grid-cols-2">
        {items.map((item) => {
          const value = getValue(item)
          const isEditing = editingId === item.id
          const isCopied = copiedId === item.id

          return (
            <div key={item.id} id={item.id} className="rounded-lg border border-line bg-ink/55 px-2.5 py-1.5">
              {isEditing ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    saveEdit(item)
                  }}
                  className="flex items-center gap-1.5"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="h-7 min-w-0 flex-1 rounded border border-gold/60 bg-panel px-2 font-mono text-xs text-gold focus:outline-none"
                    autoFocus
                  />
                  <button type="submit" className="grid h-7 w-7 place-items-center rounded bg-gold text-ink">
                    <Check className="h-3.5 w-3.5" />
                  </button>
                  <button type="button" onClick={() => setEditingId(null)} className="grid h-7 w-7 place-items-center rounded border border-line text-mute">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </form>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span className="shrink-0 text-[11px] font-bold text-bone">{item.title.replace('快篩', '')}</span>
                  <code className="min-w-0 flex-1 truncate rounded bg-panel px-1.5 py-0.5 font-mono text-[11px] text-gold">
                    <HL text={value} />
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopy(item)}
                    className={cx(
                      'inline-flex h-6 shrink-0 items-center gap-1 rounded border px-2 text-[10px] font-bold transition',
                      isCopied ? 'border-gas/60 bg-gas/20 text-gas' : 'border-gold/50 bg-gold/15 text-gold hover:bg-gold hover:text-ink',
                    )}
                  >
                    {isCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {isCopied ? '已複製' : '複製'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id)
                      setDraft(value)
                    }}
                    title="微調字串"
                    className="grid h-6 w-6 shrink-0 place-items-center rounded border border-line text-dim hover:text-gold"
                  >
                    <Pencil className="h-3 w-3" />
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}

/* ============================================================================
 *  2. 可摺疊「10 秒掃商店」清單
 * ========================================================================== */

function CollapsibleVendorChecklist({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const { build } = useBuild()
  const list = build.vendorRegex.checklist
  const [checks, setChecks] = useBuildState<Record<string, boolean>>('vendor-checks', {})
  const done = list.filter((i) => checks[i.id]).length

  return (
    <div id="vendor-checklist" className="overflow-hidden rounded-xl border border-line bg-panel">
      <div className="flex items-center justify-between gap-2 px-3 py-2">
        <button type="button" onClick={onToggle} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-2 text-left">
          <span className="text-xs font-bold text-bone">升級 10 秒掃商店清單</span>
          <Badge accent={done === list.length ? 'gas' : 'gold'}>
            {done}/{list.length}
          </Badge>
          <ChevronDown className={cx('ml-auto h-4 w-4 text-mute transition', open && 'rotate-180')} />
        </button>
        {done > 0 && (
          <ConfirmButton label="重置" confirmText="清空掃店勾選？" onConfirm={() => setChecks({})} />
        )}
      </div>
      {open && (
        <div className="border-t border-line bg-ink/40 p-2.5">
          <Checklist items={list} checked={checks} onToggle={(id) => setChecks((c) => ({ ...c, [id]: !c[id] }))} />
        </div>
      )}
    </div>
  )
}

/* ============================================================================
 *  3. 精簡各部位詞綴網格（併入 1 行混抗與防禦口訣，只留 T1 / T2 標籤）
 * ========================================================================== */

function CompactAffixGrid() {
  const { build, editMode, updateActiveBuild } = useBuild()
  const [activeSlotId, setActiveSlotId] = useState<string | null>(null)
  const [newAffixText, setNewAffixText] = useState('')
  const [newTier, setNewTier] = useState<'t1' | 't2'>('t1')

  const addAffix = (slotId: string, tier: 't1' | 't2', text: string) => {
    const clean = text.trim()
    if (!clean) return
    updateActiveBuild((prev) => ({
      ...prev,
      gearAffixes: prev.gearAffixes.map((g) => {
        if (g.id !== slotId) return g
        if (g[tier].includes(clean)) return g
        return { ...g, [tier]: [...g[tier], clean] }
      }),
    }))
  }

  const removeAffix = (slotId: string, tier: 't1' | 't2', idx: number) => {
    updateActiveBuild((prev) => ({
      ...prev,
      gearAffixes: prev.gearAffixes.map((g) =>
        g.id === slotId ? { ...g, [tier]: g[tier].filter((_, i) => i !== idx) } : g,
      ),
    }))
  }

  return (
    <Card id="affix-grid" accent="gold" searchText={`各部位詞綴 紫晶 混沌抗性 ${collectText(build.gearAffixes)}`}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-xs font-bold text-gold">各部位詞綴（T1 必備 / T2 加分）</span>
        <span className="rounded-full border border-gas/40 bg-gas/10 px-2 py-0.5 text-[10px] font-semibold text-gas">
          混抗口訣：紫晶雙戒打底 · 頭胸鞋撐三抗 · 腰帶手套補混抗
        </span>
      </div>

      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {build.gearAffixes.map((g) => {
          const Icon = iconMap[g.icon]
          const isAdding = editMode && activeSlotId === g.id
          return (
            <div key={g.id} id={g.id} className="rounded-lg border border-line bg-ink/50 p-2.5">
              <div className="mb-1.5 flex items-center justify-between gap-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-bone">
                  <Icon className="h-3.5 w-3.5 text-gold" />
                  <HL text={g.slot} />
                </span>
                <div className="flex items-center gap-1">
                  {g.base && <span className="truncate text-[10px] text-ice">{g.base}</span>}
                  {editMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveSlotId(isAdding ? null : g.id)
                        setNewAffixText('')
                      }}
                      className={cx(
                        'inline-flex items-center gap-0.5 rounded border px-1.5 py-px text-[10px] font-bold',
                        isAdding ? 'border-gas bg-gas text-ink' : 'border-gas/50 bg-gas/10 text-gas hover:bg-gas hover:text-ink',
                      )}
                    >
                      <Plus className="h-2.5 w-2.5" />
                      詞綴
                    </button>
                  )}
                </div>
              </div>
              <div className="flex flex-wrap gap-1">
                {g.t1.map((line, i) => (
                  <span
                    key={`t1-${i}`}
                    className="inline-flex items-center gap-1 rounded border border-fire/45 bg-fire/10 px-1.5 py-0.5 text-[11px] font-medium text-bone"
                  >
                    <span className="font-mono text-[9px] font-bold text-fire">T1</span>
                    <Rich text={line.replace(/（[^）]*）/g, '')} />
                    {editMode && (
                      <button
                        type="button"
                        onClick={() => removeAffix(g.id, 't1', i)}
                        title="移除詞綴"
                        className="rounded text-dim hover:text-fire"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    )}
                  </span>
                ))}
                {g.t2.map((line, i) => (
                  <span
                    key={`t2-${i}`}
                    className="inline-flex items-center gap-1 rounded border border-line bg-panel px-1.5 py-0.5 text-[11px] text-mute"
                  >
                    <span className="font-mono text-[9px] font-bold text-ice">T2</span>
                    <Rich text={line} />
                    {editMode && (
                      <button
                        type="button"
                        onClick={() => removeAffix(g.id, 't2', i)}
                        title="移除詞綴"
                        className="rounded text-dim hover:text-fire"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    )}
                  </span>
                ))}
              </div>

              {isAdding && (
                <div className="mt-2 space-y-1.5 border-t border-dashed border-gas/40 pt-2 text-[11px]">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      addAffix(g.id, newTier, newAffixText)
                      setNewAffixText('')
                    }}
                    className="flex gap-1"
                  >
                    <select
                      value={newTier}
                      onChange={(e) => setNewTier(e.target.value as 't1' | 't2')}
                      className="h-7 rounded border border-line bg-panel px-1 text-[10px] font-bold text-bone focus:outline-none"
                    >
                      <option value="t1">T1</option>
                      <option value="t2">T2</option>
                    </select>
                    <input
                      type="text"
                      value={newAffixText}
                      onChange={(e) => setNewAffixText(e.target.value)}
                      placeholder="輸入詞綴名稱…"
                      className="h-7 min-w-0 flex-1 rounded border border-line bg-panel px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
                    />
                    <button type="submit" className="rounded bg-gas px-2 text-[10px] font-bold text-ink">
                      加入
                    </button>
                  </form>
                  <div className="flex flex-wrap gap-1">
                    {COMMON_AFFIX_SUGGESTIONS.slice(0, 8).map((sug) => (
                      <button
                        key={sug}
                        type="button"
                        onClick={() => addAffix(g.id, newTier, sug)}
                        className="rounded border border-line bg-panel px-1.5 py-px text-[10px] text-mute hover:border-gold/50 hover:text-bone"
                      >
                        +{sug}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </Card>
  )
}

/* ============================================================================
 *  4. 折疊區：項鍊塗油 / 護符藥水 / 4 步自製過渡弓
 * ========================================================================== */

const EMOTION_ORDER: EmotionTier[] = [
  'ire',
  'guilt',
  'greed',
  'paranoia',
  'envy',
  'disgust',
  'despair',
  'fear',
  'suffering',
  'isolation',
]

function EmotionChip({
  tier,
  editable,
  onCycle,
}: {
  tier: EmotionTier
  editable?: boolean
  onCycle?: () => void
}) {
  const m = DISTILLED_EMOTIONS[tier]
  if (editable && onCycle) {
    return (
      <button
        type="button"
        onClick={onCycle}
        className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold transition hover:brightness-125"
        style={{ borderColor: m.border, backgroundColor: m.bg, color: m.hex }}
        title={`點擊切換液態情感（目前：${m.name} ${m.en}）`}
      >
        <FlaskConical className="h-2.5 w-2.5" />
        {m.name.replace(/^(液態|精煉之)/, '')}
      </button>
    )
  }
  return (
    <span
      className="inline-flex items-center gap-1 rounded border px-1.5 py-0.5 text-[10px] font-bold"
      style={{ borderColor: m.border, backgroundColor: m.bg, color: m.hex }}
      title={`${m.name} (${m.en})`}
    >
      <FlaskConical className="h-2.5 w-2.5" />
      {m.name.replace(/^(液態|精煉之)/, '')}
    </span>
  )
}

function CollapsibleAnointDrawer({
  recipes,
  open,
  onToggle,
}: {
  recipes: AnointRecipe[]
  open: boolean
  onToggle: () => void
}) {
  const { editMode, updateActiveBuild } = useBuild()
  const [customNotes, setCustomNotes] = useBuildState<Record<string, string>>('anoint-notes', {})
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  const saveNote = (id: string) => {
    const cleaned = draft.trim()
    setCustomNotes((prev) => {
      const next = { ...prev }
      if (!cleaned) delete next[id]
      else next[id] = cleaned
      return next
    })
    setEditingId(null)
  }

  const updateRecipe = (id: string, fn: (r: AnointRecipe) => AnointRecipe) => {
    updateActiveBuild((prev) => ({
      ...prev,
      anointRecipes: (prev.anointRecipes ?? []).map((r) => (r.id === id ? fn(r) : r)),
    }))
  }

  const addRecipe = () => {
    const created: AnointRecipe = {
      id: `anoint-${uid()}`,
      tier: 'budget',
      notableName: '新塗油大點',
      notableEn: 'Notable',
      emotions: ['ire', 'guilt', 'greed'],
      effect: '點擊編輯大點效果與情緒瓶組合。',
      reason: '自訂塗油配方。',
    }
    updateActiveBuild((prev) => ({
      ...prev,
      anointRecipes: [...(prev.anointRecipes ?? []), created],
    }))
  }

  const deleteRecipe = (id: string) => {
    updateActiveBuild((prev) => ({
      ...prev,
      anointRecipes: (prev.anointRecipes ?? []).filter((r) => r.id !== id),
    }))
  }

  return (
    <div id="anoint-recipes" className="overflow-hidden rounded-xl border border-line bg-panel">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-panel2/40">
        <Sparkles className="h-3.5 w-3.5 text-fire" />
        <span className="text-xs font-bold text-bone">項鍊塗油配方（液態情感）</span>
        <Badge accent="fire">{recipes.length} 組</Badge>
        <ChevronDown className={cx('ml-auto h-4 w-4 text-mute transition', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="space-y-2 border-t border-line bg-ink/40 p-2.5">
          {editMode && (
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span className="text-gas">點任一液態情感瓶可快速循環切換，或新增塗油組合：</span>
              <button
                type="button"
                onClick={addRecipe}
                className="inline-flex items-center gap-1 rounded border border-gas/60 bg-gas/15 px-2 py-0.5 font-bold text-gas hover:bg-gas hover:text-ink"
              >
                <Plus className="h-3 w-3" />
                新增配方
              </button>
            </div>
          )}
          <div className="grid gap-2 md:grid-cols-2">
            {recipes.map((r) => {
              const note = customNotes[r.id]
              const isEditing = editingId === r.id
              return (
                <div key={r.id} id={r.id} className="rounded-lg border border-line bg-panel/90 p-2.5 text-xs">
                  <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
                    <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
                      {editMode ? (
                        <button
                          type="button"
                          onClick={() => updateRecipe(r.id, (cur) => ({ ...cur, tier: cur.tier === 'endgame' ? 'budget' : 'endgame' }))}
                          title="切換過渡／畢業"
                        >
                          <Badge accent={r.tier === 'endgame' ? 'fire' : 'gold'}>
                            {r.tier === 'endgame' ? '畢業' : '過渡'}
                          </Badge>
                        </button>
                      ) : (
                        <Badge accent={r.tier === 'endgame' ? 'fire' : 'gold'}>
                          {r.tier === 'endgame' ? (r.isAnointOnly ? '專屬' : '畢業') : '過渡'}
                        </Badge>
                      )}
                      {editMode ? (
                        <input
                          type="text"
                          value={r.notableName}
                          onChange={(e) => updateRecipe(r.id, (cur) => ({ ...cur, notableName: e.target.value }))}
                          className="h-6 min-w-0 flex-1 rounded border border-line bg-ink px-1.5 text-xs font-bold text-bone focus:border-gold/60 focus:outline-none"
                        />
                      ) : (
                        <span className="font-bold text-bone">{r.notableName}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-0.5">
                      {!editMode && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(r.id)
                            setDraft(note ?? '')
                          }}
                          title="編輯配方備註"
                          className="rounded p-1 text-dim hover:text-gold"
                        >
                          <Pencil className="h-3 w-3" />
                        </button>
                      )}
                      {editMode && (
                        <button
                          type="button"
                          onClick={() => deleteRecipe(r.id)}
                          title="刪除配方"
                          className="rounded p-1 text-dim hover:text-fire"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mb-1.5 flex flex-wrap items-center gap-1">
                    {r.emotions.map((em, i) => (
                      <span key={`${r.id}-${i}`} className="inline-flex items-center gap-1">
                        {i > 0 && <span className="text-[9px] text-dim">+</span>}
                        <EmotionChip
                          tier={em}
                          editable={editMode}
                          onCycle={() =>
                            updateRecipe(r.id, (cur) => {
                              const nextEm = [...cur.emotions] as [EmotionTier, EmotionTier, EmotionTier]
                              const nextIdx = (EMOTION_ORDER.indexOf(em) + 1) % EMOTION_ORDER.length
                              nextEm[i] = EMOTION_ORDER[nextIdx]
                              return { ...cur, emotions: nextEm }
                            })
                          }
                        />
                      </span>
                    ))}
                  </div>
                  {editMode ? (
                    <input
                      type="text"
                      value={r.effect}
                      onChange={(e) => updateRecipe(r.id, (cur) => ({ ...cur, effect: e.target.value }))}
                      placeholder="大點效果說明…"
                      className="h-7 w-full rounded border border-line bg-ink px-2 text-[11px] text-bone focus:border-gold/60 focus:outline-none"
                    />
                  ) : (
                    <p className="text-[11px] leading-relaxed text-bone/80">
                      <Rich text={r.effect} />
                    </p>
                  )}
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        saveNote(r.id)
                      }}
                      className="mt-1.5 flex items-center gap-1"
                    >
                      <input
                        type="text"
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder="微調配方筆記…"
                        className="h-7 min-w-0 flex-1 rounded border border-gold/50 bg-ink px-2 text-[11px] text-bone focus:outline-none"
                        autoFocus
                      />
                      {note && (
                        <button
                          type="button"
                          onClick={() => {
                            setCustomNotes((p) => {
                              const n = { ...p }
                              delete n[r.id]
                              return n
                            })
                            setEditingId(null)
                          }}
                          className="grid h-7 w-7 place-items-center rounded border border-line text-mute hover:text-fire"
                        >
                          <RotateCcw className="h-3 w-3" />
                        </button>
                      )}
                      <button type="submit" className="grid h-7 w-7 place-items-center rounded bg-gold text-ink">
                        <Check className="h-3 w-3" />
                      </button>
                    </form>
                  ) : note ? (
                    <p className="mt-1 text-[11px] text-ice">📝 {note}</p>
                  ) : null}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function CollapsibleCharmsDrawer({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const { build, editMode, updateActiveBuild } = useBuild()
  const guide = build.charmsAndFlasks ?? {
    beltSlotTip: '優先找 2～3 格護符腰帶，常駐解凍／止血並視頭目替換抗性護符。',
    charms: [],
    flasks: [],
  }

  const togglePresetCharm = (preset: (typeof COMMON_CHARM_PRESETS)[number]) => {
    updateActiveBuild((prev) => {
      const cur = prev.charmsAndFlasks ?? { beltSlotTip: guide.beltSlotTip, charms: [], flasks: [] }
      const exists = cur.charms.some((c) => c.en === preset.en)
      return {
        ...prev,
        charmsAndFlasks: {
          ...cur,
          charms: exists
            ? cur.charms.filter((c) => c.en !== preset.en)
            : [...cur.charms, { ...preset, id: `charm-${uid()}` }],
        },
      }
    })
  }

  const toggleCharmRole = (id: string) => {
    updateActiveBuild((prev) => {
      if (!prev.charmsAndFlasks) return prev
      return {
        ...prev,
        charmsAndFlasks: {
          ...prev.charmsAndFlasks,
          charms: prev.charmsAndFlasks.charms.map((c) =>
            c.id === id ? { ...c, role: c.role === 'core' ? 'swap' : 'core' } : c,
          ),
        },
      }
    })
  }

  const removeCharm = (id: string) => {
    updateActiveBuild((prev) => {
      if (!prev.charmsAndFlasks) return prev
      return {
        ...prev,
        charmsAndFlasks: {
          ...prev.charmsAndFlasks,
          charms: prev.charmsAndFlasks.charms.filter((c) => c.id !== id),
        },
      }
    })
  }

  return (
    <div id="charms-flasks" className="overflow-hidden rounded-xl border border-line bg-panel">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-panel2/40">
        <ShieldCheck className="h-3.5 w-3.5 text-ice" />
        <span className="text-xs font-bold text-bone">腰帶護符（Charms）與藥水配置</span>
        <Badge accent="ice">2～3 格護符</Badge>
        <ChevronDown className={cx('ml-auto h-4 w-4 text-mute transition', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="space-y-2 border-t border-line bg-ink/40 p-2.5 text-xs">
          {editMode && (
            <div className="rounded-lg border border-dashed border-gas/40 bg-gas/[0.04] p-2">
              <div className="mb-1 text-[11px] font-bold text-gas">點選快速增刪常見護符（點徽章可切換常駐／替換）：</div>
              <div className="flex flex-wrap gap-1">
                {COMMON_CHARM_PRESETS.map((p) => {
                  const selected = guide.charms.some((c) => c.en === p.en)
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePresetCharm(p)}
                      className={cx(
                        'rounded-full border px-2 py-0.5 text-[10px] font-bold transition',
                        selected ? 'border-gas bg-gas/20 text-gas' : 'border-line bg-ink text-mute hover:text-bone',
                      )}
                    >
                      {selected ? '✓ ' : '+ '}
                      {p.name}
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <div className="grid gap-1.5 sm:grid-cols-2">
            {guide.charms.map((ch) => (
              <div key={ch.id} id={ch.id} className="flex items-center justify-between gap-2 rounded-lg border border-line bg-panel px-2.5 py-1.5">
                <div className="min-w-0">
                  <span className={cx('font-bold', accentStyles[ch.accent].text)}>{ch.name}</span>
                  <span className="ml-1.5 text-[10px] text-dim">{ch.trigger}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {editMode ? (
                    <button type="button" onClick={() => toggleCharmRole(ch.id)} title="點擊切換常駐／替換">
                      <Badge accent={ch.role === 'core' ? 'gas' : 'gold'}>{ch.role === 'core' ? '常駐' : '替換'}</Badge>
                    </button>
                  ) : (
                    <Badge accent={ch.role === 'core' ? 'gas' : 'gold'}>{ch.role === 'core' ? '常駐' : '替換'}</Badge>
                  )}
                  {editMode && (
                    <button type="button" onClick={() => removeCharm(ch.id)} className="rounded p-0.5 text-dim hover:text-fire">
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {guide.flasks.length > 0 && (
            <div className="grid gap-1.5 sm:grid-cols-2">
              {guide.flasks.map((fl) => (
                <div key={fl.id} id={fl.id} className="rounded-lg border border-line bg-panel px-2.5 py-1.5">
                  <div className={cx('mb-1 font-bold', fl.kind === 'life' ? 'text-fire' : 'text-ice')}>{fl.name}</div>
                  <div className="flex flex-wrap gap-1">
                    {fl.priorityAffixes.map((af, idx) => (
                      <span key={idx} className="rounded bg-ink px-1.5 py-0.5 text-[10px] text-bone/85">
                        {af.replace(/（[^）]*）/g, '')}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function CollapsibleCraftDrawer({ open, onToggle }: { open: boolean; onToggle: () => void }) {
  const { build } = useBuild()
  const { title, steps } = build.craftingGuide

  return (
    <div id="craft-sop" className="overflow-hidden rounded-xl border border-line bg-panel">
      <button type="button" onClick={onToggle} aria-expanded={open} className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-panel2/40">
        <Hammer className="h-3.5 w-3.5 text-gold" />
        <span className="text-xs font-bold text-bone">{title}</span>
        <Badge accent="gold">{steps.length} 步</Badge>
        <ChevronDown className={cx('ml-auto h-4 w-4 text-mute transition', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="grid gap-2 border-t border-line bg-ink/40 p-2.5 sm:grid-cols-2">
          {steps.map((s) => (
            <div key={s.id} id={s.id} className="rounded-lg border border-line bg-panel p-2.5 text-xs">
              <div className="mb-1 flex items-center gap-1.5">
                <span className={cx('grid h-5 w-5 place-items-center rounded text-[10px] font-black text-ink', accentStyles[s.accent].solid)}>
                  {s.step}
                </span>
                <span className="font-bold text-bone">{s.title}</span>
              </div>
              <p className="leading-relaxed text-bone/80">
                <Rich text={s.body} />
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
