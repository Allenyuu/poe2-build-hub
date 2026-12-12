import { ArrowRight, Star } from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useSearch } from '../context/SearchContext'
import { useFocusEvent } from '../hooks/hooks'
import type { AscendancyRoute, ComboFlow } from '../types/build'
import { Badge, Card, SectionTitle } from '../components/ui/Card'
import { HL, Rich } from '../components/ui/Highlight'
import { iconMap } from '../lib/icons'
import { accentStyles, cx } from '../lib/styles'
import { collectText } from '../lib/text'

export function OverviewPage() {
  const { build } = useBuild()
  return (
    <>
      <Hero />
      <div>
        <SectionTitle icon="crosshair" title="創角與流派定位" en="Class & Build Identity" />
        <div className="grid gap-3 md:grid-cols-3">
          {build.overview.identityCards.map((c) => {
            const Icon = iconMap[c.icon]
            const a = accentStyles[c.accent]
            return (
              <Card key={c.id} id={c.id} accent={c.accent} searchText={collectText(c)}>
                <div className="mb-2 flex items-center gap-2">
                  <Icon className={cx('h-5 w-5', a.text)} />
                  <h3 className="font-bold text-bone">
                    <HL text={c.title} />
                  </h3>
                </div>
                <p className="compact-hide mb-2 font-display text-[10px] tracking-[0.2em] text-dim uppercase">{c.en}</p>
                <ul className="space-y-1.5 text-sm leading-relaxed text-bone/85">
                  {c.points.map((p, i) => (
                    <li key={i} className="flex gap-2">
                      <span className={cx('mt-2 h-1.5 w-1.5 shrink-0 rounded-full', a.solid)} />
                      <Rich text={p} />
                    </li>
                  ))}
                </ul>
              </Card>
            )
          })}
        </div>
      </div>
      <AscendancySwitcher />
      <div>
        <SectionTitle icon="zap" title="實戰連招流程圖" en="Combo Flow" accent="fire" />
        <div className="grid gap-3 lg:grid-cols-2">
          {build.combos.map((f) => (
            <ComboCard key={f.id} flow={f} />
          ))}
        </div>
      </div>
    </>
  )
}

function Hero() {
  const { build } = useBuild()
  const { hero } = build.overview
  return (
    <div className="compact-hide relative overflow-hidden rounded-2xl border border-gold/30 bg-gradient-to-br from-panel via-panel to-[#1d1a14] p-5 sm:p-7">
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-gas/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 right-24 h-56 w-56 rounded-full bg-ice/10 blur-3xl" />
      <p className="font-display text-[11px] tracking-[0.25em] text-gold/80 uppercase">{hero.en}</p>
      <h2 className="mt-1.5 text-2xl font-black leading-snug text-[#f3e6c6] sm:text-3xl">{hero.title}</h2>
      <div className="gold-rule my-3 max-w-md" />
      <p className="max-w-2xl text-sm leading-relaxed text-bone/85">{hero.summary}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {hero.tags.map((t) => (
          <Badge key={t.label} accent={t.accent}>
            {t.label}
          </Badge>
        ))}
      </div>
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
      <SectionTitle icon="trophy" title="昇華路線" en="Ascendancy" accent={route.accent} className="mb-4" />
      <div role="tablist" className={cx('mb-4 grid gap-2', routes.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
        {routes.map((r) => {
          const selected = r.id === route.id
          const a = accentStyles[r.accent]
          const Icon = iconMap[r.icon]
          const hit = active && matches(collectText(r))
          return (
            <button
              key={r.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setStored(r.id)}
              className={cx(
                'relative flex flex-col items-start gap-0.5 rounded-lg border px-3 py-2.5 text-left transition',
                selected ? cx(a.borderStrong, a.bg) : 'border-line bg-ink/40 hover:border-gold/40',
              )}
            >
              <span className="flex items-center gap-1.5 text-[11px] text-mute">
                {r.route}
                {r.recommended && (
                  <span className="inline-flex items-center gap-0.5 text-gold">
                    <Star className="h-3 w-3 fill-gold" /> 推薦
                  </span>
                )}
              </span>
              <span className={cx('flex items-center gap-1.5 font-bold', selected ? a.text : 'text-bone')}>
                <Icon className="h-4 w-4" />
                {r.name}
                <span className="hidden text-xs font-normal text-mute sm:inline">{r.en}</span>
              </span>
              {hit && <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-gold shadow-[0_0_8px_#c8a86b]" />}
            </button>
          )
        })}
      </div>
      <RoutePanel route={route} />
    </Card>
  )
}

function RoutePanel({ route }: { route: AscendancyRoute }) {
  const a = accentStyles[route.accent]
  return (
    <div id={route.id}>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <h3 className={cx('text-lg font-bold', a.text)}>
          {route.route}：{route.name}（{route.en}）
        </h3>
        <span className="text-sm text-mute">— {route.tagline}</span>
      </div>
      <ol className="relative space-y-3 border-l border-line pl-5">
        {route.nodes.map((n, i) => (
          <li key={i} className="relative">
            <span
              className={cx(
                'absolute -left-[27px] top-1 grid h-3.5 w-3.5 place-items-center rounded-full border-2 bg-ink',
                n.highlight ? 'border-fire shadow-[0_0_10px_#fb923c]' : a.borderStrong,
              )}
            />
            <div
              className={cx(
                'rounded-lg border p-3',
                n.highlight ? 'border-fire/50 bg-fire/[0.07]' : 'border-line bg-ink/40',
              )}
            >
              <div className="mb-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                <Badge accent={n.highlight ? 'fire' : route.accent}>{n.trial}</Badge>
                <span className="font-bold text-bone">
                  <HL text={n.name} />
                </span>
                {n.en && (
                  <span className="text-xs text-mute">
                    <HL text={n.en} />
                  </span>
                )}
              </div>
              <p className="text-sm leading-relaxed text-bone/85">
                <Rich text={n.desc} />
              </p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

function ComboCard({ flow }: { flow: ComboFlow }) {
  const a = accentStyles[flow.accent]
  const Icon = iconMap[flow.icon]
  return (
    <Card id={flow.id} accent={flow.accent} searchText={collectText(flow)}>
      <div className="mb-3 flex items-center gap-2">
        <Icon className={cx('h-5 w-5', a.text)} />
        <h3 className="font-bold text-bone">
          <HL text={flow.title} />
        </h3>
        <span className="compact-hide font-display text-[10px] tracking-[0.2em] text-dim uppercase">{flow.en}</span>
      </div>
      <div className="flex flex-col items-stretch gap-1.5 sm:flex-row sm:items-center">
        {flow.steps.map((s, i) => (
          <div key={i} className="contents">
            <div className="flex-1 rounded-lg border border-line bg-ink/50 p-2.5">
              <div className="mb-1.5 flex items-center gap-1.5">
                <span className={cx('grid h-5 w-5 place-items-center rounded-full text-[11px] font-bold text-ink', a.solid)}>
                  {i + 1}
                </span>
                <div className="flex flex-wrap gap-1">
                  {s.skills.map((sk, j) => (
                    <span key={sk.name} className="inline-flex items-center gap-1">
                      {j > 0 && <span className="text-xs text-dim">＋</span>}
                      <span
                        className={cx(
                          'rounded border px-1.5 py-px text-xs font-semibold',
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
              <p className="text-xs leading-relaxed text-bone/80">
                <HL text={s.action} />
              </p>
            </div>
            {i < flow.steps.length - 1 && (
              <ArrowRight className={cx('mx-auto h-4 w-4 shrink-0 rotate-90 sm:rotate-0', a.text)} />
            )}
          </div>
        ))}
      </div>
      <p className="mt-3 border-t border-line pt-2.5 text-xs leading-relaxed text-mute">
        <HL text={flow.summary} />
      </p>
    </Card>
  )
}
