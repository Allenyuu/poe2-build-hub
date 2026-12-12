import { useBuild } from '../context/BuildContext'
import type { SimpleGem, SkillLink } from '../types/build'
import { Card } from '../components/ui/Card'
import { HL, Rich } from '../components/ui/Highlight'
import { iconMap } from '../lib/icons'
import { cx, gemTagStyles } from '../lib/styles'
import { collectText } from '../lib/text'

export function SkillsPage() {
  const { build } = useBuild()
  const { main, spirit, backup } = build.skills

  return (
    <div className="space-y-3">
      {/* 主技能卡片：技能名 ＋ Weapon Set 徽章 ＋ 輔助膠囊標籤 ＋ 1 句用途 */}
      <div className="grid gap-2.5 lg:grid-cols-2">
        {main.map((g) => (
          <SkillCard key={g.id} gem={g} />
        ))}
      </div>

      {/* 精魂光環 ＋ 備用技能：合併為緊湊雙欄 */}
      {(spirit.length > 0 || backup.length > 0) && (
        <div className="grid gap-2.5 md:grid-cols-2">
          {spirit.length > 0 && (
            <Card accent="fire" searchText={`精魂光環 ${collectText(spirit)}`}>
              <div className="mb-2 text-xs font-bold text-fire">精魂光環（Spirit）</div>
              <div className="space-y-1.5">
                {spirit.map((g) => (
                  <CompactGemRow key={g.id} gem={g} />
                ))}
              </div>
            </Card>
          )}
          {backup.length > 0 && (
            <Card accent="ice" searchText={`過渡備用 ${collectText(backup)}`}>
              <div className="mb-2 text-xs font-bold text-ice">過渡與功能備用</div>
              <div className="space-y-1.5">
                {backup.map((g) => (
                  <CompactGemRow key={g.id} gem={g} />
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

function WeaponSetBadge({ set }: { set?: SkillLink['weaponSet'] }) {
  if (set === 'set1') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#f87171]/60 bg-[#f87171]/15 px-2 py-0.5 text-[10px] font-bold text-[#f87171]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#f87171]" />
        Set I
      </span>
    )
  }
  if (set === 'set2') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-[#4ade80]/60 bg-[#4ade80]/15 px-2 py-0.5 text-[10px] font-bold text-[#4ade80]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
        Set II
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-gold/40 bg-gold/10 px-2 py-0.5 text-[10px] font-semibold text-gold">
      共用
    </span>
  )
}

function SkillCard({ gem }: { gem: SkillLink }) {
  const t = gemTagStyles[gem.tag]
  const Icon = iconMap[gem.icon]
  const accent = gem.tag === 'phys' || gem.tag === 'utility' ? 'gold' : gem.tag

  return (
    <Card
      id={gem.id}
      accent={accent}
      searchText={`${collectText(gem)} ${gem.weaponSet === 'set1' ? 'Weapon Set I' : gem.weaponSet === 'set2' ? 'Weapon Set II' : '共用'}`}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-lg border', t.border, t.bg)}>
            <Icon className={cx('h-4 w-4', t.text)} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline gap-1.5">
              <h3 className={cx('text-sm font-black sm:text-base', t.text)}>
                <HL text={gem.name} />
              </h3>
              <span className="text-[11px] text-dim">{gem.en}</span>
              <span className="rounded bg-ink px-1.5 py-px font-mono text-[10px] text-mute">{gem.unlock}</span>
            </div>
          </div>
        </div>
        <WeaponSetBadge set={gem.weaponSet} />
      </div>

      {/* 輔助寶石膠囊標籤 */}
      <div className="mb-2 flex flex-wrap gap-1.5">
        {gem.supports.map((s, i) => (
          <span
            key={i}
            className="inline-flex items-center gap-1 rounded-full border border-line bg-ink/70 px-2 py-0.5 text-xs"
          >
            {s.options.map((o, j) => (
              <span key={o.en} className="inline-flex items-center gap-1">
                {j > 0 && <span className="text-[10px] text-gold">/</span>}
                <span className={cx('h-2 w-2 shrink-0 rounded-full', gemTagStyles[o.tag].dot)} />
                <span className="font-semibold text-bone">
                  <HL text={o.name} />
                </span>
              </span>
            ))}
          </span>
        ))}
      </div>

      {/* 1 句簡短用途 */}
      <p className="text-xs leading-relaxed text-bone/80">
        <Rich text={gem.usage} />
      </p>
    </Card>
  )
}

function CompactGemRow({ gem }: { gem: SimpleGem }) {
  const t = gemTagStyles[gem.tag]
  return (
    <div id={gem.id} className="flex items-start gap-2 rounded-lg border border-line bg-ink/50 px-2.5 py-1.5 text-xs">
      <span className={cx('mt-1 h-2 w-2 shrink-0 rounded-full', t.dot)} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-1.5">
          <span className={cx('font-bold', t.text)}>
            <HL text={gem.name} />
          </span>
          <span className="text-[10px] text-dim">{gem.en}</span>
          <span className="ml-auto text-[10px] text-gold/80">{gem.timing}</span>
        </div>
        <p className="mt-0.5 text-bone/80">
          <Rich text={gem.desc} />
        </p>
      </div>
    </div>
  )
}
