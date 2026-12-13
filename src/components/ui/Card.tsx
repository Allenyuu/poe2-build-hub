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
        'compact-card theme-surface relative rounded-xl border border-line bg-panel p-3.5 shadow-[var(--ui-card-shadow)] transition-all duration-150 sm:p-4',
        accent !== 'gold' && accentStyles[accent].border,
        participates && hit && 'ring-2 ring-gold/70',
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
    <div className={cx('mb-2 flex flex-wrap items-center justify-between gap-2', className)}>
      <div className="flex min-w-0 items-center gap-2">
        <span
          className={cx(
            'grid h-7 w-7 shrink-0 place-items-center rounded-lg border',
            accentStyles[accent].border,
            accentStyles[accent].bg,
          )}
        >
          <Icon className={cx('h-3.5 w-3.5', accentStyles[accent].text)} />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm font-bold leading-tight text-gold sm:text-base">{title}</h2>
          {en && <p className="compact-hide hidden font-display text-[10px] tracking-[0.16em] text-dim uppercase sm:block">{en}</p>}
        </div>
      </div>
      {right}
    </div>
  )
}

export interface SubTabOption<T extends string> {
  id: T
  label: string
  badge?: string | number
}

/** 乾淨膠囊狀子分頁切換列（Pill Sub-tabs） */
export function SubTabs<T extends string>({
  items,
  value,
  onChange,
  ariaLabel,
  right,
}: {
  items: SubTabOption<T>[]
  value: T
  onChange: (next: T) => void
  ariaLabel: string
  right?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div
        role="tablist"
        aria-label={ariaLabel}
        className="inline-flex flex-wrap items-center gap-1 rounded-full border border-line bg-panel p-1"
      >
        {items.map((item) => {
          const active = item.id === value
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.id)}
              className={cx(
                'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold transition',
                active ? 'bg-gold text-ink shadow-sm' : 'text-mute hover:bg-panel2 hover:text-bone',
              )}
            >
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={cx(
                    'rounded-full px-1.5 py-px font-mono text-[10px]',
                    active ? 'bg-ink/20 text-ink' : 'bg-ink text-gold',
                  )}
                >
                  {item.badge}
                </span>
              )}
            </button>
          )
        })}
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
