import { ArrowRight, Star } from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useSearch } from '../context/SearchContext'
import { useFocusEvent } from '../hooks/hooks'
import type { AscendancyRoute, ComboFlow } from '../types/build'
import { Badge, Card } from '../components/ui/Card'
import { HL, Rich } from '../components/ui/Highlight'
import { iconMap } from '../lib/icons'
import { accentStyles, cx } from '../lib/styles'
import { collectText } from '../lib/text'

/** 濃縮昇華節點說明為 ≤22 字核心效果 */
function shortenEffect(text: string): string {
  const plain = text.replace(/\*\*/g, '').trim()
  const firstClause = plain.split(/[。；]/)[0]
  return firstClause.length > 26 ? `${firstClause.slice(0, 25)}…` : firstClause
}

export function OverviewPage() {
  const { build } = useBuild()
  const { hero } = build.overview

  return (
    <div className="space-y-3">
      {/* 1. 頂部精簡流派標籤列（無冗長介紹文） */}
      <Card
        id="build-overview-bar"
        accent="gold"
        searchText={`${build.title} ${build.playstyle} ${collectText(hero.tags)}`}
        className="flex flex-wrap items-center justify-between gap-2 bg-gradient-to-r from-panel via-panel to-[#1a1711]"
      >
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate text-base font-black text-[#f3e6c6] sm:text-lg">{build.title}</h2>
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

      {/* 2. 雙昇華精簡切換卡（試煉序號 ＋ 中英文名稱 ＋ 1 句核心效果） */}
      <AscendancySwitcher />

      {/* 3. 實戰連招單行橫向箭頭流程 */}
      <Card id="combo-flows" accent="fire" searchText={`連招 ${collectText(build.combos)}`}>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-bold text-fire">實戰連招流程</span>
          <span className="font-display text-[10px] tracking-widest text-dim uppercase">Combo Rotation</span>
        </div>
        <div className="space-y-2">
          {build.combos.map((flow) => (
            <CompactComboRow key={flow.id} flow={flow} />
          ))}
        </div>
      </Card>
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
    <ul id={route.id} className="divide-y divide-line/70 rounded-lg border border-line bg-ink/50">
      {route.nodes.map((n, i) => (
        <li
          key={i}
          className={cx(
            'flex flex-col gap-1 px-3 py-2 text-xs sm:flex-row sm:items-center sm:gap-2.5',
            n.highlight && 'bg-fire/[0.06]',
          )}
        >
          <div className="flex shrink-0 items-center gap-1.5">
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
          <span className="min-w-0 truncate text-bone/80 sm:ml-auto sm:text-right">
            <Rich text={shortenEffect(n.desc)} />
          </span>
        </li>
      ))}
    </ul>
  )
}

function CompactComboRow({ flow }: { flow: ComboFlow }) {
  const a = accentStyles[flow.accent]
  const Icon = iconMap[flow.icon]
  // 展開成單行橫向技能膠囊序列
  const flatSkills = flow.steps.flatMap((s) => s.skills)

  return (
    <div id={flow.id} className="flex flex-wrap items-center gap-2 rounded-lg border border-line bg-ink/55 px-3 py-2">
      <span className={cx('inline-flex shrink-0 items-center gap-1 text-xs font-bold', a.text)}>
        <Icon className="h-3.5 w-3.5" />
        {flow.title.replace('循環', '')}
      </span>
      <div className="flex flex-wrap items-center gap-1">
        {flatSkills.map((sk, idx) => (
          <span key={`${sk.name}-${idx}`} className="inline-flex items-center gap-1">
            {idx > 0 && <ArrowRight className="h-3 w-3 shrink-0 text-dim" />}
            <span
              className={cx(
                'rounded-md border px-2 py-0.5 text-xs font-bold',
                accentStyles[sk.accent].borderStrong,
                accentStyles[sk.accent].bg,
                accentStyles[sk.accent].text,
              )}
            >
              <HL text={sk.name} />
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
