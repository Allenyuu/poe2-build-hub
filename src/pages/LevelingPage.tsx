import { useMemo, useState } from 'react'
import { Award, Check, ChevronDown, ChevronsDownUp, ChevronsUpDown, Heart, ShieldHalf, Swords } from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useSearch } from '../context/SearchContext'
import { permanentRewardNote, sharedActRewards } from '../data/shared/actRewards'
import { sharedTrials, trialDisclaimer } from '../data/shared/trials'
import { useFocusEvent, useMediaQuery } from '../hooks/hooks'
import type { LevelingStage, PermanentReward, TrialThreshold } from '../types/build'
import { Badge, Callout, ProgressBar, SectionTitle } from '../components/ui/Card'
import { Checklist } from '../components/ui/Checklist'
import { ConfirmButton } from '../components/ui/ConfirmButton'
import { HL, Rich } from '../components/ui/Highlight'
import { TrialDeepGuideSection } from '../components/leveling/TrialDeepGuideSection'
import { accentStyles, cx } from '../lib/styles'
import { collectText } from '../lib/text'

export function LevelingPage() {
  const { build } = useBuild()
  const stages = build.levelingStages
  const defaultOpen = useMemo(
    () => (stages[0] ? { [stages[0].id]: true } : {}),
    [stages],
  )
  const [checks, setChecks] = useBuildState<Record<string, boolean>>('leveling-checks', {})
  const [open, setOpen] = useBuildState<Record<string, boolean>>('leveling-open', defaultOpen)

  useFocusEvent((id) => {
    if (stages.some((s) => s.id === id)) setOpen((o) => ({ ...o, [id]: true }))
  })

  const allItemIds = useMemo(() => stages.flatMap((s) => s.items.map((i) => i.id)), [stages])
  const done = allItemIds.filter((id) => checks[id]).length
  const total = allItemIds.length
  const pct = total ? Math.round((done / total) * 100) : 0
  const toggle = (id: string) => setChecks((c) => ({ ...c, [id]: !c[id] }))
  const allOpen = stages.length > 0 && stages.every((s) => open[s.id])

  return (
    <>
      <div>
        <SectionTitle icon="map" title="全階段拓荒清單" en="Leveling Route · Lv 1～70+" />
        <div className="mb-4 rounded-xl border border-gold/30 bg-panel p-3">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="text-sm text-mute">總進度</span>
              <span className="text-xl font-black text-gold">{pct}%</span>
              <span className="text-xs text-dim">
                {done} / {total} 項
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setOpen(allOpen ? {} : Object.fromEntries(stages.map((s) => [s.id, true])))}
                className="inline-flex items-center gap-1 rounded-md border border-line bg-panel2 px-2.5 py-1.5 text-xs text-mute hover:text-bone"
              >
                {allOpen ? <ChevronsDownUp className="h-3.5 w-3.5" /> : <ChevronsUpDown className="h-3.5 w-3.5" />}
                {allOpen ? '全部收合' : '全部展開'}
              </button>
              <ConfirmButton label="重置勾選進度" confirmText="清空此流派拓荒勾選？" onConfirm={() => setChecks({})} />
            </div>
          </div>
          <ProgressBar value={done} total={total} />
        </div>

        <ol className="relative space-y-3 sm:pl-6">
          <span className="absolute bottom-3 left-[11px] top-3 hidden w-px bg-line sm:block" />
          {stages.map((s) => (
            <StageItem
              key={s.id}
              stage={s}
              checks={checks}
              onToggle={toggle}
              open={!!open[s.id]}
              onOpenChange={(v) => setOpen((o) => ({ ...o, [s.id]: v }))}
            />
          ))}
        </ol>
      </div>

      <PermanentRewardsSection />

      <div>
        <SectionTitle icon="trophy" title="四次昇華試煉建議達標門檻" en="Ascendancy Trial Thresholds" accent="fire" />
        <Callout accent="fire" icon="gauge" className="mb-3">
          {trialDisclaimer}
        </Callout>
        <TrialTable />
      </div>

      <TrialDeepGuideSection />
    </>
  )
}

interface StageItemProps {
  stage: LevelingStage
  checks: Record<string, boolean>
  onToggle: (id: string) => void
  open: boolean
  onOpenChange: (v: boolean) => void
}

function StageItem({ stage, checks, onToggle, open, onOpenChange }: StageItemProps) {
  const { active, matches, hideUnmatched } = useSearch()
  const text = collectText(stage)
  const hit = active && matches(text)
  if (active && !hit && hideUnmatched) return null
  const expanded = open || hit
  const a = accentStyles[stage.accent]
  const done = stage.items.filter((i) => checks[i.id]).length
  const complete = done === stage.items.length

  return (
    <li
      id={stage.id}
      className={cx(
        'relative rounded-xl border bg-panel transition',
        a.border,
        hit && 'ring-2 ring-gold/70',
        active && !hit && 'opacity-35',
      )}
    >
      <span
        className={cx(
          'absolute -left-[31px] top-4 hidden h-4 w-4 place-items-center rounded-full border-2 sm:grid',
          complete ? 'border-gas bg-gas' : cx(a.borderStrong, 'bg-ink'),
        )}
      >
        {complete && <Check className="h-2.5 w-2.5 text-ink" strokeWidth={4} />}
      </span>
      <button
        type="button"
        onClick={() => onOpenChange(!expanded)}
        aria-expanded={expanded}
        className="flex w-full items-center gap-3 p-3 text-left sm:p-4"
      >
        <span
          className={cx(
            'grid h-9 w-9 shrink-0 place-items-center rounded-lg border text-sm font-black',
            complete ? 'border-gas/60 bg-gas/15 text-gas' : cx(a.borderStrong, a.bg, a.text),
          )}
        >
          {complete ? <Check className="h-4 w-4" strokeWidth={3} /> : stage.order}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <Badge accent={stage.accent}>{stage.range}</Badge>
            <span className="text-xs text-dim">
              {done}/{stage.items.length}
            </span>
          </div>
          <h3 className="mt-0.5 truncate font-bold text-bone">
            <HL text={stage.title} />
          </h3>
          <div className="mt-1.5 max-w-xs">
            <ProgressBar value={done} total={stage.items.length} accent={complete ? 'gas' : stage.accent} />
          </div>
        </div>
        <ChevronDown className={cx('h-5 w-5 shrink-0 text-mute transition', expanded && 'rotate-180')} />
      </button>
      {expanded && (
        <div className="border-t border-line p-3 sm:p-4">
          <Checklist items={stage.items} checked={checks} onToggle={onToggle} />
        </div>
      )}
    </li>
  )
}

function TrialTable() {
  const { build } = useBuild()
  const isWide = useMediaQuery('(min-width: 768px)')
  const { active, matches, hideUnmatched } = useSearch()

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

  const rows = mergedTrials
    .map((t) => ({ t, hit: active && matches(`第 ${t.order} 次試煉 ${collectText(t)}`) }))
    .filter(({ hit }) => !(active && !hit && hideUnmatched))

  if (!isWide) {
    return (
      <div className="space-y-3">
        {rows.map(({ t, hit }) => (
          <TrialCard key={t.id} trial={t} hit={hit} dim={active && !hit} />
        ))}
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-panel">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-panel2 text-xs text-gold">
          <tr>
            <th className="w-[22%] px-4 py-3 font-semibold">試煉／建議等級</th>
            <th className="w-[16%] px-4 py-3 font-semibold">建議生命</th>
            <th className="w-[28%] px-4 py-3 font-semibold">建議抗性</th>
            <th className="px-4 py-3 font-semibold">通關重點</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ t, hit }) => {
            const a = accentStyles[t.accent]
            return (
              <tr
                key={t.id}
                id={t.id}
                className={cx(
                  'border-t border-line align-top transition',
                  hit && 'bg-gold/[0.07] outline-2 -outline-offset-2 outline-gold/60',
                  active && !hit && 'opacity-35',
                )}
              >
                <td className="px-4 py-3">
                  <div className={cx('mb-1 text-xs font-bold', a.text)}>第 {t.order} 次試煉</div>
                  <div className="font-bold text-bone">
                    <HL text={t.name} />
                  </div>
                  {t.en && (
                    <div className="text-xs text-mute">
                      <HL text={t.en} />
                    </div>
                  )}
                  <div className="mt-1.5">
                    <Badge accent={t.accent}>
                      <HL text={t.level} />
                    </Badge>
                  </div>
                </td>
                <td className="px-4 py-3 font-semibold text-[#fca5a5]">
                  <HL text={t.life} />
                </td>
                <td className="px-4 py-3 leading-relaxed text-bone/85">
                  <Rich text={t.resist} />
                </td>
                <td className="px-4 py-3 leading-relaxed text-bone/85">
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

function TrialCard({ trial: t, hit, dim }: { trial: TrialThreshold; hit: boolean; dim: boolean }) {
  const a = accentStyles[t.accent]
  return (
    <div
      id={t.id}
      className={cx(
        'rounded-xl border bg-panel p-4 transition',
        a.border,
        hit && 'ring-2 ring-gold/70',
        dim && 'opacity-35',
      )}
    >
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <span className={cx('grid h-7 w-7 place-items-center rounded-full text-sm font-black text-ink', a.solid)}>
          {t.order}
        </span>
        <div className="min-w-0">
          <div className="font-bold text-bone">
            第 {t.order} 次試煉：<HL text={t.name} />
          </div>
          {t.en && (
            <div className="text-xs text-mute">
              <HL text={t.en} />
            </div>
          )}
        </div>
      </div>
      <Badge accent={t.accent} className="mb-3">
        <HL text={t.level} />
      </Badge>
      <dl className="space-y-2 text-sm leading-relaxed">
        <div className="flex gap-2">
          <dt className="flex shrink-0 items-center gap-1 text-xs text-mute">
            <Heart className="h-3.5 w-3.5 text-[#fca5a5]" />
            生命
          </dt>
          <dd className="font-semibold text-[#fca5a5]">
            <HL text={t.life} />
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="flex shrink-0 items-center gap-1 text-xs text-mute">
            <ShieldHalf className="h-3.5 w-3.5 text-ice" />
            抗性
          </dt>
          <dd className="text-bone/85">
            <Rich text={t.resist} />
          </dd>
        </div>
        <div className="flex gap-2">
          <dt className="flex shrink-0 items-center gap-1 text-xs text-mute">
            <Swords className="h-3.5 w-3.5 text-fire" />
            重點
          </dt>
          <dd className="text-bone/85">
            <Rich text={t.tips} />
          </dd>
        </div>
      </dl>
    </div>
  )
}

function PermanentRewardsSection() {
  const { build } = useBuild()
  const [checks, setChecks] = useBuildState<Record<string, boolean>>('perm-reward-checks', {})
  const [expanded, setExpanded] = useState(true)
  const [actFilter, setActFilter] = useState<'ALL' | PermanentReward['act']>('ALL')
  const isWide = useMediaQuery('(min-width: 768px)')
  const { active, matches, hideUnmatched } = useSearch()

  useFocusEvent((id) => {
    if (id === 'permanent-rewards') setExpanded(true)
  })

  const rewards = useMemo<PermanentReward[]>(
    () =>
      sharedActRewards.map((r) => ({
        ...r,
        recommendation: build.actRewardOverrides?.[r.id] ?? r.recommendation,
      })),
    [build.actRewardOverrides],
  )

  const doneCount = rewards.filter((r) => checks[r.id]).length
  const totalCount = rewards.length
  const sectionHit = active && matches(`永久獎勵支線 ${collectText(rewards)}`)
  if (active && !sectionHit && hideUnmatched) return null

  const isOpen = expanded || sectionHit
  const filtered = rewards.filter((r) => actFilter === 'ALL' || r.act === actFilter)
  const toggle = (id: string) => setChecks((prev) => ({ ...prev, [id]: !prev[id] }))

  return (
    <section
      id="permanent-rewards"
      className={cx(
        'overflow-hidden rounded-xl border border-gold/35 bg-panel transition',
        sectionHit && 'ring-2 ring-gold/70',
        active && !sectionHit && 'opacity-35',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 p-3.5 sm:p-4">
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setExpanded((v) => !v)}
          className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-gold/30 bg-gold/10">
            <Award className="h-4 w-4 text-gold" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-bold text-gold sm:text-lg">必打永久獎勵支線速查表</h2>
              <Badge accent={doneCount === totalCount ? 'gas' : 'gold'}>
                {doneCount} / {totalCount}
              </Badge>
            </div>
            <p className="compact-hide font-display text-[10px] tracking-[0.18em] text-dim uppercase">
              Campaign Permanent Rewards · Act 1～Act 3
            </p>
          </div>
          <ChevronDown className={cx('ml-auto h-5 w-5 shrink-0 text-mute transition', isOpen && 'rotate-180')} />
        </button>
      </div>

      {isOpen && (
        <div className="border-t border-line p-3 sm:p-4">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-1">
              {(['ALL', 'Act 1', 'Act 2', 'Act 3'] as const).map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => setActFilter(a)}
                  className={cx(
                    'rounded-md border px-2.5 py-1 text-xs font-semibold transition',
                    actFilter === a
                      ? 'border-gold bg-gold text-ink'
                      : 'border-line bg-ink text-mute hover:border-gold/45 hover:text-bone',
                  )}
                >
                  {a === 'ALL' ? '全部章節' : a === 'Act 1' ? '第一章' : a === 'Act 2' ? '第二章' : '第三章'}
                </button>
              ))}
            </div>
            <ConfirmButton
              label="重置支線勾選"
              confirmText="清空此流派永久獎勵勾選？"
              onConfirm={() => setChecks({})}
            />
          </div>

          <div className="mb-3">
            <ProgressBar value={doneCount} total={totalCount} accent={doneCount === totalCount ? 'gas' : 'gold'} />
          </div>

          {isWide ? (
            <div className="overflow-hidden rounded-lg border border-line bg-ink/40">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="bg-panel2 text-xs text-gold">
                  <tr>
                    <th className="w-10 px-3 py-2.5 text-center">完成</th>
                    <th className="w-20 px-3 py-2.5">章節</th>
                    <th className="w-[24%] px-3 py-2.5">任務／首領</th>
                    <th className="w-[26%] px-3 py-2.5">永久獎勵內容</th>
                    <th className="px-3 py-2.5">本流派推薦選擇</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((r) => {
                    const done = !!checks[r.id]
                    const hit = active && matches(collectText(r))
                    return (
                      <tr
                        key={r.id}
                        className={cx(
                          'border-t border-line align-top transition',
                          done && 'bg-gas/[0.04] text-mute',
                          hit && 'bg-gold/[0.07]',
                        )}
                      >
                        <td className="px-3 py-2.5 text-center">
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={done}
                            aria-label={`標記 ${r.questOrBoss} 完成`}
                            onClick={() => toggle(r.id)}
                            className={cx(
                              'mx-auto grid h-5 w-5 place-items-center rounded border transition',
                              done ? 'border-gas bg-gas text-ink' : 'border-dim bg-panel hover:border-gold',
                            )}
                          >
                            {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                          </button>
                        </td>
                        <td className="px-3 py-2.5">
                          <Badge accent={r.accent}>{r.actLabel}</Badge>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className={cx('font-bold', done ? 'text-mute line-through' : 'text-bone')}>
                            <HL text={r.questOrBoss} />
                          </div>
                          {r.en && <div className="text-[11px] text-dim">{r.en}</div>}
                          <div className="text-[11px] text-mute">{r.zone}</div>
                        </td>
                        <td className="px-3 py-2.5 font-semibold text-gold">
                          <HL text={r.reward} />
                        </td>
                        <td className="px-3 py-2.5 text-xs leading-relaxed text-bone/85">
                          <HL text={r.recommendation} />
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <ul className="space-y-2">
              {filtered.map((r) => {
                const done = !!checks[r.id]
                const hit = active && matches(collectText(r))
                return (
                  <li
                    key={r.id}
                    className={cx(
                      'rounded-lg border p-3 transition',
                      done ? 'border-gas/30 bg-gas/[0.04]' : 'border-line bg-ink/45',
                      hit && 'border-gold/70 bg-gold/[0.06]',
                    )}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={done}
                      onClick={() => toggle(r.id)}
                      className="flex w-full items-start gap-2.5 text-left"
                    >
                      <span
                        className={cx(
                          'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border',
                          done ? 'border-gas bg-gas text-ink' : 'border-dim bg-panel',
                        )}
                      >
                        {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap items-center gap-1.5">
                          <Badge accent={r.accent}>{r.actLabel}</Badge>
                          <span className={cx('font-bold text-sm', done ? 'text-mute line-through' : 'text-bone')}>
                            <HL text={r.questOrBoss} />
                          </span>
                        </div>
                        <p className="text-xs font-semibold text-gold">
                          <HL text={r.reward} />
                        </p>
                        <p className="mt-0.5 text-[11px] text-dim">{r.zone}</p>
                        <p className="mt-1 text-xs leading-relaxed text-bone/85">
                          <HL text={r.recommendation} />
                        </p>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}

          <p className="mt-3 text-[11px] text-dim">※ {permanentRewardNote}</p>
        </div>
      )}
    </section>
  )
}
