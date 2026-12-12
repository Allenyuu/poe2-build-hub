import type { ReactNode } from 'react'
import type { Accent, IconKey } from '../../types/build'
import { useSearch } from '../../context/SearchContext'
import { iconMap } from '../../lib/icons'
import { accentStyles, cx } from '../../lib/styles'

interface CardProps {
  id?: string
  /** 供全站搜尋比對的文字；未提供則不參與篩選 */
  searchText?: string
  accent?: Accent
  className?: string
  children: ReactNode
}

/** 通用卡片：會依全站搜尋結果自動高亮／變暗／隱藏 */
export function Card({ id, searchText, accent = 'gold', className, children }: CardProps) {
  const { active, matches, hideUnmatched } = useSearch()
  const participates = active && searchText !== undefined
  const hit = participates ? matches(searchText) : true
  if (participates && !hit && hideUnmatched) return null

  return (
    <section
      id={id}
      className={cx(
        'compact-card relative rounded-xl border bg-panel p-4 transition-all duration-200 sm:p-5',
        accentStyles[accent].border,
        participates && hit && 'ring-2 ring-gold/70 shadow-[0_0_24px_rgba(200,168,107,0.18)]',
        participates && !hit && 'opacity-35',
        className,
      )}
    >
      {children}
    </section>
  )
}

interface SectionTitleProps {
  icon: IconKey
  title: string
  en?: string
  accent?: Accent
  right?: ReactNode
  className?: string
}

export function SectionTitle({ icon, title, en, accent = 'gold', right, className }: SectionTitleProps) {
  const Icon = iconMap[icon]
  return (
    <div className={cx('mb-3 flex flex-wrap items-end justify-between gap-2', className)}>
      <div className="flex min-w-0 items-center gap-2.5">
        <span
          className={cx(
            'grid h-8 w-8 shrink-0 place-items-center rounded-lg border',
            accentStyles[accent].border,
            accentStyles[accent].bg,
          )}
        >
          <Icon className={cx('h-4 w-4', accentStyles[accent].text)} />
        </span>
        <div className="min-w-0">
          <h2 className="text-lg font-bold leading-tight text-gold sm:text-xl">{title}</h2>
          {en && <p className="compact-hide font-display text-[11px] tracking-[0.18em] text-dim uppercase">{en}</p>}
        </div>
      </div>
      {right}
    </div>
  )
}

export function Badge({
  children,
  accent = 'gold',
  className,
}: {
  children: ReactNode
  accent?: Accent
  className?: string
}) {
  return (
    <span
      className={cx(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-medium',
        accentStyles[accent].borderStrong,
        accentStyles[accent].bg,
        accentStyles[accent].text,
        className,
      )}
    >
      {children}
    </span>
  )
}

export function ProgressBar({ value, total, accent = 'gold' }: { value: number; total: number; accent?: Accent }) {
  const pct = total === 0 ? 0 : Math.round((value / total) * 100)
  return (
    <div className="h-2 w-full overflow-hidden rounded-full border border-line bg-ink">
      <div
        className={cx('h-full rounded-full transition-all duration-500', accentStyles[accent].solid)}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

export function Callout({
  children,
  accent = 'gold',
  icon = 'book',
  className,
}: {
  children: ReactNode
  accent?: Accent
  icon?: IconKey
  className?: string
}) {
  const Icon = iconMap[icon]
  return (
    <div
      className={cx(
        'compact-hide flex gap-2.5 rounded-lg border px-3 py-2.5 text-sm leading-relaxed',
        accentStyles[accent].border,
        accentStyles[accent].bg,
        className,
      )}
    >
      <Icon className={cx('mt-0.5 h-4 w-4 shrink-0', accentStyles[accent].text)} />
      <div className="min-w-0 text-bone/90">{children}</div>
    </div>
  )
}
