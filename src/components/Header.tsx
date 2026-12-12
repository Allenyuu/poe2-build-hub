import { useMemo, useState } from 'react'
import { ChevronDown, Eye, EyeOff, Search, X } from 'lucide-react'
import { useBuild } from '../context/BuildContext'
import { useSearch } from '../context/SearchContext'
import { platformConfig, tabs } from '../data/shared/siteConfig'
import type { TabId } from '../types/build'
import { iconMap } from '../lib/icons'
import { buildSearchIndex } from '../lib/searchIndex'
import type { SearchEntry } from '../lib/searchIndex'
import { cx } from '../lib/styles'
import { BackupMenu } from './BackupMenu'
import { BuildSwitcher } from './BuildSwitcher'
import { Titlebar } from './Titlebar'
import { HL } from './ui/Highlight'

interface HeaderProps {
  tab: TabId
  onTab: (t: TabId) => void
  onNavigate: (entry: SearchEntry) => void
  compact: boolean
  onToggleCompact: () => void
  notesOpen: boolean
  onToggleNotes: () => void
  onOpenFaq: () => void
}

export function Header({
  tab,
  onTab,
  onNavigate,
  compact,
  onToggleCompact,
  notesOpen,
  onToggleNotes,
  onOpenFaq,
}: HeaderProps) {
  const { build } = useBuild()
  const { query, setQuery, active, matches, hideUnmatched, setHideUnmatched } = useSearch()
  const [open, setOpen] = useState(false)

  const index = useMemo(() => buildSearchIndex(build), [build])
  const results = useMemo(() => (active ? index.filter((e) => matches(`${e.title} ${e.text}`)) : []), [active, index, matches])
  const countByTab = useMemo(() => {
    const m: Partial<Record<TabId, number>> = {}
    results.forEach((r) => (m[r.tab] = (m[r.tab] ?? 0) + 1))
    return m
  }, [results])

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/95 backdrop-blur-md">
      {/* PoE 暗黑無邊框自訂標題列 ＋ 自動更新通知條 */}
      <Titlebar
        compact={compact}
        onToggleCompact={onToggleCompact}
        notesOpen={notesOpen}
        onToggleNotes={onToggleNotes}
        onOpenFaq={onOpenFaq}
      />

      <div className="mx-auto max-w-6xl px-3 pt-2 sm:px-4">
        {/* 流派切換器 + 搜尋 + 備份 */}
        <div className="flex flex-col gap-2 md:flex-row md:items-center md:gap-3">
          <div className="flex min-w-0 items-center justify-between gap-2">
            <BuildSwitcher />
            <div className="md:hidden">
              <BackupMenu />
            </div>
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-1.5 md:ml-auto md:max-w-lg">
            <label className="relative flex min-w-0 flex-1 items-center">
              <Search className="pointer-events-none absolute left-2.5 h-4 w-4 text-dim" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setOpen(true)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setQuery('')
                    setOpen(false)
                  }
                  if (e.key === 'Enter' && results[0]) {
                    onNavigate(results[0])
                    setOpen(false)
                  }
                }}
                placeholder={platformConfig.searchPlaceholder}
                aria-label="全站關鍵字搜尋"
                className="h-9 w-full rounded-lg border border-line bg-panel pl-8 pr-8 text-sm text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute right-1.5 rounded p-1 text-dim hover:text-bone"
                  aria-label="清除搜尋"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
            <button
              type="button"
              onClick={() => setHideUnmatched(!hideUnmatched)}
              title={hideUnmatched ? '目前：隱藏不符合的卡片（點擊改為變暗）' : '目前：不符合的卡片變暗（點擊改為隱藏）'}
              className={cx(
                'inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border px-2 text-xs transition',
                hideUnmatched ? 'border-gold/60 bg-gold/15 text-gold' : 'border-line bg-panel text-mute hover:text-bone',
              )}
            >
              {hideUnmatched ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              <span className="hidden sm:inline">{hideUnmatched ? '篩選' : '高亮'}</span>
            </button>
            <div className="hidden md:block">
              <BackupMenu />
            </div>
          </div>
        </div>

        {/* 快捷關鍵字（依當前流派自動切換，極簡模式自動隱藏） */}
        <div className="compact-hide no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto">
          <span className="shrink-0 text-[11px] text-dim">快搜</span>
          {build.overview.quickKeywords.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setQuery(query === k ? '' : k)
                setOpen(true)
              }}
              className={cx(
                'shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] transition',
                query === k ? 'border-gold bg-gold/20 text-gold' : 'border-line text-mute hover:border-gold/50 hover:text-bone',
              )}
            >
              {k}
            </button>
          ))}
        </div>

        {/* 六大分頁 */}
        <nav className="mt-2 grid grid-cols-6 gap-0.5 sm:gap-1" aria-label="分頁導覽">
          {tabs.map((t) => {
            const Icon = iconMap[t.icon]
            const selected = t.id === tab
            const count = countByTab[t.id] ?? 0
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => onTab(t.id)}
                aria-current={selected ? 'page' : undefined}
                title={`${t.label}｜${t.en}`}
                className={cx(
                  'relative flex flex-col items-center justify-center gap-0.5 rounded-t-lg border-b-2 px-1 py-1.5 text-[10px] transition sm:flex-row sm:gap-1 sm:text-xs lg:text-[13px]',
                  selected
                    ? 'border-gold bg-gold/10 font-semibold text-gold'
                    : 'border-transparent text-mute hover:bg-panel hover:text-bone',
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="xl:hidden">{t.short}</span>
                <span className="hidden xl:inline">{t.label}</span>
                {active && count > 0 && (
                  <span className="absolute right-0.5 top-0.5 min-w-4 rounded-full bg-gold px-1 text-center text-[10px] font-bold leading-4 text-ink sm:static">
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </nav>
      </div>

      {/* 搜尋結果列 */}
      {active && (
        <div className="border-t border-line bg-panel/95">
          <div className="mx-auto max-w-6xl px-3 sm:px-4">
            <button
              type="button"
              onClick={() => setOpen(!open)}
              className="flex w-full items-center justify-between gap-2 py-1.5 text-xs"
            >
              <span className="text-mute">
                「<span className="text-gold">{query.trim()}</span>」在「{build.shortTitle}」找到{' '}
                <span className="font-bold text-gold">{results.length}</span> 張相關卡片
              </span>
              <ChevronDown className={cx('h-4 w-4 shrink-0 text-mute transition', open && 'rotate-180')} />
            </button>
            {open && (
              <ul className="no-scrollbar max-h-[45vh] space-y-1 overflow-y-auto pb-2">
                {results.length === 0 && (
                  <li className="rounded-md border border-line px-3 py-2 text-xs text-dim">
                    沒有符合的卡片，試試其他關鍵字。
                  </li>
                )}
                {results.map((r) => {
                  const meta = tabs.find((t) => t.id === r.tab)!
                  return (
                    <li key={`${r.tab}-${r.id}`}>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate(r)
                          setOpen(false)
                        }}
                        className="flex w-full items-center gap-2 rounded-md border border-line bg-ink/60 px-2.5 py-1.5 text-left text-xs hover:border-gold/50"
                      >
                        <span className="shrink-0 rounded bg-gold/15 px-1.5 py-px text-[10px] text-gold">{meta.short}</span>
                        <span className="min-w-0 truncate text-bone/90">
                          <HL text={r.title} />
                        </span>
                      </button>
                    </li>
                  )
                })}
              </ul>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
