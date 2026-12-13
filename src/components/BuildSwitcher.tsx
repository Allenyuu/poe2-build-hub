import { useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import { Check, ChevronDown, ClipboardPaste, CopyPlus, Download, Pencil, Plus, RotateCcw, Share2, Trash2, Upload, X } from 'lucide-react'
import { useBuild } from '../context/BuildContext'
import { useToast } from '../context/ToastContext'
import { baseClasses } from '../data/shared/classes'
import type { BaseClassId, BuildGuide } from '../types/build'
import { copyText } from '../lib/browser'
import { encodeBuildShareCode } from '../lib/shareCode'
import { cx } from '../lib/styles'
import { NewBuildModal } from './NewBuildModal'
import { ShareCodeModal } from './ShareCodeModal'

interface BuildSwitcherProps {
  sidebar?: boolean
  onRequestDeleteBuild?: (target: BuildGuide) => void
  onOpenBuild?: (buildId: string) => void
}

export function BuildSwitcher({ sidebar = false, onRequestDeleteBuild, onOpenBuild }: BuildSwitcherProps = {}) {
  const {
    activeBuild,
    allBuilds,
    deletedBuiltInBuilds,
    isCustomBuild,
    editMode,
    setEditMode,
    selectBuild,
    duplicateBuild,
    renameCustomBuild,
    importCustomBuild,
    restoreAllBuiltInBuilds,
    getBuildProgress,
  } = useBuild()
  const { pushToast } = useToast()
  const [open, setOpen] = useState(false)
  const [newModalOpen, setNewModalOpen] = useState(false)
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [classFilter, setClassFilter] = useState<'ALL' | BaseClassId>('ALL')
  const [tagFilter, setTagFilter] = useState('')
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameDraft, setRenameDraft] = useState('')
  const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null)
  const fileRef = useRef<HTMLInputElement | null>(null)

  const currentClass = activeBuild ? (baseClasses[activeBuild.baseClass] ?? baseClasses.mercenary) : null
  const currentProgress = activeBuild ? getBuildProgress(activeBuild) : null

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

  const handleExportBuild = (target: BuildGuide) => {
    const blob = new Blob([JSON.stringify(target, null, 2)], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${target.id}-build.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    setMsg({ kind: 'ok', text: `已匯出「${target.shortTitle}」為 JSON 分享檔！` })
  }

  const handleDuplicate = (target: BuildGuide) => {
    const cloned = duplicateBuild(target)
    pushToast(`已複製建立「${cloned.shortTitle}」並進入編輯模式`, 'ok')
    setOpen(false)
    onOpenBuild?.(cloned.id)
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
      pushToast(`已匯入「${res.build.shortTitle}」`, 'ok')
      setOpen(false)
      onOpenBuild?.(res.build.id)
    } catch {
      setMsg({ kind: 'err', text: 'JSON 檔案格式錯誤，請先從「匯出目前流派範本」修改。' })
    }
  }

  const handleRestoreAll = () => {
    const count = restoreAllBuiltInBuilds()
    if (count > 0) {
      pushToast(`已還原 ${count} 個內建流派`, 'ok')
      setOpen(false)
    }
  }

  const handleCopyShareCode = async (target: BuildGuide) => {
    try {
      const code = await encodeBuildShareCode(target)
      const ok = await copyText(code)
      if (ok) {
        pushToast(`已複製「${target.shortTitle}」分享碼（POE2BH:...）`, 'ok')
        setMsg({ kind: 'ok', text: `已複製「${target.shortTitle}」單行分享碼（共 ${code.length} 字元）` })
      } else {
        setMsg({ kind: 'err', text: '無法寫入剪貼簿，請改用匯出 JSON 檔案。' })
      }
    } catch {
      setMsg({ kind: 'err', text: '分享碼產生失敗，請重試。' })
    }
  }

  return (
    <>
      <div className="relative flex min-w-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            setOpen((v) => !v)
            setMsg(null)
            setRenamingId(null)
          }}
          aria-expanded={open}
          title={activeBuild ? '切換職業與流派攻略（或新增／複製／移除流派）' : '尚無流派（點此新增、匯入或還原內建流派）'}
          className={cx(
            'flex min-w-0 flex-1 items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left transition sm:w-auto sm:max-w-[270px]',
            open ? 'border-gold bg-gold/12' : 'border-line bg-panel hover:border-gold/50',
          )}
        >
          {activeBuild && currentClass && currentProgress ? (
            <>
              <span
                className="h-3 w-3 shrink-0 rounded-full ring-2 ring-ink"
                style={{ backgroundColor: currentClass.color, boxShadow: `0 0 8px ${currentClass.color}` }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-xs font-bold text-gold sm:text-sm">{activeBuild.shortTitle}</span>
                  {activeBuild.isDemo && (
                    <span className="shrink-0 rounded bg-fire/20 px-1 py-px text-[9px] font-bold text-fire">示範</span>
                  )}
                  {activeBuild.isCustom && (
                    <span className="shrink-0 rounded bg-gas/20 px-1 py-px text-[9px] font-bold text-gas">自訂</span>
                  )}
                </div>
                <div className="compact-hide flex items-center gap-1 whitespace-nowrap text-[10px] text-mute">
                  <span>{currentClass.name}</span>
                  <span>·</span>
                  <span className="font-mono text-[9px] text-ice">PoE2 {activeBuild.version}</span>
                  <span>·</span>
                  <span className="font-mono tabular-nums text-gold">{currentProgress.pct}%</span>
                </div>
              </div>
            </>
          ) : (
            <>
              <span className="h-3 w-3 shrink-0 rounded-full bg-dim/50" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-bold text-mute">尚無流派</div>
                <div className="text-[10px] text-dim">點此新增或還原內建</div>
              </div>
            </>
          )}
          <ChevronDown className={cx('h-4 w-4 shrink-0 text-mute transition', open && 'rotate-180 text-gold')} />
        </button>

        {/* 快速按鈕：無流派時顯示＋新增；自訂流派顯示編輯模式；內建流派顯示複製自訂 */}
        {!activeBuild ? (
          <button
            type="button"
            onClick={() => setNewModalOpen(true)}
            title="新增自訂流派"
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg bg-gold px-2.5 text-xs font-black text-ink transition hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            {!sidebar && <span className="hidden sm:inline">新增</span>}
          </button>
        ) : isCustomBuild ? (
          <button
            type="button"
            onClick={() => setEditMode(!editMode)}
            title={editMode ? '關閉編輯模式' : '開啟編輯模式（修改技能、連招、天賦與裝備）'}
            className={cx(
              'inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-bold transition',
              editMode
                ? 'border-gas bg-gas text-ink shadow-[0_0_12px_rgba(74,222,128,0.35)]'
                : 'border-gas/50 bg-gas/12 text-gas hover:bg-gas hover:text-ink',
            )}
          >
            <Pencil className="h-3.5 w-3.5" />
            {!sidebar && <span className="hidden sm:inline">{editMode ? '編輯中' : '編輯'}</span>}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => handleDuplicate(activeBuild)}
            title="內建流派為唯讀保護；點此一鍵複製為可自由編輯的自訂流派"
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-lg border border-line bg-panel px-2 text-xs font-semibold text-mute transition hover:border-gold/60 hover:text-gold"
          >
            <CopyPlus className="h-3.5 w-3.5" />
            {!sidebar && <span className="hidden sm:inline">複製自訂</span>}
          </button>
        )}

        {open && (
          <div className="absolute left-0 top-12 z-50 w-[min(92vw,390px)] rounded-xl border border-gold/45 bg-panel p-3 shadow-2xl">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-gold">職業／流派管理</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="關閉流派切換器"
                className="rounded p-0.5 text-dim hover:text-bone"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 頂部快速建立列：＋新增自訂流派 / 複製目前流派 */}
            <div className="mb-2.5 grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setOpen(false)
                  setNewModalOpen(true)
                }}
                className="inline-flex items-center justify-center gap-1 rounded-lg bg-gold px-2 py-1.5 text-[11px] font-black text-ink hover:opacity-90"
              >
                <Plus className="h-3.5 w-3.5" />
                新增自訂流派
              </button>
              <button
                type="button"
                disabled={!activeBuild}
                onClick={() => activeBuild && handleDuplicate(activeBuild)}
                className="inline-flex items-center justify-center gap-1 rounded-lg border border-gold/50 bg-gold/12 px-2 py-1.5 text-[11px] font-bold text-gold hover:bg-gold hover:text-ink disabled:opacity-40"
              >
                <CopyPlus className="h-3.5 w-3.5" />
                複製目前並自訂
              </button>
            </div>

            {allBuilds.length === 0 ? (
              <div className="space-y-2.5 rounded-xl border border-dashed border-line bg-ink/40 p-4 text-center">
                <p className="text-xs font-bold text-bone">目前沒有任何流派</p>
                <p className="text-[11px] text-mute">你可以新建自訂流派、匯入 JSON，或一鍵還原內建攻略。</p>
                <div className="flex flex-wrap justify-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      setNewModalOpen(true)
                    }}
                    className="inline-flex items-center gap-1 rounded-lg bg-gold px-2.5 py-1 text-[11px] font-black text-ink"
                  >
                    <Plus className="h-3 w-3" />
                    新增自訂流派
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false)
                      setShareModalOpen(true)
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-ice/50 bg-ice/12 px-2.5 py-1 text-[11px] font-bold text-ice"
                  >
                    <ClipboardPaste className="h-3 w-3" />
                    貼上分享碼
                  </button>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-lg border border-gas/50 bg-gas/12 px-2.5 py-1 text-[11px] font-bold text-gas"
                  >
                    <Upload className="h-3 w-3" />
                    匯入 JSON
                  </button>
                  {deletedBuiltInBuilds.length > 0 && (
                    <button
                      type="button"
                      onClick={handleRestoreAll}
                      className="inline-flex items-center gap-1 rounded-lg border border-gold/50 bg-gold/12 px-2.5 py-1 text-[11px] font-bold text-gold"
                    >
                      <RotateCcw className="h-3 w-3" />
                      還原內建流派
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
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
                    const active = item.id === activeBuild?.id
                    const isRenaming = renamingId === item.id

                    return (
                      <li
                        key={item.id}
                        className={cx(
                          'rounded-lg border p-2 transition',
                          active ? 'border-gold bg-gold/12' : 'border-line bg-ink/50 hover:border-gold/45',
                        )}
                      >
                        {isRenaming ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault()
                              renameCustomBuild(item.id, renameDraft)
                              setRenamingId(null)
                            }}
                            className="flex items-center gap-1.5"
                          >
                            <input
                              type="text"
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              autoFocus
                              className="h-7 min-w-0 flex-1 rounded border border-gold/60 bg-panel px-2 text-xs text-bone focus:outline-none"
                            />
                            <button type="submit" className="grid h-7 w-7 place-items-center rounded bg-gold text-ink">
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setRenamingId(null)}
                              className="grid h-7 w-7 place-items-center rounded border border-line text-mute"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </form>
                        ) : (
                          <div className="flex items-start gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                selectBuild(item.id)
                                setOpen(false)
                                onOpenBuild?.(item.id)
                              }}
                              className="min-w-0 flex-1 text-left"
                            >
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: cls.color }} />
                                <span className="truncate text-xs font-bold text-bone">{item.title}</span>
                                {active && <Check className="h-3.5 w-3.5 shrink-0 text-gold" />}
                                {item.isDemo && (
                                  <span className="rounded border border-fire/50 bg-fire/15 px-1 text-[9px] font-bold text-fire">
                                    範本
                                  </span>
                                )}
                                {item.isCustom ? (
                                  <span className="rounded border border-gas/50 bg-gas/15 px-1 text-[9px] font-bold text-gas">
                                    自訂
                                  </span>
                                ) : (
                                  <span className="rounded border border-line bg-panel px-1 text-[9px] text-dim">
                                    內建唯讀
                                  </span>
                                )}
                              </div>
                              <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-mute">
                                <span>
                                  {cls.name}（{item.ascendancies.join('／')}）
                                </span>
                                <span>·</span>
                                <span className="font-mono text-gold">
                                  進度 {prog.pct}%（{prog.done}/{prog.total}）
                                </span>
                              </div>
                              <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-panel2">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{ width: `${prog.pct}%`, backgroundColor: item.theme.gold }}
                                />
                              </div>
                            </button>

                            {/* 操作鈕群：分享碼、複製、自訂改名／匯出、統一刪除（內建與自訂皆支援） */}
                            <div className="flex shrink-0 items-center gap-0.5">
                              <button
                                type="button"
                                onClick={() => handleCopyShareCode(item)}
                                title="複製單行分享碼（POE2BH:...）"
                                aria-label={`複製 ${item.shortTitle} 分享碼`}
                                className="rounded p-1 text-dim hover:bg-ice/15 hover:text-ice"
                              >
                                <Share2 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDuplicate(item)}
                                title="複製此流派並自訂"
                                className="rounded p-1 text-dim hover:bg-gold/15 hover:text-gold"
                              >
                                <CopyPlus className="h-3.5 w-3.5" />
                              </button>
                              {item.isCustom && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setRenamingId(item.id)
                                      setRenameDraft(item.title)
                                    }}
                                    title="重新命名"
                                    className="rounded p-1 text-dim hover:bg-gold/15 hover:text-gold"
                                  >
                                    <Pencil className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => handleExportBuild(item)}
                                    title="匯出分享 JSON"
                                    className="rounded p-1 text-dim hover:bg-gold/15 hover:text-gold"
                                  >
                                    <Download className="h-3.5 w-3.5" />
                                  </button>
                                </>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setOpen(false)
                                  onRequestDeleteBuild?.(item)
                                }}
                                title={item.isCustom ? '永久刪除此自訂流派' : '移除此內建流派（可於設定還原）'}
                                aria-label={item.isCustom ? `刪除自訂流派 ${item.shortTitle}` : `移除內建流派 ${item.shortTitle}`}
                                className="rounded p-1 text-dim hover:bg-fire/15 hover:text-fire"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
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
              </>
            )}

            {/* 底部：分享碼匯入／複製 ＋ JSON 匯入／匯出 */}
            <div className="mt-2.5 space-y-1.5 border-t border-line pt-2.5">
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false)
                    setShareModalOpen(true)
                  }}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-ice/50 bg-ice/12 px-2 py-1.5 text-[11px] font-bold text-ice hover:bg-ice hover:text-ink"
                >
                  <ClipboardPaste className="h-3.5 w-3.5" />
                  匯入分享碼
                </button>
                <button
                  type="button"
                  disabled={!activeBuild}
                  onClick={() => activeBuild && handleCopyShareCode(activeBuild)}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-ice/40 bg-ink px-2 py-1.5 text-[11px] font-bold text-ice hover:border-ice hover:bg-ice/15 disabled:opacity-40"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  複製目前分享碼
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-gas/50 bg-gas/12 px-2 py-1.5 text-[11px] font-bold text-gas hover:bg-gas hover:text-ink"
                >
                  <Upload className="h-3.5 w-3.5" />
                  匯入流派 JSON
                </button>
                <button
                  type="button"
                  disabled={!activeBuild}
                  onClick={() => activeBuild && handleExportBuild(activeBuild)}
                  className="inline-flex items-center justify-center gap-1 rounded-lg border border-gold/50 bg-gold/12 px-2 py-1.5 text-[11px] font-bold text-gold hover:bg-gold hover:text-ink disabled:opacity-40"
                >
                  <Download className="h-3.5 w-3.5" />
                  匯出目前 JSON
                </button>
              </div>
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

      <NewBuildModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onCreated={(createdId) => onOpenBuild?.(createdId)}
      />

      <ShareCodeModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        onImported={(importedId) => onOpenBuild?.(importedId)}
      />
    </>
  )
}
