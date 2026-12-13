import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { DEFAULT_BUILD_ID } from '../data/builds'
import { platformConfig } from '../data/shared/siteConfig'
import type { BuildScopedField } from '../data/shared/siteConfig'
import type { UserDataStore } from '../vite-env'

const BROWSER_STORE_KEY = `${platformConfig.storagePrefix}:user-data-v2`

const EMPTY_STORE: UserDataStore = {
  version: 2,
  migratedLegacy: false,
  global: {},
  builds: {},
}

const LEGACY_GLOBAL_FIELDS: Record<string, string> = {
  'active-tab': 'activeTab',
  'compact-mode': 'compactMode',
  'hide-unmatched': 'hideUnmatched',
  'vendor-lang': 'vendorLang',
  'trade-config': 'tradeConfig',
}

const LEGACY_BUILD_FIELDS = new Set<string>([
  'asc-route',
  'leveling-checks',
  'leveling-open',
  'perm-reward-checks',
  'vendor-checks',
  'vendor-overrides',
  'tree-links',
  'passive-level',
  'passive-view-mode',
  'custom-tree-image',
  'custom-tree-pins',
  'node-coord-overrides',
  'notes',
  'dps-state',
  'spirit-state',
  'resist-state',
  'waystone-state',
  'trade-saved-urls',
])

function safeParseJson(raw: string): unknown {
  try {
    return JSON.parse(raw)
  } catch {
    return raw
  }
}

/** 偵測並無損遷移舊版 localStorage 資料（poe2-merc-grenade:* 與 poe2-guide:*）至本機 JSON store */
function mergeLegacyLocalStorage(base: UserDataStore): { store: UserDataStore; migrated: boolean } {
  if (typeof window === 'undefined' || base.migratedLegacy) {
    return { store: base, migrated: false }
  }
  const ls = window.localStorage
  const next: UserDataStore = {
    version: 2,
    migratedLegacy: true,
    global: { ...base.global },
    builds: { ...base.builds },
  }
  const mercBucket: Record<string, unknown> = { ...(next.builds[DEFAULT_BUILD_ID] ?? {}) }
  let touched = false

  const oldPrefix = `${platformConfig.legacyPrefix}:`
  const v2GlobalPrefix = `${platformConfig.storagePrefix}:global:`
  const v2BuildPrefix = `${platformConfig.storagePrefix}:build:`

  for (let i = 0; i < ls.length; i++) {
    const key = ls.key(i)
    if (!key) continue
    const raw = ls.getItem(key)
    if (raw === null) continue

    if (key.startsWith(oldPrefix)) {
      const suffix = key.slice(oldPrefix.length)
      const val = safeParseJson(raw)
      if (LEGACY_GLOBAL_FIELDS[suffix]) {
        const gk = LEGACY_GLOBAL_FIELDS[suffix]
        if (next.global[gk] === undefined) {
          next.global[gk] = val
          touched = true
        }
      } else if (LEGACY_BUILD_FIELDS.has(suffix)) {
        if (mercBucket[suffix] === undefined) {
          mercBucket[suffix] = val
          touched = true
        }
      }
    } else if (key.startsWith(v2GlobalPrefix)) {
      const suffix = key.slice(v2GlobalPrefix.length)
      const mapped = LEGACY_GLOBAL_FIELDS[suffix] ?? suffix
      if (next.global[mapped] === undefined) {
        next.global[mapped] = safeParseJson(raw)
        touched = true
      }
    } else if (key.startsWith(v2BuildPrefix)) {
      const rest = key.slice(v2BuildPrefix.length)
      const sep = rest.indexOf(':')
      if (sep > 0) {
        const bid = rest.slice(0, sep)
        const field = rest.slice(sep + 1)
        const bucket = { ...(next.builds[bid] ?? {}) }
        if (bucket[field] === undefined) {
          bucket[field] = safeParseJson(raw)
          next.builds[bid] = bucket
          touched = true
        }
      }
    }
  }

  if (Object.keys(mercBucket).length > 0) {
    next.builds[DEFAULT_BUILD_ID] = mercBucket
  }
  return { store: next, migrated: touched }
}

function readBrowserStore(): UserDataStore {
  if (typeof window === 'undefined') return EMPTY_STORE
  try {
    const raw = window.localStorage.getItem(BROWSER_STORE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<UserDataStore>
      if (parsed && typeof parsed === 'object') {
        return {
          version: 2,
          migratedLegacy: Boolean(parsed.migratedLegacy),
          global: parsed.global && typeof parsed.global === 'object' ? parsed.global : {},
          builds: parsed.builds && typeof parsed.builds === 'object' ? parsed.builds : {},
        }
      }
    }
  } catch {
    /* ignore */
  }
  return EMPTY_STORE
}

interface StoreContextValue {
  ready: boolean
  store: UserDataStore
  getGlobal: <T>(key: string, fallback: T) => T
  setGlobal: <T>(key: string, updater: T | ((prev: T) => T), fallback: T) => void
  getBuildField: <T>(buildId: string, field: BuildScopedField, fallback: T) => T
  setBuildField: <T>(buildId: string, field: BuildScopedField, updater: T | ((prev: T) => T), fallback: T) => void
  clearBuildData: (buildId: string) => void
  replaceStore: (next: UserDataStore) => Promise<void>
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [store, setStore] = useState<UserDataStore>(() => {
    const initial = readBrowserStore()
    return mergeLegacyLocalStorage(initial).store
  })
  const [ready, setReady] = useState<boolean>(() => !window.poe2Desktop?.isElectron)

  const latestRef = useRef<UserDataStore>(store)
  latestRef.current = store
  const timerRef = useRef<number | null>(null)

  const persistNow = useCallback(async (data: UserDataStore) => {
    try {
      window.localStorage.setItem(BROWSER_STORE_KEY, JSON.stringify(data))
    } catch {
      /* ignore quota in browser mirror */
    }
    if (window.poe2Desktop?.writeUserData) {
      try {
        await window.poe2Desktop.writeUserData(data)
      } catch {
        /* ignore write failure */
      }
    }
  }, [])

  const schedulePersist = useCallback(
    (data: UserDataStore) => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current)
      timerRef.current = window.setTimeout(() => {
        timerRef.current = null
        void persistNow(data)
      }, 220)
    },
    [persistNow],
  )

  // Electron 啟動時從 userData/user-data.json 載入，若首次啟動則自動遷移舊 localStorage
  useEffect(() => {
    if (!window.poe2Desktop?.readUserData) {
      setReady(true)
      return
    }
    let alive = true
    window.poe2Desktop
      .readUserData()
      .then((disk) => {
        if (!alive) return
        const base: UserDataStore =
          disk && typeof disk === 'object'
            ? {
                version: 2,
                migratedLegacy: Boolean(disk.migratedLegacy),
                global: disk.global && typeof disk.global === 'object' ? disk.global : {},
                builds: disk.builds && typeof disk.builds === 'object' ? disk.builds : {},
              }
            : EMPTY_STORE
        const { store: merged, migrated } = mergeLegacyLocalStorage(base)
        latestRef.current = merged
        setStore(merged)
        setReady(true)
        if (migrated || !disk) {
          void persistNow(merged)
        }
      })
      .catch(() => {
        if (alive) setReady(true)
      })
    return () => {
      alive = false
    }
  }, [persistNow])

  // 關閉視窗前立即刷新未寫入的排程資料
  useEffect(() => {
    const flush = () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current)
        timerRef.current = null
        void persistNow(latestRef.current)
      }
    }
    window.addEventListener('beforeunload', flush)
    return () => window.removeEventListener('beforeunload', flush)
  }, [persistNow])

  const getGlobal = useCallback(
    <T,>(key: string, fallback: T): T => {
      const val = store.global[key]
      return val === undefined ? fallback : (val as T)
    },
    [store.global],
  )

  const setGlobal = useCallback(
    <T,>(key: string, updater: T | ((prev: T) => T), fallback: T) => {
      setStore((prev) => {
        const cur = prev.global[key] === undefined ? fallback : (prev.global[key] as T)
        const nextVal = typeof updater === 'function' ? (updater as (p: T) => T)(cur) : updater
        const next: UserDataStore = {
          ...prev,
          global: { ...prev.global, [key]: nextVal },
        }
        latestRef.current = next
        schedulePersist(next)
        return next
      })
    },
    [schedulePersist],
  )

  const getBuildField = useCallback(
    <T,>(buildId: string, field: BuildScopedField, fallback: T): T => {
      const bucket = store.builds[buildId]
      if (!bucket || bucket[field] === undefined) return fallback
      return bucket[field] as T
    },
    [store.builds],
  )

  const setBuildField = useCallback(
    <T,>(buildId: string, field: BuildScopedField, updater: T | ((prev: T) => T), fallback: T) => {
      setStore((prev) => {
        const bucket = prev.builds[buildId] ?? {}
        const cur = bucket[field] === undefined ? fallback : (bucket[field] as T)
        const nextVal = typeof updater === 'function' ? (updater as (p: T) => T)(cur) : updater
        const next: UserDataStore = {
          ...prev,
          builds: {
            ...prev.builds,
            [buildId]: { ...bucket, [field]: nextVal },
          },
        }
        latestRef.current = next
        schedulePersist(next)
        return next
      })
    },
    [schedulePersist],
  )

  const clearBuildData = useCallback(
    (buildId: string) => {
      setStore((prev) => {
        if (!(buildId in prev.builds)) return prev
        const nextBuilds = { ...prev.builds }
        delete nextBuilds[buildId]
        const next: UserDataStore = { ...prev, builds: nextBuilds }
        latestRef.current = next
        schedulePersist(next)
        return next
      })
    },
    [schedulePersist],
  )

  const replaceStore = useCallback(
    async (next: UserDataStore) => {
      const normalized: UserDataStore = {
        version: 2,
        migratedLegacy: true,
        global: next.global ?? {},
        builds: next.builds ?? {},
      }
      latestRef.current = normalized
      setStore(normalized)
      await persistNow(normalized)
    },
    [persistNow],
  )

  const value = useMemo<StoreContextValue>(
    () => ({ ready, store, getGlobal, setGlobal, getBuildField, setBuildField, clearBuildData, replaceStore }),
    [ready, store, getGlobal, setGlobal, getBuildField, setBuildField, clearBuildData, replaceStore],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>')
  return ctx
}

/** 全域共用持久化狀態（跨流派共享，同步至 user-data.json） */
export function useGlobalState<T>(key: string, initial: T): [T, (updater: T | ((prev: T) => T)) => void] {
  const { getGlobal, setGlobal } = useStore()
  const value = getGlobal<T>(key, initial)
  const setValue = useCallback(
    (updater: T | ((prev: T) => T)) => setGlobal<T>(key, updater, initial),
    [key, initial, setGlobal],
  )
  return [value, setValue]
}
