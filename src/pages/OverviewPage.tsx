import { useMemo, useState } from 'react'
import { ArrowRight, ChevronDown, Keyboard, Plus, ShieldAlert, Skull, Star, Swords, Trash2, X } from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useSearch } from '../context/SearchContext'
import { useFocusEvent } from '../hooks/hooks'
import type { Accent, AscendancyRoute, ComboFlow, ComboScenarioId, KeybindHint, WeaponSetId } from '../types/build'
import { EditModeBanner } from '../components/EditModeBanner'
import { Badge, Card } from '../components/ui/Card'
import { HL, Rich } from '../components/ui/Highlight'
import { accentStyles, cx } from '../lib/styles'
import { collectText } from '../lib/text'

const SCENARIO_META: Array<{
  id: ComboScenarioId
  label: string
  en: string
  accent: Accent
  icon: typeof Swords
}> = [
  { id: 'mapping', label: '清圖循環', en: 'Mapping', accent: 'ice', icon: Swords },
  { id: 'bossing', label: '打王爆發', en: 'Bossing', accent: 'fire', icon: Skull },
  { id: 'defensive', label: '危機保命', en: 'Defensive', accent: 'gas', icon: ShieldAlert },
]

/** 濃縮昇華節點說明為 ≤25 字核心效果 */
function shortenEffect(text: string): string {
  const plain = text.replace(/\*\*/g, '').trim()
  const firstClause = plain.split(/[。；]/)[0]
  return firstClause.length > 26 ? `${firstClause.slice(0, 25)}…` : firstClause
}

/** 推斷舊版無 scenario 欄位連招所屬情境 */
function inferScenario(flow: ComboFlow, idx: number): ComboScenarioId {
  if (flow.scenario) return flow.scenario
  const hay = `${flow.id} ${flow.title} ${flow.en}`.toLowerCase()
  if (hay.includes('boss') || hay.includes('王')) return 'bossing'
  if (hay.includes('def') || hay.includes('逃') || hay.includes('保命')) return 'defensive'
  if (hay.includes('map') || hay.includes('clear') || hay.includes('刷圖') || hay.includes('清圖')) return 'mapping'
  return idx === 0 ? 'mapping' : idx === 1 ? 'bossing' : 'defensive'
}

export function OverviewPage() {
  const { build } = useBuild()
  const { hero } = build.overview

  return (
    <div className="space-y-3">
      <EditModeBanner hint="可編輯三情境連招步驟、按鍵建議與武器切換備註" />

      {/* 1. 頂部精簡流派標籤列 */}
      <Card
        id="build-overview-bar"
        accent="gold"
        searchText={`${build.title} ${build.playstyle} ${collectText(hero.tags)}`}
        className="flex flex-wrap items-center justify-between gap-2"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-base font-black text-bone sm:text-lg">{build.title}</h2>
            <span className="shrink-0 rounded border border-ice/40 bg-ice/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ice">
              PoE2 {build.version}
            </span>
          </div>
          <p className="truncate text-[11px] text-dim">{hero.en}</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {hero.tags.slice(0, 4).map((t) => (
            <Badge key={t.label} accent={t.accent}>
              {t.label}
            </Badge>
          ))}
        </div>
      </Card>

      {/* 2. 雙昇華精簡切換卡 */}
      <AscendancySwitcher />

      {/* 3. 三情境連招循環卡（清圖 / 打王 / 保命） */}
      <ScenarioComboCard />

      {/* 4. 折疊式按鍵配置與武器切換建議（預設收合） */}
      <CollapsiblePlaystyleGuide />
    </div>
  )
}

function AscendancySwitcher() {
  const { build } = useBuild()
  const routes = build.overview.ascendancyRoutes
  const defaultId = routes[0]?.id ?? ''
  const [stored, setStored] = useBuildState<string>('asc-route', defaultId)
  const { active, matches } = useSearch()
  const route = routes.find((r) => r.id === stored) ?? routes[0]

  useFocusEvent((id) => {
    if (routes.some((r) => r.id === id)) setStored(id)
  })

  if (!route) return null

  return (
    <Card id="ascendancy" accent={route.accent} searchText={collectText(routes)}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-gold">昇華路線</span>
        <div role="tablist" className="inline-flex rounded-full border border-line bg-ink p-0.5">
          {routes.map((r) => {
            const selected = r.id === route.id
            const a = accentStyles[r.accent]
            const hit = active && matches(collectText(r))
            return (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setStored(r.id)}
                className={cx(
                  'relative inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition',
                  selected ? cx(a.solid, 'text-ink') : 'text-mute hover:text-bone',
                )}
              >
                {r.recommended && <Star className="h-3 w-3 fill-current" />}
                <span>{r.name}</span>
                <span className="hidden text-[10px] opacity-80 sm:inline">{r.en}</span>
                {hit && !selected && <span className="h-1.5 w-1.5 rounded-full bg-gold" />}
              </button>
            )
          })}
        </div>
      </div>

      <CompactRouteList route={route} />
    </Card>
  )
}

function CompactRouteList({ route }: { route: AscendancyRoute }) {
  const a = accentStyles[route.accent]
  return (
    <ul id={route.id} className="grid gap-1.5 rounded-lg lg:grid-cols-2">
      {route.nodes.map((n, i) => (
        <li
          key={i}
          className={cx(
            'flex flex-col gap-1 rounded-lg border border-line bg-ink/55 px-3 py-2 text-xs',
            n.highlight && 'border-fire/40 bg-fire/[0.06]',
          )}
        >
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={cx(
                'rounded px-1.5 py-0.5 font-mono text-[10px] font-black',
                n.highlight ? 'bg-fire text-ink' : cx(a.bg, a.text, 'border', a.border),
              )}
            >
              {n.trial.replace('第 ', '').replace(' 次試煉', '昇')}
            </span>
            <span className="font-bold text-bone">
              <HL text={n.name} />
            </span>
            {n.en && <span className="text-[11px] text-dim">{n.en}</span>}
          </div>
          <span className="text-bone/80">
            <Rich text={shortenEffect(n.desc)} />
          </span>
        </li>
      ))}
    </ul>
  )
}

/* ============================================================================
 *  三情境連招循環卡（清圖 / 打王 / 保命）＋ 編輯模式從分頁 3 技能點選加入
 * ========================================================================== */

function ScenarioComboCard() {
  const { build, editMode, updateActiveBuild } = useBuild()
  const [scenario, setScenario] = useState<ComboScenarioId>('mapping')
  const [customStepText, setCustomStepText] = useState('')

  const byScenario = useMemo<Record<ComboScenarioId, ComboFlow | undefined>>(() => {
    const map: Record<ComboScenarioId, ComboFlow | undefined> = {
      mapping: undefined,
      bossing: undefined,
      defensive: undefined,
    }
    build.combos.forEach((c, idx) => {
      const sc = inferScenario(c, idx)
      if (!map[sc]) map[sc] = c
    })
    return map
  }, [build.combos])

  const meta = SCENARIO_META.find((m) => m.id === scenario) ?? SCENARIO_META[0]
  const activeFlow = byScenario[scenario]

  useFocusEvent((id) => {
    const matched = build.combos.find((c) => c.id === id)
    if (matched) setScenario(inferScenario(matched, build.combos.indexOf(matched)))
  })

  // 取得或初始化目標情境的 ComboFlow 並套用修改
  const mutateScenario = (fn: (flow: ComboFlow) => ComboFlow) => {
    updateActiveBuild((prev) => {
      const existingIdx = prev.combos.findIndex((c, i) => inferScenario(c, i) === scenario)
      if (existingIdx >= 0) {
        const nextCombos = [...prev.combos]
        nextCombos[existingIdx] = fn({ ...nextCombos[existingIdx], scenario })
        return { ...prev, combos: nextCombos }
      }
      const created: ComboFlow = {
        id: `combo-${scenario}`,
        scenario,
        title: meta.label,
        en: meta.en,
        accent: meta.accent,
        icon: scenario === 'bossing' ? 'skull' : scenario === 'defensive' ? 'shield' : 'map',
        summary: '',
        steps: [],
      }
      return { ...prev, combos: [...prev.combos, fn(created)] }
    })
  }

  const addSkillStep = (name: string, accent: Accent, action = '') => {
    const clean = name.trim()
    if (!clean) return
    mutateScenario((f) => ({
      ...f,
      steps: [...f.steps, { action, skills: [{ name: clean, accent }] }],
    }))
  }

  const removeStep = (stepIdx: number) => {
    mutateScenario((f) => ({
      ...f,
      steps: f.steps.filter((_, i) => i !== stepIdx),
    }))
  }

  const updateSummary = (summary: string) => {
    mutateScenario((f) => ({ ...f, summary }))
  }

  // 分頁 3 可選技能清單
  const pickableSkills = useMemo(() => {
    const mainList = build.skills.main.map((g) => ({
      id: g.id,
      name: g.name,
      accent: (g.tag === 'phys' || g.tag === 'utility' ? 'gold' : g.tag) as Accent,
    }))
    const backupList = build.skills.backup.map((g) => ({
      id: g.id,
      name: g.name,
      accent: (g.tag === 'phys' || g.tag === 'utility' ? 'gold' : g.tag) as Accent,
    }))
    return [...mainList, ...backupList]
  }, [build.skills.main, build.skills.backup])

  const steps = activeFlow?.steps ?? []

  return (
    <Card id="combo-flows" accent={meta.accent} searchText={`連招 清圖 打王 保命 ${collectText(build.combos)}`}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-fire">實戰連招循環</span>
        <div role="tablist" aria-label="連招情境切換" className="inline-flex rounded-full border border-line bg-ink p-0.5">
          {SCENARIO_META.map((sc) => {
            const Icon = sc.icon
            const selected = sc.id === scenario
            const a = accentStyles[sc.accent]
            return (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => setScenario(sc.id)}
                className={cx(
                  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition',
                  selected ? cx(a.solid, 'text-ink') : 'text-mute hover:text-bone',
                )}
              >
                <Icon className="h-3 w-3" />
                <span>{sc.label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* 橫向箭頭步驟列 */}
      <div
        id={activeFlow?.id}
        className="rounded-lg border border-line bg-ink/55 px-3 py-2.5"
      >
        {steps.length > 0 ? (
          <div className="flex flex-wrap items-center gap-1.5">
            {steps.map((step, sIdx) => {
              const primaryLabel = step.skills.map((sk) => sk.name).join('／')
              const accent = step.skills[0]?.accent ?? meta.accent
              return (
                <span key={`${sIdx}-${primaryLabel}`} className="inline-flex items-center gap-1.5">
                  {sIdx > 0 && <ArrowRight className="h-3 w-3 shrink-0 text-dim" />}
                  <span
                    className={cx(
                      'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs font-bold',
                      accentStyles[accent].borderStrong,
                      accentStyles[accent].bg,
                      accentStyles[accent].text,
                    )}
                  >
                    <span>
                      <HL text={primaryLabel} />
                    </span>
                    {step.action && (
                      <span className="text-[10px] font-normal opacity-80">（{step.action}）</span>
                    )}
                    {editMode && (
                      <button
                        type="button"
                        onClick={() => removeStep(sIdx)}
                        title="移除此步驟"
                        className="ml-0.5 rounded hover:bg-black/30"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </span>
                </span>
              )
            })}
          </div>
        ) : (
          <p className="text-xs text-dim">
            {editMode ? '點選下方已配置的技能，或輸入自訂動作加入此情境連招步驟。' : '尚未設定此情境連招。'}
          </p>
        )}

        {/* 1 行節奏重點 */}
        {editMode ? (
          <input
            type="text"
            value={activeFlow?.summary ?? ''}
            onChange={(e) => updateSummary(e.target.value)}
            placeholder="輸入 1 句核心節奏重點（例：先凍場再碎冰，精英補毒雲引爆）…"
            className="mt-2 h-7 w-full rounded border border-line bg-panel px-2 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
          />
        ) : (
          activeFlow?.summary && (
            <p className="mt-2 border-t border-line/60 pt-1.5 text-xs leading-relaxed text-bone/80">
              <Rich text={activeFlow.summary} />
            </p>
          )
        )}
      </div>

      {/* 編輯模式：從分頁 3 技能直接點選加入步驟 */}
      {editMode && (
        <div className="mt-2 space-y-1.5 rounded-lg border border-dashed border-gas/40 bg-gas/[0.04] p-2 text-xs">
          <div className="text-[11px] font-bold text-gas">＋ 點選已配置技能加入「{meta.label}」：</div>
          <div className="flex flex-wrap gap-1">
            {pickableSkills.map((sk) => (
              <button
                key={sk.id}
                type="button"
                onClick={() => addSkillStep(sk.name, sk.accent)}
                className="inline-flex items-center gap-1 rounded-md border border-line bg-ink px-2 py-0.5 text-[11px] font-semibold text-bone hover:border-gold/60 hover:text-gold"
              >
                <Plus className="h-2.5 w-2.5 text-gold" />
                {sk.name}
              </button>
            ))}
            <button
              type="button"
              onClick={() => addSkillStep('翻滾拉開', 'gold')}
              className="inline-flex items-center gap-1 rounded-md border border-line bg-ink px-2 py-0.5 text-[11px] text-mute hover:border-gold/60 hover:text-bone"
            >
              <Plus className="h-2.5 w-2.5" />
              翻滾拉開
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              if (!customStepText.trim()) return
              addSkillStep(customStepText, meta.accent)
              setCustomStepText('')
            }}
            className="flex gap-1.5"
          >
            <input
              type="text"
              value={customStepText}
              onChange={(e) => setCustomStepText(e.target.value)}
              placeholder="或輸入自訂步驟（例：觸發護符／喝水）…"
              className="h-7 min-w-0 flex-1 rounded border border-line bg-ink px-2 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 rounded border border-gas/50 bg-gas/15 px-2 text-[11px] font-bold text-gas hover:bg-gas hover:text-ink"
            >
              <Plus className="h-3 w-3" />
              加入
            </button>
          </form>
        </div>
      )}
    </Card>
  )
}

/* ============================================================================
 *  折疊式按鍵配置與武器切換建議（預設收合）
 * ========================================================================== */

function CollapsiblePlaystyleGuide() {
  const { build, editMode, updateActiveBuild } = useBuild()
  const [open, setOpen] = useState(false)
  const [newKey, setNewKey] = useState('')
  const [newSkill, setNewSkill] = useState('')
  const [newReason, setNewReason] = useState('')
  const [newWs, setNewWs] = useState<WeaponSetId>('shared')
  const [newTip, setNewTip] = useState('')

  const guide = build.playstyleGuide
  const hints = guide?.keybindHints ?? []
  const swapTips = guide?.weaponSwapTips ?? []

  if (!editMode && hints.length === 0 && swapTips.length === 0) return null

  const updateGuide = (fn: (cur: { keybindHints: KeybindHint[]; weaponSwapTips: string[] }) => { keybindHints: KeybindHint[]; weaponSwapTips: string[] }) => {
    updateActiveBuild((prev) => ({
      ...prev,
      playstyleGuide: fn(prev.playstyleGuide ?? { keybindHints: [], weaponSwapTips: [] }),
    }))
  }

  const handleAddHint = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newKey.trim() || !newSkill.trim()) return
    updateGuide((g) => ({
      ...g,
      keybindHints: [
        ...g.keybindHints,
        { key: newKey.trim(), skill: newSkill.trim(), reason: newReason.trim() || '順手連按配置', weaponSet: newWs },
      ],
    }))
    setNewKey('')
    setNewSkill('')
    setNewReason('')
  }

  const handleAddSwapTip = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newTip.trim()) return
    updateGuide((g) => ({ ...g, weaponSwapTips: [...g.weaponSwapTips, newTip.trim()] }))
    setNewTip('')
  }

  return (
    <div id="playstyle-keybinds" className="overflow-hidden rounded-xl border border-line bg-panel">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-panel2/40"
      >
        <Keyboard className="h-3.5 w-3.5 text-gold" />
        <span className="text-xs font-bold text-bone">按鍵配置與武器切換建議</span>
        {hints.length > 0 && <Badge accent="gold">{hints.length} 鍵位</Badge>}
        <ChevronDown className={cx('ml-auto h-4 w-4 text-mute transition', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="space-y-2.5 border-t border-line bg-ink/40 p-2.5 text-xs">
          {hints.length > 0 && (
            <div className="overflow-x-auto rounded-lg border border-line bg-panel/70">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-line bg-ink/60 text-[10px] text-dim">
                  <tr>
                    <th className="px-2.5 py-1.5 font-semibold">按鍵</th>
                    <th className="px-2.5 py-1.5 font-semibold">技能</th>
                    <th className="px-2.5 py-1.5 font-semibold">配置理由</th>
                    {editMode && <th className="w-8 px-1.5 py-1.5" />}
                  </tr>
                </thead>
                <tbody className="divide-y divide-line/60">
                  {hints.map((h, idx) => (
                    <tr key={`${h.key}-${idx}`}>
                      <td className="whitespace-nowrap px-2.5 py-1.5 font-mono text-[11px] font-bold text-gold">
                        {h.key}
                      </td>
                      <td className="whitespace-nowrap px-2.5 py-1.5 font-semibold text-bone">
                        <span>{h.skill}</span>
                        {h.weaponSet === 'set1' && (
                          <span className="ml-1.5 rounded bg-[#f87171]/15 px-1 py-px text-[9px] font-bold text-[#f87171]">
                            Set I
                          </span>
                        )}
                        {h.weaponSet === 'set2' && (
                          <span className="ml-1.5 rounded bg-[#4ade80]/15 px-1 py-px text-[9px] font-bold text-[#4ade80]">
                            Set II
                          </span>
                        )}
                      </td>
                      <td className="px-2.5 py-1.5 text-bone/80">{h.reason}</td>
                      {editMode && (
                        <td className="px-1.5 py-1.5 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              updateGuide((g) => ({
                                ...g,
                                keybindHints: g.keybindHints.filter((_, i) => i !== idx),
                              }))
                            }
                            className="rounded p-0.5 text-dim hover:text-fire"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {editMode && (
            <form onSubmit={handleAddHint} className="grid grid-cols-2 gap-1.5 rounded-lg border border-dashed border-gas/40 bg-gas/[0.04] p-2 sm:grid-cols-4">
              <input
                type="text"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                placeholder="按鍵（例：Q）"
                className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
              />
              <input
                type="text"
                value={newSkill}
                onChange={(e) => setNewSkill(e.target.value)}
                placeholder="技能名稱"
                className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
              />
              <input
                type="text"
                value={newReason}
                onChange={(e) => setNewReason(e.target.value)}
                placeholder="配置理由"
                className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
              />
              <div className="flex gap-1">
                <select
                  value={newWs}
                  onChange={(e) => setNewWs(e.target.value as WeaponSetId)}
                  className="h-7 min-w-0 flex-1 rounded border border-line bg-ink px-1.5 text-[11px] text-bone focus:outline-none"
                >
                  <option value="shared">共用</option>
                  <option value="set1">Set I</option>
                  <option value="set2">Set II</option>
                </select>
                <button
                  type="submit"
                  className="inline-flex items-center gap-0.5 rounded bg-gas px-2 text-[11px] font-bold text-ink"
                >
                  <Plus className="h-3 w-3" />
                  新增
                </button>
              </div>
            </form>
          )}

          {swapTips.length > 0 && (
            <div className="rounded-lg border border-gold/30 bg-gold/[0.06] p-2.5">
              <div className="mb-1 text-[11px] font-bold text-gold">雙武器組自動切換提醒</div>
              <ul className="space-y-1 text-[11px] leading-relaxed text-bone/85">
                {swapTips.map((tip, i) => (
                  <li key={i} className="flex items-start justify-between gap-2">
                    <span>• {tip}</span>
                    {editMode && (
                      <button
                        type="button"
                        onClick={() =>
                          updateGuide((g) => ({
                            ...g,
                            weaponSwapTips: g.weaponSwapTips.filter((_, idx) => idx !== i),
                          }))
                        }
                        className="shrink-0 rounded p-0.5 text-dim hover:text-fire"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {editMode && (
            <form onSubmit={handleAddSwapTip} className="flex gap-1.5">
              <input
                type="text"
                value={newTip}
                onChange={(e) => setNewTip(e.target.value)}
                placeholder="新增武器切換或操作提醒…"
                className="h-7 min-w-0 flex-1 rounded border border-line bg-ink px-2 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded border border-gold/50 bg-gold/15 px-2 text-[11px] font-bold text-gold hover:bg-gold hover:text-ink"
              >
                <Plus className="h-3 w-3" />
                加入提醒
              </button>
            </form>
          )}
        </div>
      )}
    </div>
  )
}
