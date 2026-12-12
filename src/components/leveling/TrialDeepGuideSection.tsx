import { useState } from 'react'
import { AlertOctagon, AlertTriangle, CheckCircle2, Flame, Gem, ShieldAlert, Sparkles } from 'lucide-react'
import { useSearch } from '../../context/SearchContext'
import {
  chaosHazards,
  sekhemaAfflictions,
  sekhemaBoons,
  sekhemaRelicAffixes,
  sharedSoulCores,
} from '../../data/shared/trials'
import type { TrafficLight, TrialHazardItem } from '../../types/build'
import { Badge, Card, SectionTitle } from '../ui/Card'
import { HL } from '../ui/Highlight'
import { accentStyles, cx } from '../../lib/styles'
import { collectText } from '../../lib/text'

type TrialGuideTab = 'sekhemas' | 'chaos'

const LIGHT_META: Record<
  TrafficLight,
  { label: string; short: string; border: string; bg: string; text: string; dot: string }
> = {
  red: {
    label: '紅燈：絕對避開',
    short: '紅燈避雷',
    border: 'border-red-500/45',
    bg: 'bg-red-500/[0.08]',
    text: 'text-red-400',
    dot: 'bg-red-500',
  },
  yellow: {
    label: '黃燈：視裝備慎選',
    short: '黃燈慎選',
    border: 'border-amber-400/45',
    bg: 'bg-amber-400/[0.08]',
    text: 'text-amber-300',
    dot: 'bg-amber-400',
  },
  green: {
    label: '綠燈：安全可拿',
    short: '綠燈安全',
    border: 'border-emerald-400/40',
    bg: 'bg-emerald-400/[0.07]',
    text: 'text-emerald-400',
    dot: 'bg-emerald-400',
  },
}

export function TrialDeepGuideSection() {
  const [tab, setTab] = useState<TrialGuideTab>('sekhemas')
  const [lightFilter, setLightFilter] = useState<'all' | TrafficLight>('all')
  const { active, matches, hideUnmatched } = useSearch()

  const sekhemaText = `絲克瑪試煉 聖物 榮譽抗性 恩惠 苦難 ${collectText(sekhemaRelicAffixes)} ${collectText(sekhemaBoons)} ${collectText(sekhemaAfflictions)}`
  const chaosText = `混沌試煉 負面詞綴 魂核 Soul Core ${collectText(chaosHazards)} ${collectText(sharedSoulCores)}`
  const sekhemaHit = active && matches(sekhemaText)
  const chaosHit = active && matches(chaosText)
  const anyHit = sekhemaHit || chaosHit

  if (active && !anyHit && hideUnmatched) return null

  const activeTab: TrialGuideTab = active && !sekhemaHit && chaosHit ? 'chaos' : active && sekhemaHit && !chaosHit ? 'sekhemas' : tab

  return (
    <section
      id="trial-deep-guide"
      className={cx(
        'space-y-3 rounded-2xl border border-gold/30 bg-panel/70 p-3.5 transition sm:p-5',
        anyHit && 'ring-2 ring-gold/70',
        active && !anyHit && 'opacity-35',
      )}
    >
      <SectionTitle
        icon="shield"
        title="試煉實戰避雷指南（聖物／苦難／魂核）"
        en="Ascendancy Trials Deep Guide"
        accent="gold"
        className="mb-1"
      />

      {/* 雙試煉 Tab 切換 */}
      <div role="tablist" aria-label="試煉實戰避雷切換" className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-ink/70 p-1">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'sekhemas'}
          onClick={() => setTab('sekhemas')}
          className={cx(
            'flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition sm:text-sm',
            activeTab === 'sekhemas'
              ? 'bg-gold/18 text-gold ring-1 ring-gold/60'
              : 'text-mute hover:bg-panel hover:text-bone',
          )}
        >
          <Sparkles className="h-4 w-4 shrink-0" />
          <span className="truncate">絲克瑪試煉（聖物／苦難）</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'chaos'}
          onClick={() => setTab('chaos')}
          className={cx(
            'flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-2 text-xs font-bold transition sm:text-sm',
            activeTab === 'chaos'
              ? 'bg-fire/18 text-fire ring-1 ring-fire/60'
              : 'text-mute hover:bg-panel hover:text-bone',
          )}
        >
          <Flame className="h-4 w-4 shrink-0" />
          <span className="truncate">混沌試煉（詞綴／魂核）</span>
        </button>
      </div>

      {/* 紅黃綠燈快速篩選列 */}
      <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
        <span className="text-dim">避雷燈號篩選：</span>
        {(
          [
            { id: 'all', label: '全部燈號', activeCls: 'border-gold bg-gold text-ink' },
            { id: 'red', label: '🔴 紅燈必避', activeCls: 'border-red-500 bg-red-500 text-ink' },
            { id: 'yellow', label: '🟡 黃燈慎選', activeCls: 'border-amber-400 bg-amber-400 text-ink' },
            { id: 'green', label: '🟢 綠燈安全', activeCls: 'border-emerald-400 bg-emerald-400 text-ink' },
          ] as const
        ).map((opt) => (
          <button
            key={opt.id}
            type="button"
            onClick={() => setLightFilter(opt.id)}
            className={cx(
              'rounded-md border px-2 py-1 font-semibold transition',
              lightFilter === opt.id
                ? opt.activeCls
                : 'border-line bg-ink text-mute hover:border-gold/45 hover:text-bone',
            )}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {activeTab === 'sekhemas' ? (
        <div className="space-y-4">
          {/* 聖物詞綴優先表 */}
          <Card accent="gold" className="bg-ink/45!">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-gold sm:text-base">聖物（Relics）詞綴優先表</h3>
              <Badge accent="gold">榮譽抗性 75% 最優先</Badge>
            </div>
            <div className="grid gap-2 md:grid-cols-2">
              {sekhemaRelicAffixes.map((r) => (
                <div key={r.en} className="rounded-lg border border-line bg-panel/80 p-2.5">
                  <div className="mb-1 flex flex-wrap items-center gap-1.5">
                    <Badge accent={r.tier === 'T1' ? 'fire' : 'ice'}>{r.tier}</Badge>
                    <span className="text-sm font-bold text-bone">
                      <HL text={r.title} />
                    </span>
                  </div>
                  <div className="text-[11px] text-dim">{r.en}</div>
                  <p className="mt-1 text-xs leading-relaxed text-bone/85">
                    <HL text={r.desc} />
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* 恩惠推薦清單 */}
          <Card accent="gas" className="bg-ink/45!">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-gas sm:text-base">恩惠（Boons）推薦清單</h3>
              <span className="text-[11px] text-dim">進商人房看到直接買爆</span>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {sekhemaBoons.map((b) => (
                <div key={b.id} className="rounded-lg border border-gas/25 bg-panel/80 p-2.5">
                  <div className="mb-1 flex items-center justify-between gap-1.5">
                    <span className="text-sm font-bold text-bone">
                      <HL text={b.name} />
                    </span>
                    <Badge accent={b.priority === 'S' ? 'gold' : 'gas'}>{b.priority} 級</Badge>
                  </div>
                  <div className="text-[11px] text-dim">{b.en}</div>
                  <p className="mt-1 text-xs leading-relaxed text-bone/85">
                    <HL text={b.effect} />
                  </p>
                </div>
              ))}
            </div>
          </Card>

          {/* 致命苦難紅黃綠燈表 */}
          <Card accent="fire" className="bg-ink/45!">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-fire sm:text-base">
                <ShieldAlert className="h-4 w-4" />
                致命苦難（Afflictions）紅黃綠燈避雷表
              </h3>
            </div>
            <HazardGrid items={sekhemaAfflictions} filter={lightFilter} />
          </Card>
        </div>
      ) : (
        <div className="space-y-4">
          {/* 混沌負面詞綴危險分級表 */}
          <Card accent="fire" className="bg-ink/45!">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-fire sm:text-base">
                <ShieldAlert className="h-4 w-4" />
                混沌試煉負面詞綴危險分級表（紅／黃／綠燈）
              </h3>
              <span className="text-[11px] text-dim">進門 3 選 1 快速對照</span>
            </div>
            <HazardGrid items={chaosHazards} filter={lightFilter} />
          </Card>

          {/* 常用魂核速查表 */}
          <Card accent="gold" className="bg-ink/45!">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <h3 className="flex items-center gap-1.5 text-sm font-bold text-gold sm:text-base">
                <Gem className="h-4 w-4" />
                常用魂核（Soul Cores）武器／防具鑲嵌速查表
              </h3>
              <span className="text-[11px] text-dim">混沌試煉核心產出</span>
            </div>
            <div className="grid gap-2.5 md:grid-cols-2">
              {sharedSoulCores.map((sc) => {
                const a = accentStyles[sc.accent]
                return (
                  <div key={sc.id} className={cx('rounded-lg border bg-panel/85 p-3', a.border)}>
                    <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-1">
                      <span className={cx('text-sm font-bold', a.text)}>
                        <HL text={sc.name} />
                      </span>
                      <span className="text-[11px] text-dim">{sc.en}</span>
                    </div>
                    <div className="space-y-1 text-xs">
                      <div className="rounded bg-ink/70 px-2 py-1 text-bone/90">
                        <HL text={sc.weaponEffect} />
                      </div>
                      <div className="rounded bg-ink/70 px-2 py-1 text-bone/90">
                        <HL text={sc.armourEffect} />
                      </div>
                    </div>
                    <p className="mt-1.5 text-[11px] leading-relaxed text-mute">
                      💡 <HL text={sc.tip} />
                    </p>
                  </div>
                )
              })}
            </div>
          </Card>
        </div>
      )}
    </section>
  )
}

function HazardGrid({ items, filter }: { items: TrialHazardItem[]; filter: 'all' | TrafficLight }) {
  const list = filter === 'all' ? items : items.filter((i) => i.light === filter)
  return (
    <div className="grid gap-2 md:grid-cols-2">
      {list.map((h) => {
        const meta = LIGHT_META[h.light]
        const Icon = h.light === 'red' ? AlertOctagon : h.light === 'yellow' ? AlertTriangle : CheckCircle2
        return (
          <div key={h.id} className={cx('rounded-lg border p-2.5', meta.border, meta.bg)}>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-1.5">
              <span className={cx('inline-flex items-center gap-1.5 text-sm font-bold', meta.text)}>
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <HL text={h.name} />
              </span>
              <span className={cx('inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold bg-ink/70', meta.text)}>
                <span className={cx('h-1.5 w-1.5 rounded-full', meta.dot)} />
                {meta.short}
              </span>
            </div>
            <div className="text-[11px] text-dim">{h.en}</div>
            <p className="mt-1 text-xs leading-relaxed text-bone/90">
              <HL text={h.reason} />
            </p>
            <p className="mt-1 text-[11px] font-medium text-mute">
              對策：<HL text={h.action} />
            </p>
          </div>
        )
      })}
    </div>
  )
}
