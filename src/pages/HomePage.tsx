import { useMemo, useRef, useState } from 'react'
import type { ChangeEvent } from 'react'
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Calculator,
  Check,
  ClipboardPaste,
  ExternalLink,
  Eye,
  EyeOff,
  Flame,
  Gauge,
  Link2,
  Plus,
  RotateCcw,
  Settings2,
  Share2,
  Shield,
  Sparkles,
  Star,
  StickyNote,
  Trash2,
  Upload,
} from 'lucide-react'
import { useBuild } from '../context/BuildContext'
import { useGlobalState } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { baseClasses } from '../data/shared/classes'
import { copyText, openExternalUrl, uid } from '../lib/browser'
import { encodeBuildShareCode } from '../lib/shareCode'
import { cx } from '../lib/styles'
import type { BaseClassId, BuildGuide } from '../types/build'
import { NewBuildModal } from '../components/NewBuildModal'
import { ShareCodeModal } from '../components/ShareCodeModal'
import type { ToolsSectionId } from '../components/CommandPalette'

export type HomeWidgetId = 'resume' | 'quick-tools' | 'builds' | 'quick-links' | 'scratchpad'

export interface HomeQuickLink {
  id: string
  label: string
  url: string
  note?: string
}

export interface HomeConfig {
  tagline: string
  order: HomeWidgetId[]
  hidden: HomeWidgetId[]
  links: HomeQuickLink[]
}

const WIDGET_LABELS: Record<HomeWidgetId, string> = {
  resume: '繼續上次進度',
  'quick-tools': '實戰工具快捷入口',
  builds: '流派庫卡片牆',
  'quick-links': '常用網站捷徑',
  scratchpad: '首頁快速便利貼',
}

export const DEFAULT_HOME_CONFIG: HomeConfig = {
  tagline: 'Path of Exile 2 1.0 · 個人離線拓荒與流派工作台',
  order: ['resume', 'quick-tools', 'builds', 'quick-links', 'scratchpad'],
  hidden: [],
  links: [
    { id: 'ql-trade-global', label: '國際服官方市集', url: 'https://www.pathofexile.com/trade2/search/poe2/Standard', note: 'GGG Trade2' },
    { id: 'ql-trade-tw', label: '台服官方市集', url: 'https://pathofexile.tw/trade2/search/poe2/Standard', note: '熱酷繁中市集' },
    { id: 'ql-poe2db', label: 'PoE2DB 編年史', url: 'https://poe2db.tw/tw/', note: '寶石／天賦／詞綴查詢' },
  ],
}

interface HomePageProps {
  onOpenBuild: (buildId: string) => void
  onOpenTool: (tool: ToolsSectionId) => void
  onRequestDeleteBuild: (target: BuildGuide) => void
}

export function HomePage({ onOpenBuild, onOpenTool, onRequestDeleteBuild }: HomePageProps) {
  const { activeBuild, allBuilds, deletedBuiltInBuilds, importCustomBuild, restoreAllBuiltInBuilds, getBuildProgress } = useBuild()
  const { pushToast } = useToast()
  const [storedConfig, setStoredConfig] = useGlobalState<HomeConfig>('homeConfig', DEFAULT_HOME_CONFIG)
  const [pinnedIds, setPinnedIds] = useGlobalState<string[]>('pinnedBuildIds', [])
  const [scratchpad, setScratchpad] = useGlobalState<string>('homeScratchpad', '')

  const [customizing, setCustomizing] = useState(false)
  const [newModalOpen, setNewModalOpen] = useState(false)
  const [shareModalOpen, setShareModalOpen] = useState(false)
  const [classFilter, setClassFilter] = useState<'ALL' | BaseClassId>('ALL')
  const [pinnedOnly, setPinnedOnly] = useState(false)
  const [newLinkLabel, setNewLinkLabel] = useState('')
  const [newLinkUrl, setNewLinkUrl] = useState('')
  const fileRef = useRef<HTMLInputElement | null>(null)

  // 向後相容補齊缺失欄位
  const config: HomeConfig = useMemo(() => {
    const raw = storedConfig && typeof storedConfig === 'object' ? storedConfig : DEFAULT_HOME_CONFIG
    const validOrder = Array.isArray(raw.order)
      ? [
          ...raw.order.filter((id): id is HomeWidgetId => id in WIDGET_LABELS),
          ...DEFAULT_HOME_CONFIG.order.filter((id) => !raw.order.includes(id)),
        ]
      : DEFAULT_HOME_CONFIG.order
    return {
      tagline: typeof raw.tagline === 'string' ? raw.tagline : DEFAULT_HOME_CONFIG.tagline,
      order: validOrder,
      hidden: Array.isArray(raw.hidden) ? raw.hidden : [],
      links: Array.isArray(raw.links) ? raw.links : DEFAULT_HOME_CONFIG.links,
    }
  }, [storedConfig])

  const pinnedSet = useMemo(() => new Set(Array.isArray(pinnedIds) ? pinnedIds : []), [pinnedIds])

  const updateConfig = (fn: (cur: HomeConfig) => HomeConfig) => {
    setStoredConfig(fn(config))
  }

  const toggleWidgetHidden = (id: HomeWidgetId) => {
    updateConfig((c) => ({
      ...c,
      hidden: c.hidden.includes(id) ? c.hidden.filter((x) => x !== id) : [...c.hidden, id],
    }))
  }

  const moveWidget = (id: HomeWidgetId, dir: -1 | 1) => {
    updateConfig((c) => {
      const idx = c.order.indexOf(id)
      const nextIdx = idx + dir
      if (idx < 0 || nextIdx < 0 || nextIdx >= c.order.length) return c
      const next = [...c.order]
      ;[next[idx], next[nextIdx]] = [next[nextIdx], next[idx]]
      return { ...c, order: next }
    })
  }

  const togglePinBuild = (id: string) => {
    setPinnedIds((prev) => {
      const list = Array.isArray(prev) ? prev : []
      return list.includes(id) ? list.filter((x) => x !== id) : [...list, id]
    })
  }

  const handleImportBuild = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      const res = importCustomBuild(parsed)
      if (!res.ok) {
        pushToast(res.error, 'warn')
        return
      }
      pushToast(`已匯入「${res.build.shortTitle}」`, 'ok')
      onOpenBuild(res.build.id)
    } catch {
      pushToast('JSON 檔案格式錯誤，無法匯入。', 'warn')
    }
  }

  const handleAddLink = (e: React.FormEvent) => {
    e.preventDefault()
    const label = newLinkLabel.trim()
    let url = newLinkUrl.trim()
    if (!label || !url) return
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`
    updateConfig((c) => ({
      ...c,
      links: [...c.links, { id: `ql-${uid()}`, label, url }],
    }))
    setNewLinkLabel('')
    setNewLinkUrl('')
    pushToast(`已新增捷徑「${label}」`, 'ok')
  }

  const presentClasses = useMemo(() => {
    const ids = [...new Set(allBuilds.map((b) => b.baseClass))]
    return ids.map((id) => baseClasses[id]).filter(Boolean)
  }, [allBuilds])

  const visibleBuilds = useMemo(() => {
    const list = allBuilds.filter((b) => {
      if (classFilter !== 'ALL' && b.baseClass !== classFilter) return false
      if (pinnedOnly && !pinnedSet.has(b.id)) return false
      return true
    })
    // 釘選流派自動排前
    return [...list].sort((a, b) => Number(pinnedSet.has(b.id)) - Number(pinnedSet.has(a.id)))
  }, [allBuilds, classFilter, pinnedOnly, pinnedSet])

  const resumeProgress = activeBuild ? getBuildProgress(activeBuild) : null
  const resumeClass = activeBuild ? (baseClasses[activeBuild.baseClass] ?? baseClasses.mercenary) : null

  const handleRestoreAllBuiltIn = () => {
    const count = restoreAllBuiltInBuilds()
    if (count > 0) {
      pushToast(`已還原全部 ${count} 個內建流派！`, 'ok')
    }
  }

  const handleCopyShareCode = async (target: BuildGuide) => {
    try {
      const code = await encodeBuildShareCode(target)
      const ok = await copyText(code)
      if (ok) {
        pushToast(`已複製「${target.shortTitle}」分享碼（POE2BH:...，共 ${code.length} 字元）`, 'ok')
      } else {
        pushToast('無法寫入剪貼簿，請改用匯出 JSON 檔案。', 'warn')
      }
    } catch {
      pushToast('產生分享碼失敗，請重試。', 'warn')
    }
  }

  const visibleWidgets = config.order.filter((id) => !config.hidden.includes(id))

  const spanClassFor = (id: HomeWidgetId): string => {
    if (id === 'resume') return 'lg:col-span-7'
    if (id === 'quick-tools') return 'lg:col-span-5'
    if (id === 'builds') return 'lg:col-span-12'
    return 'lg:col-span-6'
  }

  return (
    <div className="space-y-4">
      {/* 頂部首頁標語 ＋ 自訂首頁開關 */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="font-display text-lg font-black tracking-wide text-bone sm:text-xl">PoE2 Build Hub</h1>
            <span className="rounded border border-gold/40 bg-gold/12 px-1.5 py-0.5 font-mono text-[10px] font-bold text-gold">
              HOME HUB
            </span>
          </div>
          {customizing ? (
            <input
              type="text"
              value={config.tagline}
              onChange={(e) => updateConfig((c) => ({ ...c, tagline: e.target.value }))}
              placeholder="輸入個人賽季目標或首頁標語…"
              className="mt-1 h-7 w-full max-w-md rounded-md border border-gold/50 bg-panel px-2 text-xs text-bone focus:outline-none"
            />
          ) : (
            <p className="mt-0.5 text-xs text-mute">{config.tagline}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setCustomizing((v) => !v)}
          className={cx(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition',
            customizing
              ? 'border-gold bg-gold text-ink'
              : 'border-line bg-panel text-mute hover:border-gold/50 hover:text-bone',
          )}
        >
          {customizing ? <Check className="h-3.5 w-3.5" /> : <Settings2 className="h-3.5 w-3.5" />}
          <span>{customizing ? '完成自訂' : '自訂首頁'}</span>
        </button>
      </div>

      {/* 自訂首頁模組控制列（排序、開關、重設） */}
      {customizing && (
        <div className="space-y-2.5 rounded-xl border border-gold/40 bg-panel p-3.5 shadow-[var(--ui-card-shadow)]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-gold">首頁模組顯示與順序（變更自動存檔）</span>
            <button
              type="button"
              onClick={() => {
                setStoredConfig(DEFAULT_HOME_CONFIG)
                pushToast('已重設為預設首頁版面', 'info')
              }}
              className="inline-flex items-center gap-1 rounded-md border border-line bg-ink px-2 py-1 text-[11px] font-semibold text-mute hover:border-gold/50 hover:text-gold"
            >
              <RotateCcw className="h-3 w-3" />
              重設預設版面
            </button>
          </div>
          <div className="grid gap-1.5 sm:grid-cols-2 lg:grid-cols-5">
            {config.order.map((wid, idx) => {
              const hidden = config.hidden.includes(wid)
              return (
                <div
                  key={wid}
                  className={cx(
                    'flex items-center justify-between gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs',
                    hidden ? 'border-line bg-ink/40 text-dim' : 'border-gold/35 bg-ink/80 text-bone',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleWidgetHidden(wid)}
                    className="flex min-w-0 flex-1 items-center gap-1.5 text-left font-semibold"
                  >
                    {hidden ? <EyeOff className="h-3.5 w-3.5 shrink-0 text-dim" /> : <Eye className="h-3.5 w-3.5 shrink-0 text-gas" />}
                    <span className="truncate">{WIDGET_LABELS[wid]}</span>
                  </button>
                  <div className="flex shrink-0 items-center gap-0.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveWidget(wid, -1)}
                      className="rounded p-0.5 text-dim hover:text-gold disabled:opacity-25"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === config.order.length - 1}
                      onClick={() => moveWidget(wid, 1)}
                      className="rounded p-0.5 text-dim hover:text-gold disabled:opacity-25"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* 12 欄響應式首頁儀表板網格 */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-12">
        {visibleWidgets.map((wid) => {
          if (wid === 'resume') {
            return (
              <section
                key={wid}
                className={cx(
                  'theme-surface flex flex-col justify-between rounded-xl border border-gold/35 bg-panel p-4 shadow-[var(--ui-card-shadow)]',
                  spanClassFor(wid),
                )}
              >
                {activeBuild && resumeClass && resumeProgress ? (
                  <>
                    <div>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold">
                          <Sparkles className="h-3.5 w-3.5" />
                          繼續上次進度
                        </span>
                        <span className="rounded border border-ice/40 bg-ice/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-ice">
                          PoE2 {activeBuild.version}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: resumeClass.color }} />
                        <h2 className="truncate text-base font-black text-bone sm:text-lg">{activeBuild.title}</h2>
                      </div>
                      <p className="mt-1 text-xs text-mute">
                        {resumeClass.name}（{activeBuild.ascendancies.join('／')}）· {activeBuild.playstyle}
                      </p>
                    </div>

                    <div className="mt-4 space-y-2.5">
                      <div>
                        <div className="mb-1 flex items-center justify-between text-[11px]">
                          <span className="text-mute">拓荒進度</span>
                          <span className="font-mono font-bold tabular-nums text-gold">
                            {resumeProgress.pct}%（{resumeProgress.done}/{resumeProgress.total}）
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-panel2">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${resumeProgress.pct}%`, backgroundColor: resumeClass.color }}
                          />
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenBuild(activeBuild.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-4 py-2 text-xs font-black text-ink transition hover:opacity-90"
                        >
                          <span>繼續攻略</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex h-full flex-col justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold">
                        <Sparkles className="h-3.5 w-3.5" />
                        開始你的流派攻略
                      </span>
                      <h2 className="mt-1.5 text-base font-black text-bone">目前流派庫為空</h2>
                      <p className="mt-1 text-xs text-mute">
                        建立個人專屬自訂流派、匯入社群 JSON，或還原內建流派；右側獨立實戰工具箱免流派也可直接使用。
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setNewModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3 py-1.5 text-xs font-black text-ink transition hover:opacity-90"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        新增自訂流派
                      </button>
                      <button
                        type="button"
                        onClick={() => setShareModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-ice/50 bg-ice/12 px-3 py-1.5 text-xs font-bold text-ice hover:bg-ice hover:text-ink"
                      >
                        <ClipboardPaste className="h-3.5 w-3.5" />
                        貼上分享碼
                      </button>
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-ink px-3 py-1.5 text-xs font-semibold text-bone hover:border-gold/50 hover:text-gold"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        匯入 JSON
                      </button>
                      {deletedBuiltInBuilds.length > 0 && (
                        <button
                          type="button"
                          onClick={handleRestoreAllBuiltIn}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gold/50 bg-gold/12 px-3 py-1.5 text-xs font-bold text-gold hover:bg-gold hover:text-ink"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          還原內建流派
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </section>
            )
          }

          if (wid === 'quick-tools') {
            return (
              <section
                key={wid}
                className={cx(
                  'theme-surface flex flex-col justify-between rounded-xl border border-line bg-panel p-4 shadow-[var(--ui-card-shadow)]',
                  spanClassFor(wid),
                )}
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-bone">
                    <Calculator className="h-3.5 w-3.5 text-gold" />
                    實戰工具快捷入口
                  </span>
                  <span className="text-[10px] text-dim">免選流派直開</span>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
                  {[
                    { id: 'dps' as const, label: '武器 DPS', sub: '左右對比 / Ctrl+V', icon: Gauge, color: 'text-fire' },
                    { id: 'spirit' as const, label: '精魂配額', sub: '光環與輔助保留', icon: Flame, color: 'text-gold' },
                    { id: 'resist' as const, label: '抗性符文', sub: '三抗與混抗缺口', icon: Shield, color: 'text-ice' },
                  ].map((t) => {
                    const Icon = t.icon
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => onOpenTool(t.id)}
                        className="flex flex-col items-start gap-1 rounded-xl border border-line bg-ink/60 p-3 text-left transition hover:border-gold/50 hover:bg-panel2"
                      >
                        <Icon className={cx('h-4 w-4', t.color)} />
                        <span className="text-xs font-bold text-bone">{t.label}</span>
                        <span className="text-[10px] text-mute">{t.sub}</span>
                      </button>
                    )
                  })}
                </div>
              </section>
            )
          }

          if (wid === 'builds') {
            return (
              <section
                key={wid}
                className={cx(
                  'theme-surface rounded-xl border border-line bg-panel p-4 shadow-[var(--ui-card-shadow)]',
                  spanClassFor(wid),
                )}
              >
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-sm font-black text-bone">流派庫</span>
                    <span className="rounded bg-ink px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-mute">
                      {visibleBuilds.length}/{allBuilds.length}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPinnedOnly((v) => !v)}
                      className={cx(
                        'ml-1 inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold transition',
                        pinnedOnly ? 'border-gold bg-gold/18 text-gold' : 'border-line bg-ink text-mute hover:text-bone',
                      )}
                    >
                      <Star className={cx('h-3 w-3', pinnedOnly && 'fill-current')} />
                      僅看釘選
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setNewModalOpen(true)}
                      className="inline-flex items-center gap-1 rounded-lg bg-gold px-2.5 py-1 text-xs font-black text-ink hover:opacity-90"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      新增流派
                    </button>
                    <button
                      type="button"
                      onClick={() => setShareModalOpen(true)}
                      className="inline-flex items-center gap-1 rounded-lg border border-ice/45 bg-ice/10 px-2.5 py-1 text-xs font-bold text-ice hover:bg-ice hover:text-ink"
                    >
                      <ClipboardPaste className="h-3.5 w-3.5" />
                      貼上分享碼
                    </button>
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      className="inline-flex items-center gap-1 rounded-lg border border-line bg-ink px-2.5 py-1 text-xs font-semibold text-mute hover:border-gold/50 hover:text-bone"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      匯入 JSON
                    </button>
                    <input ref={fileRef} type="file" accept="application/json,.json" onChange={handleImportBuild} className="hidden" />
                  </div>
                </div>

                {/* 職業篩選列（有流派時才顯示） */}
                {allBuilds.length > 0 && (
                  <div className="mb-3 flex flex-wrap gap-1">
                    <button
                      type="button"
                      onClick={() => setClassFilter('ALL')}
                      className={cx(
                        'rounded-full border px-2.5 py-0.5 text-[11px] font-bold transition',
                        classFilter === 'ALL' ? 'border-gold bg-gold text-ink' : 'border-line bg-ink text-mute hover:text-bone',
                      )}
                    >
                      全部職業
                    </button>
                    {presentClasses.map((cls) => (
                      <button
                        key={cls.id}
                        type="button"
                        onClick={() => setClassFilter(cls.id)}
                        className={cx(
                          'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition',
                          classFilter === cls.id
                            ? 'border-gold bg-gold/18 text-gold'
                            : 'border-line bg-ink text-mute hover:text-bone',
                        )}
                      >
                        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cls.color }} />
                        {cls.name}
                      </button>
                    ))}
                  </div>
                )}

                {/* 2～3 欄流派卡片牆 / 0 流派友善空狀態 */}
                {allBuilds.length === 0 ? (
                  <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-gold/35 bg-ink/40 px-4 py-10 text-center">
                    <div className="space-y-1">
                      <p className="text-sm font-black text-bone">尚未建立任何流派攻略</p>
                      <p className="text-xs text-mute">
                        你可以立即新增自訂流派、匯入 JSON 分享檔，或一鍵還原先前移除的內建攻略。
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => setNewModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3.5 py-2 text-xs font-black text-ink transition hover:opacity-90"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        ＋ 新增自訂流派
                      </button>
                      <button
                        type="button"
                        onClick={() => setShareModalOpen(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-ice/55 bg-ice/12 px-3.5 py-2 text-xs font-bold text-ice transition hover:bg-ice hover:text-ink"
                      >
                        <ClipboardPaste className="h-3.5 w-3.5" />
                        貼上分享碼
                      </button>
                      <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gas/55 bg-gas/12 px-3.5 py-2 text-xs font-bold text-gas transition hover:bg-gas hover:text-ink"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        匯入 JSON
                      </button>
                      {deletedBuiltInBuilds.length > 0 && (
                        <button
                          type="button"
                          onClick={handleRestoreAllBuiltIn}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-gold/55 bg-gold/15 px-3.5 py-2 text-xs font-bold text-gold transition hover:bg-gold hover:text-ink"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          還原內建流派（{deletedBuiltInBuilds.length}）
                        </button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-3">
                    {visibleBuilds.map((item) => {
                      const cls = baseClasses[item.baseClass] ?? baseClasses.mercenary
                      const prog = getBuildProgress(item)
                      const pinned = pinnedSet.has(item.id)
                      return (
                        <div
                          key={item.id}
                          className="group relative flex overflow-hidden rounded-xl border border-line bg-ink/60 transition hover:border-gold/55 hover:bg-panel2/60"
                        >
                          <div className="w-1 shrink-0" style={{ backgroundColor: cls.color }} />
                          <div className="flex min-w-0 flex-1 flex-col justify-between p-3">
                            <div>
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => onOpenBuild(item.id)}
                                  className="min-w-0 flex-1 text-left"
                                >
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="truncate text-xs font-black text-bone group-hover:text-gold sm:text-sm">
                                      {item.title}
                                    </span>
                                  </div>
                                  <div className="mt-1 flex flex-wrap items-center gap-1 text-[10px] text-mute">
                                    <span>{cls.name}</span>
                                    <span>·</span>
                                    <span className="rounded bg-panel px-1 py-px font-mono text-[9px] text-ice">
                                      PoE2 {item.version}
                                    </span>
                                    {item.isCustom && (
                                      <span className="rounded border border-gas/45 bg-gas/12 px-1 py-px text-[9px] font-bold text-gas">
                                        自訂
                                      </span>
                                    )}
                                    {item.isDemo && (
                                      <span className="rounded border border-fire/45 bg-fire/12 px-1 py-px text-[9px] font-bold text-fire">
                                        示範
                                      </span>
                                    )}
                                  </div>
                                </button>
                                <div className="flex shrink-0 items-center gap-0.5">
                                  <button
                                    type="button"
                                    onClick={() => handleCopyShareCode(item)}
                                    title="複製單行分享碼（POE2BH:...）"
                                    aria-label={`複製 ${item.shortTitle} 分享碼`}
                                    className="rounded p-1 text-dim transition hover:bg-ice/15 hover:text-ice"
                                  >
                                    <Share2 className="h-3.5 w-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => togglePinBuild(item.id)}
                                    title={pinned ? '取消釘選' : '釘選流派'}
                                    aria-label={pinned ? `取消釘選 ${item.shortTitle}` : `釘選 ${item.shortTitle}`}
                                    className={cx(
                                      'rounded p-1 transition',
                                      pinned ? 'text-gold' : 'text-dim hover:text-gold',
                                    )}
                                  >
                                    <Star className={cx('h-3.5 w-3.5', pinned && 'fill-current')} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onRequestDeleteBuild(item)}
                                    title={item.isCustom ? '永久刪除此自訂流派' : '移除此內建流派（可於設定還原）'}
                                    aria-label={item.isCustom ? `刪除自訂流派 ${item.shortTitle}` : `移除內建流派 ${item.shortTitle}`}
                                    className="rounded p-1 text-dim transition hover:bg-fire/15 hover:text-fire"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => onOpenBuild(item.id)}
                              className="mt-3 w-full text-left"
                            >
                              <div className="mb-1 flex items-center justify-between text-[10px]">
                                <span className="truncate text-dim">{item.ascendancies.join('／')}</span>
                                <span className="font-mono font-bold tabular-nums text-gold">{prog.pct}%</span>
                              </div>
                              <div className="h-1.5 w-full overflow-hidden rounded-full bg-panel2">
                                <div
                                  className="h-full rounded-full transition-all"
                                  style={{ width: `${prog.pct}%`, backgroundColor: cls.color }}
                                />
                              </div>
                            </button>
                          </div>
                        </div>
                      )
                    })}
                    {visibleBuilds.length === 0 && (
                      <div className="col-span-full flex flex-col items-center gap-2 rounded-xl border border-dashed border-line py-8 text-center text-xs text-dim">
                        <span>沒有符合篩選條件的流派。</span>
                        <button
                          type="button"
                          onClick={() => {
                            setClassFilter('ALL')
                            setPinnedOnly(false)
                          }}
                          className="rounded-md border border-line bg-ink px-2.5 py-1 text-[11px] font-semibold text-gold hover:border-gold/50"
                        >
                          顯示全部流派
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )
          }

          if (wid === 'quick-links') {
            return (
              <section
                key={wid}
                className={cx(
                  'theme-surface rounded-xl border border-line bg-panel p-4 shadow-[var(--ui-card-shadow)]',
                  spanClassFor(wid),
                )}
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-bone">
                    <Link2 className="h-3.5 w-3.5 text-ice" />
                    常用網站捷徑
                  </span>
                  <span className="text-[10px] text-dim">以系統預設瀏覽器開啟</span>
                </div>

                <div className="space-y-1.5">
                  {config.links.map((lk) => (
                    <div
                      key={lk.id}
                      className="flex items-center justify-between gap-2 rounded-lg border border-line bg-ink/60 px-3 py-2 text-xs transition hover:border-gold/45"
                    >
                      <button
                        type="button"
                        onClick={() => openExternalUrl(lk.url)}
                        className="flex min-w-0 flex-1 items-center justify-between gap-2 text-left"
                      >
                        <div className="min-w-0">
                          <div className="truncate font-bold text-bone">{lk.label}</div>
                          <div className="truncate font-mono text-[10px] text-dim">{lk.note || lk.url}</div>
                        </div>
                        <ExternalLink className="h-3.5 w-3.5 shrink-0 text-mute" />
                      </button>
                      {customizing && (
                        <button
                          type="button"
                          onClick={() =>
                            updateConfig((c) => ({ ...c, links: c.links.filter((x) => x.id !== lk.id) }))
                          }
                          title="刪除捷徑"
                          className="rounded p-1 text-dim hover:text-fire"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {customizing && (
                  <form onSubmit={handleAddLink} className="mt-2.5 grid grid-cols-1 gap-1.5 border-t border-line pt-2.5 sm:grid-cols-[120px_1fr_auto]">
                    <input
                      type="text"
                      value={newLinkLabel}
                      onChange={(e) => setNewLinkLabel(e.target.value)}
                      placeholder="名稱（例：Maxroll）"
                      className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
                    />
                    <input
                      type="text"
                      value={newLinkUrl}
                      onChange={(e) => setNewLinkUrl(e.target.value)}
                      placeholder="https://..."
                      className="h-7 rounded border border-line bg-ink px-2 font-mono text-xs text-bone focus:border-gold/60 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-1 rounded bg-gold px-2.5 py-1 text-xs font-bold text-ink"
                    >
                      <Plus className="h-3 w-3" />
                      新增
                    </button>
                  </form>
                )}
              </section>
            )
          }

          return (
            <section
              key={wid}
              className={cx(
                'theme-surface flex flex-col rounded-xl border border-line bg-panel p-4 shadow-[var(--ui-card-shadow)]',
                spanClassFor(wid),
              )}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-bone">
                  <StickyNote className="h-3.5 w-3.5 text-gold" />
                  首頁快速便利貼
                </span>
                <span className="text-[10px] text-dim">自動存檔於本機</span>
              </div>
              <textarea
                rows={5}
                value={scratchpad}
                onChange={(e) => setScratchpad(e.target.value)}
                placeholder="記錄下次開遊戲要買的裝備、抗性缺口、試煉遺物或市集追蹤目標…"
                className="min-h-[120px] flex-1 resize-y rounded-lg border border-line bg-ink/70 p-2.5 text-xs leading-relaxed text-bone placeholder:text-dim focus:border-gold/50 focus:outline-none"
              />
            </section>
          )
        })}
      </div>

      <NewBuildModal
        open={newModalOpen}
        onClose={() => setNewModalOpen(false)}
        onCreated={(createdId) => onOpenBuild(createdId)}
      />

      <ShareCodeModal
        open={shareModalOpen}
        onClose={() => setShareModalOpen(false)}
        onImported={(importedId) => onOpenBuild(importedId)}
      />
    </div>
  )
}
