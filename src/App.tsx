import { useCallback } from 'react'
import { BuildProvider, useBuild } from './context/BuildContext'
import { SearchProvider } from './context/SearchContext'
import { StoreProvider, useGlobalState, useStore } from './context/StoreContext'
import { platformConfig, tabs } from './data/shared/siteConfig'
import type { TabId } from './types/build'
import { Header } from './components/Header'
import { FOCUS_EVENT } from './hooks/hooks'
import type { SearchEntry } from './lib/searchIndex'
import { cx } from './lib/styles'
import { OverviewPage } from './pages/OverviewPage'
import { LevelingPage } from './pages/LevelingPage'
import { SkillsPage } from './pages/SkillsPage'
import { PassivePage } from './pages/PassivePage'
import { GearPage } from './pages/GearPage'
import { ToolsPage } from './pages/ToolsPage'

const validTabs = new Set<TabId>(tabs.map((t) => t.id))

function AppInner() {
  const { ready } = useStore()
  const { build } = useBuild()
  const [storedTab, setTab] = useGlobalState<TabId>('activeTab', 'overview')
  const [compact, setCompact] = useGlobalState<boolean>('compactMode', false)
  const tab: TabId = validTabs.has(storedTab) ? storedTab : 'overview'

  const changeTab = useCallback(
    (t: TabId) => {
      setTab(t)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    [setTab],
  )

  const navigate = useCallback(
    (entry: SearchEntry) => {
      setTab(entry.tab)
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

  if (!ready) {
    return (
      <div className="grid min-h-screen place-items-center bg-ink text-sm text-gold">
        正在載入本機存檔…
      </div>
    )
  }

  return (
    <div className={cx('min-h-screen', compact && 'compact-hud')}>
      <Header
        tab={tab}
        onTab={changeTab}
        onNavigate={navigate}
        compact={compact}
        onToggleCompact={() => setCompact((v) => !v)}
      />
      {/* key={build.id} 確保切換流派時完全隔離元件內部暫存狀態 */}
      <main key={build.id} className="mx-auto max-w-6xl space-y-6 px-3 py-5 sm:px-4 sm:py-6">
        {tab === 'overview' && <OverviewPage />}
        {tab === 'leveling' && <LevelingPage />}
        {tab === 'skills' && <SkillsPage />}
        {tab === 'passive' && <PassivePage />}
        {tab === 'gear' && <GearPage />}
        {tab === 'tools' && <ToolsPage />}
      </main>
      <footer className="compact-hide border-t border-line">
        <div className="mx-auto max-w-6xl space-y-1 px-3 py-5 text-[11px] leading-relaxed text-dim sm:px-4">
          <p className="font-display tracking-widest text-gold/70">{platformConfig.gameVersion} · PoE2 Build Hub</p>
          <p>{platformConfig.footerNote}</p>
          <p>
            流派擴充目錄：<code className="text-mute">src/data/builds/</code>（範本：
            <code className="text-mute">template.ts</code>）
          </p>
        </div>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <StoreProvider>
      <BuildProvider>
        <SearchProvider>
          <AppInner />
        </SearchProvider>
      </BuildProvider>
    </StoreProvider>
  )
}
