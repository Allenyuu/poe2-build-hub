import { useEffect, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  ChevronDown,
  Download,
  FlaskConical,
  FolderOpen,
  Home,
  Layers,
  Minus,
  Monitor,
  Moon,
  NotebookPen,
  PanelRight,
  Pin,
  PinOff,
  RefreshCw,
  RotateCcw,
  Search,
  Settings,
  Square,
  Sun,
  Upload,
  X,
} from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useStore } from '../context/StoreContext'
import { useTheme } from '../context/ThemeContext'
import { useToast } from '../context/ToastContext'
import type { ThemePreference, UpdateStatus, UserDataStore, WindowLayoutMode } from '../vite-env'
import { cx } from '../lib/styles'

export type StartupPagePref = 'home' | 'last-build'

interface TitlebarProps {
  breadcrumb: string
  isHome: boolean
  onGoHome: () => void
  onOpenCommandPalette: () => void
  layoutMode: WindowLayoutMode
  onToggleLayoutMode: () => void
  compact: boolean
  onToggleCompact: () => void
  startupPage: StartupPagePref
  onChangeStartupPage: (pref: StartupPagePref) => void
  notesOpen: boolean
  onToggleNotes: () => void
  updateStatus: UpdateStatus
  onCheckUpdate: () => void
  onPreviewUpdateModal?: () => void
}

/**
 * 精簡無邊框自訂標題列（適配深色／淺色雙主題）
 * 左側：圖示 ＋ 🏠 首頁 ＋ 麵包屑標題
 * 右側：Ctrl+K 搜尋、日／夜主題、寬版／側邊浮窗切換、置頂、透明度、筆記抽屜、⚙️ 系統選單、視窗控制
 */
export function Titlebar({
  breadcrumb,
  isHome,
  onGoHome,
  onOpenCommandPalette,
  layoutMode,
  onToggleLayoutMode,
  compact,
  onToggleCompact,
  startupPage,
  onChangeStartupPage,
  notesOpen,
  onToggleNotes,
  updateStatus,
  onCheckUpdate,
  onPreviewUpdateModal,
}: TitlebarProps) {
  const bridge = typeof window !== 'undefined' ? window.poe2Desktop : undefined
  const isElectron = !!bridge?.isElectron
  const appVersion = bridge?.appVersion ?? __APP_VERSION__
  const { store, replaceStore } = useStore()
  const { deletedBuiltInBuilds, restoreBuiltInBuild, restoreAllBuiltInBuilds } = useBuild()
  const { preference: themePref, resolved: resolvedTheme, setPreference: setThemePref, toggleQuick: toggleTheme } = useTheme()
  const { pushToast } = useToast()
  const [notes] = useBuildState<string>('notes', '')
  const hasNotes = notes.trim().length > 0

  const [alwaysOnTop, setAlwaysOnTop] = useState(false)
  const [opacity, setOpacity] = useState(100)
  const [maximized, setMaximized] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [restoreListOpen, setRestoreListOpen] = useState(false)
  const fileRef = useRef<HTMLInputElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!bridge?.isElectron) return
    let alive = true
    bridge
      .getWindowState()
      .then((s) => {
        if (!alive) return
        setAlwaysOnTop(!!s.alwaysOnTop)
        setOpacity(Math.round((s.opacity ?? 1) * 100))
        setMaximized(!!s.isMaximized)
      })
      .catch(() => {})

    const offMax = bridge.onMaximizeChange((m) => {
      if (alive) setMaximized(m)
    })
    return () => {
      alive = false
      offMax()
    }
  }, [bridge])

  useEffect(() => {
    if (!settingsOpen) return
    const onOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setSettingsOpen(false)
    }
    window.addEventListener('mousedown', onOutside)
    return () => window.removeEventListener('mousedown', onOutside)
  }, [settingsOpen])

  const togglePin = async () => {
    if (!bridge) return
    const applied = await bridge.setAlwaysOnTop(!alwaysOnTop)
    setAlwaysOnTop(applied)
    pushToast(applied ? '已開啟視窗置頂' : '已取消視窗置頂', 'info')
  }

  const handleOpacity = async (pct: number) => {
    const clamped = Math.max(60, Math.min(100, Math.round(pct)))
    setOpacity(clamped)
    if (bridge) await bridge.setOpacity(clamped / 100)
  }

  const handleExportBackup = () => {
    const payload = {
      app: 'poe2-build-hub',
      version: 2,
      exportedAt: new Date().toISOString(),
      store,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `poe2-build-hub-backup-${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    pushToast('已匯出完整備份 JSON！', 'ok')
    setSettingsOpen(false)
  }

  const handleImportBackup = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as { store?: UserDataStore } & Partial<UserDataStore>
      const candidate = parsed.store ?? parsed
      if (!candidate || typeof candidate !== 'object' || !candidate.global || !candidate.builds) {
        pushToast('備份檔案格式不正確，請確認為本軟體匯出的 JSON。', 'warn')
        return
      }
      await replaceStore({
        version: 2,
        migratedLegacy: true,
        global: candidate.global,
        builds: candidate.builds,
      })
      pushToast('備份已還原，正在重新載入介面…', 'ok')
      window.setTimeout(() => window.location.reload(), 650)
    } catch {
      pushToast('無法解析備份檔案，請確認 JSON 格式正確。', 'warn')
    }
  }

  return (
    <div
      className="app-drag theme-surface sticky top-0 z-50 flex h-10 items-center justify-between gap-2 border-b border-line px-2.5 text-[11px]"
      style={{ backgroundColor: 'var(--ui-titlebar)' }}
    >
      {/* 左側：軟體圖示 ＋ 🏠 首頁 ＋ 麵包屑標題 */}
      <div className="flex min-w-0 items-center gap-1.5">
        <img
          src="./icon.png"
          alt="PoE2 Build Hub"
          className="h-5 w-5 shrink-0 object-contain"
        />
        <button
          type="button"
          onClick={onGoHome}
          title="返回首頁總部（Home Hub）"
          className={cx(
            'app-no-drag inline-flex h-6 shrink-0 items-center gap-1 rounded-md border px-2 text-[11px] font-bold transition',
            isHome
              ? 'border-gold/60 bg-gold/15 text-gold'
              : 'border-line bg-panel text-mute hover:border-gold/50 hover:text-bone',
          )}
        >
          <Home className="h-3 w-3" />
          <span>首頁</span>
        </button>
        <span className="hidden text-dim sm:inline">/</span>
        <span className="truncate font-semibold text-bone/90">{breadcrumb}</span>
      </div>

      {/* 右側控制鈕 */}
      <div className="app-no-drag flex shrink-0 items-center gap-1">
        {/* Ctrl+K 快速跳轉 */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          title="全域快速跳轉（Ctrl + K）"
          className="inline-flex h-6 items-center gap-1.5 rounded-md border border-line bg-panel px-2 text-[10px] text-mute transition hover:border-gold/50 hover:text-bone"
        >
          <Search className="h-3 w-3 text-gold" />
          <span className="hidden md:inline">快速搜尋</span>
          <kbd className="hidden rounded bg-ink px-1 py-px font-mono text-[9px] text-dim sm:inline">Ctrl+K</kbd>
        </button>

        {/* 一鍵日／夜主題切換 */}
        <button
          type="button"
          onClick={toggleTheme}
          title={resolvedTheme === 'dark' ? '切換為淺色暖白主題（Warm Parchment）' : '切換為深色暗黑主題（Obsidian Dark）'}
          aria-label="切換深色或淺色主題"
          className="grid h-6 w-6 place-items-center rounded-md border border-line bg-panel text-mute transition hover:border-gold/50 hover:text-gold"
        >
          {resolvedTheme === 'dark' ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        {/* 一鍵切換寬版桌面 / 側邊浮窗模式 */}
        <button
          type="button"
          onClick={onToggleLayoutMode}
          aria-pressed={layoutMode === 'overlay'}
          title={
            layoutMode === 'overlay'
              ? '切回桌面寬版模式（1280×820）'
              : '切換為側邊浮窗模式（480×860，適合無邊框遊戲旁置頂查閱）'
          }
          className={cx(
            'inline-flex h-6 items-center gap-1 rounded-md border px-1.5 text-[10px] font-semibold transition',
            layoutMode === 'overlay'
              ? 'border-gold/60 bg-gold/18 text-gold'
              : 'border-line bg-panel text-mute hover:border-gold/50 hover:text-bone',
          )}
        >
          {layoutMode === 'overlay' ? <Monitor className="h-3 w-3" /> : <PanelRight className="h-3 w-3" />}
          <span className="hidden lg:inline">{layoutMode === 'overlay' ? '切回寬版' : '側邊浮窗'}</span>
        </button>

        {/* Electron 視窗置頂 */}
        {isElectron && (
          <button
            type="button"
            onClick={() => void togglePin()}
            aria-pressed={alwaysOnTop}
            title={alwaysOnTop ? '取消視窗置頂' : '視窗置頂（Always on Top）'}
            className={cx(
              'inline-flex h-6 items-center gap-1 rounded-md border px-1.5 text-[10px] font-semibold transition',
              alwaysOnTop
                ? 'border-gold bg-gold text-ink'
                : 'border-line bg-panel text-mute hover:border-gold/50 hover:text-gold',
            )}
          >
            {alwaysOnTop ? <Pin className="h-3 w-3" /> : <PinOff className="h-3 w-3" />}
            <span className="hidden xl:inline">{alwaysOnTop ? '置頂中' : '置頂'}</span>
          </button>
        )}

        {/* Electron 透明度滑桿（60%～100%） */}
        {isElectron && (
          <label
            title={`視窗透明度 ${opacity}%`}
            className="hidden h-6 items-center gap-1 rounded-md border border-line bg-panel px-1.5 text-[10px] text-mute sm:flex"
          >
            <Layers className="h-3 w-3 text-gold" />
            <input
              type="range"
              min={60}
              max={100}
              step={5}
              value={opacity}
              onChange={(e) => void handleOpacity(Number(e.target.value))}
              aria-label="視窗透明度"
              className="h-1 w-12 accent-gold"
            />
            <span className="w-7 text-right font-mono text-[10px] tabular-nums text-gold">{opacity}%</span>
          </label>
        )}

        {/* 筆記抽屜 */}
        <button
          type="button"
          onClick={onToggleNotes}
          aria-pressed={notesOpen}
          title="個人實戰筆記抽屜"
          className={cx(
            'relative inline-flex h-6 items-center gap-1 rounded-md border px-1.5 text-[10px] font-semibold transition',
            notesOpen
              ? 'border-gold bg-gold text-ink'
              : 'border-line bg-panel text-mute hover:border-gold/50 hover:text-gold',
          )}
        >
          <NotebookPen className="h-3 w-3" />
          <span className="hidden sm:inline">筆記</span>
          {hasNotes && !notesOpen && <span className="h-1.5 w-1.5 rounded-full bg-gas" />}
        </button>

        {/* ⚙️ 系統選單 */}
        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setSettingsOpen((v) => !v)}
            aria-expanded={settingsOpen}
            title="系統設定、備份與更新"
            className={cx(
              'grid h-6 w-6 place-items-center rounded-md border transition',
              settingsOpen
                ? 'border-gold bg-gold/18 text-gold'
                : 'border-line bg-panel text-mute hover:border-gold/50 hover:text-bone',
            )}
          >
            <Settings className="h-3.5 w-3.5" />
          </button>

          {settingsOpen && (
            <div className="absolute right-0 top-8 z-[65] w-64 space-y-2.5 rounded-xl border border-gold/40 bg-panel p-3 text-xs shadow-2xl">
              <div className="flex items-center justify-between border-b border-line pb-1.5">
                <span className="font-bold text-gold">系統設定</span>
                <span className="font-mono text-[10px] tabular-nums text-dim">v{appVersion}</span>
              </div>

              {/* 外觀主題 */}
              <div>
                <div className="mb-1 text-[10px] font-semibold text-mute">外觀主題</div>
                <div className="grid grid-cols-3 gap-1 rounded-lg border border-line bg-ink p-0.5 text-[11px]">
                  {(
                    [
                      { id: 'dark', label: '深色' },
                      { id: 'light', label: '淺色' },
                      { id: 'system', label: '跟隨系統' },
                    ] as Array<{ id: ThemePreference; label: string }>
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setThemePref(opt.id)}
                      className={cx(
                        'rounded-md py-1 font-bold transition',
                        themePref === opt.id ? 'bg-gold text-ink' : 'text-mute hover:text-bone',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 介面密度 */}
              <div>
                <div className="mb-1 text-[10px] font-semibold text-mute">介面密度</div>
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-ink p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => compact && onToggleCompact()}
                    className={cx(
                      'rounded-md py-1 font-bold transition',
                      !compact ? 'bg-gold text-ink' : 'text-mute hover:text-bone',
                    )}
                  >
                    標準寬鬆
                  </button>
                  <button
                    type="button"
                    onClick={() => !compact && onToggleCompact()}
                    className={cx(
                      'rounded-md py-1 font-bold transition',
                      compact ? 'bg-gold text-ink' : 'text-mute hover:text-bone',
                    )}
                  >
                    緊湊（副螢幕）
                  </button>
                </div>
              </div>

              {/* 啟動預設頁 */}
              <div>
                <div className="mb-1 text-[10px] font-semibold text-mute">啟動行為</div>
                <div className="grid grid-cols-2 gap-1 rounded-lg border border-line bg-ink p-0.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => onChangeStartupPage('home')}
                    className={cx(
                      'rounded-md py-1 font-bold transition',
                      startupPage === 'home' ? 'bg-gold text-ink' : 'text-mute hover:text-bone',
                    )}
                  >
                    永遠開首頁
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeStartupPage('last-build')}
                    className={cx(
                      'rounded-md py-1 font-bold transition',
                      startupPage === 'last-build' ? 'bg-gold text-ink' : 'text-mute hover:text-bone',
                    )}
                  >
                    續開上次流派
                  </button>
                </div>
              </div>

              {/* 已刪除的內建流派還原區（僅在有刪除紀錄時顯示，保持選單整潔） */}
              {deletedBuiltInBuilds.length > 0 && (
                <div className="space-y-1.5 border-t border-line pt-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        const count = restoreAllBuiltInBuilds()
                        if (count > 0) {
                          pushToast(`已還原全部 ${count} 個內建流派！`, 'ok')
                        }
                        setRestoreListOpen(false)
                        setSettingsOpen(false)
                      }}
                      className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-gold/45 bg-gold/12 px-2 py-1.5 text-left font-bold text-gold transition hover:bg-gold hover:text-ink"
                    >
                      <RotateCcw className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">還原已刪除的內建流派（{deletedBuiltInBuilds.length}）</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setRestoreListOpen((v) => !v)}
                      aria-expanded={restoreListOpen}
                      title="展開個別還原清單"
                      className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-line bg-ink text-mute hover:border-gold/50 hover:text-gold"
                    >
                      <ChevronDown className={cx('h-3.5 w-3.5 transition', restoreListOpen && 'rotate-180')} />
                    </button>
                  </div>
                  {restoreListOpen && (
                    <ul className="space-y-1 rounded-lg border border-line bg-ink/60 p-1.5">
                      {deletedBuiltInBuilds.map((b) => (
                        <li key={b.id} className="flex items-center justify-between gap-1.5 rounded px-1.5 py-1 hover:bg-panel2">
                          <span className="truncate text-[11px] text-bone">{b.shortTitle}</span>
                          <button
                            type="button"
                            onClick={() => {
                              const restored = restoreBuiltInBuild(b.id)
                              if (restored) pushToast(`已還原內建流派「${restored.shortTitle}」`, 'ok')
                              if (deletedBuiltInBuilds.length <= 1) setRestoreListOpen(false)
                            }}
                            className="shrink-0 rounded border border-gas/50 bg-gas/12 px-1.5 py-0.5 text-[10px] font-bold text-gas hover:bg-gas hover:text-ink"
                          >
                            還原
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {/* 存檔備份與更新 */}
              <div className="space-y-1 border-t border-line pt-2">
                {isElectron && (
                  <button
                    type="button"
                    onClick={() => {
                      void bridge?.openDataFolder()
                      setSettingsOpen(false)
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-bone/90 hover:bg-panel2"
                  >
                    <FolderOpen className="h-3.5 w-3.5 text-gold" />
                    開啟存檔資料夾（user-data.json）
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-bone/90 hover:bg-panel2"
                >
                  <Download className="h-3.5 w-3.5 text-gold" />
                  匯出完整備份（JSON）
                </button>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-bone/90 hover:bg-panel2"
                >
                  <Upload className="h-3.5 w-3.5 text-ice" />
                  匯入還原備份（JSON）
                </button>
                <button
                  type="button"
                  disabled={updateStatus.phase === 'checking' || updateStatus.phase === 'downloading'}
                  onClick={() => {
                    onCheckUpdate()
                    setSettingsOpen(false)
                  }}
                  className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-bone/90 hover:bg-panel2 disabled:opacity-50"
                >
                  <RefreshCw className={cx('h-3.5 w-3.5 text-gas', updateStatus.phase === 'checking' && 'animate-spin')} />
                  檢查新版更新
                </button>
                {import.meta.env.DEV && onPreviewUpdateModal && (
                  <button
                    type="button"
                    onClick={() => {
                      onPreviewUpdateModal()
                      setSettingsOpen(false)
                    }}
                    className="flex w-full items-center gap-2 rounded-lg border border-dashed border-fire/45 bg-fire/10 px-2 py-1.5 text-left font-semibold text-fire hover:bg-fire/20"
                  >
                    <FlaskConical className="h-3.5 w-3.5" />
                    預覽更新彈窗（開發測試）
                  </button>
                )}
              </div>
              <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleImportBackup} className="hidden" />
            </div>
          )}
        </div>

        {/* Electron 原生視窗按鈕 */}
        {isElectron && (
          <div className="ml-1 flex items-center border-l border-line pl-1">
            <button
              type="button"
              onClick={() => void bridge?.minimizeWindow()}
              aria-label="最小化視窗"
              className="grid h-6 w-6 place-items-center rounded text-mute hover:bg-panel2 hover:text-bone"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => void bridge?.toggleMaximizeWindow()}
              aria-label={maximized ? '還原視窗大小' : '最大化視窗'}
              className="grid h-6 w-6 place-items-center rounded text-mute hover:bg-panel2 hover:text-bone"
            >
              <Square className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => void bridge?.closeWindow()}
              aria-label="關閉視窗"
              className="grid h-6 w-6 place-items-center rounded text-mute hover:bg-red-600/85 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
