import { useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  Copy,
  HelpCircle,
  NotebookPen,
  Pencil,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useSearch } from '../context/SearchContext'
import { useGlobalState } from '../context/StoreContext'
import { useFocusEvent } from '../hooks/hooks'
import type { VendorSearch } from '../types/build'
import { Badge, Callout, Card, ProgressBar, SectionTitle } from '../components/ui/Card'
import { Checklist } from '../components/ui/Checklist'
import { ConfirmButton } from '../components/ui/ConfirmButton'
import { HL, Rich } from '../components/ui/Highlight'
import { WaystoneRegexSection } from '../components/gear/WaystoneRegexSection'
import { TradeMarketSection } from '../components/gear/TradeMarketSection'
import { AnointAndCharmsSection } from '../components/gear/AnointAndCharmsSection'
import { AtlasEndgameSection } from '../components/gear/AtlasEndgameSection'
import { copyText } from '../lib/browser'
import { iconMap } from '../lib/icons'
import { accentStyles, cx } from '../lib/styles'
import { collectText } from '../lib/text'

type ClientLang = 'zh' | 'en'
type VendorOverrides = Record<string, { zh?: string; en?: string }>

export function GearPage() {
  return (
    <>
      <VendorSearchSection />
      <VendorChecklistSection />
      <CraftingSopSection />
      <AffixGuidesSection />
      <AnointAndCharmsSection />
      <UniqueSuggestionsSection />
      <EndgameDefenseSection />
      <AtlasEndgameSection />
      <WaystoneRegexSection />
      <TradeMarketSection />
      <FaqSection />
      <PersonalNotesSection />
    </>
  )
}

function VendorSearchSection() {
  const { build } = useBuild()
  const { items, note } = build.vendorRegex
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
    window.setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1800)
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

  const resetOne = (item: VendorSearch) => {
    setOverrides((prev) => {
      const next = { ...prev }
      const entry = { ...(next[item.id] ?? {}) }
      delete entry[lang]
      if (Object.keys(entry).length === 0) delete next[item.id]
      else next[item.id] = entry
      return next
    })
    if (editingId === item.id) setEditingId(null)
  }

  return (
    <div>
      <SectionTitle
        icon="store"
        title="PoE2 商店搜尋字串（一鍵複製）"
        en="Vendor Search / Regex"
        right={
          <div className="flex flex-wrap items-center gap-2">
            <div role="group" aria-label="遊戲客戶端語系" className="inline-flex rounded-lg border border-line bg-panel p-0.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setLang('zh')
                  setEditingId(null)
                }}
                className={cx('rounded-md px-2.5 py-1 font-medium transition', lang === 'zh' ? 'bg-gold font-bold text-ink' : 'text-mute hover:text-bone')}
              >
                繁體中文
              </button>
              <button
                type="button"
                onClick={() => {
                  setLang('en')
                  setEditingId(null)
                }}
                className={cx('rounded-md px-2.5 py-1 font-medium transition', lang === 'en' ? 'bg-gold font-bold text-ink' : 'text-mute hover:text-bone')}
              >
                英文原文
              </button>
            </div>
            {hasAnyOverride && (
              <ConfirmButton
                label="還原預設字串"
                confirmText="還原此流派自訂字串？"
                confirmLabel="確定還原"
                onConfirm={() => {
                  setOverrides({})
                  setEditingId(null)
                }}
              />
            )}
          </div>
        }
      />

      <div className="grid gap-3 md:grid-cols-2">
        {items.map((item) => {
          const Icon = iconMap[item.icon]
          const value = getValue(item)
          const isCustom = overrides[item.id]?.[lang] !== undefined
          const isEditing = editingId === item.id
          const isCopied = copiedId === item.id

          return (
            <Card key={item.id} id={item.id} accent={isCustom ? 'ice' : 'gold'} searchText={`${collectText(item)} ${value} ${note}`}>
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <Icon className="h-4 w-4 shrink-0 text-gold" />
                  <h3 className="truncate font-bold text-bone">
                    <HL text={item.title} />
                  </h3>
                  {isCustom && <Badge accent="ice">已自訂</Badge>}
                </div>
                <span className="shrink-0 text-xs text-mute">
                  <HL text={item.note} />
                </span>
              </div>

              {isEditing ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    saveEdit(item)
                  }}
                  className="space-y-2"
                >
                  <input
                    type="text"
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    className="h-9 w-full rounded-md border border-gold/60 bg-ink px-2.5 font-mono text-sm text-gold focus:outline-none"
                    autoFocus
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {isCustom ? (
                      <button type="button" onClick={() => resetOne(item)} className="inline-flex items-center gap-1 text-xs text-mute hover:text-fire">
                        <RotateCcw className="h-3 w-3" /> 恢復預設（{item[lang]}）
                      </button>
                    ) : (
                      <span className="text-[11px] text-dim">預設：{item[lang]}</span>
                    )}
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => setEditingId(null)} className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-1 text-xs text-mute">
                        <X className="h-3.5 w-3.5" /> 取消
                      </button>
                      <button type="submit" className="inline-flex items-center gap-1 rounded-md bg-gold px-2.5 py-1 text-xs font-bold text-ink">
                        <Check className="h-3.5 w-3.5" /> 儲存
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <div className="flex items-center gap-2">
                  <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-lg border border-line bg-ink px-3 py-2 font-mono text-sm text-gold">
                    <HL text={value} />
                  </code>
                  <button
                    type="button"
                    onClick={() => void handleCopy(item)}
                    className={cx(
                      'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition',
                      isCopied ? 'border-gas/60 bg-gas/20 text-gas' : 'border-gold/50 bg-gold/15 text-gold hover:bg-gold hover:text-ink',
                    )}
                  >
                    {isCopied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    <span>{isCopied ? '已複製' : '複製'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(item.id)
                      setDraft(value)
                    }}
                    title="自訂微調字串"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-line bg-panel2 text-mute hover:border-gold/50 hover:text-gold"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </Card>
          )
        })}
      </div>

      <Callout accent="gold" icon="wrench" className="mt-3">
        <HL text={note} />
      </Callout>
    </div>
  )
}

function VendorChecklistSection() {
  const { build } = useBuild()
  const list = build.vendorRegex.checklist
  const [checks, setChecks] = useBuildState<Record<string, boolean>>('vendor-checks', {})
  const done = list.filter((i) => checks[i.id]).length
  const total = list.length

  return (
    <Card id="vendor-checklist" accent={done === total ? 'gas' : 'gold'} searchText={`10 秒掃商店 ${collectText(list)}`}>
      <SectionTitle
        icon="coins"
        title="每次升級「10 秒掃商店」檢核表"
        en="10-Second Vendor Check"
        accent={done === total ? 'gas' : 'gold'}
        right={
          <div className="flex items-center gap-2">
            <span className="text-xs text-mute">
              {done} / {total}
            </span>
            <ConfirmButton label="重置掃店勾選" confirmText="清空本次掃店勾選？" onConfirm={() => setChecks({})} />
          </div>
        }
      />
      <div className="mb-3">
        <ProgressBar value={done} total={total} accent={done === total ? 'gas' : 'gold'} />
      </div>
      <Checklist items={list} checked={checks} onToggle={(id) => setChecks((c) => ({ ...c, [id]: !c[id] }))} />
    </Card>
  )
}

function CraftingSopSection() {
  const { build } = useBuild()
  const { title, en, steps } = build.craftingGuide
  return (
    <div>
      <SectionTitle icon="hammer" title={title} en={en} accent="fire" />
      <div className="grid gap-3 md:grid-cols-2">
        {steps.map((s) => {
          const a = accentStyles[s.accent]
          return (
            <Card key={s.id} id={s.id} accent={s.accent} searchText={`Step ${s.step} ${collectText(s)}`}>
              <div className="mb-2.5 flex items-center gap-2.5">
                <span className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-lg text-sm font-black text-ink', a.solid)}>
                  {s.step}
                </span>
                <div>
                  <span className={cx('font-display text-[10px] tracking-[0.2em] uppercase', a.text)}>Step {s.step}</span>
                  <h3 className="font-bold leading-tight text-bone">
                    <HL text={s.title} />
                  </h3>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-bone/85">
                <Rich text={s.body} />
              </p>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function AffixGuidesSection() {
  const { build } = useBuild()
  return (
    <div>
      <SectionTitle icon="shield" title="各部位低造價詞綴指南" en="Budget Gear Affixes · T1 vs T2" />
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {build.gearAffixes.map((g) => {
          const Icon = iconMap[g.icon]
          return (
            <Card key={g.id} id={g.id} accent="gold" searchText={collectText(g)}>
              <div className="mb-2 flex items-center gap-2">
                <Icon className="h-4 w-4 shrink-0 text-gold" />
                <h3 className="font-bold text-bone">
                  <HL text={g.slot} />
                </h3>
              </div>
              {g.base && (
                <p className="mb-2.5 rounded border border-line bg-ink/50 px-2 py-1 text-xs text-ice">
                  基底：<HL text={g.base} />
                </p>
              )}
              <div className="space-y-2.5">
                <div>
                  <Badge accent="fire" className="mb-1">T1 必備</Badge>
                  <ul className="space-y-1 text-sm text-bone/90">
                    {g.t1.map((line, i) => (
                      <li key={i} className="flex gap-2 leading-relaxed">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-fire" />
                        <Rich text={line} />
                      </li>
                    ))}
                  </ul>
                </div>
                {g.t2.length > 0 && (
                  <div className="border-t border-line pt-2">
                    <Badge accent="ice" className="mb-1">T2 加分</Badge>
                    <ul className="space-y-1 text-sm text-bone/80">
                      {g.t2.map((line, i) => (
                        <li key={i} className="flex gap-2 leading-relaxed">
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ice" />
                          <Rich text={line} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function UniqueSuggestionsSection() {
  const { build } = useBuild()
  if (build.uniques.items.length === 0) return null
  return (
    <Card id="uniques" accent="gold" searchText={`暗金 ${build.uniques.note} ${collectText(build.uniques.items)}`}>
      <SectionTitle icon="sparkles" title="平價過渡暗金裝備參考（選配，非必需）" en="Optional Leveling Uniques" className="mb-3" />
      <Callout accent="gold" icon="coins" className="mb-3">
        <HL text={build.uniques.note} />
      </Callout>
      <ul className="space-y-2">
        {build.uniques.items.map((u) => (
          <li key={u.id} className="flex gap-2.5 rounded-lg border border-line bg-ink/40 px-3 py-2.5 text-sm leading-relaxed text-bone/90">
            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
            <Rich text={u.text} />
          </li>
        ))}
      </ul>
    </Card>
  )
}

function EndgameDefenseSection() {
  const { build } = useBuild()
  if (build.endgameDefense.cards.length === 0) return null
  return (
    <div>
      <SectionTitle icon="ring" title={build.endgameDefense.title} en={build.endgameDefense.en} accent="gas" />
      <div className="grid gap-3 md:grid-cols-2">
        {build.endgameDefense.cards.map((c) => {
          const Icon = iconMap[c.icon]
          const a = accentStyles[c.accent]
          return (
            <Card key={c.id} id={c.id} accent={c.accent} searchText={`混沌抗性 防禦 ${collectText(c)}`}>
              <div className="mb-2 flex items-center gap-2">
                <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-md border', a.border, a.bg)}>
                  <Icon className={cx('h-4 w-4', a.text)} />
                </span>
                <h3 className={cx('font-bold', a.text)}>
                  <HL text={c.title} />
                </h3>
              </div>
              <p className="text-sm leading-relaxed text-bone/85">
                <Rich text={c.body} />
              </p>
            </Card>
          )
        })}
      </div>
    </div>
  )
}

function FaqSection() {
  const { build } = useBuild()
  const entries = build.faq
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() => (entries[0] ? { [entries[0].id]: true } : {}))
  const { active, matches, hideUnmatched } = useSearch()

  useFocusEvent((id) => {
    if (entries.some((f) => f.id === id)) setOpenIds((prev) => ({ ...prev, [id]: true }))
  })

  if (entries.length === 0) return null
  return (
    <div>
      <SectionTitle icon="wrench" title="卡關自我診斷（FAQ）" en="Troubleshooting" accent="fire" />
      <div className="space-y-2.5">
        {entries.map((faq, idx) => {
          const hit = active && matches(collectText(faq))
          if (active && !hit && hideUnmatched) return null
          const expanded = !!openIds[faq.id] || hit
          return (
            <div
              key={faq.id}
              id={faq.id}
              className={cx('overflow-hidden rounded-xl border border-line bg-panel transition', hit && 'ring-2 ring-gold/70', active && !hit && 'opacity-35')}
            >
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpenIds((prev) => ({ ...prev, [faq.id]: !expanded }))}
                className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-panel2/60"
              >
                <HelpCircle className="h-4 w-4 shrink-0 text-fire" />
                <span className="min-w-0 flex-1 font-bold text-bone">
                  <span className="mr-2 text-xs text-gold">FAQ {idx + 1}</span>
                  <HL text={faq.q} />
                </span>
                <ChevronDown className={cx('h-4 w-4 shrink-0 text-mute transition', expanded && 'rotate-180')} />
              </button>
              {expanded && (
                <div className="border-t border-line bg-ink/40 px-4 py-3">
                  <ul className="space-y-1.5 text-sm leading-relaxed text-bone/90">
                    {faq.checks.map((c, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-fire" />
                        <Rich text={c} />
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function PersonalNotesSection() {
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
    const t = window.setTimeout(() => setSavedNotice(false), 1500)
    return () => window.clearTimeout(t)
  }, [notes])

  return (
    <Card id="personal-notes" accent="gold">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-gold/25 bg-gold/10">
            <NotebookPen className="h-4 w-4 text-gold" />
          </span>
          <div>
            <h2 className="text-lg font-bold leading-tight text-gold sm:text-xl">個人實戰筆記（{build.shortTitle}）</h2>
            <p className="compact-hide font-display text-[11px] tracking-[0.18em] text-dim uppercase">Per-Build Field Notes</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 text-xs text-dim">
            <Save className={cx('h-3.5 w-3.5', savedNotice ? 'text-gas' : 'text-dim')} />
            {savedNotice ? <span className="text-gas">已寫入本機存檔</span> : `${notes.length} 字`}
          </span>
          {notes.length > 0 && (
            <ConfirmButton
              label="清空筆記"
              confirmText="確定清空此流派筆記？"
              confirmLabel="確定清空"
              icon={<Trash2 className="h-3.5 w-3.5" />}
              onConfirm={() => setNotes('')}
            />
          )}
        </div>
      </div>

      <textarea
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder={build.notesPlaceholder}
        rows={6}
        aria-label="個人實戰筆記"
        className="w-full resize-y rounded-lg border border-line bg-ink/80 p-3 text-sm leading-relaxed text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
      />
    </Card>
  )
}
