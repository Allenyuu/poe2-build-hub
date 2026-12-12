import { useCallback, useState } from 'react'
import { BuildProvider, useBuild } from './context/BuildContext'
import { SearchProvider } from './context/SearchContext'
import { StoreProvider, useGlobalState, useStore } from './context/StoreContext'
import { platformConfig, tabs } from './data/shared/siteConfig'
import type { TabId } from './types/build'
import { FaqModal } from './components/FaqModal'
import { Header } from './components/Header'
import { NotesDrawer } from './components/NotesDrawer'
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
  const [notesOpen, setNotesOpen] = useState(false)
  const [faqOpen, setFaqOpen] = useState(false)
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
      if (entry.id.startsWith('faq-')) {
        setFaqOpen(true)
        return
      }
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
        notesOpen={notesOpen}
        onToggleNotes={() => setNotesOpen((v) => !v)}
        onOpenFaq={() => setFaqOpen(true)}
      />
      {/* key={build.id} 確保切換流派時完全隔離元件內部暫存狀態 */}
      <main key={build.id} className="mx-auto max-w-6xl space-y-3.5 px-3 py-3.5 sm:px-4 sm:py-4">
        {tab === 'overview' && <OverviewPage />}
        {tab === 'leveling' && <LevelingPage />}
        {tab === 'skills' && <SkillsPage />}
        {tab === 'passive' && <PassivePage />}
        {tab === 'gear' && <GearPage />}
        {tab === 'tools' && <ToolsPage />}
      </main>
      <footer className="compact-hide border-t border-line/60">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 text-[10px] text-dim sm:px-4">
          <span>{platformConfig.gameVersion} · 數值與譯名以遊戲內為準；資料全存本機，不讀取遊戲記憶體。</span>
        </div>
      </footer>
      <NotesDrawer open={notesOpen} onClose={() => setNotesOpen(false)} />
      <FaqModal open={faqOpen} onClose={() => setFaqOpen(false)} />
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
