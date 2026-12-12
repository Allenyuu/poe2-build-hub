import { createContext, useCallback, useContext, useEffect, useMemo } from 'react'
import type { ReactNode } from 'react'
import { builtInBuilds, DEFAULT_BUILD_ID, validateCustomBuild } from '../data/builds'
import type { BuildScopedField } from '../data/shared/siteConfig'
import type { BuildGuide } from '../types/build'
import { useGlobalState, useStore } from './StoreContext'

interface BuildProgress {
  done: number
  total: number
  pct: number
}

interface BuildContextValue {
  build: BuildGuide
  allBuilds: BuildGuide[]
  customBuilds: BuildGuide[]
  selectBuild: (id: string) => void
  importCustomBuild: (raw: unknown) => { ok: true; build: BuildGuide } | { ok: false; error: string }
  deleteCustomBuild: (id: string) => void
  getBuildProgress: (b: BuildGuide) => BuildProgress
}

const BuildContext = createContext<BuildContextValue | null>(null)

export function BuildProvider({ children }: { children: ReactNode }) {
  const [activeBuildId, setActiveBuildId] = useGlobalState<string>('activeBuildId', DEFAULT_BUILD_ID)
  const [customBuilds, setCustomBuilds] = useGlobalState<BuildGuide[]>('customBuilds', [])
  const { getBuildField } = useStore()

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

  // 切換流派時動態套用主題色 CSS Variables
  useEffect(() => {
    const root = document.documentElement
    root.style.setProperty('--color-gold', build.theme.gold)
    root.style.setProperty('--color-ice', build.theme.ice)
    root.style.setProperty('--color-gas', build.theme.gas)
    root.style.setProperty('--color-fire', build.theme.fire)
    document.title = `PoE2 Build Hub｜${build.shortTitle}`
  }, [build])

  const selectBuild = useCallback(
    (id: string) => {
      if (allBuilds.some((b) => b.id === id)) {
        setActiveBuildId(id)
      }
    },
    [allBuilds, setActiveBuildId],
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
      return { ok: true as const, build: imported }
    },
    [setCustomBuilds, setActiveBuildId],
  )

  const deleteCustomBuild = useCallback(
    (id: string) => {
      setCustomBuilds((prev) => (Array.isArray(prev) ? prev.filter((b) => b.id !== id) : []))
      if (activeBuildId === id) setActiveBuildId(DEFAULT_BUILD_ID)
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
      selectBuild,
      importCustomBuild,
      deleteCustomBuild,
      getBuildProgress,
    }),
    [build, allBuilds, customBuilds, selectBuild, importCustomBuild, deleteCustomBuild, getBuildProgress],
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
