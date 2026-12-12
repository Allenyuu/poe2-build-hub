import { useBuild } from '../context/BuildContext'
import type { SimpleGem, SkillLink, SupportGem } from '../types/build'
import { Badge, Card, SectionTitle } from '../components/ui/Card'
import { HL, Rich } from '../components/ui/Highlight'
import { iconMap } from '../lib/icons'
import { cx, gemTagStyles } from '../lib/styles'
import { collectText } from '../lib/text'

export function SkillsPage() {
  const { build } = useBuild()
  const { main, spirit, backup, legend } = build.skills

  return (
    <>
      <div>
        <SectionTitle icon="gem" title="技能與輔助寶石連線" en="Skill Gems & Support Links" />
        <div className="flex flex-wrap gap-x-4 gap-y-1.5 rounded-lg border border-line bg-panel px-3 py-2 text-xs">
          <span className="text-dim">屬性方向：</span>
          {legend.map((l) => (
            <span key={l.tag} className="inline-flex items-center gap-1.5" title={l.desc}>
              <span className={cx('h-2.5 w-2.5 rounded-full', gemTagStyles[l.tag].dot)} />
              <span className={gemTagStyles[l.tag].text}>{l.label}</span>
              <span className="compact-hide hidden text-dim sm:inline">（{l.desc}）</span>
            </span>
          ))}
        </div>
        <div className="mt-3 grid gap-3 lg:grid-cols-2">
          {main.map((g) => (
            <SkillCard key={g.id} gem={g} />
          ))}
        </div>
      </div>

      {spirit.length > 0 && (
        <div>
          <SectionTitle icon="sparkles" title="精魂光環" en="Spirit Auras" accent="fire" />
          <div className="grid gap-3 md:grid-cols-2">
            {spirit.map((g) => (
              <SimpleGemCard key={g.id} gem={g} group="精魂光環" />
            ))}
          </div>
        </div>
      )}

      {backup.length > 0 && (
        <div>
          <SectionTitle icon="wrench" title="過渡與功能備用" en="Leveling Utility" accent="ice" />
          <div className="grid gap-3 md:grid-cols-2">
            {backup.map((g) => (
              <SimpleGemCard key={g.id} gem={g} group="過渡與功能備用" />
            ))}
          </div>
        </div>
      )}
    </>
  )
}

function Socket({ gems, index }: { gems: SupportGem[]; index: number }) {
  const colors = gems.map((g) => gemTagStyles[g.tag].hex)
  const bg =
    colors.length > 1
      ? `conic-gradient(${colors.map((c, i) => `${c} ${(i / colors.length) * 360}deg ${((i + 1) / colors.length) * 360}deg`).join(', ')})`
      : colors[0]
  return (
    <span
      className="relative grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-line bg-ink"
      title={gems.map((g) => g.name).join(' 或 ')}
    >
      <span className="h-5 w-5 rounded-full opacity-90 shadow-[0_0_10px_rgba(255,255,255,0.15)]" style={{ background: bg }} />
      <span className="absolute -bottom-1 -right-1 grid h-4 w-4 place-items-center rounded-full border border-line bg-panel text-[9px] text-mute">
        {index + 1}
      </span>
    </span>
  )
}

function WeaponSetBadge({ set }: { set?: SkillLink['weaponSet'] }) {
  if (set === 'set1') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-[#f87171]/60 bg-[#f87171]/15 px-2 py-0.5 text-[11px] font-bold text-[#f87171]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#f87171]" />
        Weapon Set I
      </span>
    )
  }
  if (set === 'set2') {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-[#4ade80]/60 bg-[#4ade80]/15 px-2 py-0.5 text-[11px] font-bold text-[#4ade80]">
        <span className="h-1.5 w-1.5 rounded-full bg-[#4ade80]" />
        Weapon Set II
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-gold/40 bg-gold/10 px-2 py-0.5 text-[11px] font-semibold text-gold">
      <span className="h-1.5 w-1.5 rounded-full bg-gold" />
      共用
    </span>
  )
}

function SkillCard({ gem }: { gem: SkillLink }) {
  const t = gemTagStyles[gem.tag]
  const Icon = iconMap[gem.icon]
  const accent = gem.tag === 'phys' || gem.tag === 'utility' ? 'gold' : gem.tag

  return (
    <Card id={gem.id} accent={accent} searchText={`${collectText(gem)} ${gem.weaponSet === 'set1' ? 'Weapon Set I' : gem.weaponSet === 'set2' ? 'Weapon Set II' : '共用'}`}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <Badge accent={accent}>【{gem.category}】</Badge>
          <Badge accent="gold" className="border-line! bg-ink! text-mute!">
            解鎖 {gem.unlock}
          </Badge>
        </div>
        <WeaponSetBadge set={gem.weaponSet} />
      </div>

      <div className="mb-3 flex items-center gap-3">
        <span
          className={cx('grid h-14 w-14 shrink-0 place-items-center rounded-xl border-2', t.border, t.bg)}
          style={{ boxShadow: `0 0 18px ${t.hex}40` }}
        >
          <Icon className={cx('h-7 w-7', t.text)} />
        </span>
        <div className="min-w-0">
          <h3 className={cx('text-lg font-black leading-tight', t.text)}>
            <HL text={gem.name} />
          </h3>
          <p className="text-xs text-mute">
            <HL text={gem.en} />
          </p>
          <div className="mt-2 flex items-center">
            {gem.supports.map((s, i) => (
              <span key={i} className="flex items-center">
                <span className="h-0.5 w-3 bg-gradient-to-r from-gold/60 to-gold/20 sm:w-5" />
                <Socket gems={s.options} index={i} />
              </span>
            ))}
          </div>
        </div>
      </div>

      <ol className="space-y-1.5">
        {gem.supports.map((s, i) => (
          <li key={i} className="flex items-start gap-2 rounded-lg border border-line bg-ink/40 px-2.5 py-2 text-sm">
            <span className="mt-0.5 shrink-0 text-[11px] text-dim">#{i + 1}</span>
            <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
              {s.options.map((o, j) => (
                <span key={o.en} className="inline-flex items-center gap-1.5">
                  {j > 0 && <span className="rounded bg-panel2 px-1.5 text-[10px] text-gold">或</span>}
                  <span className={cx('h-2.5 w-2.5 shrink-0 rounded-full', gemTagStyles[o.tag].dot)} />
                  <span className="font-semibold text-bone">
                    <HL text={o.name} />
                  </span>
                  <span className="text-xs text-mute">
                    <HL text={o.en} />
                  </span>
                </span>
              ))}
            </div>
          </li>
        ))}
      </ol>

      <p className="mt-3 text-sm leading-relaxed text-bone/85">
        <span className="mr-1 text-xs font-semibold text-gold">用途</span>
        <Rich text={gem.usage} />
      </p>
      {gem.weaponSetNote && (
        <p className="mt-2 rounded-md border border-line bg-ink/60 px-2.5 py-1.5 text-xs text-mute">
          <span className="mr-1 font-semibold text-bone">武器組連動：</span>
          {gem.weaponSetNote}
        </p>
      )}
      {gem.note && (
        <p className="mt-2 rounded-md border border-fire/30 bg-fire/[0.07] px-2.5 py-1.5 text-xs leading-relaxed text-bone/85">
          <Rich text={gem.note} />
        </p>
      )}
    </Card>
  )
}

function SimpleGemCard({ gem, group }: { gem: SimpleGem; group: string }) {
  const t = gemTagStyles[gem.tag]
  const accent = gem.tag === 'phys' || gem.tag === 'utility' ? 'gold' : gem.tag
  return (
    <Card id={gem.id} accent={accent} searchText={`${group} ${collectText(gem)}`}>
      <div className="flex items-start gap-3">
        <span className={cx('mt-1 h-3 w-3 shrink-0 rounded-full', t.dot)} style={{ boxShadow: `0 0 10px ${t.hex}` }} />
        <div className="min-w-0">
          <h3 className={cx('font-bold', t.text)}>
            <HL text={gem.name} /> <span className="text-xs font-normal text-mute">（<HL text={gem.en} />）</span>
          </h3>
          <p className="mt-1 text-xs text-gold/90">
            <HL text={gem.timing} />
          </p>
          <p className="mt-1 text-sm leading-relaxed text-bone/85">
            <Rich text={gem.desc} />
          </p>
        </div>
      </div>
    </Card>
  )
}
