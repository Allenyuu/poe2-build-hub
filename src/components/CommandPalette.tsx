import { useEffect, useMemo, useRef, useState } from 'react'
import {
  BookOpen,
  Calculator,
  CornerDownLeft,
  HelpCircle,
  Home,
  Minimize2,
  Moon,
  NotebookPen,
  PanelLeft,
  RefreshCw,
  RotateCcw,
  Search,
  Sun,
  X,
} from 'lucide-react'
import { useBuild } from '../context/BuildContext'
import { useTheme } from '../context/ThemeContext'
import { useToast } from '../context/ToastContext'
import { baseClasses } from '../data/shared/classes'
import { searchSynonyms, tabs } from '../data/shared/siteConfig'
import { buildSearchIndex } from '../lib/searchIndex'
import type { SearchEntry } from '../lib/searchIndex'
import { cx } from '../lib/styles'
import { buildTermGroups, matchesGroups } from '../lib/text'
import type { TabId } from '../types/build'
import type { WindowLayoutMode } from '../vite-env'

export type ToolsSectionId = 'dps' | 'spirit' | 'resist'

interface CommandItem {
  id: string
  group: string
  title: string
  subtitle?: string
  keywords: string
  icon: typeof Home
  action: () => void
}

interface CommandPaletteProps {
  open: boolean
  onClose: () => void
  layoutMode: WindowLayoutMode
  compact: boolean
  onGoHome: () => void
  onSelectBuild: (buildId: string) => void
  onOpenTab: (tab: TabId) => void
  onOpenStandaloneTool: (tool: ToolsSectionId) => void
  onNavigateEntry: (entry: SearchEntry) => void
  onToggleLayoutMode: () => void
  onToggleCompact: () => void
  onToggleNotes: () => void
  onOpenFaq: () => void
  onCheckUpdate: () => void
}

export function CommandPalette({
  open,
  onClose,
  layoutMode,
  compact,
  onGoHome,
  onSelectBuild,
  onOpenTab,
  onOpenStandaloneTool,
  onNavigateEntry,
  onToggleLayoutMode,
  onToggleCompact,
  onToggleNotes,
  onOpenFaq,
  onCheckUpdate,
}: CommandPaletteProps) {
  const { activeBuild, allBuilds, deletedBuiltInBuilds, restoreAllBuiltInBuilds, getBuildProgress } = useBuild()
  const { resolved, toggleQuick } = useTheme()
  const { pushToast } = useToast()
  const [query, setQuery] = useState('')
  const [activeIdx, setActiveIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement | null>(null)

  useEffect(() => {
    if (open) {
      setQuery('')
      setActiveIdx(0)
      window.setTimeout(() => inputRef.current?.focus(), 20)
    }
  }, [open])

  const searchEntries = useMemo(() => (activeBuild ? buildSearchIndex(activeBuild) : []), [activeBuild])

  const allCommands = useMemo<CommandItem[]>(() => {
    const items: CommandItem[] = [
      {
        id: 'nav-home',
        group: '快速導覽',
        title: '返回首頁總部（Home Hub）',
        subtitle: '切換流派、查看進度、自訂儀表板',
        keywords: 'home 首頁 總部 dashboard',
        icon: Home,
        action: onGoHome,
      },
      {
        id: 'tool-dps',
        group: '實戰工具箱',
        title: '開啟武器 DPS 計算機',
        subtitle: '左右對比 pDPS / eDPS / 貼上遊戲裝備文字',
        keywords: 'dps 武器 計算機 weapon crossbow bow',
        icon: Calculator,
        action: () => onOpenStandaloneTool('dps'),
      },
      {
        id: 'tool-spirit',
        group: '實戰工具箱',
        title: '開啟精魂配額計算機',
        subtitle: '計算光環與輔助保留精魂上限',
        keywords: 'spirit 精魂 光環 aura',
        icon: Calculator,
        action: () => onOpenStandaloneTool('spirit'),
      },
      {
        id: 'tool-resist',
        group: '實戰工具箱',
        title: '開啟抗性與符文缺口配平器',
        subtitle: '計算元素／混沌抗性與符文建議顆數',
        keywords: 'resist 抗性 符文 rune chaos',
        icon: Calculator,
        action: () => onOpenStandaloneTool('resist'),
      },
      ...allBuilds.map((b) => {
        const cls = baseClasses[b.baseClass] ?? baseClasses.mercenary
        const prog = getBuildProgress(b)
        return {
          id: `build-${b.id}`,
          group: '切換流派',
          title: b.title,
          subtitle: `${cls.name} · PoE2 ${b.version} · 拓荒進度 ${prog.pct}%`,
          keywords: `${b.title} ${b.shortTitle} ${cls.name} ${cls.en} ${b.tags.join(' ')} ${b.ascendancies.join(' ')}`,
          icon: BookOpen,
          action: () => onSelectBuild(b.id),
        }
      }),
      ...(activeBuild
        ? tabs.map((t) => ({
            id: `tab-${t.id}`,
            group: `目前流派（${activeBuild.shortTitle}）`,
            title: t.label,
            subtitle: t.en,
            keywords: `${t.label} ${t.short} ${t.en}`,
            icon: BookOpen,
            action: () => onOpenTab(t.id),
          }))
        : []),
      ...(deletedBuiltInBuilds.length > 0
        ? [
            {
              id: 'action-restore-builtin',
              group: '快捷工具',
              title: `還原已刪除的內建流派（${deletedBuiltInBuilds.length}）`,
              subtitle: deletedBuiltInBuilds.map((b) => b.shortTitle).join('、'),
              keywords: 'restore 還原 內建 流派 reset builtin',
              icon: RotateCcw,
              action: () => {
                const count = restoreAllBuiltInBuilds()
                if (count > 0) pushToast(`已還原全部 ${count} 個內建流派！`, 'ok')
              },
            },
          ]
        : []),
      {
        id: 'action-theme',
        group: '外觀與視窗',
        title: resolved === 'dark' ? '切換為淺色主題（Warm Parchment）' : '切換為深色主題（Obsidian Dark）',
        subtitle: '黑白雙主題即時切換',
        keywords: 'theme 主題 深色 淺色 dark light 黑 白',
        icon: resolved === 'dark' ? Sun : Moon,
        action: toggleQuick,
      },
      {
        id: 'action-layout',
        group: '外觀與視窗',
        title: layoutMode === 'overlay' ? '切回桌面寬版模式（1280×820）' : '切換為側邊浮窗模式（480×860）',
        subtitle: 'PC 寬螢幕側邊欄 ⇄ 遊戲無邊框副螢幕浮窗',
        keywords: 'layout 寬版 側邊 浮窗 overlay desktop 視窗',
        icon: PanelLeft,
        action: onToggleLayoutMode,
      },
      {
        id: 'action-density',
        group: '外觀與視窗',
        title: compact ? '切換為標準介面密度' : '切換為緊湊介面密度（副螢幕專用）',
        subtitle: '調整卡片留白與輔助資訊顯示',
        keywords: 'compact 緊湊 極簡 密度 density',
        icon: Minimize2,
        action: onToggleCompact,
      },
      {
        id: 'action-notes',
        group: '快捷工具',
        title: '開啟／關閉個人實戰筆記抽屜',
        subtitle: '跨分頁隨時記錄開荒備忘',
        keywords: 'notes 筆記 備忘',
        icon: NotebookPen,
        action: onToggleNotes,
      },
      {
        id: 'action-faq',
        group: '快捷工具',
        title: '開啟卡關急救 FAQ 彈窗',
        subtitle: '刮痧、暴斃、缺魔快速自我診斷',
        keywords: 'faq 救急 卡關 診斷',
        icon: HelpCircle,
        action: onOpenFaq,
      },
      {
        id: 'action-update',
        group: '快捷工具',
        title: '檢查 GitHub Releases 新版更新',
        subtitle: '確認是否有最新安裝版可更新',
        keywords: 'update 更新 版本 release',
        icon: RefreshCw,
        action: onCheckUpdate,
      },
    ]
    return items
  }, [
    activeBuild,
    allBuilds,
    compact,
    deletedBuiltInBuilds,
    getBuildProgress,
    layoutMode,
    onCheckUpdate,
    onGoHome,
    onOpenFaq,
    onOpenStandaloneTool,
    onOpenTab,
    onSelectBuild,
    onToggleCompact,
    onToggleLayoutMode,
    onToggleNotes,
    pushToast,
    resolved,
    restoreAllBuiltInBuilds,
    toggleQuick,
  ])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return allCommands.slice(0, 12)

    const groups = buildTermGroups(q, searchSynonyms)
    const matchedCmds = allCommands.filter((c) =>
      matchesGroups(`${c.title} ${c.subtitle ?? ''} ${c.keywords} ${c.group}`, groups),
    )

    const matchedCards: CommandItem[] = activeBuild
      ? searchEntries
          .filter((e) => matchesGroups(`${e.title} ${e.text}`, groups))
          .slice(0, 6)
          .map((e) => ({
            id: `entry-${e.tab}-${e.id}`,
            group: `攻略卡片（${activeBuild.shortTitle}）`,
            title: e.title,
            subtitle: tabs.find((t) => t.id === e.tab)?.label,
            keywords: e.text,
            icon: Search,
            action: () => onNavigateEntry(e),
          }))
      : []

    return [...matchedCmds, ...matchedCards].slice(0, 14)
  }, [activeBuild, allCommands, onNavigateEntry, query, searchEntries])

  useEffect(() => {
    setActiveIdx(0)
  }, [query])

  if (!open) return null

  const runSelected = (item?: CommandItem) => {
    if (!item) return
    onClose()
    item.action()
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-start justify-center bg-black/60 px-3 pt-[12vh] backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="全域快速跳轉面板"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-gold/45 bg-panel shadow-2xl"
      >
        <div className="flex items-center gap-2 border-b border-line px-3.5 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-gold" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault()
                onClose()
              } else if (e.key === 'ArrowDown') {
                e.preventDefault()
                setActiveIdx((i) => (filtered.length > 0 ? (i + 1) % filtered.length : 0))
              } else if (e.key === 'ArrowUp') {
                e.preventDefault()
                setActiveIdx((i) => (filtered.length > 0 ? (i - 1 + filtered.length) % filtered.length : 0))
              } else if (e.key === 'Enter') {
                e.preventDefault()
                runSelected(filtered[activeIdx])
              }
            }}
            placeholder="輸入流派、技能、工具箱、切換深淺主題或側邊浮窗…"
            className="h-7 min-w-0 flex-1 bg-transparent text-sm text-bone placeholder:text-dim focus:outline-none"
          />
          <kbd className="hidden rounded border border-line bg-ink px-1.5 py-0.5 font-mono text-[10px] text-dim sm:inline">
            ESC
          </kbd>
          <button type="button" onClick={onClose} className="rounded p-1 text-dim hover:text-bone">
            <X className="h-4 w-4" />
          </button>
        </div>

        <ul className="no-scrollbar max-h-[52vh] divide-y divide-line/50 overflow-y-auto p-1.5">
          {filtered.map((item, idx) => {
            const Icon = item.icon
            const active = idx === activeIdx
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => runSelected(item)}
                  className={cx(
                    'flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition',
                    active ? 'bg-gold/15 text-bone' : 'text-bone/85 hover:bg-panel2/70',
                  )}
                >
                  <span
                    className={cx(
                      'grid h-7 w-7 shrink-0 place-items-center rounded-lg border',
                      active ? 'border-gold/50 bg-gold/20 text-gold' : 'border-line bg-ink text-mute',
                    )}
                  >
                    <Icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate text-xs font-bold">{item.title}</span>
                      <span className="shrink-0 rounded bg-ink px-1.5 py-px text-[9px] text-dim">{item.group}</span>
                    </div>
                    {item.subtitle && <p className="truncate text-[10px] text-mute">{item.subtitle}</p>}
                  </div>
                  {active && <CornerDownLeft className="h-3.5 w-3.5 shrink-0 text-gold" />}
                </button>
              </li>
            )
          })}
          {filtered.length === 0 && (
            <li className="py-8 text-center text-xs text-dim">找不到相符的指令、流派或攻略卡片。</li>
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-line bg-ink/50 px-3.5 py-1.5 text-[10px] text-dim">
          <span>↑↓ 選擇 · Enter 執行 · Esc 關閉</span>
          <span className="font-mono">Ctrl + K</span>
        </div>
      </div>
    </div>
  )
}
