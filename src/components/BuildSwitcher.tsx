import { useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Check, ChevronDown, Download, Trash2, Upload, X } from 'lucide-react'
import { useBuild } from '../context/BuildContext'
import { baseClasses } from '../data/shared/classes'
import type { BaseClassId } from '../types/build'
import { cx } from '../lib/styles'

export function BuildSwitcher() {
  const { build, allBuilds, selectBuild, importCustomBuild, deleteCustomBuild, getBuildProgress } = useBuild()
  const [open, setOpen] = useState(false)
  const [classFilter, setClassFilter] = useState<'ALL' | BaseClassId>('ALL')
  const [tagFilter, setTagFilter] = useState('')
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const currentClass = baseClasses[build.baseClass] ?? baseClasses.mercenary
  const currentProgress = getBuildProgress(build)

  const presentClasses = useMemo(() => {
    const ids = [...new Set(allBuilds.map((b) => b.baseClass))]
    return ids.map((id) => baseClasses[id]).filter(Boolean)
  }, [allBuilds])

  const filteredBuilds = useMemo(() => {
    const q = tagFilter.trim().toLowerCase()
    return allBuilds.filter((b) => {
      if (classFilter !== 'ALL' && b.baseClass !== classFilter) return false
      if (!q) return true
      const hay = `${b.title} ${b.shortTitle} ${b.ascendancies.join(' ')} ${b.tags.join(' ')} ${baseClasses[b.baseClass]?.name ?? ''}`.toLowerCase()
      return hay.includes(q)
    })
  }, [allBuilds, classFilter, tagFilter])

  const handleExportCurrentBuild = () => {
    const blob = new Blob([JSON.stringify(build, null, 2)], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${build.id}-build-template.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setMsg({ kind: 'ok', text: `已匯出「${build.shortTitle}」為 JSON 範本！` })
  }

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      const res = importCustomBuild(parsed)
      if (!res.ok) {
        setMsg({ kind: 'err', text: res.error })
        return
      }
      setMsg({ kind: 'ok', text: `已載入自訂流派「${res.build.title}」並自動切換！` })
      window.setTimeout(() => setOpen(false), 900)
    } catch {
      setMsg({ kind: 'err', text: 'JSON 檔案格式錯誤，請先從「匯出目前流派範本」修改。' })
    }
  }

  return (
    <div className="relative min-w-0">
      <button
        type="button"
        onClick={() => {
          setOpen((v) => !v)
          setMsg(null)
        }}
        aria-expanded={open}
        title="切換職業與流派攻略（或匯入自訂流派 JSON）"
        className={cx(
          'flex w-full min-w-0 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition sm:w-auto sm:max-w-[300px]',
          open ? 'border-gold bg-gold/12' : 'border-line bg-panel hover:border-gold/50',
        )}
      >
        <span
          className="h-3 w-3 shrink-0 rounded-full ring-2 ring-ink"
          style={{ backgroundColor: currentClass.color, boxShadow: `0 0 8px ${currentClass.color}` }}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-bold text-gold sm:text-sm">{build.shortTitle}</span>
            {build.isDemo && (
              <span className="shrink-0 rounded bg-fire/20 px-1 py-px text-[9px] font-bold text-fire">示範</span>
            )}
            {build.isCustom && (
              <span className="shrink-0 rounded bg-gas/20 px-1 py-px text-[9px] font-bold text-gas">自訂</span>
            )}
          </div>
          <div className="compact-hide flex items-center gap-1.5 text-[10px] text-mute">
            <span>{currentClass.name}</span>
            <span>·</span>
            <span className="rounded bg-ink px-1 py-px font-mono text-[9px] text-ice">PoE2 {build.version}</span>
            <span>·</span>
            <span className="font-mono text-gold">進度 {currentProgress.pct}%</span>
          </div>
        </div>
        <ChevronDown className={cx('h-4 w-4 shrink-0 text-mute transition', open && 'rotate-180 text-gold')} />
      </button>

      {open && (
        <div className="absolute left-0 top-12 z-50 w-[min(92vw,370px)] rounded-xl border border-gold/45 bg-panel p-3 shadow-2xl">
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-gold">切換職業／流派攻略</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="關閉流派切換器"
              className="rounded p-0.5 text-dim hover:text-bone"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* 依職業與標籤篩選 */}
          <div className="mb-2 flex flex-wrap gap-1">
            <button
              type="button"
              onClick={() => setClassFilter('ALL')}
              className={cx(
                'rounded-md border px-2 py-0.5 text-[11px] font-semibold transition',
                classFilter === 'ALL' ? 'border-gold bg-gold text-ink' : 'border-line bg-ink text-mute hover:text-bone',
              )}
            >
              全部 ({allBuilds.length})
            </button>
            {presentClasses.map((cls) => (
              <button
                key={cls.id}
                type="button"
                onClick={() => setClassFilter(cls.id)}
                className={cx(
                  'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold transition',
                  classFilter === cls.id
                    ? 'border-gold bg-gold/20 text-gold'
                    : 'border-line bg-ink text-mute hover:text-bone',
                )}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cls.color }} />
                {cls.name}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            placeholder="依標籤或昇華篩選（例：低造價、暴擊、陷阱…）"
            className="mb-2.5 h-8 w-full rounded-md border border-line bg-ink px-2.5 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
          />

          {/* 流派清單 */}
          <ul className="no-scrollbar max-h-64 space-y-1.5 overflow-y-auto">
            {filteredBuilds.map((item) => {
              const cls = baseClasses[item.baseClass] ?? baseClasses.mercenary
              const prog = getBuildProgress(item)
              const active = item.id === build.id
              return (
                <li
                  key={item.id}
                  className={cx(
                    'flex items-start gap-2 rounded-lg border p-2 transition',
                    active ? 'border-gold bg-gold/12' : 'border-line bg-ink/50 hover:border-gold/45',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      selectBuild(item.id)
                      setOpen(false)
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: cls.color }} />
                      <span className="truncate text-xs font-bold text-bone">{item.title}</span>
                      {active && <Check className="h-3.5 w-3.5 shrink-0 text-gold" />}
                      {item.isDemo && (
                        <span className="rounded border border-fire/50 bg-fire/15 px-1 text-[9px] font-bold text-fire">
                          範本示範
                        </span>
                      )}
                      {item.isCustom && (
                        <span className="rounded border border-gas/50 bg-gas/15 px-1 text-[9px] font-bold text-gas">
                          自訂匯入
                        </span>
                      )}
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-mute">
                      <span>{cls.name}（{item.ascendancies.join('／')}）</span>
                      <span>·</span>
                      <span className="rounded bg-panel px-1 py-px font-mono text-[9px] text-ice">
                        PoE2 {item.version}
                      </span>
                      <span>·</span>
                      <span className="font-mono text-gold">
                        拓荒進度 {prog.pct}%（{prog.done}/{prog.total}）
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-panel2">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${prog.pct}%`, backgroundColor: item.theme.gold }}
                      />
                    </div>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {item.tags.slice(0, 4).map((tg) => (
                        <span key={tg} className="rounded bg-panel px-1.5 py-px text-[9px] text-dim">
                          #{tg}
                        </span>
                      ))}
                    </div>
                  </button>

                  {item.isCustom && (
                    <button
                      type="button"
                      onClick={() => deleteCustomBuild(item.id)}
                      title="移除此自訂流派"
                      className="rounded p-1 text-dim hover:text-fire"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </li>
              )
            })}
            {filteredBuilds.length === 0 && (
              <li className="rounded-lg border border-dashed border-line py-4 text-center text-xs text-dim">
                無符合條件的流派。
              </li>
            )}
          </ul>

          {/* 底部：匯入自訂流派 JSON / 匯出目前流派範本 */}
          <div className="mt-2.5 grid grid-cols-2 gap-1.5 border-t border-line pt-2.5">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-gas/50 bg-gas/12 px-2 py-1.5 text-[11px] font-bold text-gas hover:bg-gas hover:text-ink"
            >
              <Upload className="h-3.5 w-3.5" />
              匯入自訂流派 JSON
            </button>
            <button
              type="button"
              onClick={handleExportCurrentBuild}
              className="inline-flex items-center justify-center gap-1 rounded-lg border border-gold/50 bg-gold/12 px-2 py-1.5 text-[11px] font-bold text-gold hover:bg-gold hover:text-ink"
            >
              <Download className="h-3.5 w-3.5" />
              匯出流派範本
            </button>
          </div>
          <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleImportFile} className="hidden" />

          {msg && (
            <p
              className={cx(
                'mt-2 rounded-md border px-2 py-1.5 text-[11px]',
                msg.kind === 'ok' ? 'border-gas/40 bg-gas/10 text-gas' : 'border-fire/40 bg-fire/10 text-fire',
              )}
            >
              {msg.text}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
