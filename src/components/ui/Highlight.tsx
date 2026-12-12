import { Fragment, useMemo } from 'react'
import { useSearch } from '../../context/SearchContext'
import { escapeRegExp } from '../../lib/text'

/** 純文字＋搜尋關鍵字高亮 */
export function HL({ text }: { text: string }) {
  const { terms, active } = useSearch()
  const regex = useMemo(
    () => (active && terms.length ? new RegExp(`(${terms.map(escapeRegExp).join('|')})`, 'gi') : null),
    [active, terms],
  )
  if (!regex) return <>{text}</>
  const parts = text.split(regex)
  return (
    <>
      {parts.map((p, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="hl">
            {p}
          </mark>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  )
}

/** 支援 **粗體** 與 `code` 標記的富文字，並自動套用搜尋高亮 */
export function Rich({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter((p) => p !== '')
  return (
    <span className={className}>
      {parts.map((p, i) => {
        if (p.startsWith('**') && p.endsWith('**')) {
          return (
            <strong key={i} className="font-semibold text-[#f3e6c6]">
              <HL text={p.slice(2, -2)} />
            </strong>
          )
        }
        if (p.startsWith('`') && p.endsWith('`')) {
          return (
            <code
              key={i}
              className="mx-0.5 rounded border border-line bg-ink/80 px-1.5 py-0.5 font-mono text-[0.85em] text-gold"
            >
              <HL text={p.slice(1, -1)} />
            </code>
          )
        }
        return <HL key={i} text={p} />
      })}
    </span>
  )
}
