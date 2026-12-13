import { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowLeftRight,
  Check,
  ChevronDown,
  ClipboardPaste,
  Flame,
  Plus,
  Shield,
  Skull,
  Snowflake,
  Trash2,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react'
import { useBuild, useBuildState } from '../context/BuildContext'
import { weaponBaseOptions } from '../data/shared/siteConfig'
import type { ResistState, SpiritItem, WeaponBaseId, WeaponStats } from '../types/build'
import { Badge, Card, SubTabs } from '../components/ui/Card'
import { ConfirmButton } from '../components/ui/ConfirmButton'
import { useFocusEvent } from '../hooks/hooks'
import { uid } from '../lib/browser'
import { cx } from '../lib/styles'

export type ToolsSubTab = 'dps' | 'spirit' | 'resist'

export function ToolsPage({
  initialSubTab,
  standalone = false,
  onBackHome,
}: {
  initialSubTab?: ToolsSubTab
  standalone?: boolean
  onBackHome?: () => void
} = {}) {
  const [subTab, setSubTab] = useState<ToolsSubTab>(initialSubTab ?? 'dps')

  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab)
  }, [initialSubTab])

  useFocusEvent((id) => {
    if (id === 'tool-dps') setSubTab('dps')
    else if (id === 'tool-spirit') setSubTab('spirit')
    else if (id === 'tool-resist') setSubTab('resist')
  })

  return (
    <div className="space-y-3">
      {standalone && onBackHome && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-line bg-panel px-3 py-2 text-xs">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 font-bold text-gold hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            返回首頁總部
          </button>
          <span className="text-[11px] text-mute">獨立實戰工具箱（免選流派即可直接計算）</span>
        </div>
      )}
      <SubTabs
        ariaLabel="實戰工具箱子分頁"
        value={subTab}
        onChange={setSubTab}
        items={[
          { id: 'dps', label: '武器 DPS' },
          { id: 'spirit', label: '精魂配額' },
          { id: 'resist', label: '抗性符文' },
        ]}
      />

      {subTab === 'dps' && <UniversalWeaponDpsCalculator />}
      {subTab === 'spirit' && <SpiritBudgetCalculator />}
      {subTab === 'resist' && <ResistanceRuneBalancer />}
    </div>
  )
}

/* ===========================================================================
 * 工具 1：通用武器 DPS 快速比對計算機（支援十字弓／弓／匕首／爪／錘／長杖＋暴擊率）
 * ========================================================================= */

interface DpsStorage {
  weaponType: WeaponBaseId
  current: WeaponStats
  candidate: WeaponStats
}

interface ParsedWeaponResult {
  ok: boolean
  physMin?: number
  physMax?: number
  elemMin?: number
  elemMax?: number
  aps?: number
  critChance?: number
  summary: string
}

function parseWeaponText(raw: string): ParsedWeaponResult {
  const text = raw.replace(/\r\n/g, '\n').trim()
  if (!text) return { ok: false, summary: '請先貼上遊戲內對武器按 Ctrl+C 複製的純文字。' }

  const lines = text.split('\n').map((l) => l.trim())
  let physMin: number | undefined
  let physMax: number | undefined
  let elemMin = 0
  let elemMax = 0
  let foundElem = false
  let aps: number | undefined
  let critChance: number | undefined

  const extractPairs = (str: string) =>
    [...str.matchAll(/(\d+(?:\.\d+)?)\s*[-–—~～]\s*(\d+(?:\.\d+)?)/g)].map(
      (m) => [Number(m[1]), Number(m[2])] as [number, number],
    )

  for (const line of lines) {
    if (/^(physical damage|物理傷害)\s*[:：]/i.test(line)) {
      const pairs = extractPairs(line)
      if (pairs.length > 0) {
        physMin = pairs[0][0]
        physMax = pairs[0][1]
      }
      continue
    }
    if (/^(elemental damage|fire damage|cold damage|lightning damage|元素傷害|火焰傷害|冰冷傷害|閃電傷害)\s*[:：]/i.test(line)) {
      for (const [lo, hi] of extractPairs(line)) {
        elemMin += lo
        elemMax += hi
        foundElem = true
      }
      continue
    }
    if (/^(attacks per second|每秒攻擊次數)\s*[:：]/i.test(line)) {
      const m = line.match(/(\d+(?:\.\d+)?)/)
      if (m) aps = Number(m[1])
      continue
    }
    if (/^(critical hit chance|critical strike chance|暴擊機率|暴擊率)\s*[:：]/i.test(line)) {
      const m = line.match(/(\d+(?:\.\d+)?)/)
      if (m) critChance = Number(m[1])
      continue
    }
  }

  if (physMin === undefined && !foundElem && aps === undefined && critChance === undefined) {
    return {
      ok: false,
      summary: '未偵測到物理／元素傷害、每秒攻擊次數或暴擊率，請確認複製文字完整或直接手動填入。',
    }
  }

  const parts: string[] = []
  if (physMin !== undefined && physMax !== undefined) parts.push(`物理 ${physMin}–${physMax}`)
  if (foundElem) parts.push(`元素 ${elemMin}–${elemMax}`)
  if (aps !== undefined) parts.push(`攻速 ${aps}`)
  if (critChance !== undefined) parts.push(`暴擊 ${critChance}%`)

  return {
    ok: true,
    physMin,
    physMax,
    elemMin: foundElem ? elemMin : 0,
    elemMax: foundElem ? elemMax : 0,
    aps,
    critChance,
    summary: `解析成功（${parts.join('｜')}），已自動填入欄位！`,
  }
}

function calcDps(w: WeaponStats) {
  const qualMult = 1 + Math.max(0, Number(w.extraQuality) || 0) / 100
  const aps = Math.max(0, Number(w.aps) || 0)
  const pMin = Math.max(0, Number(w.physMin) || 0)
  const pMax = Math.max(0, Number(w.physMax) || 0)
  const eMin = Math.max(0, Number(w.elemMin) || 0)
  const eMax = Math.max(0, Number(w.elemMax) || 0)
  const pdps = ((pMin + pMax) / 2) * qualMult * aps
  const edps = ((eMin + eMax) / 2) * aps
  const total = pdps + edps
  return { pdps, edps, total }
}

function UniversalWeaponDpsCalculator() {
  const { build } = useBuild()
  const cfg = build.dpsCalcConfig
  const defaultState = useMemo<DpsStorage>(
    () => ({
      weaponType: cfg.defaultWeaponType,
      current: cfg.sampleCurrent,
      candidate: cfg.sampleCandidate,
    }),
    [cfg],
  )
  const [state, setState] = useBuildState<DpsStorage>('dps-state', defaultState)

  const curDps = useMemo(() => calcDps(state.current), [state.current])
  const newDps = useMemo(() => calcDps(state.candidate), [state.candidate])

  const metricValue = (d: { pdps: number; edps: number; total: number }) =>
    cfg.primaryMetric === 'pDPS' ? d.pdps : cfg.primaryMetric === 'eDPS' ? d.edps : d.total

  const primaryCur = metricValue(curDps)
  const primaryNew = metricValue(newDps)
  const primaryPct = primaryCur > 0 ? ((primaryNew - primaryCur) / primaryCur) * 100 : 0
  const totalPct = curDps.total > 0 ? ((newDps.total - curDps.total) / curDps.total) * 100 : 0
  const critDiff = (Number(state.candidate.critChance) || 0) - (Number(state.current.critChance) || 0)

  const isUpgrade = primaryPct > 0.5
  const isDowngrade = primaryPct < -0.5
  const weaponMeta = weaponBaseOptions.find((w) => w.id === state.weaponType) ?? weaponBaseOptions[0]
  const metricLabel =
    cfg.primaryMetric === 'pDPS' ? '物理 pDPS' : cfg.primaryMetric === 'eDPS' ? '元素 eDPS' : '總 Total DPS'

  const swapCandidateToCurrent = () => {
    setState((prev) => ({
      ...prev,
      current: { ...prev.candidate, label: `目前裝備的${weaponMeta.label}` },
      candidate: { ...prev.current, label: `新撿到／市集的${weaponMeta.label}` },
    }))
  }

  return (
    <Card
      id="tool-dps"
      accent={isUpgrade ? 'gas' : isDowngrade ? 'fire' : 'gold'}
      searchText="通用武器 DPS 快速比對計算機 pDPS eDPS Total DPS 暴擊率 十字弓 弓 匕首 爪 錘 長杖"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-fire">通用武器 DPS 比對</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <select
            value={state.weaponType}
            onChange={(e) => setState((prev) => ({ ...prev, weaponType: e.target.value as WeaponBaseId }))}
            aria-label="選擇武器基底類型"
            className="h-7 rounded-md border border-gold/45 bg-ink px-2 text-xs font-semibold text-gold focus:outline-none"
          >
            {weaponBaseOptions.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={swapCandidateToCurrent}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-panel2 px-2 py-1 text-xs text-mute hover:border-gold/50 hover:text-gold"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            互換
          </button>
          <ConfirmButton
            label="重設"
            confirmText="還原預設範例？"
            onConfirm={() => setState(defaultState)}
          />
        </div>
      </div>

      {/* 中央對比結果橫幅（自動依流派 dpsCalcConfig 高亮核心指標） */}
      <div
        className={cx(
          'mb-4 rounded-xl border p-3 sm:p-4',
          isUpgrade ? 'border-gas/55 bg-gas/10' : isDowngrade ? 'border-fire/55 bg-fire/10' : 'border-gold/40 bg-gold/10',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {isUpgrade ? (
              <TrendingUp className="h-5 w-5 shrink-0 text-gas" />
            ) : isDowngrade ? (
              <TrendingDown className="h-5 w-5 shrink-0 text-fire" />
            ) : (
              <ArrowLeftRight className="h-5 w-5 shrink-0 text-gold" />
            )}
            <div className="text-sm font-bold sm:text-base">
              {isUpgrade ? (
                <span className="text-gas">
                  核心指標（{metricLabel}）提升 +{primaryPct.toFixed(1)}%（建議更換）
                </span>
              ) : isDowngrade ? (
                <span className="text-fire">
                  核心指標（{metricLabel}）下降 {primaryPct.toFixed(1)}%（維持原武器）
                </span>
              ) : (
                <span className="text-gold">核心指標（{metricLabel}）幾乎持平</span>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
            <Badge accent="gold">
              總 DPS {totalPct >= 0 ? '+' : ''}
              {totalPct.toFixed(1)}%
            </Badge>
            <Badge accent={critDiff >= 0 ? 'ice' : 'fire'}>
              暴擊率 {critDiff >= 0 ? '+' : ''}
              {critDiff.toFixed(2)}%
            </Badge>
          </div>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-bone/85">
          <strong className="text-gold">目前流派評估重點（{build.shortTitle}）：</strong>
          {cfg.tip}
        </p>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        <WeaponPanel
          title={`目前裝備的${weaponMeta.label}`}
          accent="gold"
          primaryMetric={cfg.primaryMetric}
          stats={state.current}
          dps={curDps}
          onChange={(next) => setState((prev) => ({ ...prev, current: next }))}
        />
        <WeaponPanel
          title={`新撿到／市集看到的${weaponMeta.label}`}
          accent="ice"
          primaryMetric={cfg.primaryMetric}
          stats={state.candidate}
          dps={newDps}
          onChange={(next) => setState((prev) => ({ ...prev, candidate: next }))}
        />
      </div>
    </Card>
  )
}

function WeaponPanel({
  title,
  accent,
  primaryMetric,
  stats,
  dps,
  onChange,
}: {
  title: string
  accent: 'gold' | 'ice'
  primaryMetric: 'pDPS' | 'eDPS' | 'totalDPS'
  stats: WeaponStats
  dps: { pdps: number; edps: number; total: number }
  onChange: (next: WeaponStats) => void
}) {
  const [pasteOpen, setPasteOpen] = useState(false)
  const [rawText, setRawText] = useState('')
  const [parseMsg, setParseMsg] = useState<{ ok: boolean; text: string } | null>(null)

  const handleParse = () => {
    const res = parseWeaponText(rawText)
    setParseMsg({ ok: res.ok, text: res.summary })
    if (!res.ok) return
    onChange({
      ...stats,
      physMin: res.physMin ?? stats.physMin,
      physMax: res.physMax ?? stats.physMax,
      elemMin: res.elemMin ?? stats.elemMin,
      elemMax: res.elemMax ?? stats.elemMax,
      aps: res.aps ?? stats.aps,
      critChance: res.critChance ?? stats.critChance,
      extraQuality: 0,
    })
  }

  const numCls =
    'h-8 w-full min-w-0 rounded-md border border-line bg-ink px-2 font-mono text-sm text-bone focus:border-gold/60 focus:outline-none'

  return (
    <div className="rounded-xl border border-line bg-ink/50 p-3 sm:p-3.5">
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <h3 className={cx('text-sm font-bold', accent === 'gold' ? 'text-gold' : 'text-ice')}>{title}</h3>
        <button
          type="button"
          onClick={() => setPasteOpen((v) => !v)}
          className="inline-flex items-center gap-1 rounded-md border border-line bg-panel px-2 py-1 text-[11px] text-mute hover:border-gold/50 hover:text-gold"
        >
          <ClipboardPaste className="h-3 w-3" />
          貼上裝備文字
          <ChevronDown className={cx('h-3 w-3 transition', pasteOpen && 'rotate-180')} />
        </button>
      </div>

      {pasteOpen && (
        <div className="mb-3 rounded-lg border border-line bg-panel p-2.5">
          <textarea
            rows={4}
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder={'遊戲內對準武器按 Ctrl+C 後於此手動 Ctrl+V 貼上，例：\nPhysical Damage: 58-132 (augmented)\nElemental Damage: 12-24\nCritical Hit Chance: 8.50%\nAttacks per Second: 1.60'}
            className="w-full resize-y rounded border border-line bg-ink p-2 font-mono text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[10px] text-dim">支援中／英文版 PoE2 武器純文字（含暴擊率）</span>
            <div className="flex gap-1.5">
              {rawText && (
                <button
                  type="button"
                  onClick={() => {
                    setRawText('')
                    setParseMsg(null)
                  }}
                  className="rounded border border-line px-2 py-1 text-[11px] text-mute"
                >
                  清除
                </button>
              )}
              <button
                type="button"
                onClick={handleParse}
                className="rounded bg-gold px-2.5 py-1 text-[11px] font-bold text-ink hover:brightness-110"
              >
                解析並填入
              </button>
            </div>
          </div>
          {parseMsg && <p className={cx('mt-2 text-[11px]', parseMsg.ok ? 'text-gas' : 'text-fire')}>{parseMsg.text}</p>}
        </div>
      )}

      <div className="space-y-2 text-xs">
        <div>
          <span className="mb-1 block text-[11px] text-mute">物理傷害（最小 ～ 最大）</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={0} value={stats.physMin} onChange={(e) => onChange({ ...stats, physMin: Number(e.target.value) })} className={numCls} />
            <input type="number" min={0} value={stats.physMax} onChange={(e) => onChange({ ...stats, physMax: Number(e.target.value) })} className={numCls} />
          </div>
        </div>

        <div>
          <span className="mb-1 block text-[11px] text-mute">元素傷害總和（最小 ～ 最大）</span>
          <div className="grid grid-cols-2 gap-2">
            <input type="number" min={0} value={stats.elemMin} onChange={(e) => onChange({ ...stats, elemMin: Number(e.target.value) })} className={numCls} />
            <input type="number" min={0} value={stats.elemMax} onChange={(e) => onChange({ ...stats, elemMax: Number(e.target.value) })} className={numCls} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <label className="block">
            <span className="mb-1 block text-[11px] text-mute">每秒攻速</span>
            <input type="number" min={0.1} step={0.05} value={stats.aps} onChange={(e) => onChange({ ...stats, aps: Number(e.target.value) })} className={numCls} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] text-mute">暴擊率 %</span>
            <input type="number" min={0} max={100} step={0.1} value={stats.critChance} onChange={(e) => onChange({ ...stats, critChance: Number(e.target.value) })} className={numCls} />
          </label>
          <label className="block">
            <span className="mb-1 block text-[11px] text-mute">補品質 %</span>
            <input type="number" min={0} max={30} step={1} value={stats.extraQuality} onChange={(e) => onChange({ ...stats, extraQuality: Number(e.target.value) })} className={numCls} />
          </label>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-1.5 border-t border-line pt-2.5 text-center">
        <div className={cx('rounded-lg border px-1.5 py-2', primaryMetric === 'pDPS' ? 'border-gold bg-gold/18 ring-1 ring-gold/60' : 'border-line bg-panel')}>
          <div className="text-[10px] text-gold">物理 pDPS{primaryMetric === 'pDPS' ? ' ★' : ''}</div>
          <div className="font-mono text-base font-black text-bone">{dps.pdps.toFixed(1)}</div>
        </div>
        <div className={cx('rounded-lg border px-1.5 py-2', primaryMetric === 'eDPS' ? 'border-ice bg-ice/18 ring-1 ring-ice/60' : 'border-line bg-panel')}>
          <div className="text-[10px] text-ice">元素 eDPS{primaryMetric === 'eDPS' ? ' ★' : ''}</div>
          <div className="font-mono text-base font-black text-bone">{dps.edps.toFixed(1)}</div>
        </div>
        <div className={cx('rounded-lg border px-1.5 py-2', primaryMetric === 'totalDPS' ? 'border-fire bg-fire/18 ring-1 ring-fire/60' : 'border-line bg-panel')}>
          <div className="text-[10px] text-mute">總 DPS{primaryMetric === 'totalDPS' ? ' ★' : ''}</div>
          <div className="font-mono text-base font-black text-gold">{dps.total.toFixed(1)}</div>
        </div>
      </div>
    </div>
  )
}

/* ===========================================================================
 * 工具 2：精魂（Spirit）配額計算機
 * ========================================================================= */

interface SpiritStorage {
  total: number
  items: SpiritItem[]
}

function SpiritBudgetCalculator() {
  const { build } = useBuild()
  const defaultState = useMemo<SpiritStorage>(
    () => ({ total: 100, items: build.defaultSpiritItems }),
    [build.defaultSpiritItems],
  )
  const [state, setState] = useBuildState<SpiritStorage>('spirit-state', defaultState)
  const [newName, setNewName] = useState('')
  const [newCost, setNewCost] = useState<number>(30)

  const used = useMemo(
    () => state.items.filter((i) => i.enabled).reduce((acc, i) => acc + Math.max(0, Number(i.cost) || 0), 0),
    [state.items],
  )
  const remaining = state.total - used
  const overBudget = remaining < 0
  const pct = state.total > 0 ? Math.min(100, Math.round((used / state.total) * 100)) : 100

  const addCustom = () => {
    if (!newName.trim()) return
    const item: SpiritItem = {
      id: uid(),
      name: newName.trim(),
      en: 'Custom',
      cost: Math.max(0, Math.round(Number(newCost) || 0)),
      enabled: true,
      category: 'custom',
    }
    setState((prev) => ({ ...prev, items: [...prev.items, item] }))
    setNewName('')
    setNewCost(30)
  }

  return (
    <Card
      id="tool-spirit"
      accent={overBudget ? 'fire' : 'gold'}
      className={cx(overBudget && 'border-red-500/70! ring-2 ring-red-500/75')}
      searchText="精魂 Spirit 配額計算機 光環 輔助寶石"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className={cx('text-sm font-bold', overBudget ? 'text-fire' : 'text-gold')}>精魂（Spirit）配額</span>
        <ConfirmButton label="重設" confirmText="還原預設精魂清單？" onConfirm={() => setState(defaultState)} />
      </div>

      <div className={cx('mb-4 rounded-xl border p-3 sm:p-4', overBudget ? 'border-red-500/70 bg-red-500/10' : 'border-line bg-ink/60')}>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-xs text-mute">
            <span>角色總精魂上限</span>
            <input
              type="number"
              min={0}
              max={600}
              step={5}
              value={state.total}
              onChange={(e) => setState((prev) => ({ ...prev, total: Math.max(0, Number(e.target.value)) }))}
              className="h-8 w-20 rounded-md border border-gold/50 bg-panel px-2 text-center font-mono text-sm font-bold text-gold focus:outline-none"
            />
          </label>
          <div className="flex flex-wrap gap-1">
            {[30, 60, 100, 130, 160].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setState((prev) => ({ ...prev, total: preset }))}
                className={cx(
                  'rounded border px-2 py-0.5 font-mono text-[11px] transition',
                  state.total === preset ? 'border-gold bg-gold font-bold text-ink' : 'border-line bg-panel text-mute hover:text-bone',
                )}
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full border border-line bg-panel">
          <div
            className={cx('h-full rounded-full transition-all duration-300', overBudget ? 'bg-red-500' : pct > 85 ? 'bg-fire' : 'bg-gold')}
            style={{ width: `${pct}%` }}
          />
        </div>

        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
          <span className="text-mute">
            已保留 <strong className={overBudget ? 'text-red-400' : 'text-gold'}>{used}</strong> / 總計{' '}
            <strong className="text-bone">{state.total}</strong>
          </span>
          <span className={cx('font-bold', overBudget ? 'text-red-400' : 'text-gas')}>
            {overBudget ? `超支 ${Math.abs(remaining)} 精魂！` : `剩餘可用：${remaining}`}
          </span>
        </div>

        {overBudget && (
          <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-red-400">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            精魂不足！請取消勾選部分項目或透過支線／裝備補精魂上限。
          </p>
        )}
      </div>

      <ul className="space-y-1.5">
        {state.items.map((item) => (
          <li
            key={item.id}
            className={cx(
              'flex flex-wrap items-center gap-2 rounded-lg border px-3 py-2 transition',
              item.enabled ? 'border-gold/45 bg-gold/[0.06]' : 'border-line bg-ink/40 opacity-75',
            )}
          >
            <button
              type="button"
              role="checkbox"
              aria-checked={item.enabled}
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  items: prev.items.map((i) => (i.id === item.id ? { ...i, enabled: !i.enabled } : i)),
                }))
              }
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
            >
              <span className={cx('grid h-5 w-5 shrink-0 place-items-center rounded border', item.enabled ? 'border-gold bg-gold text-ink' : 'border-dim bg-panel')}>
                {item.enabled && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-bone">
                  <span>{item.name}</span>
                  <span className="text-xs font-normal text-mute">{item.en}</span>
                  <Badge accent={item.category === 'aura' ? 'fire' : item.category === 'support' ? 'ice' : 'gas'}>
                    {item.category === 'aura' ? '光環' : item.category === 'support' ? '輔助' : '自訂'}
                  </Badge>
                </div>
                {item.note && <p className="compact-hide text-[11px] text-dim">{item.note}</p>}
              </div>
            </button>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-dim">消耗</span>
              <input
                type="number"
                min={0}
                max={200}
                value={item.cost}
                onChange={(e) =>
                  setState((prev) => ({
                    ...prev,
                    items: prev.items.map((i) => (i.id === item.id ? { ...i, cost: Math.max(0, Math.round(Number(e.target.value))) } : i)),
                  }))
                }
                className="h-7 w-16 rounded border border-line bg-ink px-1.5 text-center font-mono text-xs text-gold focus:outline-none"
              />
              {item.category === 'custom' && (
                <button
                  type="button"
                  onClick={() => setState((prev) => ({ ...prev, items: prev.items.filter((x) => x.id !== item.id) }))}
                  className="rounded p-1 text-dim hover:text-fire"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </li>
        ))}
      </ul>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          addCustom()
        }}
        className="mt-3 flex flex-col gap-2 border-t border-line pt-3 sm:flex-row"
      >
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="新增自訂精魂技能／輔助…"
          className="h-9 min-w-0 flex-1 rounded-md border border-line bg-ink px-2.5 text-sm text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
        />
        <div className="flex gap-2">
          <input
            type="number"
            min={0}
            max={200}
            value={newCost}
            onChange={(e) => setNewCost(Number(e.target.value))}
            className="h-9 w-24 rounded-md border border-line bg-ink px-2 text-center font-mono text-sm text-gold focus:outline-none"
          />
          <button
            type="submit"
            disabled={!newName.trim()}
            className="inline-flex h-9 shrink-0 items-center gap-1 rounded-md bg-gold px-3 text-xs font-bold text-ink hover:brightness-110 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" /> 新增
          </button>
        </div>
      </form>
    </Card>
  )
}

/* ===========================================================================
 * 工具 3：元素抗性與符文（Rune）缺口配平器
 * ========================================================================= */

function ResistanceRuneBalancer() {
  const { build } = useBuild()
  const [res, setRes] = useBuildState<ResistState>('resist-state', build.defaultResistState)

  const rows = [
    { key: 'fire' as const, label: '火焰抗性', runeName: '火焰抗性符文（Desert Rune）', color: '#fb923c', target: res.elemTarget, runeVal: Math.max(1, Number(res.elemRuneValue) || 12), icon: Flame, isChaos: false },
    { key: 'cold' as const, label: '冰冷抗性', runeName: '冰冷抗性符文（Glacial Rune）', color: '#38bdf8', target: res.elemTarget, runeVal: Math.max(1, Number(res.elemRuneValue) || 12), icon: Snowflake, isChaos: false },
    { key: 'lightning' as const, label: '閃電抗性', runeName: '閃電抗性符文（Storm Rune）', color: '#facc15', target: res.elemTarget, runeVal: Math.max(1, Number(res.elemRuneValue) || 12), icon: Zap, isChaos: false },
    { key: 'chaos' as const, label: '混沌抗性', runeName: '混沌抗性魂核／紫晶詞綴', color: '#4ade80', target: res.chaosTarget, runeVal: Math.max(1, Number(res.chaosRuneValue) || 7), icon: Skull, isChaos: true },
  ]

  const calc = rows.map((r) => {
    const val = Number(res[r.key]) || 0
    const deficit = Math.max(0, r.target - val)
    const overflow = Math.max(0, val - r.target)
    const runes = deficit > 0 ? Math.ceil(deficit / r.runeVal) : 0
    return { ...r, val, deficit, overflow, runes }
  })

  const totalElemRunes = calc.filter((c) => !c.isChaos).reduce((a, b) => a + b.runes, 0)
  const totalChaosRunes = calc.find((c) => c.isChaos)?.runes ?? 0

  return (
    <Card id="tool-resist" accent="ice" searchText="元素抗性 符文 Rune 缺口配平器 火抗 冰抗 電抗 混沌抗性">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-sm font-bold text-ice">抗性與符文（Rune）缺口配平</span>
        <ConfirmButton label="重設" confirmText="還原抗性範例？" onConfirm={() => setRes(build.defaultResistState)} />
      </div>

      <div className="mb-4 grid grid-cols-2 gap-2 rounded-xl border border-line bg-ink/60 p-3 text-xs sm:grid-cols-4">
        <label className="block">
          <span className="mb-1 block text-[11px] text-mute">元素目標 %</span>
          <input type="number" min={0} max={90} value={res.elemTarget} onChange={(e) => setRes((p) => ({ ...p, elemTarget: Number(e.target.value) }))} className="h-8 w-full rounded border border-line bg-panel px-2 font-mono text-sm text-ice focus:outline-none" />
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] text-mute">混沌目標 %</span>
          <input type="number" min={0} max={90} value={res.chaosTarget} onChange={(e) => setRes((p) => ({ ...p, chaosTarget: Number(e.target.value) }))} className="h-8 w-full rounded border border-line bg-panel px-2 font-mono text-sm text-gas focus:outline-none" />
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] text-mute">元素符文 %</span>
          <input type="number" min={1} max={50} value={res.elemRuneValue} onChange={(e) => setRes((p) => ({ ...p, elemRuneValue: Number(e.target.value) }))} className="h-8 w-full rounded border border-line bg-panel px-2 font-mono text-sm text-gold focus:outline-none" />
        </label>
        <label className="block">
          <span className="mb-1 block text-[11px] text-mute">混沌魂核 %</span>
          <input type="number" min={1} max={50} value={res.chaosRuneValue} onChange={(e) => setRes((p) => ({ ...p, chaosRuneValue: Number(e.target.value) }))} className="h-8 w-full rounded border border-line bg-panel px-2 font-mono text-sm text-gas focus:outline-none" />
        </label>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {calc.map((c) => {
          const Icon = c.icon
          const fillPct = c.target > 0 ? Math.max(0, Math.min(100, Math.round((c.val / c.target) * 100))) : 100
          return (
            <div key={c.key} className="rounded-xl border border-line bg-ink/50 p-3">
              <div className="mb-2 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-bold" style={{ color: c.color }}>
                  <Icon className="h-4 w-4" />
                  <span className="text-sm">{c.label}</span>
                </div>
                <label className="flex items-center gap-1.5 text-xs text-mute">
                  <span>目前</span>
                  <input
                    type="number"
                    min={-100}
                    max={150}
                    value={res[c.key]}
                    onChange={(e) => setRes((p) => ({ ...p, [c.key]: Number(e.target.value) }))}
                    className="h-8 w-16 rounded border border-line bg-panel px-1.5 text-center font-mono text-sm font-bold text-bone focus:outline-none"
                  />
                  <span>%</span>
                </label>
              </div>
              <div className="mb-2 h-2 w-full overflow-hidden rounded-full bg-panel2">
                <div className="h-full rounded-full transition-all duration-300" style={{ width: `${fillPct}%`, background: c.color }} />
              </div>
              {c.deficit > 0 ? (
                <p className="text-xs leading-relaxed text-bone/90">
                  <span className="font-bold text-fire">缺 {c.deficit}%</span> ➔ 建議補{' '}
                  <strong className="rounded bg-gold/20 px-1.5 py-0.5 font-mono text-gold">{c.runes} 顆</strong>{' '}
                  {c.runeName}（+{c.runeVal}%/顆）
                </p>
              ) : (
                <p className="flex items-center gap-1 text-xs font-semibold text-gas">
                  <Shield className="h-3.5 w-3.5" />
                  已達標 {c.target}%{c.overflow > 0 ? `（溢出 +${c.overflow}%）` : ''}
                </p>
              )}
            </div>
          )
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-gold/30 bg-gold/10 px-3 py-2 text-xs">
        <span className="text-bone">
          符文插槽需求小結：<strong className="ml-1 font-mono text-gold">{totalElemRunes} 顆元素符文</strong>
          {totalChaosRunes > 0 && (
            <>
              {' ＋ '}
              <strong className="font-mono text-gas">{totalChaosRunes} 顆混沌魂核</strong>
            </>
          )}
        </span>
      </div>
    </Card>
  )
}
