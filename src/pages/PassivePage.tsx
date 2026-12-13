import { useCallback, useMemo, useState } from 'react'
import {
  Check,
  Compass,
  CopyPlus,
  Crown,
  ExternalLink,
  Link2,
  LocateFixed,
  MapPin,
  Minus,
  Paintbrush,
  Pencil,
  Plus,
  RotateCcw,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Undo2,
  X,
} from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { useGlobalState } from '../context/StoreContext'
import { useToast } from '../context/ToastContext'
import { interpolateAttributes, interpolatePoints } from '../data/shared/siteConfig'
import type { AscendancyTreeBranch, AttributeEstimate, PassiveStage, TreeLink, WeaponSetId } from '../types/build'
import { AscendancySvgTree, levelToAscPoints } from '../components/passive/AscendancySvgTree'
import { InteractiveSvgTree } from '../components/passive/InteractiveSvgTree'
import type { TreeLangMode, TreeStatsSnapshot, WeaponSetFilter } from '../components/passive/InteractiveSvgTree'
import { CustomImageTree } from '../components/passive/CustomImageTree'
import { EditModeBanner } from '../components/EditModeBanner'
import { Badge, Card } from '../components/ui/Card'
import { ConfirmButton } from '../components/ui/ConfirmButton'
import { HL, Rich } from '../components/ui/Highlight'
import { openExternalUrl, uid } from '../lib/browser'
import { accentStyles, cx } from '../lib/styles'

type TreeViewMode = 'svg' | 'ascendancy' | 'custom'

export function PassivePage() {
  const { build, isCustomBuild, duplicateBuild } = useBuild()
  const { pushToast } = useToast()
  const tree = build.passiveTree
  const ascBranches = tree.ascendancyTrees ?? []
  const defaultBranchId = ascBranches.find((b) => b.recommended)?.id ?? ascBranches[0]?.id ?? ''

  const [storedLevel, setStoredLevel] = useBuildState<number>('passive-level', 30)
  const [storedViewMode, setViewMode] = useBuildState<string>('passive-view-mode', 'svg')
  const [selectedBranchId, setSelectedBranchId] = useBuildState<string>('asc-branch-id', defaultBranchId)
  const [ascAllocatedMap] = useBuildState<Record<string, string[]>>('asc-allocated-ids', {})
  const [weaponFilter, setWeaponFilter] = useBuildState<WeaponSetFilter>('weapon-set-filter', 'all')
  const [treeLang, setTreeLang] = useGlobalState<TreeLangMode>('passiveTreeLang', 'both')
  const [manualAscPoints, setManualAscPoints] = useState<number | null>(null)
  const [toolsDrawerOpen, setToolsDrawerOpen] = useState(false)
  const [activeBrush, setActiveBrush] = useState<WeaponSetId>('shared')
  const [customizeMode, setCustomizeMode] = useState(false)
  const [actionSignal, setActionSignal] = useState<{ type: 'undo' | 'clear' | 'focus-start'; nonce: number } | null>(null)
  const [treeStats, setTreeStats] = useState<TreeStatsSnapshot>({
    allocatedCount: 0,
    sharedCount: 0,
    set1Count: 0,
    set2Count: 0,
    canUndo: false,
  })

  const effectiveCustomizeMode = isCustomBuild && customizeMode

  const sendAction = useCallback((type: 'undo' | 'clear' | 'focus-start') => {
    setActionSignal({ type, nonce: Date.now() + Math.random() })
  }, [])

  const viewMode: TreeViewMode =
    storedViewMode === 'custom' ? 'custom' : storedViewMode === 'ascendancy' ? 'ascendancy' : 'svg'

  const level = Math.max(1, Math.min(85, Math.round(Number(storedLevel) || 1)))
  const setLevel = (next: number) => {
    setStoredLevel(Math.max(1, Math.min(85, Math.round(next))))
    setManualAscPoints(null)
  }

  const estPoints = useMemo(() => interpolatePoints(level, tree.pointAnchors), [level, tree.pointAnchors])
  const estAttrs = useMemo(() => interpolateAttributes(level, tree.attributeAnchors), [level, tree.attributeAnchors])
  const ascPoints = manualAscPoints !== null ? manualAscPoints : levelToAscPoints(level)

  const activeBranch = useMemo<AscendancyTreeBranch | undefined>(
    () => ascBranches.find((b) => b.id === selectedBranchId) ?? ascBranches.find((b) => b.recommended) ?? ascBranches[0],
    [ascBranches, selectedBranchId],
  )
  const customAscAlloc = activeBranch?.id ? ascAllocatedMap[activeBranch.id] : undefined
  const displayedAscPoints = Array.isArray(customAscAlloc) ? customAscAlloc.length : ascPoints

  const activeStage = useMemo<PassiveStage>(() => {
    const matchedQuick = tree.quickLevels.find((q) => level <= q.level) ?? tree.quickLevels[tree.quickLevels.length - 1]
    if (matchedQuick) {
      const found = tree.stages.find((s) => s.id === matchedQuick.stageId)
      if (found) return found
    }
    return tree.stages[0]
  }, [level, tree.quickLevels, tree.stages])

  const hasWeaponSets = useMemo(
    () =>
      treeStats.set1Count > 0 ||
      treeStats.set2Count > 0 ||
      tree.nodes.some((n) => n.weaponSet === 'set1' || n.weaponSet === 'set2'),
    [tree.nodes, treeStats.set1Count, treeStats.set2Count],
  )

  const pct = ((level - 1) / (85 - 1)) * 100
  const stageAccent = activeStage?.accent ?? 'gold'

  return (
    <div id="interactive-tree" className="space-y-3">
      <EditModeBanner hint="預設即為純點擊自動尋路配點模式；如需拖曳微調或吸附新增節點，請於右側開啟「自訂節點／吸附微調模式」" />
      {/* 雙行整合控制列（第 1 行：等級滑桿＋5 階段快選；第 2 行：主天賦／昇華／圖釘 ＋ 武器組濾鏡 ＋ ⚙️校準／書籤） */}
      <div className="space-y-2 rounded-xl border border-gold/30 bg-panel p-2.5 sm:p-3">
        {/* 第 1 行：角色等級滑桿 ＋ 預估點數 ＋ 快選 */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md border border-gold/50 bg-gold/15 px-2 py-0.5 font-mono text-sm font-black text-gold">
            Lv.{level}
          </span>
          <span className="font-mono text-[11px] text-mute">約 {estPoints} 點</span>

          <div className="flex min-w-[140px] flex-1 items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLevel(level - 1)}
              disabled={level <= 1}
              aria-label="降低 1 級"
              className="grid h-6 w-6 shrink-0 place-items-center rounded border border-line bg-ink text-mute hover:text-gold disabled:opacity-35"
            >
              <Minus className="h-3 w-3" />
            </button>
            <input
              type="range"
              min={1}
              max={85}
              step={1}
              value={level}
              onChange={(e) => setLevel(Number(e.target.value))}
              aria-label="角色等級滑桿（Lv 1 至 Lv 85）"
              className="poe-slider w-full"
              style={{
                background: `linear-gradient(to right, ${build.theme.gold} 0%, ${build.theme[stageAccent]} ${pct}%, #262b36 ${pct}%, #262b36 100%)`,
              }}
            />
            <button
              type="button"
              onClick={() => setLevel(level + 1)}
              disabled={level >= 85}
              aria-label="提高 1 級"
              className="grid h-6 w-6 shrink-0 place-items-center rounded border border-line bg-ink text-mute hover:text-gold disabled:opacity-35"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="flex flex-wrap gap-1">
            {tree.quickLevels.map((preset) => {
              const isMatch = preset.level === 80 ? level >= 80 : level === preset.level
              return (
                <button
                  key={preset.level}
                  type="button"
                  onClick={() => setLevel(preset.level)}
                  className={cx(
                    'rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold transition',
                    isMatch
                      ? 'border-gold bg-gold text-ink'
                      : 'border-line bg-ink text-mute hover:border-gold/50 hover:text-bone',
                  )}
                >
                  {preset.level === 80 ? '80+' : preset.level}
                </button>
              )
            })}
          </div>
        </div>

        {/* 第 2 行：主天賦／昇華／圖釘 切換 ＋ 武器組濾鏡 ＋ ⚙️ 校準／書籤 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/70 pt-2">
          <div role="tablist" aria-label="天賦視圖切換" className="inline-flex rounded-full border border-line bg-ink p-0.5 text-[11px]">
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'svg'}
              onClick={() => setViewMode('svg')}
              className={cx(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold transition',
                viewMode === 'svg' ? 'bg-gold text-ink' : 'text-mute hover:text-bone',
              )}
            >
              <Compass className="h-3 w-3" /> 主天賦
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'ascendancy'}
              onClick={() => setViewMode('ascendancy')}
              className={cx(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold transition',
                viewMode === 'ascendancy' ? 'bg-fire text-ink' : 'text-mute hover:text-bone',
              )}
            >
              <Crown className="h-3 w-3" /> 昇華 {displayedAscPoints}/8
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'custom'}
              onClick={() => setViewMode('custom')}
              className={cx(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold transition',
                viewMode === 'custom' ? 'bg-gas text-ink' : 'text-mute hover:text-bone',
              )}
            >
              <MapPin className="h-3 w-3" /> 圖釘
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {viewMode !== 'custom' && (
              <div role="group" aria-label="天賦名稱語言" className="inline-flex rounded-full border border-line bg-ink p-0.5 text-[10px]">
                {(
                  [
                    { id: 'both', label: '中英' },
                    { id: 'zh', label: '繁中' },
                    { id: 'en', label: 'EN' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTreeLang(opt.id)}
                    className={cx(
                      'rounded-full px-2 py-0.5 font-bold transition',
                      treeLang === opt.id ? 'bg-gold text-ink' : 'text-mute hover:text-bone',
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {viewMode === 'svg' && hasWeaponSets && (
              <div role="group" aria-label="雙武器組濾鏡" className="inline-flex rounded-full border border-line bg-ink p-0.5 text-[10px]">
                {(
                  [
                    { id: 'all', label: '全', cls: 'bg-gold text-ink' },
                    { id: 'set1', label: 'Set I', cls: 'bg-[#f87171] text-ink' },
                    { id: 'set2', label: 'Set II', cls: 'bg-[#4ade80] text-ink' },
                  ] as const
                ).map((w) => (
                  <button
                    key={w.id}
                    type="button"
                    onClick={() => setWeaponFilter(w.id)}
                    className={cx(
                      'rounded-full px-2 py-0.5 font-bold transition',
                      weaponFilter === w.id ? w.cls : 'text-mute hover:text-bone',
                    )}
                  >
                    {w.label}
                  </button>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => setToolsDrawerOpen((v) => !v)}
              aria-expanded={toolsDrawerOpen}
              className={cx(
                'inline-flex h-7 items-center gap-1 rounded-full border px-2.5 text-[11px] font-bold transition',
                toolsDrawerOpen
                  ? 'border-fire bg-fire/20 text-fire'
                  : 'border-line bg-ink text-mute hover:border-gold/50 hover:text-gold',
              )}
            >
              <Settings className="h-3 w-3" />
              校準／書籤
            </button>
          </div>
        </div>
      </div>

      {/* 寬螢幕左右分割工作區（左 70% 大尺寸互動星盤畫布，右 30% 控制面板、屬性與階段重點） */}
      <div className="grid grid-cols-1 gap-3.5 lg:grid-cols-[minmax(0,70fr)_minmax(280px,30fr)] lg:items-start">
        <div className="min-w-0">
          {viewMode === 'svg' ? (
            <InteractiveSvgTree
              level={level}
              onJumpLevel={setLevel}
              weaponFilter={weaponFilter}
              activeBrush={activeBrush}
              customizeMode={effectiveCustomizeMode}
              showAdvancedTools={toolsDrawerOpen}
              lang={treeLang}
              actionSignal={actionSignal}
              onStatsChange={setTreeStats}
            />
          ) : viewMode === 'ascendancy' ? (
            <AscendancySvgTree
              level={level}
              ascPoints={ascPoints}
              isManualPoints={manualAscPoints !== null}
              onSelectManualPoints={(pts) => setManualAscPoints(pts)}
              onSyncLevelPoints={() => setManualAscPoints(null)}
              selectedBranchId={activeBranch?.id ?? ''}
              onSelectBranch={setSelectedBranchId}
              lang={treeLang}
            />
          ) : (
            <CustomImageTree level={level} onJumpLevel={setLevel} />
          )}
        </div>

        <aside className="min-w-0 space-y-2.5 lg:sticky lg:top-14">
          {/* 配點與武器組筆刷控制卡（主天賦視圖專用） */}
          {viewMode === 'svg' && (
            <div className="space-y-2.5 rounded-xl border border-gold/30 bg-panel p-3 shadow-[var(--ui-card-shadow)]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-gold">
                  <Paintbrush className="h-3.5 w-3.5" />
                  配點與武器組筆刷
                </span>
                <span className="rounded bg-ink px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums text-bone">
                  已點 {treeStats.allocatedCount} 點
                </span>
              </div>

              {!isCustomBuild && (
                <div className="flex items-center justify-between gap-2 rounded-lg border border-gold/35 bg-gold/10 px-2.5 py-2 text-[11px]">
                  <span className="leading-snug text-bone/90">內建流派唯讀防誤改，複製後即可點擊自由配點。</span>
                  <button
                    type="button"
                    onClick={() => {
                      const cloned = duplicateBuild(build)
                      pushToast(`已複製為「${cloned.shortTitle}」，可直接點擊天賦配點！`, 'ok')
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-md bg-gold px-2 py-1 text-[11px] font-black text-ink hover:opacity-90"
                  >
                    <CopyPlus className="h-3 w-3" />
                    複製自訂
                  </button>
                </div>
              )}

              {/* 三色武器組筆刷選擇 */}
              <div role="group" aria-label="配點武器組筆刷" className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    {
                      id: 'shared' as const,
                      label: '共用',
                      sub: '金線',
                      count: treeStats.sharedCount,
                      activeCls: 'border-[#fbbf24] bg-[#fbbf24]/18 text-[#fbbf24]',
                      dot: '#fbbf24',
                    },
                    {
                      id: 'set1' as const,
                      label: '武器組 I',
                      sub: '紅線',
                      count: treeStats.set1Count,
                      activeCls: 'border-[#f87171] bg-[#f87171]/18 text-[#f87171]',
                      dot: '#f87171',
                    },
                    {
                      id: 'set2' as const,
                      label: '武器組 II',
                      sub: '綠線',
                      count: treeStats.set2Count,
                      activeCls: 'border-[#4ade80] bg-[#4ade80]/18 text-[#4ade80]',
                      dot: '#4ade80',
                    },
                  ] as const
                ).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => setActiveBrush(b.id)}
                    aria-pressed={activeBrush === b.id}
                    className={cx(
                      'flex flex-col items-start rounded-lg border px-2 py-1.5 text-left transition',
                      activeBrush === b.id ? b.activeCls : 'border-line bg-ink/60 text-mute hover:border-gold/45 hover:text-bone',
                    )}
                  >
                    <span className="flex w-full items-center justify-between gap-1 text-[11px] font-bold">
                      <span className="inline-flex items-center gap-1 truncate">
                        <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: b.dot }} />
                        {b.label}
                      </span>
                      <span className="font-mono text-[10px] opacity-80">{b.count}</span>
                    </span>
                    <span className="text-[9px] opacity-75">{b.sub}</span>
                  </button>
                ))}
              </div>
              <p className="text-[10px] leading-snug text-dim">
                點擊任一節點即以選中筆刷自動尋路配點；基石與珠寶槽固定為共用點數。
              </p>

              {/* 操作按鈕列：撤銷 / 清空重置 / 聚焦起點 */}
              <div className="flex flex-wrap items-center gap-1.5 border-t border-line/70 pt-2">
                {isCustomBuild && (
                  <>
                    <button
                      type="button"
                      disabled={!treeStats.canUndo}
                      onClick={() => sendAction('undo')}
                      className="inline-flex items-center gap-1 rounded-md border border-line bg-ink px-2 py-1 text-[11px] font-semibold text-bone transition hover:border-gold/50 hover:text-gold disabled:opacity-35"
                    >
                      <Undo2 className="h-3 w-3" />
                      撤銷
                    </button>
                    <ConfirmButton
                      label="清空重置"
                      confirmText="清空全部已點天賦？"
                      confirmLabel="清空"
                      icon={<RotateCcw className="h-3 w-3" />}
                      onConfirm={() => sendAction('clear')}
                    />
                  </>
                )}
                <button
                  type="button"
                  onClick={() => sendAction('focus-start')}
                  className="ml-auto inline-flex items-center gap-1 rounded-md border border-line bg-ink px-2 py-1 text-[11px] font-semibold text-mute transition hover:border-gold/50 hover:text-gold"
                >
                  <LocateFixed className="h-3 w-3" />
                  聚焦起點
                </button>
              </div>

              {/* 進階：自訂節點／吸附微調模式開關（預設關閉防誤拖） */}
              {isCustomBuild && (
                <div className="border-t border-line/70 pt-2">
                  <button
                    type="button"
                    role="switch"
                    aria-checked={effectiveCustomizeMode}
                    onClick={() => setCustomizeMode((v) => !v)}
                    className={cx(
                      'flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition',
                      effectiveCustomizeMode
                        ? 'border-fire/60 bg-fire/12 text-fire'
                        : 'border-line bg-ink/50 text-mute hover:border-gold/45 hover:text-bone',
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold">
                        <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
                        <span>自訂節點／吸附微調模式</span>
                      </div>
                      <p className="mt-0.5 text-[10px] leading-snug opacity-80">
                        {effectiveCustomizeMode
                          ? '已開啟：可插點吸附連線、拖曳微調座標或手動連線'
                          : '預設關閉鎖定座標，避免配點時誤拖節點'}
                      </p>
                    </div>
                    <span
                      className={cx(
                        'relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition',
                        effectiveCustomizeMode ? 'bg-fire' : 'bg-line',
                      )}
                    >
                      <span
                        className={cx(
                          'inline-block h-3.5 w-3.5 rounded-full bg-ink transition-transform',
                          effectiveCustomizeMode ? 'translate-x-4.5' : 'translate-x-1',
                        )}
                      />
                    </span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* 精簡單行三色屬性配比條 */}
          <CompactAttributeBar level={level} estAttrs={estAttrs} />

          {/* 當前等級區間點法速覽 */}
          {activeStage && (
            <CompactStageCard
              stage={activeStage}
              level={level}
              onSelectStage={(sid) => setLevel(tree.stageJumpLevels[sid] ?? 15)}
            />
          )}

          {/* 雙武器組 2 行速覽（若有配置） */}
          {tree.weaponSetInfo && viewMode === 'svg' && (
            <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-line bg-panel p-2.5 text-[11px]">
              <button
                type="button"
                onClick={() => setWeaponFilter(weaponFilter === 'set1' ? 'all' : 'set1')}
                className={cx(
                  'rounded-lg border p-2 text-left transition',
                  weaponFilter === 'set1' ? 'border-[#f87171] bg-[#f87171]/12' : 'border-line bg-ink/50 hover:border-[#f87171]/50',
                )}
              >
                <div className="font-bold text-[#f87171]">● {tree.weaponSetInfo.set1.short}</div>
                <div className="mt-0.5 truncate text-[10px] text-mute">{tree.weaponSetInfo.set1.skills.join(' / ')}</div>
              </button>
              <button
                type="button"
                onClick={() => setWeaponFilter(weaponFilter === 'set2' ? 'all' : 'set2')}
                className={cx(
                  'rounded-lg border p-2 text-left transition',
                  weaponFilter === 'set2' ? 'border-[#4ade80] bg-[#4ade80]/12' : 'border-line bg-ink/50 hover:border-[#4ade80]/50',
                )}
              >
                <div className="font-bold text-[#4ade80]">● {tree.weaponSetInfo.set2.short}</div>
                <div className="mt-0.5 truncate text-[10px] text-mute">{tree.weaponSetInfo.set2.skills.join(' / ')}</div>
              </button>
            </div>
          )}
        </aside>
      </div>

      {/* 外部天賦模擬器書籤（平時收合，點右上「⚙️ 校準／書籤」展開） */}
      {toolsDrawerOpen && <TreeLinks />}
    </div>
  )
}

/** 精簡單行三色屬性配比條：力 45% | 敏 45% | 智 10% + 該等級參考值 */
function CompactAttributeBar({ level, estAttrs }: { level: number; estAttrs: AttributeEstimate }) {
  const { build } = useBuild()
  const attrs = build.passiveTree.attributes
  const valMap: Record<string, number> = {
    'attr-str': estAttrs.str,
    'attr-dex': estAttrs.dex,
    'attr-int': estAttrs.int,
  }
  const shortName: Record<string, string> = {
    'attr-str': '力',
    'attr-dex': '敏',
    'attr-int': '智',
  }

  return (
    <Card id="attributes" searchText={`屬性 力量 敏捷 智慧 ${build.passiveTree.attributeCheatSheet}`}>
      <div className="mb-1.5 flex items-center justify-between text-[11px]">
        <span className="font-bold text-gold">Lv.{level} 屬性配比</span>
        <span className="font-mono text-bone">
          力 <strong className="text-[#ef4444]">{estAttrs.str}</strong> · 敏{' '}
          <strong className="text-[#4ade80]">{estAttrs.dex}</strong> · 智{' '}
          <strong className="text-[#60a5fa]">{estAttrs.int}</strong>
        </span>
      </div>
      <div className="flex h-6 overflow-hidden rounded-md border border-line text-[11px] font-black text-ink">
        {attrs.map((at) => (
          <div
            key={at.id}
            title={`${at.name} ${at.share}%（Lv.${level} 參考 ${valMap[at.id]}）`}
            className="grid place-items-center whitespace-nowrap px-1"
            style={{ width: `${at.share}%`, background: at.color }}
          >
            {at.share >= 18 ? `${shortName[at.id]} ${at.share}%` : `${at.share}%`}
          </div>
        ))}
      </div>
    </Card>
  )
}

function CompactStageCard({
  stage,
  level,
  onSelectStage,
}: {
  stage: PassiveStage
  level: number
  onSelectStage: (stageId: string) => void
}) {
  const { build } = useBuild()
  const a = accentStyles[stage.accent]

  return (
    <Card id={stage.id} accent={stage.accent} searchText={`${stage.phase} ${stage.title} ${stage.steps.map((s) => s.text).join(' ')}`}>
      <div className="mb-2 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Sparkles className={cx('h-3.5 w-3.5', a.text)} />
          <span className="text-xs font-bold text-gold">Lv.{level} 路線重點</span>
          <Badge accent={stage.accent}>{stage.range}</Badge>
        </div>
        <div className="flex items-center gap-1">
          {build.passiveTree.stages.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onSelectStage(s.id)}
              title={`${s.phase}｜${s.range}`}
              className={cx(
                'grid h-5 w-5 place-items-center rounded text-[10px] font-bold transition',
                s.id === stage.id
                  ? cx(accentStyles[s.accent].solid, 'text-ink')
                  : 'border border-line bg-ink text-dim hover:text-bone',
              )}
            >
              {idx + 1}
            </button>
          ))}
        </div>
      </div>

      <h3 className="mb-1.5 text-xs font-bold text-bone sm:text-sm">
        <HL text={stage.title} />
      </h3>

      <ul className="space-y-1">
        {stage.steps.map((st, i) => (
          <li key={i} className="rounded border border-line/80 bg-ink/50 px-2.5 py-1.5 text-xs leading-relaxed text-bone/85">
            {st.label && <span className={cx('mr-1 font-bold', a.text)}>[{st.label}]</span>}
            <Rich text={st.text} />
          </li>
        ))}
      </ul>
    </Card>
  )
}

function normalizeUrl(u: string): string {
  const s = u.trim()
  if (!s) return s
  return /^https?:\/\//i.test(s) ? s : `https://${s}`
}

function TreeLinks() {
  const { build } = useBuild()
  const [links, setLinks] = useBuildState<TreeLink[]>('tree-links', build.passiveTree.defaultTreeLinks)
  const [title, setTitle] = useState('')
  const [url, setUrl] = useState('')
  const [editing, setEditing] = useState<string | null>(null)
  const [draft, setDraft] = useState<TreeLink | null>(null)

  const add = () => {
    if (!url.trim()) return
    setLinks((l) => [...l, { id: uid(), title: title.trim() || url.trim(), url: normalizeUrl(url) }])
    setTitle('')
    setUrl('')
  }

  const saveEdit = () => {
    if (!draft) return
    setLinks((l) =>
      l.map((x) => (x.id === draft.id ? { ...draft, title: draft.title.trim() || draft.url, url: normalizeUrl(draft.url) } : x)),
    )
    setEditing(null)
    setDraft(null)
  }

  const inputCls =
    'h-8 w-full min-w-0 rounded-md border border-line bg-ink px-2 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none'

  return (
    <Card id="tree-links" accent="gold" searchText="外部天賦模擬器連結 Maxroll PoE2DB Mobalytics 書籤">
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-gold">外部天賦模擬器書籤</span>
        <ConfirmButton
          label="還原預設"
          confirmText="還原預設書籤？"
          confirmLabel="確定"
          onConfirm={() => setLinks(build.passiveTree.defaultTreeLinks)}
        />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
        className="mb-2 flex flex-col gap-1.5 sm:flex-row"
      >
        <input className={cx(inputCls, 'sm:w-44 sm:flex-none')} placeholder="書籤名稱" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className={inputCls} placeholder="https://..." value={url} onChange={(e) => setUrl(e.target.value)} inputMode="url" />
        <button
          type="submit"
          disabled={!url.trim()}
          className="inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-md bg-gold px-2.5 text-xs font-bold text-ink disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" /> 新增
        </button>
      </form>

      <ul className="space-y-1.5">
        {links.map((l) =>
          editing === l.id && draft ? (
            <li key={l.id} className="flex flex-col gap-1.5 rounded-lg border border-gold/50 bg-ink/50 p-2">
              <input className={inputCls} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
              <input className={inputCls} value={draft.url} onChange={(e) => setDraft({ ...draft, url: e.target.value })} />
              <div className="flex justify-end gap-1.5">
                <button type="button" onClick={() => setEditing(null)} className="inline-flex items-center gap-1 rounded border border-line px-2 py-0.5 text-[11px] text-mute">
                  <X className="h-3 w-3" /> 取消
                </button>
                <button type="button" onClick={saveEdit} className="inline-flex items-center gap-1 rounded bg-gold px-2 py-0.5 text-[11px] font-bold text-ink">
                  <Check className="h-3 w-3" /> 儲存
                </button>
              </div>
            </li>
          ) : (
            <li key={l.id} className="flex items-center gap-2 rounded-lg border border-line bg-ink/40 px-2.5 py-1.5">
              <Link2 className="h-3.5 w-3.5 shrink-0 text-gold" />
              <a
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => {
                  e.preventDefault()
                  openExternalUrl(l.url)
                }}
                className="group min-w-0 flex-1"
              >
                <span className="flex items-center gap-1 truncate text-xs font-semibold text-bone group-hover:text-gold">
                  <span className="truncate">{l.title}</span>
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-60" />
                </span>
              </a>
              <button
                type="button"
                onClick={() => {
                  setEditing(l.id)
                  setDraft({ ...l })
                }}
                className="rounded p-1 text-mute hover:text-gold"
                title="編輯"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <ConfirmButton
                compact
                label="刪除"
                confirmText="刪除？"
                confirmLabel="刪"
                icon={<Trash2 className="h-3 w-3" />}
                onConfirm={() => setLinks((x) => x.filter((y) => y.id !== l.id))}
              />
            </li>
          ),
        )}
      </ul>
    </Card>
  )
}
