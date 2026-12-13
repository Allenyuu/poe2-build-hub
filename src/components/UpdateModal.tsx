import { ArrowRight, CheckCircle2, Download, Minimize2, RefreshCw, Sparkles, X } from 'lucide-react'
import type { UpdateStatus } from '../vite-env'
import { cx } from '../lib/styles'

interface UpdateModalProps {
  open: boolean
  minimized: boolean
  status: UpdateStatus
  currentVersion: string
  isSimulated?: boolean
  onDownload: () => void
  onRemindLater: () => void
  onSkipVersion: (version: string) => void
  onMinimizeBackground: () => void
  onRestoreModal: () => void
  onInstallNow: () => void
  onInstallOnQuit: () => void
}

function formatBytesSpeed(bps?: number): string {
  if (!bps || bps <= 0) return '計算中…'
  const mb = bps / (1024 * 1024)
  if (mb >= 1) return `${mb.toFixed(2)} MB/s`
  return `${Math.round(bps / 1024)} KB/s`
}

function formatMB(bytes?: number): string {
  if (!bytes || bytes <= 0) return '0.0 MB'
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function UpdateModal({
  open,
  minimized,
  status,
  currentVersion,
  isSimulated = false,
  onDownload,
  onRemindLater,
  onSkipVersion,
  onMinimizeBackground,
  onRestoreModal,
  onInstallNow,
  onInstallOnQuit,
}: UpdateModalProps) {
  const latestVer = status.latestVersion || status.version || ''
  const pct = Math.max(0, Math.min(100, Math.round(status.percent ?? 0)))

  // 背景下載迷你浮動進度條（右下角，不阻斷查攻略）
  if (minimized && (status.phase === 'downloading' || status.phase === 'downloaded')) {
    return (
      <div className="fixed bottom-4 left-4 z-[65] flex items-center gap-2.5 rounded-xl border border-gold/50 bg-panel/95 px-3 py-2 text-xs shadow-2xl backdrop-blur-md">
        {status.phase === 'downloading' ? (
          <>
            <Download className="h-4 w-4 shrink-0 animate-bounce text-gold" />
            <div className="min-w-[140px]">
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="font-bold text-bone">下載 v{latestVer}</span>
                <span className="font-mono tabular-nums font-bold text-gold">{pct}%</span>
              </div>
              <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-panel2">
                <div className="h-full rounded-full bg-gold transition-all duration-200" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <button
              type="button"
              onClick={onRestoreModal}
              className="rounded-md border border-line bg-ink px-2 py-1 text-[10px] font-semibold text-mute hover:border-gold/50 hover:text-gold"
            >
              展開
            </button>
          </>
        ) : (
          <>
            <CheckCircle2 className="h-4 w-4 shrink-0 text-gas" />
            <span className="font-bold text-bone">v{latestVer} 已就緒</span>
            <button
              type="button"
              onClick={onInstallNow}
              className="rounded-md bg-gas px-2.5 py-1 text-[11px] font-black text-ink hover:opacity-90"
            >
              重啟安裝
            </button>
          </>
        )}
      </div>
    )
  }

  if (!open) return null
  if (status.phase !== 'available' && status.phase !== 'downloading' && status.phase !== 'downloaded') return null

  return (
    <div
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="軟體更新通知"
    >
      <div className="theme-surface w-full max-w-md overflow-hidden rounded-2xl border border-gold/45 bg-panel shadow-2xl">
        {/* 頂部標題列 */}
        <div className="flex items-center justify-between gap-2 border-b border-line bg-panel2/60 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="grid h-7 w-7 place-items-center rounded-lg border border-gold/40 bg-gold/15 text-gold">
              {status.phase === 'downloaded' ? (
                <CheckCircle2 className="h-4 w-4 text-gas" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
            </span>
            <div>
              <h3 className="text-sm font-black text-bone">
                {status.phase === 'available'
                  ? '發現新版本！'
                  : status.phase === 'downloading'
                    ? '正在下載更新…'
                    : '新版已準備就緒'}
              </h3>
              {isSimulated && (
                <span className="text-[10px] font-semibold text-fire">開發預覽模擬模式（不會實際重啟）</span>
              )}
            </div>
          </div>

          {status.phase === 'available' && (
            <button
              type="button"
              onClick={onRemindLater}
              aria-label="稍後提醒"
              className="rounded-lg p-1 text-dim hover:bg-panel2 hover:text-bone"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* 主內容區 */}
        <div className="space-y-3.5 p-4">
          {/* 版本對比徽章 */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-ink/70 px-3 py-2.5 text-xs">
            <div className="flex items-center gap-2 font-mono tabular-nums">
              <span className="rounded border border-line bg-panel px-2 py-0.5 text-mute">v{currentVersion}</span>
              <ArrowRight className="h-3.5 w-3.5 text-gold" />
              <span className="rounded border border-gold/50 bg-gold/15 px-2 py-0.5 font-bold text-gold">
                v{latestVer || '新版'}
              </span>
            </div>
            {status.releaseDate && (
              <span className="font-mono text-[10px] text-dim">{status.releaseDate.slice(0, 10)}</span>
            )}
          </div>

          {/* 階段 1：發現新版本 — 可捲動更新內容 */}
          {status.phase === 'available' && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-bold text-mute">更新內容</div>
              <div className="max-h-52 overflow-y-auto rounded-xl border border-line bg-ink/60 p-3 text-xs leading-relaxed whitespace-pre-line text-bone/90">
                {status.releaseNotes?.trim() || '• 效能優化、介面改進與攻略資料更新。'}
              </div>
            </div>
          )}

          {/* 階段 2：下載中 — 平滑進度條 + 速度 + 大小 */}
          {status.phase === 'downloading' && (
            <div className="space-y-2 rounded-xl border border-line bg-ink/60 p-3.5">
              <div className="flex items-baseline justify-between gap-2 text-xs">
                <span className="font-semibold text-bone">下載安裝檔中</span>
                <span className="font-mono text-base font-black tabular-nums text-gold">{pct}%</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-panel2">
                <div
                  className="h-full rounded-full bg-gold transition-all duration-200"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-mute">
                <span>
                  {formatMB(status.transferred)} / {formatMB(status.total)}
                </span>
                <span className="text-ice">{formatBytesSpeed(status.bytesPerSecond)}</span>
              </div>
            </div>
          )}

          {/* 階段 3：下載完成 */}
          {status.phase === 'downloaded' && (
            <div className="rounded-xl border border-gas/40 bg-gas/10 p-3.5 text-xs leading-relaxed text-bone">
              <p className="font-bold text-gas">PoE2 Build Hub v{latestVer} 已完成下載與驗證！</p>
              <p className="mt-1 text-mute">
                你的所有本機進度、自訂流派與天賦座標都會完整保留於 <code className="text-bone">user-data.json</code>，不會遺失。
              </p>
            </div>
          )}
        </div>

        {/* 底部操作按鈕列 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-panel2/40 px-4 py-3">
          {status.phase === 'available' && (
            <>
              <button
                type="button"
                onClick={() => latestVer && onSkipVersion(latestVer)}
                className="text-[11px] text-dim hover:text-bone"
              >
                略過此版本
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onRemindLater}
                  className="rounded-lg border border-line bg-ink px-3 py-1.5 text-xs font-semibold text-mute hover:text-bone"
                >
                  稍後提醒
                </button>
                <button
                  type="button"
                  onClick={onDownload}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3.5 py-1.5 text-xs font-black text-ink hover:opacity-90"
                >
                  <Download className="h-3.5 w-3.5" />
                  立即下載更新
                </button>
              </div>
            </>
          )}

          {status.phase === 'downloading' && (
            <div className="flex w-full justify-end">
              <button
                type="button"
                onClick={onMinimizeBackground}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-ink px-3 py-1.5 text-xs font-semibold text-bone hover:border-gold/50 hover:text-gold"
              >
                <Minimize2 className="h-3.5 w-3.5" />
                背景繼續下載
              </button>
            </div>
          )}

          {status.phase === 'downloaded' && (
            <div className="flex w-full flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={onInstallOnQuit}
                className="rounded-lg border border-line bg-ink px-3 py-1.5 text-xs font-semibold text-mute hover:text-bone"
              >
                關閉程式時自動安裝
              </button>
              <button
                type="button"
                onClick={onInstallNow}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-lg bg-gas px-3.5 py-1.5 text-xs font-black text-ink hover:opacity-90',
                )}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                立即重啟並安裝
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
