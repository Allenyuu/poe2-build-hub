import { HelpCircle, Home, NotebookPen, RotateCcw, Wrench } from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useToast } from '../context/ToastContext'
import { tabs } from '../data/shared/siteConfig'
import { iconMap } from '../lib/icons'
import { cx } from '../lib/styles'
import type { BuildGuide, TabId } from '../types/build'
import { BuildSwitcher } from './BuildSwitcher'

export type AppView = 'home' | 'build' | 'tools'

interface SidebarProps {
  view: AppView
  tab: TabId
  onGoHome: () => void
  onSelectTab: (t: TabId) => void
  onOpenBuild: (buildId: string) => void
  onOpenStandaloneTools: () => void
  onRequestDeleteBuild: (target: BuildGuide) => void
  notesOpen: boolean
  onToggleNotes: () => void
  onOpenFaq: () => void
  countByTab?: Partial<Record<TabId, number>>
}

/**
 * PC 寬版桌面固定側邊欄（寬度 236px，僅於視窗 >= 960px 且非側邊浮窗模式顯示）
 */
export function Sidebar({
  view,
  tab,
  onGoHome,
  onSelectTab,
  onOpenBuild,
  onOpenStandaloneTools,
  onRequestDeleteBuild,
  notesOpen,
  onToggleNotes,
  onOpenFaq,
  countByTab = {},
}: SidebarProps) {
  const { activeBuild, deletedBuiltInBuilds, restoreAllBuiltInBuilds, getBuildProgress } = useBuild()
  const { pushToast } = useToast()
  const [notes] = useBuildState<string>('notes', '')
  const progress = activeBuild ? getBuildProgress(activeBuild) : null
  const appVersion = window.poe2Desktop?.appVersion ?? __APP_VERSION__

  return (
    <aside
      aria-label="桌面側邊導覽欄"
      className="theme-surface flex w-[236px] shrink-0 flex-col border-r border-line"
      style={{ backgroundColor: 'var(--ui-sidebar)' }}
    >
      {/* 上方：🏠 首頁總部 ＋ 目前流派切換器 */}
      <div className="space-y-2 border-b border-line p-3">
        <button
          type="button"
          onClick={onGoHome}
          className={cx(
            'flex w-full items-center gap-2 rounded-lg border px-2.5 py-2 text-xs font-bold transition',
            view === 'home'
              ? 'border-gold/60 bg-gold/15 text-gold'
              : 'border-transparent text-mute hover:bg-panel hover:text-bone',
          )}
        >
          <Home className="h-4 w-4 shrink-0" />
          <span>首頁總部</span>
        </button>

        <div className="pt-0.5">
          <div className="mb-1 px-1 text-[10px] font-semibold tracking-wide text-dim">目前流派</div>
          <BuildSwitcher sidebar onRequestDeleteBuild={onRequestDeleteBuild} onOpenBuild={onOpenBuild} />
        </div>
      </div>

      {/* 中段：6 大流派主分頁直向導覽（0 流派時顯示友善空狀態引導） */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-2.5" aria-label="流派分頁導覽">
        {activeBuild && progress ? (
          <>
            <div className="mb-1.5 flex items-center justify-between px-2 text-[10px] font-semibold text-dim">
              <span>流派攻略分頁</span>
              <span className="font-mono tabular-nums text-gold">{progress.pct}%</span>
            </div>
            {tabs.map((t) => {
              const Icon = iconMap[t.icon]
              const active = view === 'build' && tab === t.id
              const hitCount = countByTab[t.id] ?? 0
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => onSelectTab(t.id)}
                  aria-current={active ? 'page' : undefined}
                  className={cx(
                    'flex w-full items-center gap-2.5 rounded-lg border px-2.5 py-2 text-left text-xs transition',
                    active
                      ? 'border-gold/45 bg-gold/14 font-bold text-gold'
                      : 'border-transparent text-mute hover:bg-panel hover:text-bone',
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="min-w-0 flex-1 truncate">{t.label}</span>
                  {t.id === 'leveling' && (
                    <span className="rounded bg-ink px-1.5 py-px font-mono text-[10px] tabular-nums text-gold">
                      {progress.pct}%
                    </span>
                  )}
                  {hitCount > 0 && (
                    <span className="rounded-full bg-gold px-1.5 py-px font-mono text-[10px] font-bold text-ink">
                      {hitCount}
                    </span>
                  )}
                </button>
              )
            })}
          </>
        ) : (
          <div className="space-y-2 rounded-xl border border-dashed border-line bg-panel/60 p-3 text-center text-[11px]">
            <p className="font-bold text-bone">尚無啟用流派</p>
            <p className="leading-relaxed text-dim">
              可從上方切換器或首頁新增、匯入流派，獨立工具箱仍可隨時使用。
            </p>
            {deletedBuiltInBuilds.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  const count = restoreAllBuiltInBuilds()
                  if (count > 0) pushToast(`已還原 ${count} 個內建流派`, 'ok')
                }}
                className="inline-flex w-full items-center justify-center gap-1 rounded-lg border border-gold/50 bg-gold/12 px-2 py-1.5 font-bold text-gold hover:bg-gold hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" />
                還原內建流派
              </button>
            )}
          </div>
        )}
      </nav>

      {/* 底部：獨立工具箱捷徑、筆記抽屜、急救 FAQ 與版號 */}
      <div className="space-y-1 border-t border-line p-2.5 text-xs">
        <button
          type="button"
          onClick={onOpenStandaloneTools}
          className={cx(
            'flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 font-semibold transition',
            view === 'tools'
              ? 'border-gold/50 bg-gold/15 text-gold'
              : 'border-transparent text-mute hover:bg-panel hover:text-bone',
          )}
        >
          <Wrench className="h-3.5 w-3.5" />
          <span>獨立實戰工具箱</span>
        </button>
        <div className="grid grid-cols-2 gap-1">
          <button
            type="button"
            onClick={onToggleNotes}
            className={cx(
              'relative flex items-center justify-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition',
              notesOpen
                ? 'border-gold bg-gold text-ink'
                : 'border-line bg-panel text-mute hover:border-gold/50 hover:text-bone',
            )}
          >
            <NotebookPen className="h-3 w-3" />
            <span>筆記</span>
            {notes.trim().length > 0 && !notesOpen && <span className="h-1.5 w-1.5 rounded-full bg-gas" />}
          </button>
          <button
            type="button"
            onClick={onOpenFaq}
            className="flex items-center justify-center gap-1 rounded-lg border border-line bg-panel px-2 py-1.5 text-[11px] font-semibold text-mute transition hover:border-fire/50 hover:text-fire"
          >
            <HelpCircle className="h-3 w-3" />
            <span>急救 ?</span>
          </button>
        </div>
        <div className="flex items-center justify-between px-1 pt-1 font-mono text-[10px] text-dim">
          <span>PoE2 Build Hub</span>
          <span className="tabular-nums">v{appVersion}</span>
        </div>
      </div>
    </aside>
  )
}
