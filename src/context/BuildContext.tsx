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

interface BuildProgress {
  done: number
  total: number
  pct: number
}

interface BuildContextValue {
  build: BuildGuide
  allBuilds: BuildGuide[]
  customBuilds: BuildGuide[]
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
  deleteCustomBuild: (id: string) => void
  getBuildProgress: (b: BuildGuide) => BuildProgress
}

const BuildContext = createContext<BuildContextValue | null>(null)

export function BuildProvider({ children }: { children: ReactNode }) {
  const [activeBuildId, setActiveBuildId] = useGlobalState<string>('activeBuildId', DEFAULT_BUILD_ID)
  const [customBuilds, setCustomBuilds] = useGlobalState<BuildGuide[]>('customBuilds', [])
  const [rawEditMode, setRawEditMode] = useState(false)
  const { getBuildField } = useStore()
  const { resolved: resolvedTheme } = useTheme()

  const allBuilds = useMemo<BuildGuide[]>(() => {
    const builtInIds = new Set(builtInBuilds.map((b) => b.id))
    const filteredCustom = (Array.isArray(customBuilds) ? customBuilds : []).filter(
      (b) => b && typeof b.id === 'string' && !builtInIds.has(b.id),
    )
    return [...builtInBuilds, ...filteredCustom]
  }, [customBuilds])

  const build = useMemo(
    () => allBuilds.find((b) => b.id === activeBuildId) ?? builtInBuilds[0],
    [allBuilds, activeBuildId],
  )

  const isCustomBuild = Boolean(build.isCustom)
  const editMode = isCustomBuild && rawEditMode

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

  // 切換流派或深／淺主題時動態套用主題色 CSS Variables（淺色下確保高對比度）
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--ui-gold', ensureContrastForTheme(build.theme.gold, resolvedTheme, '#9a6b2f'))
    root.style.setProperty('--ui-ice', ensureContrastForTheme(build.theme.ice, resolvedTheme, '#0284c7'))
    root.style.setProperty('--ui-gas', ensureContrastForTheme(build.theme.gas, resolvedTheme, '#15803d'))
    root.style.setProperty('--ui-fire', ensureContrastForTheme(build.theme.fire, resolvedTheme, '#c2410c'))
    document.title = `PoE2 Build Hub｜${build.shortTitle}`
  }, [build, resolvedTheme])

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
      if (!build.isCustom) return
      const targetId = build.id
      setCustomBuilds((prev) => {
        const list = Array.isArray(prev) ? prev : []
        return list.map((item) => {
          if (item.id !== targetId) return item
          const next = updater(item)
          return { ...next, id: targetId, isCustom: true, isDemo: false }
        })
      })
    },
    [build.id, build.isCustom, setCustomBuilds],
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
      if (builtInBuilds.some((b) => b.id === imported.id)) {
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

  const deleteCustomBuild = useCallback(
    (id: string) => {
      setCustomBuilds((prev) => (Array.isArray(prev) ? prev.filter((b) => b.id !== id) : []))
      if (activeBuildId === id) {
        setActiveBuildId(DEFAULT_BUILD_ID)
        setRawEditMode(false)
      }
    },
    [activeBuildId, setCustomBuilds, setActiveBuildId],
  )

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
      allBuilds,
      customBuilds: Array.isArray(customBuilds) ? customBuilds : [],
      isCustomBuild,
      editMode,
      setEditMode,
      selectBuild,
      createCustomBuild,
      duplicateBuild,
      updateActiveBuild,
      renameCustomBuild,
      importCustomBuild,
      deleteCustomBuild,
      getBuildProgress,
    }),
    [
      build,
      allBuilds,
      customBuilds,
      isCustomBuild,
      editMode,
      setEditMode,
      selectBuild,
      createCustomBuild,
      duplicateBuild,
      updateActiveBuild,
      renameCustomBuild,
      importCustomBuild,
      deleteCustomBuild,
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
