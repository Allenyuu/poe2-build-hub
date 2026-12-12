import { useEffect, useState } from 'react'
import {
  Download,
  HelpCircle,
  Layers,
  Maximize2,
  Minimize2,
  Minus,
  NotebookPen,
  Pin,
  PinOff,
  RefreshCw,
  Square,
  X,
} from 'lucide-react'
import { useBuildState } from '../context/BuildContext'
import type { UpdateStatus } from '../vite-env'
import { cx } from '../lib/styles'

interface TitlebarProps {
  compact: boolean
  onToggleCompact: () => void
  notesOpen: boolean
  onToggleNotes: () => void
  onOpenFaq: () => void
}

/**
 * PoE 暗黑無邊框自訂標題列（Custom Frameless Titlebar）
 * 左側拖曳區：圖示 + PoE2 Build Hub + 版號
 * 右側控制區：視窗置頂、透明度（60%～100%）、極簡模式、檢查更新、最小化／最大化／關閉
 * 下方內建 PoE 暗黑風格自動更新狀態條
 */
export function Titlebar({ compact, onToggleCompact, notesOpen, onToggleNotes, onOpenFaq }: TitlebarProps) {
  const bridge = typeof window !== 'undefined' ? window.poe2Desktop : undefined
  const isElectron = !!bridge?.isElectron
  const appVersion = bridge?.appVersion ?? __APP_VERSION__
  const [notes] = useBuildState<string>('notes', '')
  const hasNotes = notes.trim().length > 0

  const [alwaysOnTop, setAlwaysOnTop] = useState(false)
  const [opacity, setOpacity] = useState(100)
  const [maximized, setMaximized] = useState(false)
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>({ phase: 'idle' })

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

    const offUpdate = bridge.onUpdateStatus((st) => {
      if (alive) setUpdateStatus(st)
    })
    const offMax = bridge.onMaximizeChange((m) => {
      if (alive) setMaximized(m)
    })

    return () => {
      alive = false
      offUpdate()
      offMax()
    }
  }, [bridge])

  const togglePin = async () => {
    if (!bridge) return
    const applied = await bridge.setAlwaysOnTop(!alwaysOnTop)
    setAlwaysOnTop(applied)
  }

  const handleOpacity = async (pct: number) => {
    const clamped = Math.max(60, Math.min(100, Math.round(pct)))
    setOpacity(clamped)
    if (bridge) await bridge.setOpacity(clamped / 100)
  }

  const handleCheckUpdate = async () => {
    if (!bridge) {
      setUpdateStatus({ phase: 'dev-disabled', message: '目前為瀏覽器預覽模式，請於 Electron 桌面版檢查更新。' })
      return
    }
    setUpdateStatus({ phase: 'checking', message: '正在檢查 GitHub Releases 最新版本…' })
    const res = await bridge.checkForUpdates()
    setUpdateStatus((cur) => {
      // 防止過時的 checking 回傳覆蓋已經進入下載／就緒的進度事件
      if (res.phase === 'checking' && cur.phase !== 'checking' && cur.phase !== 'idle') return cur
      return res
    })
  }

  return (
    <>
      <div className="app-drag flex h-9 items-center justify-between gap-1.5 border-b border-gold/25 bg-[#0b0d11] px-2.5 text-[11px]">
        {/* 左側拖曳區：軟體圖示 + 標題 + 版本號 */}
        <div className="flex min-w-0 items-center gap-1.5">
          <img
            src="./icon.png"
            alt="PoE2 Build Hub"
            className="h-5 w-5 shrink-0 object-contain drop-shadow-[0_0_4px_rgba(200,168,107,0.45)]"
          />
          <span className="truncate font-display text-xs font-bold tracking-wider text-gold">PoE2 Build Hub</span>
          <span className="shrink-0 rounded border border-line bg-panel px-1.5 py-px font-mono text-[10px] text-mute">
            v{appVersion}
          </span>
        </div>

        {/* 右側非拖曳控制鈕 */}
        <div className="app-no-drag flex shrink-0 items-center gap-1">
          {/* 視窗置頂 */}
          {isElectron && (
            <button
              type="button"
              onClick={() => void togglePin()}
              aria-pressed={alwaysOnTop}
              title={alwaysOnTop ? '取消視窗置頂' : '視窗置頂（Always on Top，搭配無邊框視窗化遊戲）'}
              className={cx(
                'inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[10px] font-semibold transition',
                alwaysOnTop
                  ? 'border-gold bg-gold text-ink shadow-[0_0_8px_rgba(200,168,107,0.45)]'
                  : 'border-line bg-panel text-mute hover:border-gold/50 hover:text-gold',
              )}
            >
              {alwaysOnTop ? <Pin className="h-3 w-3" /> : <PinOff className="h-3 w-3" />}
              <span className="hidden sm:inline">{alwaysOnTop ? '置頂中' : '置頂'}</span>
            </button>
          )}

          {/* 透明度滑桿（60%～100%） */}
          {isElectron && (
            <label
              title={`視窗透明度 ${opacity}%`}
              className="flex h-6 items-center gap-1 rounded border border-line bg-panel px-1.5 text-[10px] text-mute"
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
                className="h-1 w-12 accent-gold sm:w-16"
              />
              <span className="w-7 text-right font-mono text-[10px] text-gold">{opacity}%</span>
            </label>
          )}

          {/* 個人筆記抽屜 */}
          <button
            type="button"
            onClick={onToggleNotes}
            aria-pressed={notesOpen}
            title="個人實戰筆記（右側抽屜）"
            className={cx(
              'relative inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[10px] font-semibold transition',
              notesOpen
                ? 'border-gold bg-gold text-ink'
                : 'border-line bg-panel text-mute hover:border-gold/50 hover:text-gold',
            )}
          >
            <NotebookPen className="h-3 w-3" />
            <span className="hidden sm:inline">筆記</span>
            {hasNotes && !notesOpen && (
              <span className="h-1.5 w-1.5 rounded-full bg-gas" />
            )}
          </button>

          {/* 卡關救急 FAQ 彈窗 */}
          <button
            type="button"
            onClick={onOpenFaq}
            title="卡關自我診斷（FAQ 救急彈窗）"
            className="inline-flex h-6 items-center gap-1 rounded border border-line bg-panel px-1.5 text-[10px] font-semibold text-mute transition hover:border-fire/60 hover:text-fire"
          >
            <HelpCircle className="h-3 w-3" />
            <span className="hidden sm:inline">救急</span>
          </button>

          {/* 副螢幕極簡模式切換 */}
          <button
            type="button"
            onClick={onToggleCompact}
            aria-pressed={compact}
            title={compact ? '關閉副螢幕極簡模式' : '開啟副螢幕極簡模式（Compact HUD）'}
            className={cx(
              'inline-flex h-6 items-center gap-1 rounded border px-1.5 text-[10px] font-semibold transition',
              compact
                ? 'border-gold bg-gold/20 text-gold'
                : 'border-line bg-panel text-mute hover:border-gold/50 hover:text-bone',
            )}
          >
            {compact ? <Maximize2 className="h-3 w-3" /> : <Minimize2 className="h-3 w-3" />}
            <span className="hidden sm:inline">極簡</span>
          </button>

          {/* 檢查更新 */}
          <button
            type="button"
            onClick={() => void handleCheckUpdate()}
            disabled={updateStatus.phase === 'checking' || updateStatus.phase === 'downloading'}
            title="檢查 GitHub Releases 是否有新版更新"
            className="inline-flex h-6 items-center gap-1 rounded border border-line bg-panel px-1.5 text-[10px] text-mute transition hover:border-gold/50 hover:text-gold disabled:opacity-50"
          >
            <RefreshCw className={cx('h-3 w-3', updateStatus.phase === 'checking' && 'animate-spin text-gold')} />
            <span className="hidden md:inline">檢查更新</span>
          </button>

          {/* 視窗最小化／最大化／關閉（僅 Electron 桌面視窗顯示） */}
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
                className="grid h-6 w-6 place-items-center rounded text-mute hover:bg-red-600/80 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* PoE 暗黑風格自動更新狀態條 */}
      {updateStatus.phase !== 'idle' && (
        <div
          className={cx(
            'flex flex-wrap items-center justify-between gap-2 border-b px-3 py-1.5 text-xs',
            updateStatus.phase === 'downloaded'
              ? 'border-gas/50 bg-gas/15 text-gas'
              : updateStatus.phase === 'error'
                ? 'border-fire/50 bg-fire/12 text-fire'
                : 'border-gold/35 bg-gold/10 text-gold',
          )}
        >
          <div className="flex min-w-0 flex-1 items-center gap-2">
            {updateStatus.phase === 'downloading' && <Download className="h-3.5 w-3.5 shrink-0 animate-bounce" />}
            {updateStatus.phase === 'checking' && <RefreshCw className="h-3.5 w-3.5 shrink-0 animate-spin" />}
            <span className="truncate">
              {updateStatus.phase === 'checking' && (updateStatus.message || '正在檢查更新…')}
              {updateStatus.phase === 'available' &&
                `發現新版本 v${updateStatus.version ?? ''}，正在準備下載…`}
              {updateStatus.phase === 'downloading' &&
                `正在下載 v${updateStatus.version ?? ''}… ${Math.round(updateStatus.percent ?? 0)}%`}
              {updateStatus.phase === 'downloaded' &&
                `新版 v${updateStatus.version ?? ''} 已下載就緒！`}
              {updateStatus.phase === 'not-available' && (updateStatus.message || `目前已是最新版本（v${appVersion}）。`)}
              {updateStatus.phase === 'dev-disabled' && (updateStatus.message || '開發模式停用自動更新。')}
              {updateStatus.phase === 'error' && `檢查更新失敗：${updateStatus.message || '請檢查網路連線或 GitHub 設定。'}`}
            </span>

            {updateStatus.phase === 'downloading' && (
              <div className="h-1.5 w-24 shrink-0 overflow-hidden rounded-full bg-ink">
                <div
                  className="h-full rounded-full bg-gold transition-all"
                  style={{ width: `${Math.min(100, Math.round(updateStatus.percent ?? 0))}%` }}
                />
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {updateStatus.phase === 'downloaded' && (
              <button
                type="button"
                onClick={() => void bridge?.quitAndInstall()}
                className="rounded-md bg-gas px-2.5 py-1 text-[11px] font-black text-ink hover:brightness-110"
              >
                新版已就緒，點此重啟更新
              </button>
            )}
            {updateStatus.phase !== 'downloading' && (
              <button
                type="button"
                onClick={() => setUpdateStatus({ phase: 'idle' })}
                aria-label="關閉更新通知"
                className="rounded p-0.5 opacity-75 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </>
  )
}
