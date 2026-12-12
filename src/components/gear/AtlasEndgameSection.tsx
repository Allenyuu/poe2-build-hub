import { useState } from 'react'
import { Compass, Layers, ScrollText, Sparkles } from 'lucide-react'
import { useBuild } from '../../context/BuildContext'
import { useSearch } from '../../context/SearchContext'
import { sharedOmens, sharedTabletAffixes } from '../../data/shared/endgame'
import { Badge, Callout, Card, SectionTitle } from '../ui/Card'
import { HL, Rich } from '../ui/Highlight'
import { accentStyles, cx } from '../../lib/styles'
import { collectText } from '../../lib/text'

type AtlasTab = 'mechanics' | 'tablets' | 'omens'

export function AtlasEndgameSection() {
  const { build } = useBuild()
  const strategy = build.atlasStrategy
  const [subTab, setSubTab] = useState<AtlasTab>('mechanics')
  const { active, matches, hideUnmatched } = useSearch()

  const searchBlob = `異界輿圖 裂痕 譫妄 祭壇 深淵 碑牌 Tablets 預兆 Omens ${collectText(strategy ?? {})} ${collectText(sharedTabletAffixes)} ${collectText(sharedOmens)}`
  const hit = active && matches(searchBlob)
  if (active && !hit && hideUnmatched) return null

  return (
    <section
      id="atlas-endgame-strategy"
      className={cx(
        'space-y-3 rounded-2xl border border-gold/30 bg-panel/70 p-3.5 transition sm:p-5',
        hit && 'ring-2 ring-gold/70',
        active && !hit && 'opacity-35',
      )}
    >
      <SectionTitle
        icon="map"
        title="異界刷圖機制、碑牌（Tablets）與預兆（Omens）策略"
        en="Endgame Atlas, Tablets & Omens"
        accent="gold"
        className="mb-1"
      />

      {strategy?.summary && (
        <Callout accent="gold" icon="sparkles">
          <Rich text={strategy.summary} />
        </Callout>
      )}

      {/* 子分頁切換：在 420px 窄視窗也能輕鬆單手切換 */}
      <div role="tablist" aria-label="異界刷圖與做裝子分頁" className="grid grid-cols-3 gap-1.5 rounded-xl border border-line bg-ink/70 p-1">
        {(
          [
            { id: 'mechanics', label: '輿圖機制相性', short: '機制評級', icon: Compass },
            { id: 'tablets', label: '碑牌詞綴推薦', short: '碑牌 Tablets', icon: Layers },
            { id: 'omens', label: '預兆進階做裝', short: '預兆 Omens', icon: ScrollText },
          ] as const
        ).map((t) => {
          const Icon = t.icon
          const on = subTab === t.id
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setSubTab(t.id)}
              className={cx(
                'flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-bold transition sm:text-sm',
                on ? 'bg-gold/18 text-gold ring-1 ring-gold/60' : 'text-mute hover:bg-panel hover:text-bone',
              )}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span className="sm:hidden">{t.short}</span>
              <span className="hidden truncate sm:inline">{t.label}</span>
            </button>
          )
        })}
      </div>

      {subTab === 'mechanics' && (
        <div className="grid gap-3 md:grid-cols-2">
          {(strategy?.mechanics ?? []).map((m) => {
            const a = accentStyles[m.accent]
            return (
              <Card key={m.id} id={m.id} accent={m.accent} className="bg-ink/50!">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2">
                    <h3 className={cx('text-base font-bold', a.text)}>
                      <HL text={m.name} />
                    </h3>
                    <span className="text-xs text-dim">{m.en}</span>
                  </div>
                  <Badge accent={m.rating === 'S' ? 'fire' : m.rating === 'A' ? 'gold' : 'ice'}>
                    相性 {m.rating} 級
                  </Badge>
                </div>
                <p className="text-xs leading-relaxed text-bone/90 sm:text-sm">
                  <Rich text={m.reason} />
                </p>
                <p className="mt-2 rounded-md border border-line bg-panel/75 px-2.5 py-1.5 text-xs text-mute">
                  🎯 <Rich text={m.keyTip} />
                </p>
              </Card>
            )
          })}
        </div>
      )}

      {subTab === 'tablets' && (
        <div className="space-y-3">
          {strategy && strategy.tabletPriorities.length > 0 && (
            <div className="rounded-xl border border-gold/30 bg-ink/55 p-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-gold">
                <Sparkles className="h-3.5 w-3.5" />
                本流派碑牌（Precursor Tablets）塞塔重點
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-bone/90 sm:text-sm">
                {strategy.tabletPriorities.map((p, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                    <Rich text={p} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid gap-2.5 md:grid-cols-2">
            {sharedTabletAffixes.map((t) => (
              <div key={t.id} className="rounded-lg border border-line bg-ink/55 p-3">
                <div className="mb-1 flex flex-wrap items-center gap-1.5">
                  <Badge accent={t.tier === 'T1' ? 'fire' : 'ice'}>{t.tier}</Badge>
                  <span className="text-sm font-bold text-bone">
                    <HL text={t.zh} />
                  </span>
                </div>
                <div className="font-mono text-[11px] text-dim">{t.en}</div>
                <p className="mt-1 text-xs leading-relaxed text-mute">
                  <HL text={t.note} />
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {subTab === 'omens' && (
        <div className="space-y-3">
          {strategy && strategy.omenTips.length > 0 && (
            <div className="rounded-xl border border-gas/30 bg-ink/55 p-3">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-bold text-gas">
                <ScrollText className="h-3.5 w-3.5" />
                本流派預兆（Omens）實戰小抄
              </div>
              <ul className="space-y-1.5 text-xs leading-relaxed text-bone/90 sm:text-sm">
                {strategy.omenTips.map((tip, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gas" />
                    <Rich text={tip} />
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid gap-2.5 md:grid-cols-2">
            {sharedOmens.map((o) => {
              const a = accentStyles[o.accent]
              return (
                <div key={o.id} className={cx('rounded-lg border bg-ink/55 p-3', a.border)}>
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-1.5">
                    <span className={cx('text-sm font-bold', a.text)}>
                      <HL text={o.name} />
                    </span>
                    <div className="flex items-center gap-1">
                      <Badge accent={o.category === '防掉經驗／保命' ? 'gas' : 'fire'}>{o.category}</Badge>
                      <span className="rounded bg-panel2 px-1.5 py-0.5 text-[10px] text-mute">{o.source}</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-dim">{o.en}</div>
                  <p className="mt-1.5 text-xs leading-relaxed text-bone/90">
                    <span className="font-semibold text-gold">效果：</span>
                    <HL text={o.effect} />
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-mute">
                    <span className="font-semibold text-ice">時機：</span>
                    <HL text={o.timing} />
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </section>
  )
}
