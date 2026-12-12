import { Check } from 'lucide-react'
import type { ChecklistItem as Item } from '../../types/build'
import { cx } from '../../lib/styles'
import { Rich } from './Highlight'
import { useSearch } from '../../context/SearchContext'
import { stripMarkup } from '../../lib/text'

const tagMeta: Record<NonNullable<Item['tag']>, { label: string; cls: string }> = {
  core: { label: '核心', cls: 'border-gas/50 bg-gas/10 text-gas' },
  boss: { label: '王前', cls: 'border-fire/50 bg-fire/10 text-fire' },
  trial: { label: '試煉', cls: 'border-gold/60 bg-gold/10 text-gold' },
}

interface Props {
  items: Item[]
  checked: Record<string, boolean>
  onToggle: (id: string) => void
}

export function Checklist({ items, checked, onToggle }: Props) {
  const { active, matches } = useSearch()
  return (
    <ul className="space-y-1.5">
      {items.map((item) => {
        const done = !!checked[item.id]
        const hit = active && matches(`${stripMarkup(item.text)} ${item.tag ? tagMeta[item.tag].label : ''}`)
        return (
          <li key={item.id}>
            <button
              type="button"
              role="checkbox"
              aria-checked={done}
              onClick={() => onToggle(item.id)}
              className={cx(
                'group flex w-full items-start gap-3 rounded-lg border px-3 py-2.5 text-left text-sm leading-relaxed transition',
                done ? 'border-gas/25 bg-gas/[0.04]' : 'border-line bg-ink/40 hover:border-gold/40',
                hit && 'border-gold/70 bg-gold/[0.06]',
              )}
            >
              <span
                className={cx(
                  'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border transition',
                  done ? 'border-gas bg-gas text-ink' : 'border-dim bg-panel group-hover:border-gold',
                )}
              >
                {done && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
              <span className={cx('min-w-0 flex-1', done && 'text-mute')}>
                {item.tag && (
                  <span
                    className={cx(
                      'mr-1.5 inline-block rounded border px-1.5 py-px align-[1px] text-[10px] font-semibold',
                      tagMeta[item.tag].cls,
                    )}
                  >
                    {tagMeta[item.tag].label}
                  </span>
                )}
                <Rich text={item.text} />
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
