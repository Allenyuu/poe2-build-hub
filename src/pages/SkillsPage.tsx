import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown,
  ArrowLeftRight,
  ArrowUp,
  BookOpen,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useGlobalState } from '../context/StoreContext'
import type {
  GemQualityPriority,
  SimpleGem,
  SkillLink,
  SkillLoadoutSlot,
  SkillProgressionStage,
  SkillUsageGuide,
  SupportGem,
  WeaponSetId,
} from '../types/build'
import { EditModeBanner } from '../components/EditModeBanner'
import { GemPickerModal } from '../components/skills/GemPickerModal'
import type { GemPickerMode, PickedGem } from '../components/skills/GemPickerModal'
import { Badge, Card, SubTabs } from '../components/ui/Card'
import { HL, Rich } from '../components/ui/Highlight'
import { copyText, uid } from '../lib/browser'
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

type PickerTarget =
  | { kind: 'add-main' }
  | { kind: 'replace-main'; skillId: string }
  | { kind: 'add-support'; skillId: string }
  | { kind: 'add-spirit' }
  | { kind: 'add-backup' }

const QUALITY_META: Record<GemQualityPriority, { label: string; cls: string }> = {
  high: { label: '品質優先：高', cls: 'border-fire/55 bg-fire/15 text-fire' },
  medium: { label: '品質優先：中', cls: 'border-gold/55 bg-gold/15 text-gold' },
  low: { label: '品質優先：低', cls: 'border-line bg-ink text-mute' },
}

const NEXT_WEAPON_SET: Record<WeaponSetId, WeaponSetId> = {
  shared: 'set1',
  set1: 'set2',
  set2: 'shared',
}

export function SkillsPage() {
  const { build, editMode, updateActiveBuild } = useBuild()
  const { main, spirit, backup } = build.skills
  const progression = build.skills.progression ?? []
  const hasProgression = progression.length > 0

  const [subTab, setSubTab] = useState<SkillSubTab>(hasProgression && !editMode ? 'by-level' : 'all')
  const [gemLang, setGemLang] = useGlobalState<GemLangMode>('skillGemLang', 'both')
  const [passiveLevel] = useBuildState<number>('passive-level', 30)
  const [storedStageId, setStoredStageId] = useBuildState<string>('skill-stage-id', '')
  const [copied, setCopied] = useState<CopyFeedback | null>(null)
  const [showAliasTable, setShowAliasTable] = useState(false)
  const [expandedGuides, setExpandedGuides] = useState<Record<string, boolean>>({})
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null)
  const timerRef = useRef<number | null>(null)

  useEffect(() => {
    if (editMode) setSubTab('all')
  }, [editMode])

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

  /** 所有具備使用說明的技能 ID（供「展開全部說明 / 收合全部說明」使用） */
  const guideIds = useMemo(() => {
    const ids: string[] = []
    for (const g of main) if (g.usageGuide) ids.push(g.id)
    for (const g of spirit) if (g.usageGuide) ids.push(g.id)
    for (const g of backup) if (g.usageGuide) ids.push(g.id)
    return ids
  }, [main, spirit, backup])

  const allGuidesExpanded = guideIds.length > 0 && guideIds.every((id) => Boolean(expandedGuides[id]))

  const toggleAllGuides = () => {
    if (allGuidesExpanded) {
      setExpandedGuides({})
    } else {
      const next: Record<string, boolean> = {}
      guideIds.forEach((id) => {
        next[id] = true
      })
      setExpandedGuides(next)
    }
  }

  const toggleGuide = (id: string) => {
    setExpandedGuides((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  /** 彙整本流派所有改過名或社群常有異譯的技能／輔助對照 */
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

  /* ===== 編輯模式操作函式（直接自動存檔至 user-data.json） ===== */
  const handlePickerSelect = (picked: PickedGem) => {
    if (!pickerTarget) return
    if (pickerTarget.kind === 'add-main') {
      const created: SkillLink = {
        id: `gem-${uid()}`,
        category: '主力技能',
        name: picked.name,
        en: picked.en,
        alias: picked.alias,
        unlock: picked.tier ?? 'Lv 1+',
        tag: picked.tag,
        icon: picked.tag === 'ice' ? 'snowflake' : picked.tag === 'fire' ? 'flame' : picked.tag === 'gas' ? 'bomb' : 'crosshair',
        supports: [],
        usage: '點擊下方「編輯說明」補充施放時機與實戰操作技巧。',
        weaponSet: 'shared',
      }
      updateActiveBuild((prev) => ({
        ...prev,
        skills: { ...prev.skills, main: [...prev.skills.main, created] },
      }))
    } else if (pickerTarget.kind === 'replace-main') {
      updateActiveBuild((prev) => ({
        ...prev,
        skills: {
          ...prev.skills,
          main: prev.skills.main.map((g) =>
            g.id === pickerTarget.skillId
              ? { ...g, name: picked.name, en: picked.en, alias: picked.alias, tag: picked.tag, unlock: picked.tier ?? g.unlock }
              : g,
          ),
        },
      }))
    } else if (pickerTarget.kind === 'add-support') {
      updateActiveBuild((prev) => ({
        ...prev,
        skills: {
          ...prev.skills,
          main: prev.skills.main.map((g) => {
            if (g.id !== pickerTarget.skillId || g.supports.length >= 5) return g
            return {
              ...g,
              supports: [...g.supports, { options: [{ name: picked.name, en: picked.en, alias: picked.alias, tag: picked.tag }] }],
            }
          }),
        },
      }))
    } else if (pickerTarget.kind === 'add-spirit') {
      const created: SimpleGem = {
        id: `sp-${uid()}`,
        name: picked.name,
        en: picked.en,
        alias: picked.alias,
        tag: picked.tag,
        timing: picked.tier ?? '精魂 30',
        desc: '常駐精魂光環，進圖確認精魂上限避免自動關閉。',
      }
      updateActiveBuild((prev) => ({
        ...prev,
        skills: { ...prev.skills, spirit: [...prev.skills.spirit, created] },
      }))
    } else if (pickerTarget.kind === 'add-backup') {
      const created: SimpleGem = {
        id: `bk-${uid()}`,
        name: picked.name,
        en: picked.en,
        alias: picked.alias,
        tag: picked.tag,
        timing: picked.tier ?? '功能備用',
        desc: '過渡或特定頭目情境替換使用。',
      }
      updateActiveBuild((prev) => ({
        ...prev,
        skills: { ...prev.skills, backup: [...prev.skills.backup, created] },
      }))
    }
  }

  const moveMainSkill = (idx: number, dir: -1 | 1) => {
    updateActiveBuild((prev) => {
      const list = [...prev.skills.main]
      const target = idx + dir
      if (target < 0 || target >= list.length) return prev
      ;[list[idx], list[target]] = [list[target], list[idx]]
      return { ...prev, skills: { ...prev.skills, main: list } }
    })
  }

  const deleteMainSkill = (id: string) => {
    updateActiveBuild((prev) => ({
      ...prev,
      skills: { ...prev.skills, main: prev.skills.main.filter((g) => g.id !== id) },
    }))
  }

  const updateMainSkill = (id: string, fn: (g: SkillLink) => SkillLink) => {
    updateActiveBuild((prev) => ({
      ...prev,
      skills: { ...prev.skills, main: prev.skills.main.map((g) => (g.id === id ? fn(g) : g)) },
    }))
  }

  const updateSimpleGem = (group: 'spirit' | 'backup', id: string, fn: (g: SimpleGem) => SimpleGem) => {
    updateActiveBuild((prev) => ({
      ...prev,
      skills: { ...prev.skills, [group]: prev.skills[group].map((g) => (g.id === id ? fn(g) : g)) },
    }))
  }

  const deleteSimpleGem = (group: 'spirit' | 'backup', id: string) => {
    updateActiveBuild((prev) => ({
      ...prev,
      skills: { ...prev.skills, [group]: prev.skills[group].filter((g) => g.id !== id) },
    }))
  }

  const pickerMode: GemPickerMode =
    pickerTarget?.kind === 'add-support' ? 'support' : pickerTarget?.kind === 'add-spirit' ? 'spirit' : 'active'

  const pickerTitle =
    pickerTarget?.kind === 'add-support'
      ? '選擇輔助寶石（最多 5 連）'
      : pickerTarget?.kind === 'add-spirit'
        ? '新增精魂光環 / 常駐增益'
        : pickerTarget?.kind === 'replace-main'
          ? '更換主動技能'
          : pickerTarget?.kind === 'add-backup'
            ? '新增過渡／功能備用技能'
            : '新增主動技能組'

  return (
    <div className="space-y-3">
      <EditModeBanner hint="可點選組裝技能與輔助寶石、切換 Weapon Set，並填寫實戰使用說明" />

      {/* 頂部子分頁 ＋ 展開全部說明 ＋ 中英雙語切換 */}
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
          <div className="flex flex-wrap items-center gap-1.5">
            {view === 'all' && guideIds.length > 0 && (
              <button
                type="button"
                onClick={toggleAllGuides}
                className={cx(
                  'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold transition',
                  allGuidesExpanded
                    ? 'border-gold/60 bg-gold/15 text-gold'
                    : 'border-line bg-panel text-mute hover:border-gold/45 hover:text-bone',
                )}
              >
                <BookOpen className="h-3 w-3" />
                <span>{allGuidesExpanded ? '收合全部說明' : '展開全部說明'}</span>
              </button>
            )}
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

      {/* 展開的版本更名對照表 */}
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
          {/* 等級階段切換列 */}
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
          {/* 編輯模式快速新增列 */}
          {editMode && (
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setPickerTarget({ kind: 'add-main' })}
                className="inline-flex items-center gap-1 rounded-lg bg-gold px-2.5 py-1.5 text-xs font-black text-ink hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                新增主技能組
              </button>
              <button
                type="button"
                onClick={() => setPickerTarget({ kind: 'add-spirit' })}
                className="inline-flex items-center gap-1 rounded-lg border border-fire/50 bg-fire/15 px-2.5 py-1.5 text-xs font-bold text-fire hover:bg-fire hover:text-ink"
              >
                <Plus className="h-3.5 w-3.5" />
                新增精魂光環
              </button>
              <button
                type="button"
                onClick={() => setPickerTarget({ kind: 'add-backup' })}
                className="inline-flex items-center gap-1 rounded-lg border border-ice/50 bg-ice/15 px-2.5 py-1.5 text-xs font-bold text-ice hover:bg-ice hover:text-ink"
              >
                <Plus className="h-3.5 w-3.5" />
                新增備用技能
              </button>
            </div>
          )}

          {/* 完整主技能卡片 */}
          {main.length > 0 ? (
            <div className="grid gap-2.5 lg:grid-cols-2">
              {main.map((g, idx) => (
                <SkillCard
                  key={g.id}
                  gem={g}
                  index={idx}
                  total={main.length}
                  lang={gemLang}
                  editMode={editMode}
                  guideOpen={Boolean(expandedGuides[g.id])}
                  onToggleGuide={() => toggleGuide(g.id)}
                  copiedKey={copied?.key ?? null}
                  onCopy={handleCopy}
                  onMove={(dir) => moveMainSkill(idx, dir)}
                  onDelete={() => deleteMainSkill(g.id)}
                  onCycleWeaponSet={() =>
                    updateMainSkill(g.id, (cur) => ({
                      ...cur,
                      weaponSet: NEXT_WEAPON_SET[cur.weaponSet ?? 'shared'],
                    }))
                  }
                  onReplaceSkill={() => setPickerTarget({ kind: 'replace-main', skillId: g.id })}
                  onAddSupport={() => setPickerTarget({ kind: 'add-support', skillId: g.id })}
                  onRemoveSupport={(supIdx) =>
                    updateMainSkill(g.id, (cur) => ({
                      ...cur,
                      supports: cur.supports.filter((_, i) => i !== supIdx),
                    }))
                  }
                  onUpdate={(fn) => updateMainSkill(g.id, fn)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line bg-panel/60 p-6 text-center text-xs text-mute">
              目前尚未加入主技能組。{editMode ? '點擊上方「＋ 新增主技能組」從資料庫點選或自訂建立。' : ''}
            </div>
          )}

          {(spirit.length > 0 || backup.length > 0 || editMode) && (
            <div className="grid gap-2.5 md:grid-cols-2">
              {(spirit.length > 0 || editMode) && (
                <Card accent="fire" searchText={`精魂光環 Spirit ${collectText(spirit)}`}>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-fire">精魂光環（Spirit Auras）</span>
                    {editMode && (
                      <button
                        type="button"
                        onClick={() => setPickerTarget({ kind: 'add-spirit' })}
                        className="inline-flex items-center gap-0.5 rounded border border-fire/50 bg-fire/15 px-1.5 py-0.5 text-[10px] font-bold text-fire hover:bg-fire hover:text-ink"
                      >
                        <Plus className="h-2.5 w-2.5" />
                        加入
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {spirit.map((g) => (
                      <CompactGemRow
                        key={g.id}
                        gem={g}
                        lang={gemLang}
                        editMode={editMode}
                        guideOpen={Boolean(expandedGuides[g.id])}
                        onToggleGuide={() => toggleGuide(g.id)}
                        copiedKey={copied?.key ?? null}
                        onCopy={handleCopy}
                        onDelete={() => deleteSimpleGem('spirit', g.id)}
                        onUpdate={(fn) => updateSimpleGem('spirit', g.id, fn)}
                      />
                    ))}
                    {spirit.length === 0 && <p className="text-[11px] text-dim">尚未加入精魂光環。</p>}
                  </div>
                </Card>
              )}
              {(backup.length > 0 || editMode) && (
                <Card accent="ice" searchText={`過渡備用 Utility ${collectText(backup)}`}>
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ice">過渡與功能備用（Leveling Utility）</span>
                    {editMode && (
                      <button
                        type="button"
                        onClick={() => setPickerTarget({ kind: 'add-backup' })}
                        className="inline-flex items-center gap-0.5 rounded border border-ice/50 bg-ice/15 px-1.5 py-0.5 text-[10px] font-bold text-ice hover:bg-ice hover:text-ink"
                      >
                        <Plus className="h-2.5 w-2.5" />
                        加入
                      </button>
                    )}
                  </div>
                  <div className="space-y-1.5">
                    {backup.map((g) => (
                      <CompactGemRow
                        key={g.id}
                        gem={g}
                        lang={gemLang}
                        editMode={editMode}
                        guideOpen={Boolean(expandedGuides[g.id])}
                        onToggleGuide={() => toggleGuide(g.id)}
                        copiedKey={copied?.key ?? null}
                        onCopy={handleCopy}
                        onDelete={() => deleteSimpleGem('backup', g.id)}
                        onUpdate={(fn) => updateSimpleGem('backup', g.id, fn)}
                      />
                    ))}
                    {backup.length === 0 && <p className="text-[11px] text-dim">尚未加入過渡備用技能。</p>}
                  </div>
                </Card>
              )}
            </div>
          )}
        </div>
      )}

      <GemPickerModal
        open={pickerTarget !== null}
        mode={pickerMode}
        title={pickerTitle}
        onPick={handlePickerSelect}
        onClose={() => setPickerTarget(null)}
      />
    </div>
  )
}

function WeaponSetBadge({ set, clickable, onClick }: { set?: SkillLink['weaponSet']; clickable?: boolean; onClick?: () => void }) {
  const inner =
    set === 'set1' ? (
      <>
        <span className="h-1.5 w-1.5 rounded-full bg-[#f87171]" />
        Set I
      </>
    ) : set === 'set2' ? (
      <>
        <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
        Set II
      </>
    ) : (
      '共用'
    )

  const cls =
    set === 'set1'
      ? 'border-[#f87171]/60 bg-[#f87171]/15 text-[#f87171]'
      : set === 'set2'
        ? 'border-[#4ade80]/60 bg-[#4ade80]/15 text-[#4ade80]'
        : 'border-gold/40 bg-gold/10 text-gold'

  if (clickable && onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        title="點擊切換 Weapon Set（共用 ➔ Set I ➔ Set II）"
        className={cx('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold transition hover:brightness-125', cls)}
      >
        {inner}
      </button>
    )
  }

  return <span className={cx('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold', cls)}>{inner}</span>
}

function UsageGuideBlock({ guide }: { guide: SkillUsageGuide }) {
  const qMeta = guide.qualityPriority ? QUALITY_META[guide.qualityPriority] : null

  return (
    <div className="mt-2 space-y-1.5 rounded-lg border border-gold/25 bg-ink/75 p-2.5 text-[11px] leading-relaxed">
      {qMeta && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className={cx('rounded border px-1.5 py-px text-[10px] font-bold', qMeta.cls)}>{qMeta.label}</span>
          {guide.qualityNote && <span className="text-mute">{guide.qualityNote}</span>}
        </div>
      )}
      {guide.timing && (
        <div>
          <span className="font-bold text-gold">施放時機：</span>
          <span className="text-bone/90">{guide.timing}</span>
        </div>
      )}
      {guide.tips.length > 0 && (
        <div>
          <span className="font-bold text-ice">實戰技巧與避坑：</span>
          <ul className="mt-0.5 space-y-0.5 pl-3 text-bone/85">
            {guide.tips.map((t, i) => (
              <li key={i} className="list-disc">
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
      {guide.progression && (
        <div>
          <span className="font-bold text-gas">過渡與後期替換：</span>
          <span className="text-bone/85">{guide.progression}</span>
        </div>
      )}
    </div>
  )
}

function UsageGuideEditor({
  summaryLabel,
  summaryValue,
  onSummaryChange,
  guide,
  onChange,
}: {
  summaryLabel: string
  summaryValue: string
  onSummaryChange: (v: string) => void
  guide?: SkillUsageGuide
  onChange: (next: SkillUsageGuide) => void
}) {
  const current: SkillUsageGuide = guide ?? {
    timing: '',
    tips: [],
    progression: '',
    qualityPriority: 'medium',
    qualityNote: '',
  }

  return (
    <div className="mt-2 space-y-1.5 rounded-lg border border-dashed border-gas/45 bg-ink/80 p-2.5 text-[11px]">
      <div>
        <label className="mb-0.5 block font-bold text-mute">{summaryLabel}</label>
        <input
          type="text"
          value={summaryValue}
          onChange={(e) => onSummaryChange(e.target.value)}
          placeholder="一句話核心定位…"
          className="h-7 w-full rounded border border-line bg-panel px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-0.5 block font-bold text-gold">施放時機</label>
        <input
          type="text"
          value={current.timing}
          onChange={(e) => onChange({ ...current, timing: e.target.value })}
          placeholder="對白怪／稀有／頭目何時使用…"
          className="h-7 w-full rounded border border-line bg-panel px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-0.5 block font-bold text-ice">實戰操作技巧（每行一條，1～3 條）</label>
        <textarea
          rows={2}
          value={current.tips.join('\n')}
          onChange={(e) =>
            onChange({
              ...current,
              tips: e.target.value
                .split('\n')
                .map((s) => s.trim())
                .filter(Boolean),
            })
          }
          placeholder="例：保持中距離扇形掃射&#10;結冰後立刻切換破片彈，不要打空彈匣"
          className="w-full rounded border border-line bg-panel px-2 py-1 text-xs text-bone focus:border-gold/60 focus:outline-none"
        />
      </div>
      <div>
        <label className="mb-0.5 block font-bold text-gas">拓荒過渡與後期替換</label>
        <input
          type="text"
          value={current.progression ?? ''}
          onChange={(e) => onChange({ ...current, progression: e.target.value })}
          placeholder="前期串什麼、後期開孔補什麼…"
          className="h-7 w-full rounded border border-line bg-panel px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
        />
      </div>
      <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-[120px_1fr]">
        <select
          value={current.qualityPriority ?? 'medium'}
          onChange={(e) => onChange({ ...current, qualityPriority: e.target.value as GemQualityPriority })}
          className="h-7 rounded border border-line bg-panel px-2 text-xs text-bone focus:outline-none"
        >
          <option value="high">品質優先：高</option>
          <option value="medium">品質優先：中</option>
          <option value="low">品質優先：低</option>
        </select>
        <input
          type="text"
          value={current.qualityNote ?? ''}
          onChange={(e) => onChange({ ...current, qualityNote: e.target.value })}
          placeholder="品質優先理由（選填）…"
          className="h-7 rounded border border-line bg-panel px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
        />
      </div>
    </div>
  )
}

/** 可點擊複製的技能名稱組 */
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
      {en && en !== name && (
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
      )}
    </div>
  )
}

function SupportChip({
  idPrefix,
  gem,
  lang,
  copiedKey,
  onCopy,
  onRemove,
}: {
  idPrefix: string
  gem: SupportGem
  lang: GemLangMode
  copiedKey: string | null
  onCopy: CopyHandler
  onRemove?: () => void
}) {
  const zhKey = `${idPrefix}:zh`
  const enKey = `${idPrefix}:en`
  const zhCopied = copiedKey === zhKey
  const enCopied = copiedKey === enKey
  const anyCopied = zhCopied || enCopied
  const aliasTip = gem.alias ? ` · ${gem.alias}` : ''

  return (
    <span
      className={cx(
        'inline-flex items-center gap-0.5 rounded-full border py-0.5 pl-2 pr-1.5 text-xs transition',
        anyCopied ? 'border-gas/70 bg-gas/15' : 'border-line bg-ink/80',
      )}
    >
      <span className={cx('mr-0.5 h-2 w-2 shrink-0 rounded-full', gemTagStyles[gem.tag].dot)} />
      {lang !== 'en' && (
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
      )}
      {lang !== 'zh' && (lang === 'en' || (gem.en && gem.en !== gem.name)) && (
        <button
          type="button"
          onClick={() => onCopy(enKey, gem.en)}
          title={`點擊複製英文「${gem.en}」${aliasTip}`}
          className={cx(
            'inline-flex items-center gap-0.5 rounded px-1 transition',
            lang === 'en' ? 'font-semibold text-bone hover:text-gold' : 'text-[10px] text-mute hover:bg-gold/15 hover:text-bone',
            enCopied && 'font-semibold text-gas',
          )}
        >
          <HL text={gem.en} />
          {enCopied && <Check className="h-2.5 w-2.5 text-gas" />}
        </button>
      )}
      {onRemove && (
        <button
          type="button"
          onClick={onRemove}
          title="移除此輔助寶石"
          className="ml-0.5 rounded-full p-0.5 text-dim hover:bg-fire/20 hover:text-fire"
        >
          <X className="h-2.5 w-2.5" />
        </button>
      )}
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
  index,
  total,
  lang,
  editMode,
  guideOpen,
  onToggleGuide,
  copiedKey,
  onCopy,
  onMove,
  onDelete,
  onCycleWeaponSet,
  onReplaceSkill,
  onAddSupport,
  onRemoveSupport,
  onUpdate,
}: {
  gem: SkillLink
  index: number
  total: number
  lang: GemLangMode
  editMode: boolean
  guideOpen: boolean
  onToggleGuide: () => void
  copiedKey: string | null
  onCopy: CopyHandler
  onMove: (dir: -1 | 1) => void
  onDelete: () => void
  onCycleWeaponSet: () => void
  onReplaceSkill: () => void
  onAddSupport: () => void
  onRemoveSupport: (supIdx: number) => void
  onUpdate: (fn: (g: SkillLink) => SkillLink) => void
}) {
  const t = gemTagStyles[gem.tag]
  const Icon = iconMap[gem.icon]
  const accent = gem.tag === 'phys' || gem.tag === 'utility' ? 'gold' : gem.tag
  const [editingGuide, setEditingGuide] = useState(false)

  return (
    <Card
      id={gem.id}
      accent={accent}
      searchText={`${collectText(gem)} ${gem.weaponSet === 'set1' ? 'Weapon Set I' : gem.weaponSet === 'set2' ? 'Weapon Set II' : '共用'}`}
    >
      <div className="mb-2 flex items-start justify-between gap-2">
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
              {editMode && (
                <button
                  type="button"
                  onClick={onReplaceSkill}
                  className="rounded border border-line bg-ink px-1.5 py-px text-[10px] text-mute hover:border-gold/50 hover:text-gold"
                >
                  更換
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <WeaponSetBadge set={gem.weaponSet} clickable={editMode} onClick={onCycleWeaponSet} />
          {editMode && (
            <>
              <button
                type="button"
                disabled={index === 0}
                onClick={() => onMove(-1)}
                title="上移"
                className="rounded p-0.5 text-dim hover:text-gold disabled:opacity-25"
              >
                <ArrowUp className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                disabled={index === total - 1}
                onClick={() => onMove(1)}
                title="下移"
                className="rounded p-0.5 text-dim hover:text-gold disabled:opacity-25"
              >
                <ArrowDown className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onDelete}
                title="刪除此技能組"
                className="rounded p-0.5 text-dim hover:text-fire"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* 輔助寶石膠囊（編輯模式支援移除與 ＋輔助 最多 5 槽） */}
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
              onRemove={editMode ? () => onRemoveSupport(i) : undefined}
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
              {editMode && (
                <button
                  type="button"
                  onClick={() => onRemoveSupport(i)}
                  title="移除此輔助槽"
                  className="rounded-full p-0.5 text-dim hover:text-fire"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </span>
          ),
        )}
        {editMode && gem.supports.length < 5 && (
          <button
            type="button"
            onClick={onAddSupport}
            className="inline-flex items-center gap-0.5 rounded-full border border-dashed border-gas/60 bg-gas/10 px-2 py-0.5 text-[11px] font-bold text-gas hover:bg-gas hover:text-ink"
          >
            <Plus className="h-3 w-3" />
            輔助 ({gem.supports.length}/5)
          </button>
        )}
      </div>

      {/* 1 句核心定位 ＋ 右下角「使用說明 ▾」 */}
      <div className="flex flex-wrap items-end justify-between gap-2">
        <p className="min-w-0 flex-1 text-xs leading-relaxed text-bone/80">
          <Rich text={gem.usage} />
        </p>
        <div className="flex shrink-0 items-center gap-1">
          {editMode && (
            <button
              type="button"
              onClick={() => setEditingGuide((v) => !v)}
              className={cx(
                'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold transition',
                editingGuide
                  ? 'border-gas bg-gas/20 text-gas'
                  : 'border-line bg-ink text-mute hover:border-gas/50 hover:text-gas',
              )}
            >
              <Pencil className="h-2.5 w-2.5" />
              {editingGuide ? '收合編輯' : '編輯說明'}
            </button>
          )}
          {gem.usageGuide && (
            <button
              type="button"
              onClick={onToggleGuide}
              aria-expanded={guideOpen}
              className={cx(
                'inline-flex items-center gap-0.5 rounded-md border px-2 py-0.5 text-[10px] font-bold transition',
                guideOpen
                  ? 'border-gold/60 bg-gold/15 text-gold'
                  : 'border-line bg-ink text-mute hover:border-gold/50 hover:text-bone',
              )}
            >
              <span>使用說明</span>
              <ChevronDown className={cx('h-3 w-3 transition', guideOpen && 'rotate-180')} />
            </button>
          )}
        </div>
      </div>

      {/* 折疊式實戰使用說明 */}
      {guideOpen && gem.usageGuide && <UsageGuideBlock guide={gem.usageGuide} />}

      {/* 編輯模式：使用說明表單 */}
      {editMode && editingGuide && (
        <UsageGuideEditor
          summaryLabel="一句話核心定位"
          summaryValue={gem.usage}
          onSummaryChange={(usage) => onUpdate((cur) => ({ ...cur, usage }))}
          guide={gem.usageGuide}
          onChange={(usageGuide) => onUpdate((cur) => ({ ...cur, usageGuide }))}
        />
      )}
    </Card>
  )
}

function CompactGemRow({
  gem,
  lang,
  editMode,
  guideOpen,
  onToggleGuide,
  copiedKey,
  onCopy,
  onDelete,
  onUpdate,
}: {
  gem: SimpleGem
  lang: GemLangMode
  editMode: boolean
  guideOpen: boolean
  onToggleGuide: () => void
  copiedKey: string | null
  onCopy: CopyHandler
  onDelete: () => void
  onUpdate: (fn: (g: SimpleGem) => SimpleGem) => void
}) {
  const t = gemTagStyles[gem.tag]
  const [editing, setEditing] = useState(false)

  return (
    <div id={gem.id} className="rounded-lg border border-line bg-ink/50 px-2.5 py-1.5 text-xs">
      <div className="flex items-start gap-2">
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
            {editMode && (
              <>
                <button
                  type="button"
                  onClick={() => setEditing((v) => !v)}
                  title="編輯說明"
                  className="rounded p-0.5 text-dim hover:text-gas"
                >
                  <Pencil className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  onClick={onDelete}
                  title="移除"
                  className="rounded p-0.5 text-dim hover:text-fire"
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </>
            )}
          </div>
          <div className="mt-0.5 flex flex-wrap items-end justify-between gap-2">
            <p className="min-w-0 flex-1 text-bone/80">
              <Rich text={gem.desc} />
            </p>
            {gem.usageGuide && (
              <button
                type="button"
                onClick={onToggleGuide}
                aria-expanded={guideOpen}
                className={cx(
                  'inline-flex shrink-0 items-center gap-0.5 rounded border px-1.5 py-px text-[10px] font-bold transition',
                  guideOpen ? 'border-gold/60 bg-gold/15 text-gold' : 'border-line bg-panel text-mute hover:text-bone',
                )}
              >
                <span>使用說明</span>
                <ChevronDown className={cx('h-2.5 w-2.5 transition', guideOpen && 'rotate-180')} />
              </button>
            )}
          </div>
          {guideOpen && gem.usageGuide && <UsageGuideBlock guide={gem.usageGuide} />}
          {editMode && editing && (
            <UsageGuideEditor
              summaryLabel="簡短用途說明"
              summaryValue={gem.desc}
              onSummaryChange={(desc) => onUpdate((cur) => ({ ...cur, desc }))}
              guide={gem.usageGuide}
              onChange={(usageGuide) => onUpdate((cur) => ({ ...cur, usageGuide }))}
            />
          )}
        </div>
      </div>
    </div>
  )
}
