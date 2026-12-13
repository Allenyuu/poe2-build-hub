import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { BuildProvider, useBuild } from './context/BuildContext'
import { SearchProvider, useSearch } from './context/SearchContext'
import { StoreProvider, useGlobalState, useStore } from './context/StoreContext'
import { ThemeProvider } from './context/ThemeContext'
import { ToastProvider, useToast } from './context/ToastContext'
import { platformConfig, tabs } from './data/shared/siteConfig'
import type { BuildGuide, TabId } from './types/build'
import type { UpdateStatus, WindowLayoutMode } from './vite-env'
import { CommandPalette } from './components/CommandPalette'
import type { ToolsSectionId } from './components/CommandPalette'
import { DeleteBuildModal } from './components/DeleteBuildModal'
import { FaqModal } from './components/FaqModal'
import { Header } from './components/Header'
import { NotesDrawer } from './components/NotesDrawer'
import { Sidebar } from './components/Sidebar'
import type { AppView } from './components/Sidebar'
import { Titlebar } from './components/Titlebar'
import type { StartupPagePref } from './components/Titlebar'
import { UpdateModal } from './components/UpdateModal'
import { FOCUS_EVENT } from './hooks/hooks'
import { buildSearchIndex } from './lib/searchIndex'
import type { SearchEntry } from './lib/searchIndex'
import { cx } from './lib/styles'
import { GearPage } from './pages/GearPage'
import { HomePage } from './pages/HomePage'
import { LevelingPage } from './pages/LevelingPage'
import { OverviewPage } from './pages/OverviewPage'
import { PassivePage } from './pages/PassivePage'
import { SkillsPage } from './pages/SkillsPage'
import { ToolsPage } from './pages/ToolsPage'

const validTabs = new Set<TabId>(tabs.map((t) => t.id))

function useIsWideViewport() {
  const [wide, setWide] = useState<boolean>(() => (typeof window !== 'undefined' ? window.innerWidth >= 960 : true))
  useEffect(() => {
    const onResize = () => setWide(window.innerWidth >= 960)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])
  return wide
}

function AppInner() {
  const { ready } = useStore()
  const {
    activeBuild,
    hasBuilds,
    isBuiltInBuild,
    selectBuild,
    deleteBuild,
    restoreBuiltInBuild,
  } = useBuild()
  const { active: searchActive, matches } = useSearch()
  const { pushToast } = useToast()

  const bridge = typeof window !== 'undefined' ? window.poe2Desktop : undefined
  const appVersion = bridge?.appVersion ?? __APP_VERSION__

  const [storedTab, setTab] = useGlobalState<TabId>('activeTab', 'overview')
  const [compact, setCompact] = useGlobalState<boolean>('compactMode', false)
  const [startupPage, setStartupPage] = useGlobalState<StartupPagePref>('startupPage', 'home')
  const [skippedVersion, setSkippedVersion] = useGlobalState<string>('skippedVersion', '')
  const [storedLayoutMode, setStoredLayoutMode] = useGlobalState<WindowLayoutMode>('windowLayoutMode', 'desktop')

  const [view, setView] = useState<AppView>('home')
  const [viewInitialized, setViewInitialized] = useState(false)
  const [standaloneTool, setStandaloneTool] = useState<ToolsSectionId>('dps')
  const [notesOpen, setNotesOpen] = useState(false)
  const [faqOpen, setFaqOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [pendingDeleteBuild, setPendingDeleteBuild] = useState<BuildGuide | null>(null)

  // 更新彈窗狀態與開發測試模擬控制
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>({ phase: 'idle' })
  const [updateModalOpen, setUpdateModalOpen] = useState(false)
  const [updateMinimized, setUpdateMinimized] = useState(false)
  const [simulatingUpdate, setSimulatingUpdate] = useState(false)
  const simTimerRef = useRef<number | null>(null)
  const skippedRef = useRef(skippedVersion)
  skippedRef.current = skippedVersion

  const isWideViewport = useIsWideViewport()
  const hasDesktopSidebar = isWideViewport && storedLayoutMode !== 'overlay'
  const tab: TabId = validTabs.has(storedTab) ? storedTab : 'overview'

  // 啟動行為：預設開啟「自訂首頁」，若設定為自動續開上次流派且至少有 1 個流派才進入流派頁
  useEffect(() => {
    if (!ready || viewInitialized) return
    setView(startupPage === 'last-build' && hasBuilds ? 'build' : 'home')
    setViewInitialized(true)
  }, [hasBuilds, ready, startupPage, viewInitialized])

  // 防呆保護：若流派全部被刪光時正停留在流派頁，立即安全退回首頁總部
  useEffect(() => {
    if (view === 'build' && !activeBuild) {
      setView('home')
    }
  }, [activeBuild, view])

  // 同步 Electron 視窗模式與自動更新事件
  useEffect(() => {
    if (!bridge?.isElectron) return
    let alive = true
    bridge
      .getWindowState()
      .then((s) => {
        if (!alive) return
        if (s.layoutMode === 'overlay' || s.layoutMode === 'desktop') {
          setStoredLayoutMode(s.layoutMode)
        }
      })
      .catch(() => {})

    const offLayout = bridge.onLayoutChange((mode) => {
      if (alive) setStoredLayoutMode(mode)
    })

    const offUpdate = bridge.onUpdateStatus((st) => {
      if (!alive) return
      setSimulatingUpdate(false)
      setUpdateStatus(st)

      if (st.phase === 'available') {
        const latestVer = st.latestVersion || st.version || ''
        if (st.manual || (latestVer && latestVer !== skippedRef.current)) {
          setUpdateMinimized(false)
          setUpdateModalOpen(true)
        }
      } else if (st.phase === 'downloaded') {
        setUpdateModalOpen(true)
      } else if (st.phase === 'not-available' && st.manual) {
        pushToast(st.message || `目前已是最新版本（v${appVersion}）`, 'ok')
      } else if (st.phase === 'error') {
        if (st.manual) {
          pushToast(`檢查更新失敗：${st.message || '請確認網路連線'}`, 'warn')
        } else {
          // 啟動背景靜默檢查失敗不打擾使用者
          console.debug('[autoUpdater] background check error:', st.message)
        }
      }
    })

    return () => {
      alive = false
      offLayout()
      offUpdate()
    }
  }, [appVersion, bridge, pushToast, setStoredLayoutMode])

  // 全域 Ctrl + K 快速跳轉指令面板快捷鍵
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  useEffect(() => {
    return () => {
      if (simTimerRef.current !== null) window.clearInterval(simTimerRef.current)
    }
  }, [])

  const handleToggleLayoutMode = useCallback(async () => {
    const next: WindowLayoutMode = storedLayoutMode === 'overlay' ? 'desktop' : 'overlay'
    setStoredLayoutMode(next)
    if (bridge?.setLayoutMode) {
      await bridge.setLayoutMode(next)
    }
    pushToast(next === 'overlay' ? '已切換為側邊浮窗模式（480×860）' : '已切回桌面寬版模式（1280×820）', 'info')
  }, [bridge, pushToast, setStoredLayoutMode, storedLayoutMode])

  const handleCheckUpdate = useCallback(async () => {
    if (!bridge) {
      pushToast('目前為瀏覽器預覽模式，請於 Electron 桌面版檢查更新。', 'info')
      return
    }
    setUpdateStatus({ phase: 'checking', manual: true, currentVersion: appVersion })
    const res = await bridge.checkForUpdates()
    if (res.phase === 'dev-disabled') {
      setUpdateStatus({ phase: 'idle' })
      pushToast(res.message || '開發模式停用自動更新（可在 ⚙️ 選單點預覽更新彈窗）。', 'info')
      return
    }
    if (res.phase === 'available') {
      setUpdateStatus(res)
      setUpdateMinimized(false)
      setUpdateModalOpen(true)
    } else if (res.phase === 'not-available') {
      setUpdateStatus(res)
      pushToast(res.message || `目前已是最新版本（v${appVersion}）`, 'ok')
    } else if (res.phase === 'error') {
      setUpdateStatus(res)
      pushToast(`檢查更新失敗：${res.message || '連線異常'}`, 'warn')
    }
  }, [appVersion, bridge, pushToast])

  // 開發模式測試輔助：模擬完整三段更新彈窗流程
  const handlePreviewUpdateModal = useCallback(() => {
    if (simTimerRef.current !== null) {
      window.clearInterval(simTimerRef.current)
      simTimerRef.current = null
    }
    setSimulatingUpdate(true)
    setUpdateMinimized(false)
    setUpdateStatus({
      phase: 'available',
      manual: true,
      currentVersion: appVersion,
      latestVersion: '0.2.0',
      version: '0.2.0',
      releaseDate: new Date().toISOString().slice(0, 10),
      releaseNotes:
        '• 全新深色（Obsidian Dark）／淺色（Warm Parchment）雙主題系統\n• PC 寬版桌面側邊欄格局 ＋ 一鍵切換側邊浮窗模式（480×860）\n• 預設可自訂首頁總部（Home Hub）與 5 大拖排模組\n• 全域 Ctrl+K 快速跳轉指令面板與右下角防抖動 Toast\n• 啟動自動檢查更新與居中三段式下載安裝彈窗',
    })
    setUpdateModalOpen(true)
  }, [appVersion])

  const handleStartDownload = useCallback(() => {
    if (simulatingUpdate) {
      let pct = 0
      const totalBytes = 94 * 1024 * 1024
      setUpdateStatus((prev) => ({
        ...prev,
        phase: 'downloading',
        percent: 0,
        bytesPerSecond: 4.4 * 1024 * 1024,
        transferred: 0,
        total: totalBytes,
      }))
      simTimerRef.current = window.setInterval(() => {
        pct = Math.min(100, pct + 14)
        const speed = (3.8 + Math.random() * 1.4) * 1024 * 1024
        if (pct >= 100) {
          if (simTimerRef.current !== null) {
            window.clearInterval(simTimerRef.current)
            simTimerRef.current = null
          }
          setUpdateStatus((prev) => ({ ...prev, phase: 'downloaded', percent: 100 }))
        } else {
          setUpdateStatus((prev) => ({
            ...prev,
            phase: 'downloading',
            percent: pct,
            bytesPerSecond: Math.round(speed),
            transferred: Math.round((totalBytes * pct) / 100),
            total: totalBytes,
          }))
        }
      }, 320)
      return
    }
    setUpdateStatus((prev) => ({ ...prev, phase: 'downloading', percent: 0 }))
    void bridge?.downloadUpdate()
  }, [bridge, simulatingUpdate])

  const handleInstallNow = useCallback(() => {
    if (simulatingUpdate) {
      setUpdateModalOpen(false)
      setUpdateMinimized(false)
      setSimulatingUpdate(false)
      setUpdateStatus({ phase: 'idle' })
      pushToast('開發模擬完成：正式版將立即重啟並安裝新版！', 'ok')
      return
    }
    void bridge?.quitAndInstall()
  }, [bridge, pushToast, simulatingUpdate])

  const handleOpenBuild = useCallback(
    (buildId: string) => {
      selectBuild(buildId)
      setView('build')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [selectBuild],
  )

  const handleExportSingleBuild = useCallback(
    (target: BuildGuide) => {
      const blob = new Blob([JSON.stringify(target, null, 2)], { type: 'application/json;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${target.id}-build.json`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
      pushToast(`已匯出「${target.shortTitle}」JSON 備份檔`, 'ok')
    },
    [pushToast],
  )

  const handleConfirmDeleteBuild = useCallback(
    (opts: { clearProgress: boolean }) => {
      if (!pendingDeleteBuild) return
      const target = pendingDeleteBuild
      const wasViewingTarget = view === 'build' && activeBuild?.id === target.id
      const res = deleteBuild(target.id, opts)
      setPendingDeleteBuild(null)
      if (!res) return

      if (wasViewingTarget || res.remainingCount === 0) {
        setView('home')
      }

      if (res.wasBuiltIn) {
        pushToast(`已移除內建流派「${res.deleted.shortTitle}」`, 'info', {
          durationMs: 6000,
          action: {
            label: '復原',
            onClick: () => {
              const restored = restoreBuiltInBuild(res.deleted.id)
              if (restored) pushToast(`已復原內建流派「${restored.shortTitle}」`, 'ok')
            },
          },
        })
      } else {
        pushToast(`已永久刪除自訂流派「${res.deleted.shortTitle}」`, 'warn')
      }
    },
    [activeBuild?.id, deleteBuild, pendingDeleteBuild, pushToast, restoreBuiltInBuild, view],
  )

  const changeTab = useCallback(
    (t: TabId) => {
      if (!activeBuild) {
        setView('home')
        return
      }
      setTab(t)
      setView('build')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [activeBuild, setTab],
  )

  const openStandaloneTool = useCallback((tool: ToolsSectionId) => {
    setStandaloneTool(tool)
    setView('tools')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const navigate = useCallback(
    (entry: SearchEntry) => {
      if (entry.id.startsWith('faq-')) {
        setFaqOpen(true)
        return
      }
      setTab(entry.tab)
      setView('build')
      window.setTimeout(() => {
        window.dispatchEvent(new CustomEvent<string>(FOCUS_EVENT, { detail: entry.id }))
        window.setTimeout(() => {
          const el = document.getElementById(entry.id)
          if (!el) return
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
          el.classList.remove('flash')
          void el.offsetWidth
          el.classList.add('flash')
        }, 90)
      }, 40)
    },
    [setTab],
  )

  // 側邊欄搜尋命中計數
  const countByTab = useMemo(() => {
    if (!searchActive || !activeBuild) return {}
    const idx = buildSearchIndex(activeBuild)
    const m: Partial<Record<TabId, number>> = {}
    idx.forEach((e) => {
      if (matches(`${e.title} ${e.text}`)) m[e.tab] = (m[e.tab] ?? 0) + 1
    })
    return m
  }, [activeBuild, matches, searchActive])

  const breadcrumb = useMemo(() => {
    if (view === 'home') return '首頁總部'
    if (view === 'tools') return '獨立實戰工具箱'
    if (!activeBuild) return '首頁總部'
    const activeTabMeta = tabs.find((t) => t.id === tab)
    return `${activeBuild.shortTitle} / ${activeTabMeta?.short ?? '總覽'}`
  }, [activeBuild, tab, view])

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink text-sm text-gold">
        正在載入本機存檔…
      </div>
    )
  }

  return (
    <div className={cx('min-h-screen bg-ink text-bone', compact && 'compact-hud')}>
      {/* 頂部精簡無邊框標題列 */}
      <Titlebar
        breadcrumb={breadcrumb}
        isHome={view === 'home'}
        onGoHome={() => setView('home')}
        onOpenCommandPalette={() => setPaletteOpen(true)}
        layoutMode={storedLayoutMode}
        onToggleLayoutMode={() => void handleToggleLayoutMode()}
        compact={compact}
        onToggleCompact={() => setCompact((v) => !v)}
        startupPage={startupPage}
        onChangeStartupPage={setStartupPage}
        notesOpen={notesOpen}
        onToggleNotes={() => setNotesOpen((v) => !v)}
        updateStatus={updateStatus}
        onCheckUpdate={() => void handleCheckUpdate()}
        onPreviewUpdateModal={import.meta.env.DEV ? handlePreviewUpdateModal : undefined}
      />

      {/* PC 寬版桌面格局（左側固定側邊欄 ＋ 右側寬闊主工作區）；窄版自動降級 */}
      <div className="flex min-h-[calc(100vh-2.5rem)]">
        {hasDesktopSidebar && (
          <Sidebar
            view={view}
            tab={tab}
            onGoHome={() => setView('home')}
            onSelectTab={changeTab}
            onOpenBuild={handleOpenBuild}
            onOpenStandaloneTools={() => setView('tools')}
            onRequestDeleteBuild={setPendingDeleteBuild}
            notesOpen={notesOpen}
            onToggleNotes={() => setNotesOpen((v) => !v)}
            onOpenFaq={() => setFaqOpen(true)}
            countByTab={countByTab}
          />
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          {view === 'build' && activeBuild && (
            <Header
              tab={tab}
              onTab={changeTab}
              onNavigate={navigate}
              onRequestDeleteBuild={setPendingDeleteBuild}
              hasDesktopSidebar={hasDesktopSidebar}
            />
          )}

          <main
            key={view === 'build' && activeBuild ? activeBuild.id : view}
            className="mx-auto w-full max-w-[1440px] flex-1 space-y-3.5 px-3 py-3.5 sm:px-5 sm:py-4"
          >
            {view === 'home' && (
              <HomePage
                onOpenBuild={handleOpenBuild}
                onOpenTool={openStandaloneTool}
                onRequestDeleteBuild={setPendingDeleteBuild}
              />
            )}
            {view === 'tools' && (
              <ToolsPage
                initialSubTab={standaloneTool}
                standalone
                onBackHome={() => setView('home')}
              />
            )}
            {view === 'build' && activeBuild && (
              <>
                {tab === 'overview' && <OverviewPage />}
                {tab === 'leveling' && <LevelingPage />}
                {tab === 'skills' && <SkillsPage />}
                {tab === 'passive' && <PassivePage />}
                {tab === 'gear' && <GearPage />}
                {tab === 'tools' && <ToolsPage />}
              </>
            )}
          </main>

          <footer className="compact-hide border-t border-line/70">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-[10px] text-dim sm:px-5">
              <span>{platformConfig.gameVersion} · 數值與譯名以遊戲內為準；資料全存本機，不讀取遊戲記憶體。</span>
              <span className="font-mono">Ctrl + K 快速跳轉</span>
            </div>
          </footer>
        </div>
      </div>

      {/* 全域彈窗與抽屜 */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        layoutMode={storedLayoutMode}
        compact={compact}
        onGoHome={() => setView('home')}
        onSelectBuild={handleOpenBuild}
        onOpenTab={changeTab}
        onOpenStandaloneTool={openStandaloneTool}
        onNavigateEntry={navigate}
        onToggleLayoutMode={() => void handleToggleLayoutMode()}
        onToggleCompact={() => setCompact((v) => !v)}
        onToggleNotes={() => setNotesOpen((v) => !v)}
        onOpenFaq={() => setFaqOpen(true)}
        onCheckUpdate={() => void handleCheckUpdate()}
      />

      <UpdateModal
        open={updateModalOpen}
        minimized={updateMinimized}
        status={updateStatus}
        currentVersion={appVersion}
        isSimulated={simulatingUpdate}
        onDownload={handleStartDownload}
        onRemindLater={() => {
          setUpdateModalOpen(false)
          setSimulatingUpdate(false)
        }}
        onSkipVersion={(ver) => {
          setSkippedVersion(ver)
          setUpdateModalOpen(false)
          setSimulatingUpdate(false)
          pushToast(`已略過 v${ver} 更新通知`, 'info')
        }}
        onMinimizeBackground={() => {
          setUpdateModalOpen(false)
          setUpdateMinimized(true)
        }}
        onRestoreModal={() => {
          setUpdateMinimized(false)
          setUpdateModalOpen(true)
        }}
        onInstallNow={handleInstallNow}
        onInstallOnQuit={() => {
          setUpdateModalOpen(false)
          setUpdateMinimized(false)
          pushToast('已排程於下次關閉程式時自動安裝新版', 'ok')
        }}
      />

      <DeleteBuildModal
        target={pendingDeleteBuild}
        isBuiltIn={pendingDeleteBuild ? isBuiltInBuild(pendingDeleteBuild.id) : false}
        onClose={() => setPendingDeleteBuild(null)}
        onConfirm={handleConfirmDeleteBuild}
        onExportBackup={handleExportSingleBuild}
      />

      <NotesDrawer open={notesOpen} onClose={() => setNotesOpen(false)} />
      <FaqModal open={faqOpen} onClose={() => setFaqOpen(false)} />
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <ThemeProvider>
        <ToastProvider>
          <BuildProvider>
            <SearchProvider>
              <AppInner />
            </SearchProvider>
          </BuildProvider>
        </ToastProvider>
      </ThemeProvider>
    </StoreProvider>
  )
}
