import { useMemo, useState } from 'react'
import { Check, ChevronDown, ChevronsDownUp, ChevronsUpDown } from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useSearch } from '../context/SearchContext'
import { sharedActRewards } from '../data/shared/actRewards'
import { sharedQuestFlow } from '../data/shared/questFlow'
import { sharedTrials } from '../data/shared/trials'
import { useFocusEvent } from '../hooks/hooks'
import type { LevelingStage, PermanentReward, QuestFlowStep, QuestStepKind, TrialThreshold } from '../types/build'
import { TrialDeepGuideSection } from '../components/leveling/TrialDeepGuideSection'
import { Badge, ProgressBar, SubTabs } from '../components/ui/Card'
import { Checklist } from '../components/ui/Checklist'
import { ConfirmButton } from '../components/ui/ConfirmButton'
import { HL, Rich } from '../components/ui/Highlight'
import { accentStyles, cx } from '../lib/styles'
import { collectText } from '../lib/text'

type LevelingSubTab = 'campaign' | 'quest-flow' | 'rewards' | 'trials'

export function LevelingPage() {
  const { build } = useBuild()
  const stages = build.levelingStages
  const [subTab, setSubTab] = useState<LevelingSubTab>('campaign')
  const [checks, setChecks] = useBuildState<Record<string, boolean>>('leveling-checks', {})
  const [questChecks, setQuestChecks] = useBuildState<Record<string, boolean>>('quest-flow-checks', {})
  const [rewardChecks, setRewardChecks] = useBuildState<Record<string, boolean>>('perm-reward-checks', {})
  const [manualOpen, setManualOpen] = useState<Record<string, boolean> | null>(null)

  const allItemIds = useMemo(() => stages.flatMap((s) => s.items.map((i) => i.id)), [stages])
  const done = allItemIds.filter((id) => checks[id]).length
  const total = allItemIds.length
  const pct = total ? Math.round((done / total) * 100) : 0

  const questDone = sharedQuestFlow.filter((q) => questChecks[q.id]).length
  const rewardDone = sharedActRewards.filter((r) => rewardChecks[r.id]).length

  // 預設只展開「第一個尚未全部完成的階段」
  const currentStageId = useMemo(() => {
    const firstIncomplete = stages.find((s) => s.items.some((i) => !checks[i.id]))
    return firstIncomplete?.id ?? stages[stages.length - 1]?.id ?? ''
  }, [stages, checks])

  const openMap = useMemo<Record<string, boolean>>(() => {
    if (manualOpen) return manualOpen
    return currentStageId ? { [currentStageId]: true } : {}
  }, [manualOpen, currentStageId])

  useFocusEvent((id) => {
    if (stages.some((s) => s.id === id)) {
      setSubTab('campaign')
      setManualOpen((prev) => ({ ...(prev ?? openMap), [id]: true }))
    } else if (id === 'quest-flow' || id.startsWith('qf-')) {
      setSubTab('quest-flow')
    } else if (id === 'permanent-rewards') {
      setSubTab('rewards')
    } else if (id.startsWith('trial-') || id === 'trial-deep-guide') {
      setSubTab('trials')
    }
  })

  const toggleItem = (id: string) => setChecks((c) => ({ ...c, [id]: !c[id] }))
  const allOpen = stages.length > 0 && stages.every((s) => openMap[s.id])

  return (
    <div className="space-y-3">
      <SubTabs
        ariaLabel="拓荒與試煉子分頁"
        value={subTab}
        onChange={setSubTab}
        items={[
          { id: 'campaign', label: '主線進度', badge: `${pct}%` },
          { id: 'quest-flow', label: '任務流程', badge: `${questDone}/${sharedQuestFlow.length}` },
          { id: 'rewards', label: '永久支線', badge: `${rewardDone}/${sharedActRewards.length}` },
          { id: 'trials', label: '昇華試煉', badge: '4 階' },
        ]}
        right={
          subTab === 'campaign' ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setManualOpen(allOpen ? {} : Object.fromEntries(stages.map((s) => [s.id, true])))
                }
                className="inline-flex items-center gap-1 rounded-md border border-line bg-panel px-2 py-1 text-[11px] text-mute hover:text-bone"
              >
                {allOpen ? <ChevronsDownUp className="h-3.5 w-3.5" /> : <ChevronsUpDown className="h-3.5 w-3.5" />}
                {allOpen ? '全收' : '全展'}
              </button>
              <ConfirmButton
                label="重置"
                confirmText="清空主線勾選？"
                onConfirm={() => {
                  setChecks({})
                  setManualOpen(null)
                }}
              />
            </div>
          ) : subTab === 'quest-flow' ? (
            <ConfirmButton
              label="重置流程"
              confirmText="清空任務流程勾選？"
              onConfirm={() => setQuestChecks({})}
            />
          ) : subTab === 'rewards' ? (
            <ConfirmButton
              label="重置支線"
              confirmText="清空永久支線勾選？"
              onConfirm={() => setRewardChecks({})}
            />
          ) : null
        }
      />

      {subTab === 'campaign' && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-3 rounded-lg border border-gold/30 bg-panel px-3 py-2">
            <span className="shrink-0 font-mono text-sm font-black text-gold">{pct}%</span>
            <div className="min-w-0 flex-1">
              <ProgressBar value={done} total={total} accent={done === total ? 'gas' : 'gold'} />
            </div>
            <span className="shrink-0 font-mono text-[11px] text-mute">
              {done}/{total}
            </span>
          </div>

          <ol className="space-y-2">
            {stages.map((s) => (
              <StageRow
                key={s.id}
                stage={s}
                checks={checks}
                onToggle={toggleItem}
                open={!!openMap[s.id]}
                isCurrent={s.id === currentStageId}
                onOpenChange={(v) => setManualOpen({ ...openMap, [s.id]: v })}
              />
            ))}
          </ol>
        </div>
      )}

      {subTab === 'quest-flow' && (
        <QuestFlowRouteSection
          checks={questChecks}
          onToggle={(id) => setQuestChecks((p) => ({ ...p, [id]: !p[id] }))}
        />
      )}

      {subTab === 'rewards' && (
        <PermanentRewardsTable checks={rewardChecks} onToggle={(id) => setRewardChecks((p) => ({ ...p, [id]: !p[id] }))} />
      )}

      {subTab === 'trials' && (
        <div className="space-y-3">
          <CompactTrialTable />
          <TrialDeepGuideSection />
        </div>
      )}
    </div>
  )
}

function StageRow({
  stage,
  checks,
  onToggle,
  open,
  isCurrent,
  onOpenChange,
}: {
  stage: LevelingStage
  checks: Record<string, boolean>
  onToggle: (id: string) => void
  open: boolean
  isCurrent: boolean
  onOpenChange: (v: boolean) => void
}) {
  const { active, matches, hideUnmatched } = useSearch()
  const hit = active && matches(collectText(stage))
  if (active && !hit && hideUnmatched) return null
  const expanded = open || hit
  const a = accentStyles[stage.accent]
  const done = stage.items.filter((i) => checks[i.id]).length
  const complete = done === stage.items.length

  return (
    <li
      id={stage.id}
      className={cx(
        'overflow-hidden rounded-xl border bg-panel transition',
        isCurrent && !complete ? 'border-gold/60' : a.border,
        hit && 'ring-2 ring-gold/70',
        active && !hit && 'opacity-35',
      )}
    >
      <button
        type="button"
        onClick={() => onOpenChange(!expanded)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-2.5 px-3 py-2 text-left hover:bg-panel2/40"
      >
        <span
          className={cx(
            'grid h-6 w-6 shrink-0 place-items-center rounded-md border text-xs font-black',
            complete ? 'border-gas/60 bg-gas/20 text-gas' : cx(a.borderStrong, a.bg, a.text),
          )}
        >
          {complete ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : stage.order}
        </span>
        <Badge accent={stage.accent}>{stage.range}</Badge>
        <span className={cx('min-w-0 flex-1 truncate text-xs font-bold sm:text-sm', complete ? 'text-mute line-through' : 'text-bone')}>
          <HL text={stage.title} />
        </span>
        <div className="hidden w-20 sm:block">
          <ProgressBar value={done} total={stage.items.length} accent={complete ? 'gas' : stage.accent} />
        </div>
        <span className="shrink-0 font-mono text-[11px] text-dim">
          {done}/{stage.items.length}
        </span>
        <ChevronDown className={cx('h-4 w-4 shrink-0 text-mute transition', expanded && 'rotate-180')} />
      </button>
      {expanded && (
        <div className="border-t border-line bg-ink/35 p-2.5 sm:p-3">
          <Checklist items={stage.items} checked={checks} onToggle={onToggle} />
        </div>
      )}
    </li>
  )
}

const QUEST_KIND_META: Record<QuestStepKind, { label: string; accent: 'gold' | 'gas' | 'ice' | 'fire' }> = {
  main: { label: '主線', accent: 'ice' },
  reward: { label: '永久獎勵', accent: 'gold' },
  trial: { label: '昇華試煉', accent: 'gas' },
  boss: { label: '章節王', accent: 'fire' },
}

function QuestFlowRouteSection({
  checks,
  onToggle,
}: {
  checks: Record<string, boolean>
  onToggle: (id: string) => void
}) {
  const defaultAct = useMemo<'Act 1' | 'Act 2' | 'Act 3'>(() => {
    for (const act of ['Act 1', 'Act 2', 'Act 3'] as const) {
      if (sharedQuestFlow.some((q) => q.act === act && !checks[q.id])) return act
    }
    return 'Act 1'
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const [actFilter, setActFilter] = useState<'ALL' | QuestFlowStep['act']>(defaultAct)
  const { active, matches } = useSearch()

  const filtered = sharedQuestFlow.filter((q) => actFilter === 'ALL' || q.act === actFilter)
  const doneInView = filtered.filter((q) => checks[q.id]).length

  return (
    <div id="quest-flow" className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1">
          {(['Act 1', 'Act 2', 'Act 3', 'ALL'] as const).map((a) => {
            const list = a === 'ALL' ? sharedQuestFlow : sharedQuestFlow.filter((q) => q.act === a)
            const done = list.filter((q) => checks[q.id]).length
            return (
              <button
                key={a}
                type="button"
                onClick={() => setActFilter(a)}
                className={cx(
                  'inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-semibold transition',
                  actFilter === a
                    ? 'border-gold bg-gold text-ink'
                    : 'border-line bg-panel text-mute hover:text-bone',
                )}
              >
                <span>{a === 'ALL' ? '全部' : a === 'Act 1' ? '第一章' : a === 'Act 2' ? '第二章' : '第三章'}</span>
                <span className={cx('font-mono text-[10px]', actFilter === a ? 'text-ink/80' : 'text-dim')}>
                  {done}/{list.length}
                </span>
              </button>
            )
          })}
        </div>
        <span className="font-mono text-[11px] text-mute">
          已完成 {doneInView}/{filtered.length}
        </span>
      </div>

      <ProgressBar value={doneInView} total={filtered.length} accent={doneInView === filtered.length ? 'gas' : 'gold'} />

      <ol className="space-y-1.5">
        {filtered.map((step) => {
          const done = !!checks[step.id]
          const meta = QUEST_KIND_META[step.kind]
          const hit = active && matches(`${step.zone} ${step.zoneEn} ${step.objective} ${step.rewardTag ?? ''}`)

          return (
            <li
              key={step.id}
              id={step.id}
              className={cx(
                'rounded-xl border bg-panel transition',
                done ? 'border-gas/30 bg-gas/[0.04]' : step.kind === 'boss' ? 'border-fire/45' : 'border-line',
                hit && 'ring-2 ring-gold/70',
              )}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={done}
                onClick={() => onToggle(step.id)}
                className="flex w-full items-start gap-2.5 px-3 py-2 text-left hover:bg-panel2/30"
              >
                <span
                  className={cx(
                    'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-md border font-mono text-[10px] font-black transition',
                    done ? 'border-gas bg-gas text-ink' : 'border-line bg-ink text-gold',
                  )}
                >
                  {done ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : step.order}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {actFilter === 'ALL' && (
                      <span className="rounded bg-ink px-1.5 py-px font-mono text-[10px] text-dim">{step.act}</span>
                    )}
                    <Badge accent={meta.accent}>{meta.label}</Badge>
                    <span className={cx('text-xs font-bold sm:text-sm', done ? 'text-mute line-through' : 'text-bone')}>
                      <HL text={step.zone} />
                    </span>
                    <span className="text-[11px] text-dim">
                      <HL text={step.zoneEn} />
                    </span>
                    {step.rewardTag && (
                      <span className="ml-auto rounded border border-gold/45 bg-gold/12 px-1.5 py-0.5 text-[10px] font-bold text-gold">
                        <HL text={step.rewardTag} />
                      </span>
                    )}
                  </div>
                  <p className={cx('mt-1 text-xs leading-relaxed', done ? 'text-dim' : 'text-bone/85')}>
                    <HL text={step.objective} />
                  </p>
                </div>
              </button>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function PermanentRewardsTable({
  checks,
  onToggle,
}: {
  checks: Record<string, boolean>
  onToggle: (id: string) => void
}) {
  const { build } = useBuild()
  const [actFilter, setActFilter] = useState<'ALL' | PermanentReward['act']>('ALL')
  const { active, matches } = useSearch()

  const rewards = useMemo<PermanentReward[]>(
    () =>
      sharedActRewards.map((r) => ({
        ...r,
        recommendation: build.actRewardOverrides?.[r.id] ?? r.recommendation,
      })),
    [build.actRewardOverrides],
  )

  const filtered = rewards.filter((r) => actFilter === 'ALL' || r.act === actFilter)

  return (
    <div id="permanent-rewards" className="space-y-2.5">
      <div className="flex flex-wrap gap-1">
        {(['ALL', 'Act 1', 'Act 2', 'Act 3'] as const).map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => setActFilter(a)}
            className={cx(
              'rounded-md border px-2.5 py-1 text-xs font-semibold transition',
              actFilter === a ? 'border-gold bg-gold text-ink' : 'border-line bg-panel text-mute hover:text-bone',
            )}
          >
            {a === 'ALL' ? '全部' : a === 'Act 1' ? '第一章' : a === 'Act 2' ? '第二章' : '第三章'}
          </button>
        ))}
      </div>

      {/* 精簡 4 欄表格：章節 / 任務 / 獎勵 / 勾選 */}
      <div className="overflow-x-auto rounded-xl border border-line bg-panel">
        <table className="w-full border-collapse text-left text-xs sm:text-sm">
          <thead className="bg-panel2 text-[11px] text-gold">
            <tr>
              <th className="w-16 px-2.5 py-2">章節</th>
              <th className="px-2.5 py-2">任務／首領</th>
              <th className="px-2.5 py-2">永久獎勵</th>
              <th className="w-12 px-2.5 py-2 text-center">勾選</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((r) => {
              const done = !!checks[r.id]
              const hit = active && matches(collectText(r))
              return (
                <tr
                  key={r.id}
                  onClick={() => onToggle(r.id)}
                  className={cx(
                    'cursor-pointer border-t border-line transition hover:bg-panel2/40',
                    done && 'bg-gas/[0.04] text-mute',
                    hit && 'bg-gold/[0.08]',
                  )}
                >
                  <td className="px-2.5 py-2">
                    <Badge accent={r.accent}>{r.actLabel}</Badge>
                  </td>
                  <td className="px-2.5 py-2">
                    <div className={cx('font-bold', done ? 'text-mute line-through' : 'text-bone')}>
                      <HL text={r.questOrBoss} />
                    </div>
                    <div className="text-[10px] text-dim">{r.zone}</div>
                  </td>
                  <td className="px-2.5 py-2">
                    <div className="font-semibold text-gold">
                      <HL text={r.reward} />
                    </div>
                    <div className="line-clamp-1 text-[11px] text-mute" title={r.recommendation}>
                      {r.recommendation}
                    </div>
                  </td>
                  <td className="px-2.5 py-2 text-center">
                    <span
                      role="checkbox"
                      aria-checked={done}
                      className={cx(
                        'mx-auto grid h-5 w-5 place-items-center rounded border transition',
                        done ? 'border-gas bg-gas text-ink' : 'border-dim bg-ink',
                      )}
                    >
                      {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function CompactTrialTable() {
  const { build } = useBuild()
  const { active, matches } = useSearch()

  const mergedTrials = useMemo<TrialThreshold[]>(
    () =>
      sharedTrials.map((base) => {
        const ov = build.trialNotes[base.id]
        return ov
          ? {
              ...base,
              life: ov.life ?? base.life,
              resist: ov.resist ?? base.resist,
              tips: ov.tips ?? base.tips,
            }
          : base
      }),
    [build.trialNotes],
  )

  return (
    <div className="overflow-x-auto rounded-xl border border-line bg-panel">
      <table className="w-full min-w-[460px] border-collapse text-left text-xs">
        <thead className="bg-panel2 text-[11px] text-gold">
          <tr>
            <th className="px-3 py-2">試煉／等級</th>
            <th className="w-28 px-3 py-2">建議生命</th>
            <th className="px-3 py-2">抗性門檻</th>
            <th className="px-3 py-2">關鍵重點</th>
          </tr>
        </thead>
        <tbody>
          {mergedTrials.map((t) => {
            const hit = active && matches(`第 ${t.order} 次試煉 ${collectText(t)}`)
            return (
              <tr key={t.id} id={t.id} className={cx('border-t border-line align-top', hit && 'bg-gold/[0.08]')}>
                <td className="whitespace-nowrap px-3 py-2">
                  <div className="flex items-center gap-1.5">
                    <Badge accent={t.accent}>{t.order}昇</Badge>
                    <span className="font-bold text-bone">{t.name}</span>
                  </div>
                  <div className="mt-0.5 text-[10px] text-dim">{t.level.replace('建議約 ', '')}</div>
                </td>
                <td className="whitespace-nowrap px-3 py-2 font-mono font-bold text-[#fca5a5]">{t.life}</td>
                <td className="px-3 py-2 text-bone/85">
                  <Rich text={t.resist} />
                </td>
                <td className="px-3 py-2 text-bone/80">
                  <Rich text={t.tips} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
