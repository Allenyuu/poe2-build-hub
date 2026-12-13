import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { builtInBuilds, DEFAULT_BUILD_ID, validateCustomBuild } from '../data/builds'
import { cloneAsCustomBuild, createBlankCustomBuild } from '../data/builds/factory'
import type { NewCustomBuildInput } from '../data/builds/factory'
import type { BuildScopedField } from '../data/shared/siteConfig'
import type { BuildGuide } from '../types/build'
import { useGlobalState, useStore } from './StoreContext'
import { useTheme } from './ThemeContext'

/** 淺色主題下確保流派強調色具備足夠文字對比度（亮度過高時適度加深） */
function ensureContrastForTheme(hex: string, theme: 'dark' | 'light', lightFallback: string): string {
  if (theme === 'dark') return hex
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim())
  if (!m) return lightFallback
  const n = parseInt(m[1], 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  if (lum <= 0.42) return hex
  const factor = lum > 0.62 ? 0.52 : 0.62
  const dr = Math.round(r * factor)
  const dg = Math.round(g * factor)
  const db = Math.round(b * factor)
  return `#${((1 << 24) | (dr << 16) | (dg << 8) | db).toString(16).slice(1)}`
}

const BUILT_IN_ID_SET = new Set(builtInBuilds.map((b) => b.id))

/**
 * 當使用者刪除全部流派（0 流派空狀態）時，提供給獨立工具箱／筆記抽屜使用的安全防呆底層物件，
 * 確保任何元件都不會因 build 為 undefined 而崩潰，同時讓獨立工具箱可正常計算與存檔。
 */
const STANDALONE_FALLBACK_BUILD: BuildGuide = {
  id: '__standalone__',
  title: '獨立工具工作台',
  shortTitle: '獨立工作台',
  subtitle: '目前無啟用流派',
  version: '1.0',
  baseClass: 'mercenary',
  ascendancies: [],
  tags: [],
  playstyle: '',
  theme: { gold: '#c8a86b', ice: '#38bdf8', gas: '#4ade80', fire: '#fb923c' },
  overview: {
    hero: { title: '尚無流派', en: 'No Active Build', summary: '', tags: [] },
    identityCards: [],
    ascendancyRoutes: [],
    quickKeywords: [],
  },
  combos: [],
  levelingStages: [],
  trialNotes: {},
  skills: { main: [], spirit: [], backup: [], legend: [] },
  passiveTree: {
    tip: '',
    startNote: '',
    config: { defaultImage: null, viewWidth: 1000, viewHeight: 800, initialZoom: 1, initialPan: { x: 0, y: 0 } },
    zones: [],
    nodes: [],
    stages: [],
    quickLevels: [],
    stageJumpLevels: {},
    defaultSelectedNodeId: '',
    attributes: [],
    attributeAnchors: [],
    pointAnchors: [[1, 0]],
    attributeCheatSheet: '',
    defaultTreeLinks: [],
  },
  vendorRegex: { items: [], note: '', checklist: [] },
  craftingGuide: { title: '', en: '', steps: [] },
  gearAffixes: [],
  uniques: { note: '', items: [] },
  endgameDefense: { title: '', en: '', cards: [] },
  tradePresets: [],
  recommendedAvoidMapMods: [],
  faq: [],
  notesPlaceholder: '記錄開荒備忘、市集追蹤或抗性缺口（獨立工作台模式）…',
  dpsCalcConfig: {
    defaultWeaponType: 'crossbow',
    primaryMetric: 'totalDPS',
    tip: '獨立工具模式：可自由切換武器基底並即時比較 pDPS / eDPS / Total DPS。',
    sampleCurrent: {
      label: '目前裝備武器',
      weaponType: 'crossbow',
      physMin: 40,
      physMax: 95,
      elemMin: 10,
      elemMax: 25,
      aps: 1.5,
      critChance: 5,
      extraQuality: 0,
    },
    sampleCandidate: {
      label: '比較裝備武器',
      weaponType: 'crossbow',
      physMin: 55,
      physMax: 120,
      elemMin: 12,
      elemMax: 30,
      aps: 1.55,
      critChance: 6,
      extraQuality: 0,
    },
  },
  defaultSpiritItems: [
    { id: 'sp-std-ash', name: '灰燼之捷', en: 'Herald of Ash', cost: 30, enabled: true, category: 'aura' },
    { id: 'sp-std-wind', name: '風魔舞者', en: 'Wind Dancer', cost: 30, enabled: false, category: 'aura' },
    { id: 'sp-std-clarity', name: '清晰輔助', en: 'Clarity', cost: 10, enabled: false, category: 'support' },
  ],
  defaultResistState: {
    fire: 50,
    cold: 50,
    lightning: 50,
    chaos: 0,
    elemTarget: 75,
    chaosTarget: 75,
    elemRuneValue: 12,
    chaosRuneValue: 7,
  },
}

interface BuildProgress {
  done: number
  total: number
  pct: number
}

export interface DeleteBuildResult {
  deleted: BuildGuide
  wasBuiltIn: boolean
  wasActive: boolean
  remainingCount: number
}

interface BuildContextValue {
  /** 永遠回傳有效 BuildGuide（0 流派時回傳 STANDALONE_FALLBACK_BUILD 防止子元件報錯） */
  build: BuildGuide
  /** 真正選中的流派；當所有流派都被刪除時為 null */
  activeBuild: BuildGuide | null
  /** 是否至少存在 1 個可用流派 */
  hasBuilds: boolean
  /** 過濾 deletedBuiltInBuildIds 後的所有可用流派 */
  allBuilds: BuildGuide[]
  customBuilds: BuildGuide[]
  /** 已被使用者軟刪除的內建流派 ID 列表（持久化於 user-data.json） */
  deletedBuiltInBuildIds: string[]
  /** 已被使用者軟刪除的內建流派完整清單（供設定選單一鍵／單獨還原） */
  deletedBuiltInBuilds: BuildGuide[]
  /** 判斷指定 ID 是否為內建流派 */
  isBuiltInBuild: (id: string) => boolean
  /** 當前流派是否為可編輯的自訂流派（內建流派保持唯讀防誤改） */
  isCustomBuild: boolean
  /** 編輯模式是否開啟（僅在自訂流派下可為 true） */
  editMode: boolean
  setEditMode: (next: boolean) => void
  selectBuild: (id: string) => void
  createCustomBuild: (input: NewCustomBuildInput) => BuildGuide
  duplicateBuild: (source: BuildGuide, customTitle?: string) => BuildGuide
  updateActiveBuild: (updater: (prev: BuildGuide) => BuildGuide) => void
  renameCustomBuild: (id: string, title: string, shortTitle?: string) => void
  importCustomBuild: (raw: unknown) => { ok: true; build: BuildGuide } | { ok: false; error: string }
  /** 統一刪除流派（自訂流派永久刪除；內建流派加入 deletedBuiltInBuildIds 軟刪除） */
  deleteBuild: (id: string, opts?: { clearProgress?: boolean }) => DeleteBuildResult | null
  /** 相容舊呼叫：轉交 deleteBuild */
  deleteCustomBuild: (id: string) => void
  /** 單獨還原指定的已刪除內建流派 */
  restoreBuiltInBuild: (id: string) => BuildGuide | null
  /** 一鍵還原全部已刪除的內建流派 */
  restoreAllBuiltInBuilds: () => number
  getBuildProgress: (b: BuildGuide) => BuildProgress
}

const BuildContext = createContext<BuildContextValue | null>(null)

export function BuildProvider({ children }: { children: ReactNode }) {
  const [activeBuildId, setActiveBuildId] = useGlobalState<string>('activeBuildId', DEFAULT_BUILD_ID)
  const [customBuilds, setCustomBuilds] = useGlobalState<BuildGuide[]>('customBuilds', [])
  const [rawDeletedBuiltInIds, setRawDeletedBuiltInIds] = useGlobalState<string[]>('deletedBuiltInBuildIds', [])
  const [, setPinnedBuildIds] = useGlobalState<string[]>('pinnedBuildIds', [])
  const [rawEditMode, setRawEditMode] = useState(false)
  const { getBuildField, clearBuildData } = useStore()
  const { resolved: resolvedTheme } = useTheme()

  // 舊版存檔相容：保證永遠為合法的內建流派 ID 字串陣列
  const deletedBuiltInBuildIds = useMemo<string[]>(() => {
    if (!Array.isArray(rawDeletedBuiltInIds)) return []
    return [...new Set(rawDeletedBuiltInIds.filter((id): id is string => typeof id === 'string' && BUILT_IN_ID_SET.has(id)))]
  }, [rawDeletedBuiltInIds])

  const deletedBuiltInSet = useMemo(() => new Set(deletedBuiltInBuildIds), [deletedBuiltInBuildIds])

  const deletedBuiltInBuilds = useMemo<BuildGuide[]>(
    () => builtInBuilds.filter((b) => deletedBuiltInSet.has(b.id)),
    [deletedBuiltInSet],
  )

  const allBuilds = useMemo<BuildGuide[]>(() => {
    const visibleBuiltIns = builtInBuilds.filter((b) => !deletedBuiltInSet.has(b.id))
    const filteredCustom = (Array.isArray(customBuilds) ? customBuilds : []).filter(
      (b) => b && typeof b.id === 'string' && !BUILT_IN_ID_SET.has(b.id),
    )
    return [...visibleBuiltIns, ...filteredCustom]
  }, [customBuilds, deletedBuiltInSet])

  const activeBuild = useMemo<BuildGuide | null>(
    () => allBuilds.find((b) => b.id === activeBuildId) ?? allBuilds[0] ?? null,
    [allBuilds, activeBuildId],
  )

  const hasBuilds = allBuilds.length > 0
  const build = activeBuild ?? STANDALONE_FALLBACK_BUILD

  const isCustomBuild = Boolean(activeBuild?.isCustom)
  const editMode = isCustomBuild && rawEditMode

  const isBuiltInBuild = useCallback((id: string) => BUILT_IN_ID_SET.has(id), [])

  const setEditMode = useCallback(
    (next: boolean) => {
      if (!isCustomBuild) {
        setRawEditMode(false)
        return
      }
      setRawEditMode(next)
    },
    [isCustomBuild],
  )

  // 切換流派或深／淺主題時動態套用主題色 CSS Variables（0 流派時自動套用預設古銅金主題）
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--ui-gold', ensureContrastForTheme(build.theme.gold, resolvedTheme, '#9a6b2f'))
    root.style.setProperty('--ui-ice', ensureContrastForTheme(build.theme.ice, resolvedTheme, '#0284c7'))
    root.style.setProperty('--ui-gas', ensureContrastForTheme(build.theme.gas, resolvedTheme, '#15803d'))
    root.style.setProperty('--ui-fire', ensureContrastForTheme(build.theme.fire, resolvedTheme, '#c2410c'))
    document.title = activeBuild ? `PoE2 Build Hub｜${activeBuild.shortTitle}` : 'PoE2 Build Hub'
  }, [activeBuild, build.theme, resolvedTheme])

  const selectBuild = useCallback(
    (id: string) => {
      if (allBuilds.some((b) => b.id === id)) {
        setActiveBuildId(id)
        setRawEditMode(false)
      }
    },
    [allBuilds, setActiveBuildId],
  )

  const createCustomBuild = useCallback(
    (input: NewCustomBuildInput) => {
      const created = createBlankCustomBuild(input)
      setCustomBuilds((prev) => [...(Array.isArray(prev) ? prev : []), created])
      setActiveBuildId(created.id)
      setRawEditMode(true)
      return created
    },
    [setCustomBuilds, setActiveBuildId],
  )

  const duplicateBuild = useCallback(
    (source: BuildGuide, customTitle?: string) => {
      const cloned = cloneAsCustomBuild(source, customTitle)
      setCustomBuilds((prev) => [...(Array.isArray(prev) ? prev : []), cloned])
      setActiveBuildId(cloned.id)
      setRawEditMode(true)
      return cloned
    },
    [setCustomBuilds, setActiveBuildId],
  )

  const updateActiveBuild = useCallback(
    (updater: (prev: BuildGuide) => BuildGuide) => {
      if (!activeBuild?.isCustom) return
      const targetId = activeBuild.id
      setCustomBuilds((prev) => {
        const list = Array.isArray(prev) ? prev : []
        return list.map((item) => {
          if (item.id !== targetId) return item
          const next = updater(item)
          return { ...next, id: targetId, isCustom: true, isDemo: false }
        })
      })
    },
    [activeBuild, setCustomBuilds],
  )

  const renameCustomBuild = useCallback(
    (id: string, title: string, shortTitle?: string) => {
      const clean = title.trim()
      if (!clean) return
      setCustomBuilds((prev) =>
        (Array.isArray(prev) ? prev : []).map((b) =>
          b.id === id
            ? {
                ...b,
                title: clean,
                shortTitle: (shortTitle?.trim() || clean).slice(0, 16),
                overview: { ...b.overview, hero: { ...b.overview.hero, title: clean } },
              }
            : b,
        ),
      )
    },
    [setCustomBuilds],
  )

  const importCustomBuild = useCallback(
    (raw: unknown) => {
      const res = validateCustomBuild(raw)
      if (!res.ok) return res
      const imported = res.build
      if (BUILT_IN_ID_SET.has(imported.id)) {
        return { ok: false as const, error: `ID「${imported.id}」與內建流派重複，請修改 JSON 中的 id 後再匯入。` }
      }
      setCustomBuilds((prev) => {
        const list = Array.isArray(prev) ? prev : []
        const exists = list.some((x) => x.id === imported.id)
        return exists ? list.map((x) => (x.id === imported.id ? imported : x)) : [...list, imported]
      })
      setActiveBuildId(imported.id)
      setRawEditMode(false)
      return { ok: true as const, build: imported }
    },
    [setCustomBuilds, setActiveBuildId],
  )

  const deleteBuild = useCallback(
    (id: string, opts?: { clearProgress?: boolean }): DeleteBuildResult | null => {
      const target = allBuilds.find((b) => b.id === id)
      if (!target) return null

      const wasBuiltIn = BUILT_IN_ID_SET.has(id)
      const wasActive = activeBuild?.id === id
      const remaining = allBuilds.filter((b) => b.id !== id)

      if (wasBuiltIn) {
        setRawDeletedBuiltInIds((prev) => {
          const list = Array.isArray(prev) ? prev : []
          return list.includes(id) ? list : [...list, id]
        })
        if (opts?.clearProgress) {
          clearBuildData(id)
        }
      } else {
        setCustomBuilds((prev) => (Array.isArray(prev) ? prev.filter((b) => b.id !== id) : []))
        clearBuildData(id)
      }

      // 同步移除釘選狀態，避免 Quick Resume 或釘選牆殘留幽靈 ID
      setPinnedBuildIds((prev) => (Array.isArray(prev) ? prev.filter((x) => x !== id) : []))

      if (wasActive || !remaining.some((b) => b.id === activeBuildId)) {
        setActiveBuildId(remaining[0]?.id ?? '')
        setRawEditMode(false)
      }

      return {
        deleted: target,
        wasBuiltIn,
        wasActive,
        remainingCount: remaining.length,
      }
    },
    [
      activeBuild?.id,
      activeBuildId,
      allBuilds,
      clearBuildData,
      setActiveBuildId,
      setCustomBuilds,
      setPinnedBuildIds,
      setRawDeletedBuiltInIds,
    ],
  )

  const deleteCustomBuild = useCallback(
    (id: string) => {
      deleteBuild(id)
    },
    [deleteBuild],
  )

  const restoreBuiltInBuild = useCallback(
    (id: string): BuildGuide | null => {
      const target = builtInBuilds.find((b) => b.id === id)
      if (!target) return null
      setRawDeletedBuiltInIds((prev) => (Array.isArray(prev) ? prev.filter((x) => x !== id) : []))
      if (allBuilds.length === 0) {
        setActiveBuildId(id)
      }
      return target
    },
    [allBuilds.length, setActiveBuildId, setRawDeletedBuiltInIds],
  )

  const restoreAllBuiltInBuilds = useCallback((): number => {
    const count = deletedBuiltInBuildIds.length
    if (count === 0) return 0
    setRawDeletedBuiltInIds([])
    if (allBuilds.length === 0 && builtInBuilds[0]) {
      setActiveBuildId(builtInBuilds[0].id)
    }
    return count
  }, [allBuilds.length, deletedBuiltInBuildIds.length, setActiveBuildId, setRawDeletedBuiltInIds])

  const getBuildProgress = useCallback(
    (b: BuildGuide): BuildProgress => {
      const checks = getBuildField<Record<string, boolean>>(b.id, 'leveling-checks', {})
      const ids = b.levelingStages.flatMap((s) => s.items.map((i) => i.id))
      const total = ids.length
      const done = ids.filter((id) => !!checks[id]).length
      const pct = total > 0 ? Math.round((done / total) * 100) : 0
      return { done, total, pct }
    },
    [getBuildField],
  )

  const value = useMemo<BuildContextValue>(
    () => ({
      build,
      activeBuild,
      hasBuilds,
      allBuilds,
      customBuilds: Array.isArray(customBuilds) ? customBuilds : [],
      deletedBuiltInBuildIds,
      deletedBuiltInBuilds,
      isBuiltInBuild,
      isCustomBuild,
      editMode,
      setEditMode,
      selectBuild,
      createCustomBuild,
      duplicateBuild,
      updateActiveBuild,
      renameCustomBuild,
      importCustomBuild,
      deleteBuild,
      deleteCustomBuild,
      restoreBuiltInBuild,
      restoreAllBuiltInBuilds,
      getBuildProgress,
    }),
    [
      build,
      activeBuild,
      hasBuilds,
      allBuilds,
      customBuilds,
      deletedBuiltInBuildIds,
      deletedBuiltInBuilds,
      isBuiltInBuild,
      isCustomBuild,
      editMode,
      setEditMode,
      selectBuild,
      createCustomBuild,
      duplicateBuild,
      updateActiveBuild,
      renameCustomBuild,
      importCustomBuild,
      deleteBuild,
      deleteCustomBuild,
      restoreBuiltInBuild,
      restoreAllBuiltInBuilds,
      getBuildProgress,
    ],
  )

  return <BuildContext.Provider value={value}>{children}</BuildContext.Provider>
}

export function useBuild(): BuildContextValue {
  const ctx = useContext(BuildContext)
  if (!ctx) throw new Error('useBuild must be used inside <BuildProvider>')
  return ctx
}

/** 嚴格依當前 buildId 隔離的持久化狀態（同步寫入 user-data.json） */
export function useBuildState<T>(
  field: BuildScopedField,
  initial: T,
): [T, (updater: T | ((prev: T) => T)) => void] {
  const { build } = useBuild()
  const { getBuildField, setBuildField } = useStore()
  const value = getBuildField<T>(build.id, field, initial)
  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => setBuildField<T>(build.id, field, updater, initial),
    [build.id, field, initial, setBuildField],
  )
  return [value, setValue]
}
