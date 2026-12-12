import { useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Check, Download, FolderOpen, HardDrive, Upload, X } from 'lucide-react'
import { useStore } from '../context/StoreContext'
import { DEFAULT_BUILD_ID } from '../data/builds'
import { platformConfig } from '../data/shared/siteConfig'
import type { UserDataStore } from '../vite-env'
import { cx } from '../lib/styles'

export function BackupMenu() {
  const { store, replaceStore } = useStore()
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)
  const isElectron = typeof window !== 'undefined' && !!window.poe2Desktop?.isElectron

  const handleExport = () => {
    try {
      const payload = {
        app: 'poe2-build-hub',
        formatVersion: 2,
        exportedAt: new Date().toISOString(),
        store,
      }
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      const day = new Date().toISOString().slice(0, 10)
      a.href = url
      a.download = `poe2-build-hub-backup-${day}.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      setStatus({ kind: 'ok', text: `已匯出完整備份（含 ${Object.keys(store.builds).length} 個流派存檔）！` })
    } catch {
      setStatus({ kind: 'err', text: '匯出失敗，請重試。' })
    }
  }

  const handleImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text()) as Record<string, unknown>

      // 新版 v2 UserDataStore 備份格式
      if (parsed && typeof parsed === 'object' && parsed.store && typeof parsed.store === 'object') {
        const incoming = parsed.store as UserDataStore
        await replaceStore({
          version: 2,
          migratedLegacy: true,
          global: incoming.global ?? {},
          builds: incoming.builds ?? {},
        })
        setStatus({ kind: 'ok', text: '已完整還原多流派備份並寫入本機存檔！' })
        return
      }

      // 相容舊版 v1 localStorage 備份格式（poe2-merc-grenade:*）
      if (parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object') {
        const legacyData = parsed.data as Record<string, string>
        const nextBuilds: Record<string, Record<string, unknown>> = { ...store.builds }
        const merc = { ...(nextBuilds[DEFAULT_BUILD_ID] ?? {}) }
        const oldPrefix = `${platformConfig.legacyPrefix}:`
        let count = 0
        for (const [k, v] of Object.entries(legacyData)) {
          if (!k.startsWith(oldPrefix) || typeof v !== 'string') continue
          const suffix = k.slice(oldPrefix.length)
          try {
            merc[suffix] = JSON.parse(v)
          } catch {
            merc[suffix] = v
          }
          count++
        }
        if (count === 0) throw new Error('empty')
        nextBuilds[DEFAULT_BUILD_ID] = merc
        await replaceStore({ ...store, builds: nextBuilds })
        setStatus({ kind: 'ok', text: `已相容匯入舊版 ${count} 項傭兵進度至新存檔！` })
        return
      }

      throw new Error('invalid')
    } catch {
      setStatus({ kind: 'err', text: '備份檔格式不符，請選擇由 PoE2 Build Hub 匯出的 JSON 檔。' })
    }
  }

  const handleOpenFolder = async () => {
    if (!window.poe2Desktop?.openDataFolder) return
    const ok = await window.poe2Desktop.openDataFolder()
    setStatus(
      ok
        ? { kind: 'ok', text: '已在檔案總管開啟 user-data.json 存檔位置。' }
        : { kind: 'err', text: '尚無存檔或無法開啟資料夾。' },
    )
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v)
          setStatus(null)
        }}
        title="存檔資料夾與完整 JSON 備份／還原"
        className={cx(
          'inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border px-2 text-xs transition',
          open ? 'border-gold/60 bg-gold/15 text-gold' : 'border-line bg-panel text-mute hover:border-gold/40 hover:text-bone',
        )}
      >
        <HardDrive className="h-4 w-4" />
        <span className="hidden md:inline">存檔備份</span>
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-50 w-72 rounded-xl border border-gold/45 bg-panel p-3 shadow-2xl">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-gold">本機 JSON 存檔與備份</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="關閉備份選單"
              className="rounded p-0.5 text-dim hover:text-bone"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
          <p className="mb-2.5 text-[11px] leading-relaxed text-mute">
            {isElectron
              ? '所有進度已自動寫入本機 userData/user-data.json，不依賴瀏覽器快取。'
              : '打包或還原所有流派的拓荒勾選、天賦校準、自訂市集網址與個人筆記。'}
          </p>

          {isElectron && (
            <button
              type="button"
              onClick={() => void handleOpenFolder()}
              className="mb-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-line bg-ink px-2.5 py-1.5 text-xs font-semibold text-bone hover:border-gold/50 hover:text-gold"
            >
              <FolderOpen className="h-3.5 w-3.5 text-gold" />
              開啟存檔資料夾（userData）
            </button>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-gold/50 bg-gold/15 px-2.5 py-2 text-xs font-bold text-gold transition hover:bg-gold hover:text-ink"
            >
              <Download className="h-3.5 w-3.5" />
              匯出備份
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-ice/50 bg-ice/15 px-2.5 py-2 text-xs font-bold text-ice transition hover:bg-ice hover:text-ink"
            >
              <Upload className="h-3.5 w-3.5" />
              匯入還原
            </button>
          </div>

          <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleImport} className="hidden" />

          {status && (
            <p
              className={cx(
                'mt-2.5 flex items-start gap-1.5 rounded-md border px-2 py-1.5 text-[11px] leading-snug',
                status.kind === 'ok' ? 'border-gas/40 bg-gas/10 text-gas' : 'border-fire/40 bg-fire/10 text-fire',
              )}
            >
              {status.kind === 'ok' && <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" />}
              <span>{status.text}</span>
            </p>
          )}
        </div>
      )}
    </div>
  )
}
