import { useMemo, useState } from 'react'
import {
  Check,
  Compass,
  Crown,
  ExternalLink,
  Link2,
  MapPin,
  Minus,
  Pencil,
  Plus,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { interpolateAttributes, interpolatePoints } from '../data/shared/siteConfig'
import type { AscendancyTreeBranch, AttributeEstimate, PassiveStage, TreeLink } from '../types/build'
import { AscendancySvgTree, levelToAscPoints } from '../components/passive/AscendancySvgTree'
import { InteractiveSvgTree } from '../components/passive/InteractiveSvgTree'
import { CustomImageTree } from '../components/passive/CustomImageTree'
import { Badge, Callout, Card, SectionTitle } from '../components/ui/Card'
import { ConfirmButton } from '../components/ui/ConfirmButton'
import { HL, Rich } from '../components/ui/Highlight'
import { openExternalUrl, uid } from '../lib/browser'
import { accentStyles, cx } from '../lib/styles'
import { collectText } from '../lib/text'

type TreeViewMode = 'svg' | 'ascendancy' | 'custom'

export function PassivePage() {
  const { build } = useBuild()
  const tree = build.passiveTree
  const ascBranches = tree.ascendancyTrees ?? []
  const defaultBranchId = ascBranches.find((b) => b.recommended)?.id ?? ascBranches[0]?.id ?? ''

  const [storedLevel, setStoredLevel] = useBuildState<number>('passive-level', 30)
  const [storedViewMode, setViewMode] = useBuildState<string>('passive-view-mode', 'svg')
  const [selectedBranchId, setSelectedBranchId] = useBuildState<string>('asc-branch-id', defaultBranchId)
  const [manualAscPoints, setManualAscPoints] = useState<number | null>(null)

  const viewMode: TreeViewMode =
    storedViewMode === 'custom' ? 'custom' : storedViewMode === 'ascendancy' ? 'ascendancy' : 'svg'

  const level = Math.max(1, Math.min(85, Math.round(Number(storedLevel) || 1)))
  const setLevel = (next: number) => {
    setStoredLevel(Math.max(1, Math.min(85, Math.round(next))))
    // 拖動角色等級滑桿時自動連動昇華試煉進度（0 / 2 / 4 / 6 / 8）
    setManualAscPoints(null)
  }

  const ascPoints = manualAscPoints !== null ? manualAscPoints : levelToAscPoints(level)
  const activeBranch = useMemo<AscendancyTreeBranch | undefined>(
    () => ascBranches.find((b) => b.id === selectedBranchId) ?? ascBranches.find((b) => b.recommended) ?? ascBranches[0],
    [ascBranches, selectedBranchId],
  )

  const estPoints = useMemo(() => interpolatePoints(level, tree.pointAnchors), [level, tree.pointAnchors])
  const estAttrs = useMemo(() => interpolateAttributes(level, tree.attributeAnchors), [level, tree.attributeAnchors])

  // 依 quickLevels / nodes 自動對應當前等級所屬階段
  const activeStage = useMemo<PassiveStage>(() => {
    const matchedQuick = tree.quickLevels.find((q) => level <= q.level) ?? tree.quickLevels[tree.quickLevels.length - 1]
    if (matchedQuick) {
      const found = tree.stages.find((s) => s.id === matchedQuick.stageId)
      if (found) return found
    }
    return tree.stages[0]
  }, [level, tree.quickLevels, tree.stages])

  const jumpToStage = (stageId: string) => {
    setLevel(tree.stageJumpLevels[stageId] ?? 15)
  }

  return (
    <>
      <div>
        <SectionTitle icon="network" title="互動天賦樹與路線" en="Interactive Passive Tree & Route" />
        <Card id="tree-tip" searchText={collectText(tree.tip)} className="mb-3 p-0! sm:p-0!">
          <Callout icon="book" className="border-0 bg-transparent">
            <Rich text={tree.tip} />
          </Callout>
        </Card>
        <p className="compact-hide text-sm text-mute">
          <Rich text={tree.startNote} />
        </p>
      </div>

      <section id="interactive-tree" className="space-y-4 rounded-2xl border border-gold/30 bg-panel/70 p-3.5 sm:p-5">
        <LevelScrubber
          level={level}
          estPoints={estPoints}
          activeStage={activeStage}
          onChange={setLevel}
        />

        <div
          role="tablist"
          aria-label="天賦樹檢視模式"
          className="grid grid-cols-3 gap-1.5 rounded-xl border border-line bg-ink/70 p-1 sm:gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'svg'}
            onClick={() => setViewMode('svg')}
            className={cx(
              'flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition sm:px-2.5 sm:text-sm',
              viewMode === 'svg'
                ? 'bg-gold/18 text-gold ring-1 ring-gold/60'
                : 'text-mute hover:bg-panel hover:text-bone',
            )}
          >
            <Compass className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">主天賦樹</span>
            <span className="hidden truncate sm:inline">主天賦樹（雙武器組＋校準）</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'ascendancy'}
            onClick={() => setViewMode('ascendancy')}
            className={cx(
              'flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition sm:px-2.5 sm:text-sm',
              viewMode === 'ascendancy'
                ? 'bg-fire/18 text-fire ring-1 ring-fire/60'
                : 'text-mute hover:bg-panel hover:text-bone',
            )}
          >
            <Crown className="h-4 w-4 shrink-0" />
            <span className="truncate">
              昇華天賦
              <span className="ml-1 rounded bg-ink/70 px-1 py-0.5 font-mono text-[10px]">{ascPoints}/8</span>
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'custom'}
            onClick={() => setViewMode('custom')}
            className={cx(
              'flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition sm:px-2.5 sm:text-sm',
              viewMode === 'custom'
                ? 'bg-gas/18 text-gas ring-1 ring-gas/60'
                : 'text-mute hover:bg-panel hover:text-bone',
            )}
          >
            <MapPin className="h-4 w-4 shrink-0" />
            <span className="sm:hidden">自由圖釘</span>
            <span className="hidden truncate sm:inline">自訂截圖自由釘選</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:items-start">
          <div className="min-w-0">
            {viewMode === 'svg' ? (
              <InteractiveSvgTree level={level} onJumpLevel={setLevel} />
            ) : viewMode === 'ascendancy' ? (
              <AscendancySvgTree
                level={level}
                ascPoints={ascPoints}
                isManualPoints={manualAscPoints !== null}
                onSelectManualPoints={(pts) => setManualAscPoints(pts)}
                onSyncLevelPoints={() => setManualAscPoints(null)}
                selectedBranchId={activeBranch?.id ?? ''}
                onSelectBranch={setSelectedBranchId}
              />
            ) : (
              <CustomImageTree level={level} onJumpLevel={setLevel} />
            )}
          </div>

          <aside className="min-w-0 space-y-3">
            {activeBranch && viewMode !== 'ascendancy' && (
              <MiniAscendancyCard
                branch={activeBranch}
                ascPoints={ascPoints}
                onOpenFull={() => setViewMode('ascendancy')}
              />
            )}
            {activeStage && (
              <ActiveStageSyncPanel stage={activeStage} level={level} onSelectStage={jumpToStage} />
            )}
            <LiveAttributeSidebarCard level={level} estAttrs={estAttrs} />
          </aside>
        </div>
      </section>

      <div>
        <SectionTitle
          icon="map"
          title="全階段天賦樹點法總覽"
          en="Passive Breakdown"
          right={<span className="compact-hide text-xs text-dim">點擊「同步星盤」可即時預覽該階段</span>}
        />
        <div className="space-y-3">
          {tree.stages.map((s) => (
            <StageCard
              key={s.id}
              stage={s}
              isCurrent={activeStage?.id === s.id}
              onSync={() => {
                jumpToStage(s.id)
                document.getElementById('interactive-tree')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            />
          ))}
        </div>
      </div>

      <Attributes level={level} estAttrs={estAttrs} />
      <TreeLinks />
    </>
  )
}

function LevelScrubber({
  level,
  estPoints,
  activeStage,
  onChange,
}: {
  level: number
  estPoints: number
  activeStage?: PassiveStage
  onChange: (lv: number) => void
}) {
  const { build } = useBuild()
  const pct = ((level - 1) / (85 - 1)) * 100
  const accent = activeStage?.accent ?? 'gold'

  return (
    <div className="rounded-xl border border-line bg-ink/70 p-3.5 sm:p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-mute">
            <SlidersHorizontal className="h-3.5 w-3.5 text-gold" />
            角色等級時間軸
          </span>
          <span className="rounded-lg border border-gold/50 bg-gold/15 px-2.5 py-0.5 font-mono text-base font-black text-gold">
            Lv.{level}
          </span>
          {activeStage && (
            <Badge accent={accent}>
              {activeStage.phase} · {activeStage.range}
            </Badge>
          )}
        </div>
        <div className="text-xs text-mute">
          預估可用天賦點：<strong className="font-mono text-sm text-bone">約 {estPoints} 點</strong>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={() => onChange(level - 1)}
          disabled={level <= 1}
          aria-label="降低 1 級"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line bg-panel text-mute hover:border-gold/50 hover:text-gold disabled:opacity-35"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>

        <div className="min-w-0 flex-1">
          <input
            type="range"
            min={1}
            max={85}
            step={1}
            value={level}
            onChange={(e) => onChange(Number(e.target.value))}
            aria-label="角色等級滑桿（Lv 1 至 Lv 85）"
            className="poe-slider w-full"
            style={{
              background: `linear-gradient(to right, ${build.theme.gold} 0%, ${build.theme[accent]} ${pct}%, #262b36 ${pct}%, #262b36 100%)`,
            }}
          />
          <div className="mt-1 flex justify-between font-mono text-[10px] text-dim">
            <span>Lv.1</span>
            <span>Lv.15</span>
            <span>Lv.30</span>
            <span>Lv.50</span>
            <span>Lv.65</span>
            <span>Lv.85</span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onChange(level + 1)}
          disabled={level >= 85}
          aria-label="提高 1 級"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line bg-panel text-mute hover:border-gold/50 hover:text-gold disabled:opacity-35"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {build.passiveTree.quickLevels.map((preset) => {
          const isMatch = preset.level === 80 ? level >= 80 : level === preset.level
          const inStage = activeStage?.id === preset.stageId
          return (
            <button
              key={preset.level}
              type="button"
              onClick={() => onChange(preset.level)}
              className={cx(
                'rounded-lg border px-2.5 py-1.5 text-xs font-medium transition',
                isMatch
                  ? 'border-gold bg-gold font-bold text-ink'
                  : inStage
                    ? 'border-gold/60 bg-gold/15 text-gold'
                    : 'border-line bg-panel text-mute hover:border-gold/45 hover:text-bone',
              )}
            >
              <span className="sm:hidden">{preset.short}</span>
              <span className="hidden sm:inline">{preset.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function ActiveStageSyncPanel({
  stage,
  level,
  onSelectStage,
}: {
  stage: PassiveStage
  level: number
  onSelectStage: (stageId: string) => void
}) {
  const { build } = useBuild()
  const a = accentStyles[stage.accent]
  return (
    <div className={cx('rounded-xl border bg-panel p-3.5 sm:p-4', a.borderStrong)}>
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className={cx('h-4 w-4', a.text)} />
          <span className="text-xs font-bold text-gold">當前等級（Lv.{level}）對應點法</span>
        </div>
        <div className="flex items-center gap-1">
          {build.passiveTree.stages.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectStage(s.id)}
              title={`${s.phase}｜${s.range}`}
              className={cx(
                'grid h-6 w-6 place-items-center rounded text-[11px] font-bold transition',
                s.id === stage.id
                  ? cx(accentStyles[s.accent].solid, 'text-ink')
                  : 'border border-line bg-ink text-dim hover:border-gold/40 hover:text-bone',
              )}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>

      <div className="mb-2 flex flex-wrap items-center gap-1.5">
        <span className={cx('rounded px-2 py-0.5 text-[11px] font-black text-ink', a.solid)}>{stage.phase}</span>
        <Badge accent={stage.accent}>{stage.range}</Badge>
        {stage.points && <span className="text-[11px] text-mute">（{stage.points}）</span>}
      </div>

      <h3 className="mb-2.5 text-sm font-bold text-bone sm:text-base">
        <HL text={stage.title} />
      </h3>

      <ul className="space-y-1.5">
        {stage.steps.map((st, i) => (
          <li key={i} className="rounded-lg border border-line bg-ink/55 px-2.5 py-2 text-xs leading-relaxed sm:text-sm">
            {st.label && (
              <span className={cx('mr-1.5 inline-block font-bold', a.text)}>
                【<HL text={st.label} />】
              </span>
            )}
            <span className="text-bone/90">
              <Rich text={st.text} />
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function MiniAscendancyCard({
  branch,
  ascPoints,
  onOpenFull,
}: {
  branch: AscendancyTreeBranch
  ascPoints: number
  onOpenFull: () => void
}) {
  const notables = branch.nodes.filter((n) => n.kind === 'notable').sort((a, b) => a.trialUnlock - b.trialUnlock)
  return (
    <div className="rounded-xl border border-fire/35 bg-panel p-3.5">
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Crown className="h-4 w-4 text-fire" />
          <span className="text-xs font-bold text-bone">
            昇華星盤速覽 · <span className="text-gold">{branch.name}</span>
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenFull}
          className="rounded border border-fire/50 bg-fire/15 px-2 py-0.5 text-[11px] font-bold text-fire hover:bg-fire hover:text-ink"
        >
          展開星盤（{ascPoints}/8）
        </button>
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {notables.map((n) => {
          const on = n.pointOrder <= ascPoints
          return (
            <div
              key={n.id}
              className={cx(
                'rounded-lg border px-2 py-1.5 text-[11px] transition',
                on ? 'border-gold/60 bg-gold/12 text-bone' : 'border-line bg-ink/50 text-dim',
              )}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="truncate font-bold">{n.name}</span>
                <span className={cx('shrink-0 font-mono text-[10px]', on ? 'text-gold' : 'text-dim')}>
                  {n.trialUnlock}昇
                </span>
              </div>
              {n.en && <div className="truncate text-[10px] opacity-70">{n.en}</div>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function LiveAttributeSidebarCard({ level, estAttrs }: { level: number; estAttrs: AttributeEstimate }) {
  const { build } = useBuild()
  const attrMap = new Map(build.passiveTree.attributes.map((a) => [a.id, a]))
  const rows = [
    { id: 'attr-str' as const, name: '力量 STR', val: estAttrs.str, color: '#ef4444' },
    { id: 'attr-dex' as const, name: '敏捷 DEX', val: estAttrs.dex, color: '#4ade80' },
    { id: 'attr-int' as const, name: '智慧 INT', val: estAttrs.int, color: '#60a5fa' },
  ]

  return (
    <div className="rounded-xl border border-line bg-panel p-3.5 sm:p-4">
      <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-1">
        <h3 className="text-xs font-bold text-gold sm:text-sm">Lv.{level} 建議屬性達標值</h3>
        <span className="text-[11px] text-dim">裝備與寶石需求參考值</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {rows.map((r) => (
          <div key={r.id} className="rounded-lg border border-line bg-ink/60 p-2 text-center">
            <div className="text-[11px] font-semibold" style={{ color: r.color }}>
              {r.name}
            </div>
            <div className="mt-0.5 font-mono text-xl font-black text-bone">{r.val}</div>
            <div className="text-[10px] text-dim">配比 {attrMap.get(r.id)?.share ?? 33}%</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function StageCard({ stage, isCurrent, onSync }: { stage: PassiveStage; isCurrent: boolean; onSync: () => void }) {
  const a = accentStyles[stage.accent]
  return (
    <Card
      id={stage.id}
      accent={stage.accent}
      searchText={collectText(stage)}
      className={cx(isCurrent && 'bg-panel2/60 ring-1 ring-gold/60')}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <span className={cx('rounded-md px-2 py-0.5 text-xs font-black text-ink', a.solid)}>{stage.phase}</span>
          <Badge accent={stage.accent}>{stage.range}</Badge>
          {isCurrent && <Badge accent="gold">目前滑桿區間</Badge>}
          {stage.points && (
            <span className="text-xs text-mute">
              （<HL text={stage.points} />）
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={onSync}
          className="inline-flex items-center gap-1 rounded-md border border-line bg-ink px-2 py-1 text-[11px] text-mute hover:border-gold/50 hover:text-gold"
        >
          <Sparkles className="h-3 w-3" />
          同步星盤
        </button>
      </div>
      <h3 className="mb-2.5 font-bold text-bone">
        <HL text={stage.title} />
      </h3>
      <ul className="space-y-2">
        {stage.steps.map((st, i) => (
          <li key={i} className="flex flex-col gap-1 rounded-lg border border-line bg-ink/40 px-3 py-2 text-sm sm:flex-row sm:gap-3">
            {st.label ? (
              <span className={cx('shrink-0 text-xs font-bold sm:w-28 sm:pt-0.5', a.text)}>
                <HL text={st.label} />
              </span>
            ) : (
              <span className={cx('hidden h-1.5 w-1.5 shrink-0 rounded-full sm:mt-2 sm:block', a.solid)} />
            )}
            <span className="leading-relaxed text-bone/85">
              <Rich text={st.text} />
            </span>
          </li>
        ))}
      </ul>
    </Card>
  )
}

function Attributes({ level, estAttrs }: { level: number; estAttrs: AttributeEstimate }) {
  const { build } = useBuild()
  const attrs = build.passiveTree.attributes
  const dynamicValueById: Record<string, number> = {
    'attr-str': estAttrs.str,
    'attr-dex': estAttrs.dex,
    'attr-int': estAttrs.int,
  }

  return (
    <Card
      id="attributes"
      searchText={`屬性 ${collectText(attrs)} ${collectText(build.passiveTree.attributeCheatSheet)}`}
    >
      <SectionTitle
        icon="gauge"
        title="屬性點（旅行節點）配比"
        en="Attribute Allocation"
        right={<Badge accent="gold">目前對應 Lv.{level} 參考目標</Badge>}
      />
      <div className="mb-4 flex h-7 overflow-hidden rounded-lg border border-line text-[11px] font-bold text-ink">
        {attrs.map((at) => (
          <div
            key={at.id}
            className="grid place-items-center whitespace-nowrap"
            style={{ width: `${at.share}%`, background: at.color }}
          >
            {at.share >= 20 ? `${at.name} ${at.share}%` : `${at.share}%`}
          </div>
        ))}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {attrs.map((at) => {
          const val = dynamicValueById[at.id]
          const fillPct = Math.min(100, Math.round((val / 135) * 100))
          return (
            <div key={at.id} className="rounded-lg border border-line bg-ink/40 p-3">
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <span className="font-bold" style={{ color: at.color }}>
                  <HL text={at.name} /> <span className="text-xs font-normal text-mute">{at.en}</span>
                </span>
                <span className="text-xs text-mute">
                  <HL text={at.shareLabel} />
                </span>
              </div>
              <div className="mb-2 flex items-baseline justify-between rounded-md border border-line/80 bg-panel px-2.5 py-1.5">
                <span className="text-[11px] text-mute">Lv.{level} 建議達標</span>
                <span className="font-mono text-lg font-black" style={{ color: at.color }}>
                  {val}
                </span>
              </div>
              <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-panel2">
                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${fillPct}%`, background: at.color }} />
              </div>
              <p className="text-xs leading-relaxed text-gold/90">
                <HL text={at.target} />
              </p>
              <p className="mt-1 text-sm leading-relaxed text-bone/85">
                <Rich text={at.desc} />
              </p>
            </div>
          )
        })}
      </div>
      <Callout accent="gas" icon="sparkles" className="mt-3">
        <Rich text={build.passiveTree.attributeCheatSheet} />
      </Callout>
    </Card>
  )
}

function normalizeUrl(u: string): string {
  const s = u.trim()
  if (!s) return s
  return /^https?:\/\//i.test(s) ? s : `https://${s}`
}

function TreeLinks() {
  const { build } = useBuild()
  const [links, setLinks] = useBuildState<TreeLink[]>('tree-links', build.passiveTree.defaultTreeLinks)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState<TreeLink | null>(null)

  const add = () => {
    if (!url.trim()) return
    setLinks((l) => [...l, { id: uid(), title: title.trim() || url.trim(), url: normalizeUrl(url) }])
    setTitle('')
    setUrl('')
  }

  const saveEdit = () => {
    if (!draft) return
    setLinks((l) =>
      l.map((x) => (x.id === draft.id ? { ...draft, title: draft.title.trim() || draft.url, url: normalizeUrl(draft.url) } : x)),
    )
    setEditing(null)
    setDraft(null)
  }

  const inputCls =
    'h-9 w-full min-w-0 rounded-md border border-line bg-ink px-2.5 text-sm text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none'

  return (
    <Card id="tree-links" searchText="外部天賦模擬器連結 Maxroll PoE2DB Mobalytics 書籤">
      <SectionTitle
        icon="book"
        title="外部天賦模擬器連結"
        en="Planner Bookmarks"
        right={
          <ConfirmButton
            label="還原預設連結"
            confirmText="還原此流派預設書籤？"
            confirmLabel="確定還原"
            onConfirm={() => setLinks(build.passiveTree.defaultTreeLinks)}
          />
        }
      />
      <form
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
        className="mb-3 flex flex-col gap-2 sm:flex-row"
      >
        <input className={cx(inputCls, 'sm:w-56 sm:flex-none')} placeholder="名稱（例：Lv 40 天賦樹）" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className={inputCls} placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" />
        <button
          type="submit"
          disabled={!url.trim()}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-md bg-gold px-3 text-sm font-bold text-ink hover:brightness-110 disabled:opacity-40"
        >
          <Plus className="h-4 w-4" /> 新增
        </button>
      </form>

      <ul className="space-y-2">
        {links.map((l) =>
          editing === l.id && draft ? (
            <li key={l.id} className="flex flex-col gap-2 rounded-lg border border-gold/50 bg-ink/50 p-2.5">
              <input className={inputCls} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              <input className={inputCls} value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
              <input className={inputCls} value={draft.note ?? ''} onChange={(e) => setDraft({ ...draft, note: e.target.value })} placeholder="備註" />
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setEditing(null)} className="inline-flex items-center gap-1 rounded-md border border-line px-2.5 py-1 text-xs text-mute">
                  <X className="h-3.5 w-3.5" /> 取消
                </button>
                <button type="button" onClick={saveEdit} className="inline-flex items-center gap-1 rounded-md bg-gold px-2.5 py-1 text-xs font-bold text-ink">
                  <Check className="h-3.5 w-3.5" /> 儲存
                </button>
              </div>
            </li>
          ) : (
            <li key={l.id} className="flex items-center gap-2 rounded-lg border border-line bg-ink/40 p-2.5">
              <Link2 className="h-4 w-4 shrink-0 text-gold" />
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.preventDefault()
                  openExternalUrl(l.url)
                }}
                className="group min-w-0 flex-1"
              >
                <span className="flex items-center gap-1 truncate text-sm font-semibold text-bone group-hover:text-gold">
                  <span className="truncate">{l.title}</span>
                  <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-60" />
                </span>
                <span className="block truncate text-[11px] text-dim">{l.url}</span>
                {l.note && <span className="block truncate text-[11px] text-mute">{l.note}</span>}
              </a>
              <button
                type="button"
                onClick={() => {
                  setEditing(l.id)
                  setDraft({ ...l })
                }}
                className="rounded-md border border-line p-1.5 text-mute hover:border-gold/50 hover:text-gold"
                title="編輯"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <ConfirmButton
                compact
                label="刪除"
                confirmText="刪除？"
                confirmLabel="刪除"
                icon={<Trash2 className="h-3.5 w-3.5" />}
                onConfirm={() => setLinks((x) => x.filter((y) => y.id !== l.id))}
              />
            </li>
          ),
        )}
      </ul>
    </Card>
  )
}
