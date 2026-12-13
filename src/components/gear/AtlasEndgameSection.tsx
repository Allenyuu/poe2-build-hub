import { useState } from 'react'
import { useBuild } from '../../context/BuildContext'
import { sharedOmens, sharedTabletAffixes } from '../../data/shared/endgame'
import { Badge, Card } from '../ui/Card'
import { HL } from '../ui/Highlight'
import { accentStyles, cx } from '../../lib/styles'
import { collectText } from '../../lib/text'

type AtlasInnerTab = 'mechanics' | 'tablets' | 'omens'

/** 精簡異界攻略速查表格（推薦機制 / 碑牌詞綴 / 預兆速查） */
export function AtlasEndgameSection() {
  const { build } = useBuild()
  const strategy = build.atlasStrategy
  const [innerTab, setInnerTab] = useState<AtlasInnerTab>('mechanics')

  return (
    <Card
      id="atlas-endgame-strategy"
      accent="gold"
      searchText={`異界輿圖 裂隙 裂痕 譫妄 祭祀 祭壇 深淵 先行者碑牌 碑牌 Tablets 換界石 輿圖石 預兆 Omens ${collectText(strategy ?? {})} ${collectText(sharedTabletAffixes)} ${collectText(sharedOmens)}`}
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-gold">異界機制・碑牌・預兆速查</span>
        <div role="tablist" className="inline-flex rounded-full border border-line bg-ink p-0.5 text-[11px]">
          {(
            [
              { id: 'mechanics', label: '推薦機制' },
              { id: 'tablets', label: '碑牌詞綴' },
              { id: 'omens', label: '預兆速查' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={innerTab === t.id}
              onClick={() => setInnerTab(t.id)}
              className={cx(
                'rounded-full px-2.5 py-0.5 font-bold transition',
                innerTab === t.id ? 'bg-gold text-ink' : 'text-mute hover:text-bone',
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {innerTab === 'mechanics' && (
        <div className="overflow-x-auto rounded-lg border border-line bg-ink/50">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-panel2 text-[10px] text-gold">
              <tr>
                <th className="w-16 px-2.5 py-1.5">評級</th>
                <th className="w-28 px-2.5 py-1.5">機制</th>
                <th className="px-2.5 py-1.5">刷圖要訣</th>
              </tr>
            </thead>
            <tbody>
              {(strategy?.mechanics ?? []).map((m) => (
                <tr key={m.id} id={m.id} className="border-t border-line/70 align-top">
                  <td className="px-2.5 py-1.5">
                    <Badge accent={m.rating === 'S' ? 'fire' : m.rating === 'A' ? 'gold' : 'ice'}>{m.rating} 級</Badge>
                  </td>
                  <td className={cx('whitespace-nowrap px-2.5 py-1.5 font-bold', accentStyles[m.accent].text)}>
                    <HL text={m.name} />
                  </td>
                  <td className="px-2.5 py-1.5 text-bone/85">
                    <HL text={m.keyTip} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {innerTab === 'tablets' && (
        <div className="overflow-x-auto rounded-lg border border-line bg-ink/50">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-panel2 text-[10px] text-gold">
              <tr>
                <th className="w-12 px-2.5 py-1.5">優先</th>
                <th className="px-2.5 py-1.5">先行者碑牌核心詞綴（Tablets）</th>
                <th className="px-2.5 py-1.5">效益</th>
              </tr>
            </thead>
            <tbody>
              {sharedTabletAffixes.map((t) => (
                <tr key={t.id} className="border-t border-line/70 align-top">
                  <td className="px-2.5 py-1.5">
                    <Badge accent={t.tier === 'T1' ? 'fire' : 'ice'}>{t.tier}</Badge>
                  </td>
                  <td className="px-2.5 py-1.5 font-bold text-bone">
                    <HL text={t.zh} />
                  </td>
                  <td className="px-2.5 py-1.5 text-mute">
                    <HL text={t.note} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {innerTab === 'omens' && (
        <div className="overflow-x-auto rounded-lg border border-line bg-ink/50">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="bg-panel2 text-[10px] text-gold">
              <tr>
                <th className="w-36 px-2.5 py-1.5">預兆（Omens）</th>
                <th className="px-2.5 py-1.5">效果</th>
                <th className="px-2.5 py-1.5">使用時機</th>
              </tr>
            </thead>
            <tbody>
              {sharedOmens.map((o) => (
                <tr key={o.id} className="border-t border-line/70 align-top">
                  <td className={cx('px-2.5 py-1.5 font-bold', accentStyles[o.accent].text)}>
                    <HL text={o.name} />
                  </td>
                  <td className="px-2.5 py-1.5 text-bone/85">
                    <HL text={o.effect} />
                  </td>
                  <td className="px-2.5 py-1.5 text-mute">
                    <HL text={o.timing} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  )
}
