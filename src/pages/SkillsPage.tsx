import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeftRight, Check, ChevronDown, ChevronUp, Copy, Sparkles } from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useGlobalState } from '../context/StoreContext'
import type { SimpleGem, SkillLink, SkillLoadoutSlot, SkillProgressionStage, SupportGem } from '../types/build'
import { Badge, Card, SubTabs } from '../components/ui/Card'
import { HL, Rich } from '../components/ui/Highlight'
import { copyText } from '../lib/browser'
import { iconMap } from '../lib/icons'
import { accentStyles, cx, gemTagStyles } from '../lib/styles'
import { collectText } from '../lib/text'

type SkillSubTab = 'by-level' | 'all'
type GemLangMode = 'both' | 'zh' | 'en'

interface CopyFeedback {
  key: string
  text: string
}

type CopyHandler = (key: string, text: string) => void

interface AliasItem {
  name: string
  en: string
  alias: string
}

export function SkillsPage() {
  const { build } = useBuild()
  const { main, spirit, backup } = build.skills
  const progression = build.skills.progression ?? []
  const hasProgression = progression.length > 0

  const [subTab, setSubTab] = useState<SkillSubTab>(hasProgression ? 'by-level' : 'all')
  const [gemLang, setGemLang] = useGlobalState<GemLangMode>('skillGemLang', 'both')
  const [passiveLevel] = useBuildState<number>('passive-level', 30)
  const [storedStageId, setStoredStageId] = useBuildState<string>('skill-stage-id', '')
  const [copied, setCopied] = useState<CopyFeedback | null>(null)
  const [showAliasTable, setShowAliasTable] = useState(false)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
    }
  }, [])

  const handleCopy: CopyHandler = (key, text) => {
    const clean = text.trim()
    if (!clean) return
    void copyText(clean).then((ok) => {
      if (!ok) return
      setCopied({ key, text: clean })
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => setCopied(null), 2000)
    })
  }

  /** 彙整本流派所有改過名或社群常有異譯的技能／輔助對照，供玩家核對 */
  const renamedGems = useMemo<AliasItem[]>(() => {
    const seen = new Set<string>()
    const out: AliasItem[] = []
    const push = (name: string, en: string, alias?: string) => {
      if (!alias) return
      const k = `${name}|${en}`
      if (seen.has(k)) return
      seen.add(k)
      out.push({ name, en, alias })
    }
    for (const g of main) {
      push(g.name, g.en, g.alias)
      for (const s of g.supports) {
        for (const o of s.options) push(o.name, o.en, o.alias)
      }
    }
    for (const g of [...spirit, ...backup]) push(g.name, g.en, g.alias)
    for (const st of progression) {
      for (const sl of st.slots) {
        push(sl.name, sl.en, sl.alias)
        for (const s of sl.supports) push(s.name, s.en, s.alias)
      }
    }
    return out
  }, [main, spirit, backup, progression])

  const levelMatchedStage = useMemo<SkillProgressionStage | undefined>(() => {
    const lv = Math.max(1, Math.min(85, Math.round(Number(passiveLevel) || 1)))
    return progression.find((p) => lv >= p.minLevel && lv <= p.maxLevel) ?? progression[0]
  }, [progression, passiveLevel])

  const activeStage = useMemo<SkillProgressionStage | undefined>(() => {
    if (!hasProgression) return undefined
    if (storedStageId) {
      const found = progression.find((p) => p.id === storedStageId)
      if (found) return found
    }
    return levelMatchedStage ?? progression[0]
  }, [hasProgression, storedStageId, progression, levelMatchedStage])

  const view: SkillSubTab = hasProgression ? subTab : 'all'

  return (
    <div className="space-y-3">
      {/* 頂部子分頁（依等級推薦放置 / 完整寶石總覽）＋ 中英雙語切換 */}
      <SubTabs
        ariaLabel="技能與寶石子分頁"
        value={view}
        onChange={setSubTab}
        items={
          hasProgression
            ? [
                { id: 'by-level', label: '依等級推薦放置', badge: activeStage?.short },
                { id: 'all', label: '完整寶石總覽', badge: main.length },
              ]
            : [{ id: 'all', label: '完整寶石總覽', badge: main.length }]
        }
        right={
          <div role="group" aria-label="寶石顯示語言" className="inline-flex rounded-full border border-line bg-panel p-0.5 text-[11px]">
            {(
              [
                { id: 'both', label: '中英雙語' },
                { id: 'zh', label: '繁中' },
                { id: 'en', label: 'EN' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setGemLang(opt.id)}
                className={cx(
                  'rounded-full px-2 py-0.5 font-bold transition',
                  gemLang === opt.id ? 'bg-gold text-ink' : 'text-mute hover:text-bone',
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        }
      />

      {/* 一鍵複製回饋條 ＋ 版本更名對照折疊鈕 */}
      <div
        className={cx(
          'flex flex-wrap items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-[11px] transition',
          copied ? 'border-gas/60 bg-gas/12 text-gas' : 'border-line bg-panel/70 text-mute',
        )}
      >
        <div className="flex min-w-0 items-center gap-1.5">
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0 text-gas" />
              <span className="truncate font-semibold">
                已複製「<span className="text-bone">{copied.text}</span>」— 可直接貼到遊戲未切割寶石搜尋欄
              </span>
            </>
          ) : (
            <>
              <Copy className="h-3 w-3 shrink-0 text-gold" />
              <span>
                點任一技能或輔助名稱即可<strong className="text-bone">一鍵複製</strong>
                {gemLang === 'both' ? '（點中文複製繁中、點英文複製 EN）' : ''}
              </span>
            </>
          )}
        </div>

        {renamedGems.length > 0 && (
          <button
            type="button"
            onClick={() => setShowAliasTable((v) => !v)}
            className={cx(
              'inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition',
              showAliasTable
                ? 'border-gold/60 bg-gold/15 text-gold'
                : 'border-line bg-ink text-mute hover:border-gold/50 hover:text-bone',
            )}
          >
            <ArrowLeftRight className="h-3 w-3" />
            <span>更名對照 ({renamedGems.length})</span>
            {showAliasTable ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>
        )}
      </div>

      {/* 展開的版本更名對照表（點中文或英文同樣可複製） */}
      {showAliasTable && renamedGems.length > 0 && (
        <div className="rounded-xl border border-gold/30 bg-panel p-2.5 text-xs">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-1 text-[11px]">
            <span className="font-bold text-gold">PoE2 官方繁中／英文更名對照（點現用名稱直接複製）</span>
            <span className="text-dim">PoE2DB 繁中與英文現行譯名</span>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2">
            {renamedGems.map((item) => {
              const zhKey = `alias-zh-${item.en}`
              const enKey = `alias-en-${item.en}`
              return (
                <div
                  key={`${item.name}-${item.en}`}
                  className="flex flex-wrap items-center justify-between gap-1.5 rounded-lg border border-line bg-ink/60 px-2 py-1"
                >
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleCopy(zhKey, item.name)}
                      title={`點擊複製「${item.name}」`}
                      className={cx(
                        'inline-flex items-center gap-1 rounded px-1 py-0.5 font-bold transition',
                        copied?.key === zhKey ? 'bg-gas/20 text-gas' : 'text-bone hover:bg-gold/15 hover:text-gold',
                      )}
                    >
                      {copied?.key === zhKey ? <Check className="h-2.5 w-2.5" /> : <Copy className="h-2.5 w-2.5 opacity-60" />}
                      <span>{item.name}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(enKey, item.en)}
                      title={`Click to copy "${item.en}"`}
                      className={cx(
                        'inline-flex items-center gap-0.5 rounded px-1 py-0.5 font-mono text-[10px] transition',
                        copied?.key === enKey ? 'bg-gas/20 text-gas' : 'text-mute hover:bg-gold/15 hover:text-bone',
                      )}
                    >
                      <span>{item.en}</span>
                    </button>
                  </div>
                  <span className="text-[10px] text-dim">{item.alias}</span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {view === 'by-level' && activeStage ? (
        <div className="space-y-3">
          {/* 等級階段切換列（可一鍵同步天賦頁等級滑桿） */}
          <div className="rounded-xl border border-gold/30 bg-panel p-2.5 sm:p-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="技能等級階段">
                {progression.map((st) => {
                  const selected = st.id === activeStage.id
                  const isSyncedLv = levelMatchedStage?.id === st.id
                  return (
                    <button
                      key={st.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setStoredStageId(st.id)}
                      className={cx(
                        'inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-bold transition',
                        selected
                          ? cx(accentStyles[st.accent].solid, 'border-transparent text-ink')
                          : 'border-line bg-ink text-mute hover:border-gold/50 hover:text-bone',
                      )}
                    >
                      <span>{st.short}</span>
                      {isSyncedLv && !selected && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
                    </button>
                  )
                })}
              </div>

              {levelMatchedStage && activeStage.id !== levelMatchedStage.id && (
                <button
                  type="button"
                  onClick={() => setStoredStageId(levelMatchedStage.id)}
                  className="inline-flex items-center gap-1 rounded-md border border-gold/45 bg-gold/12 px-2 py-1 text-[11px] font-semibold text-gold hover:bg-gold hover:text-ink"
                >
                  <Sparkles className="h-3 w-3" />
                  同步 Lv.{Math.round(Number(passiveLevel) || 1)}
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-baseline gap-2 text-xs">
              <Badge accent={activeStage.accent}>{activeStage.range}</Badge>
              <span className="font-bold text-bone">{activeStage.title}</span>
              <span className="text-mute">— {activeStage.summary}</span>
            </div>
          </div>

          {/* 推薦技能鍵位與輔助串連卡片 */}
          <div className="space-y-2">
            {activeStage.slots.map((slot, idx) => (
              <ProgressionSlotCard
                key={`${activeStage.id}-${idx}`}
                slotKeyId={`${activeStage.id}-${idx}`}
                slot={slot}
                lang={gemLang}
                copiedKey={copied?.key ?? null}
                onCopy={handleCopy}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {/* 完整主技能卡片（含中英雙語可複製輔助膠囊） */}
          <div className="grid gap-2.5 lg:grid-cols-2">
            {main.map((g) => (
              <SkillCard
                key={g.id}
                gem={g}
                lang={gemLang}
                copiedKey={copied?.key ?? null}
                onCopy={handleCopy}
              />
            ))}
          </div>

          {(spirit.length > 0 || backup.length > 0) && (
            <div className="grid gap-2.5 md:grid-cols-2">
              {spirit.length > 0 && (
                <Card accent="fire" searchText={`精魂光環 Spirit ${collectText(spirit)}`}>
                  <div className="mb-2 text-xs font-bold text-fire">精魂光環（Spirit Auras）</div>
                  <div className="space-y-1.5">
                    {spirit.map((g) => (
                      <CompactGemRow
                        key={g.id}
                        gem={g}
                        lang={gemLang}
                        copiedKey={copied?.key ?? null}
                        onCopy={handleCopy}
                      />
                    ))}
                  </div>
                </Card>
              )}
              {backup.length > 0 && (
                <Card accent="ice" searchText={`過渡備用 Utility ${collectText(backup)}`}>
                  <div className="mb-2 text-xs font-bold text-ice">過渡與功能備用（Leveling Utility）</div>
                  <div className="space-y-1.5">
                    {backup.map((g) => (
                      <CompactGemRow
                        key={g.id}
                        gem={g}
                        lang={gemLang}
                        copiedKey={copied?.key ?? null}
                        onCopy={handleCopy}
                      />
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function WeaponSetBadge({ set }: { set?: SkillLink['weaponSet'] }) {
  if (set === 'set1') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#f87171]/60 bg-[#f87171]/15 px-2 py-0.5 text-[10px] font-bold text-[#f87171]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#f87171]" />
        Set I
      </span>
    )
  }
  if (set === 'set2') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#4ade80]/60 bg-[#4ade80]/15 px-2 py-0.5 text-[10px] font-bold text-[#4ade80]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
        Set II
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold text-gold">
      共用
    </span>
  )
}

/** 可點擊複製的技能名稱組（中英雙語模式可分別點中文或英文複製） */
function CopyableGemTitle({
  idPrefix,
  name,
  en,
  alias,
  lang,
  textClass,
  size = 'md',
  copiedKey,
  onCopy,
}: {
  idPrefix: string
  name: string
  en: string
  alias?: string
  lang: GemLangMode
  textClass: string
  size?: 'sm' | 'md'
  copiedKey: string | null
  onCopy: CopyHandler
}) {
  const zhKey = `${idPrefix}:zh`
  const enKey = `${idPrefix}:en`
  const zhCopied = copiedKey === zhKey
  const enCopied = copiedKey === enKey
  const aliasTip = alias ? ` · ${alias}` : ''

  if (lang === 'en') {
    return (
      <button
        type="button"
        onClick={() => onCopy(enKey, en)}
        title={`點擊複製英文「${en}」${aliasTip}`}
        className={cx(
          'group inline-flex items-center gap-1 rounded-md px-1 -mx-1 py-0.5 text-left transition',
          enCopied ? 'bg-gas/20 text-gas' : 'hover:bg-gold/12',
        )}
      >
        <span className={cx(size === 'md' ? 'text-sm font-black sm:text-base' : 'text-xs font-bold', enCopied ? 'text-gas' : textClass)}>
          <HL text={en} />
        </span>
        {enCopied ? (
          <Check className="h-3 w-3 shrink-0 text-gas" />
        ) : (
          <Copy className="h-3 w-3 shrink-0 text-dim opacity-60 transition group-hover:text-gold group-hover:opacity-100" />
        )}
      </button>
    )
  }

  if (lang === 'zh') {
    return (
      <button
        type="button"
        onClick={() => onCopy(zhKey, name)}
        title={`點擊複製繁中「${name}」${aliasTip}`}
        className={cx(
          'group inline-flex items-center gap-1 rounded-md px-1 -mx-1 py-0.5 text-left transition',
          zhCopied ? 'bg-gas/20 text-gas' : 'hover:bg-gold/12',
        )}
      >
        <span className={cx(size === 'md' ? 'text-sm font-black sm:text-base' : 'text-xs font-bold', zhCopied ? 'text-gas' : textClass)}>
          <HL text={name} />
        </span>
        {zhCopied ? (
          <Check className="h-3 w-3 shrink-0 text-gas" />
        ) : (
          <Copy className="h-3 w-3 shrink-0 text-dim opacity-60 transition group-hover:text-gold group-hover:opacity-100" />
        )}
      </button>
    )
  }

  return (
    <div className="flex flex-wrap items-center gap-1">
      <button
        type="button"
        onClick={() => onCopy(zhKey, name)}
        title={`點擊複製繁中「${name}」${aliasTip}`}
        className={cx(
          'group inline-flex items-center gap-1 rounded-md px-1 -ml-1 py-0.5 text-left transition',
          zhCopied ? 'bg-gas/20 text-gas' : 'hover:bg-gold/12',
        )}
      >
        <span className={cx(size === 'md' ? 'text-sm font-black sm:text-base' : 'text-xs font-bold', zhCopied ? 'text-gas' : textClass)}>
          <HL text={name} />
        </span>
        {zhCopied ? (
          <Check className="h-3 w-3 shrink-0 text-gas" />
        ) : (
          <Copy className="h-2.5 w-2.5 shrink-0 text-dim opacity-55 transition group-hover:text-gold group-hover:opacity-100" />
        )}
      </button>
      <button
        type="button"
        onClick={() => onCopy(enKey, en)}
        title={`點擊複製英文「${en}」${aliasTip}`}
        className={cx(
          'group inline-flex items-center gap-0.5 rounded border px-1.5 py-px text-[11px] transition',
          enCopied
            ? 'border-gas/60 bg-gas/20 font-semibold text-gas'
            : 'border-transparent bg-ink/50 text-mute hover:border-gold/45 hover:bg-gold/10 hover:text-bone',
        )}
      >
        <span>
          <HL text={en} />
        </span>
        {enCopied ? (
          <Check className="h-2.5 w-2.5 shrink-0 text-gas" />
        ) : (
          <Copy className="h-2.5 w-2.5 shrink-0 opacity-0 transition group-hover:opacity-90" />
        )}
      </button>
    </div>
  )
}

function SupportChip({
  idPrefix,
  gem,
  lang,
  copiedKey,
  onCopy,
}: {
  idPrefix: string
  gem: SupportGem
  lang: GemLangMode
  copiedKey: string | null
  onCopy: CopyHandler
}) {
  const zhKey = `${idPrefix}:zh`
  const enKey = `${idPrefix}:en`
  const zhCopied = copiedKey === zhKey
  const enCopied = copiedKey === enKey
  const anyCopied = zhCopied || enCopied
  const aliasTip = gem.alias ? ` · ${gem.alias}` : ''

  if (lang === 'en') {
    return (
      <button
        type="button"
        onClick={() => onCopy(enKey, gem.en)}
        title={`點擊複製「${gem.en}」${aliasTip}`}
        className={cx(
          'group inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition',
          enCopied
            ? 'border-gas/70 bg-gas/20 text-gas'
            : 'border-line bg-ink/80 hover:border-gold/55 hover:bg-gold/10',
        )}
      >
        <span className={cx('h-2 w-2 shrink-0 rounded-full', gemTagStyles[gem.tag].dot)} />
        <span className={cx('font-semibold', enCopied ? 'text-gas' : 'text-bone')}>
          <HL text={gem.en} />
        </span>
        {enCopied ? (
          <Check className="h-2.5 w-2.5 shrink-0 text-gas" />
        ) : (
          <Copy className="h-2.5 w-2.5 shrink-0 text-dim opacity-55 group-hover:text-gold group-hover:opacity-100" />
        )}
      </button>
    )
  }

  if (lang === 'zh') {
    return (
      <button
        type="button"
        onClick={() => onCopy(zhKey, gem.name)}
        title={`點擊複製「${gem.name}」${aliasTip}`}
        className={cx(
          'group inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs transition',
          zhCopied
            ? 'border-gas/70 bg-gas/20 text-gas'
            : 'border-line bg-ink/80 hover:border-gold/55 hover:bg-gold/10',
        )}
      >
        <span className={cx('h-2 w-2 shrink-0 rounded-full', gemTagStyles[gem.tag].dot)} />
        <span className={cx('font-semibold', zhCopied ? 'text-gas' : 'text-bone')}>
          <HL text={gem.name} />
        </span>
        {zhCopied ? (
          <Check className="h-2.5 w-2.5 shrink-0 text-gas" />
        ) : (
          <Copy className="h-2.5 w-2.5 shrink-0 text-dim opacity-55 group-hover:text-gold group-hover:opacity-100" />
        )}
      </button>
    )
  }

  return (
    <span
      className={cx(
        'inline-flex items-center gap-0.5 rounded-full border py-0.5 pl-2 pr-1.5 text-xs transition',
        anyCopied ? 'border-gas/70 bg-gas/15' : 'border-line bg-ink/80',
      )}
    >
      <span className={cx('mr-0.5 h-2 w-2 shrink-0 rounded-full', gemTagStyles[gem.tag].dot)} />
      <button
        type="button"
        onClick={() => onCopy(zhKey, gem.name)}
        title={`點擊複製繁中「${gem.name}」${aliasTip}`}
        className={cx(
          'inline-flex items-center gap-0.5 rounded px-0.5 font-semibold transition',
          zhCopied ? 'text-gas' : 'text-bone hover:text-gold',
        )}
      >
        <HL text={gem.name} />
        {zhCopied && <Check className="h-2.5 w-2.5 text-gas" />}
      </button>
      <button
        type="button"
        onClick={() => onCopy(enKey, gem.en)}
        title={`點擊複製英文「${gem.en}」${aliasTip}`}
        className={cx(
          'inline-flex items-center gap-0.5 rounded px-1 text-[10px] transition',
          enCopied ? 'font-semibold text-gas' : 'text-mute hover:bg-gold/15 hover:text-bone',
        )}
      >
        <HL text={gem.en} />
        {enCopied && <Check className="h-2.5 w-2.5 text-gas" />}
      </button>
    </span>
  )
}

function ProgressionSlotCard({
  slotKeyId,
  slot,
  lang,
  copiedKey,
  onCopy,
}: {
  slotKeyId: string
  slot: SkillLoadoutSlot
  lang: GemLangMode
  copiedKey: string | null
  onCopy: CopyHandler
}) {
  const t = gemTagStyles[slot.tag]
  const accent = slot.tag === 'phys' || slot.tag === 'utility' ? 'gold' : slot.tag
  const isHighlight = slot.changeNote?.startsWith('★')

  return (
    <Card
      accent={accent}
      searchText={`${slot.slotKey} ${slot.name} ${slot.en} ${slot.alias ?? ''} ${slot.gemTier ?? ''} ${slot.changeNote ?? ''} ${collectText(slot.supports)}`}
      className={cx(isHighlight && 'ring-1 ring-gold/45')}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <span className="inline-flex min-w-11 justify-center rounded-md border border-gold/50 bg-gold/15 px-2 py-0.5 font-mono text-[11px] font-black text-gold">
            {slot.slotKey}
          </span>
          <CopyableGemTitle
            idPrefix={`prog:${slotKeyId}`}
            name={slot.name}
            en={slot.en}
            alias={slot.alias}
            lang={lang}
            textClass={t.text}
            copiedKey={copiedKey}
            onCopy={onCopy}
          />
          {slot.gemTier && (
            <span className="rounded bg-ink px-1.5 py-px font-mono text-[10px] text-dim">{slot.gemTier}</span>
          )}
        </div>
        <WeaponSetBadge set={slot.weaponSet} />
      </div>

      {slot.supports.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-[10px] font-semibold text-dim">輔助：</span>
          {slot.supports.map((s) => (
            <SupportChip
              key={s.en}
              idPrefix={`prog:${slotKeyId}:sup:${s.en}`}
              gem={s}
              lang={lang}
              copiedKey={copiedKey}
              onCopy={onCopy}
            />
          ))}
        </div>
      )}

      {slot.changeNote && (
        <p className={cx('mt-1.5 text-xs leading-relaxed', isHighlight ? 'font-semibold text-gold' : 'text-mute')}>
          <HL text={slot.changeNote} />
        </p>
      )}
    </Card>
  )
}

function SkillCard({
  gem,
  lang,
  copiedKey,
  onCopy,
}: {
  gem: SkillLink
  lang: GemLangMode
  copiedKey: string | null
  onCopy: CopyHandler
}) {
  const t = gemTagStyles[gem.tag]
  const Icon = iconMap[gem.icon]
  const accent = gem.tag === 'phys' || gem.tag === 'utility' ? 'gold' : gem.tag

  return (
    <Card
      id={gem.id}
      accent={accent}
      searchText={`${collectText(gem)} ${gem.weaponSet === 'set1' ? 'Weapon Set I' : gem.weaponSet === 'set2' ? 'Weapon Set II' : '共用'}`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-lg border', t.border, t.bg)}>
            <Icon className={cx('h-4 w-4', t.text)} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <CopyableGemTitle
                idPrefix={`skill:${gem.id}`}
                name={gem.name}
                en={gem.en}
                alias={gem.alias}
                lang={lang}
                textClass={t.text}
                copiedKey={copiedKey}
                onCopy={onCopy}
              />
              <span className="rounded bg-ink px-1.5 py-px font-mono text-[10px] text-dim">{gem.unlock}</span>
            </div>
          </div>
        </div>
        <WeaponSetBadge set={gem.weaponSet} />
      </div>

      {/* 輔助寶石中英雙語可複製膠囊 */}
      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        {gem.supports.map((s, i) =>
          s.options.length === 1 ? (
            <SupportChip
              key={`${gem.id}-s-${i}`}
              idPrefix={`skill:${gem.id}:s:${i}:0`}
              gem={s.options[0]}
              lang={lang}
              copiedKey={copiedKey}
              onCopy={onCopy}
            />
          ) : (
            <span
              key={`${gem.id}-s-${i}`}
              className="inline-flex flex-wrap items-center gap-1 rounded-full border border-gold/30 bg-ink/40 px-1.5 py-0.5"
            >
              {s.options.map((o, j) => (
                <span key={o.en} className="inline-flex items-center gap-1">
                  {j > 0 && <span className="text-[10px] font-bold text-gold">或</span>}
                  <SupportChip
                    idPrefix={`skill:${gem.id}:s:${i}:${j}`}
                    gem={o}
                    lang={lang}
                    copiedKey={copiedKey}
                    onCopy={onCopy}
                  />
                </span>
              ))}
            </span>
          ),
        )}
      </div>

      {/* 1 句簡短用途 */}
      <p className="text-xs leading-relaxed text-bone/80">
        <Rich text={gem.usage} />
      </p>
    </Card>
  )
}

function CompactGemRow({
  gem,
  lang,
  copiedKey,
  onCopy,
}: {
  gem: SimpleGem
  lang: GemLangMode
  copiedKey: string | null
  onCopy: CopyHandler
}) {
  const t = gemTagStyles[gem.tag]
  return (
    <div id={gem.id} className="flex items-start gap-2 rounded-lg border border-line bg-ink/50 px-2.5 py-1.5 text-xs">
      <span className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', t.dot)} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <CopyableGemTitle
            idPrefix={`simple:${gem.id}`}
            name={gem.name}
            en={gem.en}
            alias={gem.alias}
            lang={lang}
            textClass={t.text}
            size="sm"
            copiedKey={copiedKey}
            onCopy={onCopy}
          />
          <span className="ml-auto text-[10px] text-gold/80">{gem.timing}</span>
        </div>
        <p className="mt-0.5 text-bone/80">
          <Rich text={gem.desc} />
        </p>
      </div>
    </div>
  )
}
