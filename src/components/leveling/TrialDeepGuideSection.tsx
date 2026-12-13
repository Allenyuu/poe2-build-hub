import { useState } from 'react'
import { Flame, Sparkles } from 'lucide-react'
import { useSearch } from '../../context/SearchContext'
import {
  chaosHazards,
  sekhemaAfflictions,
  sekhemaBoons,
  sekhemaRelicAffixes,
  sharedSoulCores,
} from '../../data/shared/trials'
import type { TrafficLight, TrialHazardItem } from '../../types/build'
import { Badge } from '../ui/Card'
import { HL } from '../ui/Highlight'
import { cx } from '../../lib/styles'
import { collectText } from '../../lib/text'

type TrialGuideTab = 'sekhemas' | 'chaos'

const LIGHT_STYLE: Record<TrafficLight, { label: string; badge: string; dot: string }> = {
  red: { label: '紅燈必避', badge: 'border-red-500/50 bg-red-500/12 text-red-400', dot: 'bg-red-500' },
  yellow: { label: '黃燈慎選', badge: 'border-amber-400/50 bg-amber-400/12 text-amber-300', dot: 'bg-amber-400' },
  green: { label: '綠燈安全', badge: 'border-emerald-400/45 bg-emerald-400/10 text-emerald-400', dot: 'bg-emerald-400' },
}

/** 精簡試煉紅黃綠燈速查表（刪除長段落，只留詞綴名與燈號／精簡標籤） */
export function TrialDeepGuideSection() {
  const [tab, setTab] = useState<TrialGuideTab>('sekhemas')
  const [lightFilter, setLightFilter] = useState<'all' | TrafficLight>('all')
  const { active, matches } = useSearch()

  const sekhemaHit = active && matches(`絲克瑪 聖物 榮譽抗性 恩惠 苦難 ${collectText(sekhemaAfflictions)}`)
  const chaosHit = active && matches(`混沌 靈魂核心 魂核 ${collectText(chaosHazards)} ${collectText(sharedSoulCores)}`)
  const activeTab: TrialGuideTab = active && !sekhemaHit && chaosHit ? 'chaos' : active && sekhemaHit && !chaosHit ? 'sekhemas' : tab

  return (
    <section id="trial-deep-guide" className="space-y-2.5 rounded-xl border border-line bg-panel p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" className="inline-flex rounded-full border border-line bg-ink p-0.5 text-xs">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'sekhemas'}
            onClick={() => setTab('sekhemas')}
            className={cx(
              'inline-flex items-center gap-1 rounded-full px-3 py-1 font-bold transition',
              activeTab === 'sekhemas' ? 'bg-gold text-ink' : 'text-mute hover:text-bone',
            )}
          >
            <Sparkles className="h-3 w-3" /> 絲克瑪試煉
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'chaos'}
            onClick={() => setTab('chaos')}
            className={cx(
              'inline-flex items-center gap-1 rounded-full px-3 py-1 font-bold transition',
              activeTab === 'chaos' ? 'bg-fire text-ink' : 'text-mute hover:text-bone',
            )}
          >
            <Flame className="h-3 w-3" /> 混沌試煉
          </button>
        </div>

        <div className="flex flex-wrap gap-1 text-[11px]">
          {(
            [
              { id: 'all', label: '全' },
              { id: 'red', label: '🔴 必避' },
              { id: 'yellow', label: '🟡 慎選' },
              { id: 'green', label: '🟢 安全' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setLightFilter(f.id)}
              className={cx(
                'rounded border px-2 py-0.5 font-semibold transition',
                lightFilter === f.id ? 'border-gold bg-gold text-ink' : 'border-line bg-ink text-mute hover:text-bone',
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'sekhemas' ? (
        <div className="space-y-2.5">
          {/* 聖物詞綴 + 恩惠：精簡橫排標籤 */}
          <div className="grid gap-2 md:grid-cols-2">
            <div className="rounded-lg border border-line bg-ink/50 p-2.5">
              <div className="mb-1.5 text-[11px] font-bold text-gold">聖物（Relics）優先詞綴</div>
              <div className="flex flex-wrap gap-1">
                {sekhemaRelicAffixes.map((r) => (
                  <span
                    key={r.en}
                    title={`${r.en} — ${r.desc}`}
                    className={cx(
                      'inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium',
                      r.tier === 'T1'
                        ? 'border-fire/50 bg-fire/12 text-bone'
                        : 'border-line bg-panel text-mute',
                    )}
                  >
                    <span className={cx('font-mono text-[9px] font-bold', r.tier === 'T1' ? 'text-fire' : 'text-ice')}>
                      {r.tier}
                    </span>
                    <HL text={r.title} />
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-line bg-ink/50 p-2.5">
              <div className="mb-1.5 text-[11px] font-bold text-gas">恩惠（Boons）推薦必買</div>
              <div className="flex flex-wrap gap-1">
                {sekhemaBoons.map((b) => (
                  <span
                    key={b.id}
                    title={`${b.en}：${b.effect}`}
                    className="inline-flex items-center gap-1 rounded border border-gas/35 bg-gas/10 px-2 py-0.5 text-[11px] text-bone"
                  >
                    <span className="font-mono text-[9px] font-bold text-gold">{b.priority}</span>
                    <HL text={b.name} />
                  </span>
                ))}
              </div>
            </div>
          </div>

          <CompactHazardList title="致命苦難（Afflictions）速查" items={sekhemaAfflictions} filter={lightFilter} />
        </div>
      ) : (
        <div className="space-y-2.5">
          <CompactHazardList title="負面詞綴危險分級速查" items={chaosHazards} filter={lightFilter} />

          {/* 精簡魂核對照表 */}
          <div className="overflow-x-auto rounded-lg border border-line bg-ink/50">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="bg-panel2 text-[10px] text-gold">
                <tr>
                  <th className="px-2.5 py-1.5">靈魂核心（Soul Core）</th>
                  <th className="px-2.5 py-1.5">武器效果</th>
                  <th className="px-2.5 py-1.5">防具效果</th>
                </tr>
              </thead>
              <tbody>
                {sharedSoulCores.map((sc) => (
                  <tr key={sc.id} className="border-t border-line/70">
                    <td className="whitespace-nowrap px-2.5 py-1.5 font-bold text-bone">
                      <HL text={sc.name} />
                    </td>
                    <td className="px-2.5 py-1.5 text-bone/80">{sc.weaponEffect.replace('武器：', '')}</td>
                    <td className="px-2.5 py-1.5 text-gold">{sc.armourEffect.replace('防具：', '')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  )
}

function CompactHazardList({
  title,
  items,
  filter,
}: {
  title: string
  items: TrialHazardItem[]
  filter: 'all' | TrafficLight
}) {
  const list = filter === 'all' ? items : items.filter((i) => i.light === filter)
  return (
    <div className="rounded-lg border border-line bg-ink/50 p-2.5">
      <div className="mb-1.5 text-[11px] font-bold text-bone">{title}</div>
      <div className="flex flex-wrap gap-1.5">
        {list.map((h) => {
          const st = LIGHT_STYLE[h.light]
          return (
            <span
              key={h.id}
              title={`${h.en}｜${h.reason}（對策：${h.action}）`}
              className={cx('inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-semibold', st.badge)}
            >
              <span className={cx('h-2 w-2 shrink-0 rounded-full', st.dot)} />
              <HL text={h.name} />
              <Badge accent={h.light === 'red' ? 'fire' : h.light === 'yellow' ? 'gold' : 'gas'} className="px-1! py-0! text-[9px]!">
                {st.label.slice(0, 2)}
              </Badge>
            </span>
          )
        })}
      </div>
    </div>
  )
}
