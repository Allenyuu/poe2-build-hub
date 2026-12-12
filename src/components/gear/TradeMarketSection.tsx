import { useState } from 'react'
import { Check, Copy, ExternalLink, Globe, Link2, Save, Trash2 } from 'lucide-react'
import { useBuild, useBuildState } from '../../context/BuildContext'
import { useGlobalState } from '../../context/StoreContext'
import { tradeServers } from '../../data/shared/siteConfig'
import type { TradeServerId } from '../../data/shared/siteConfig'
import { Badge, Card, SectionTitle } from '../ui/Card'
import { HL } from '../ui/Highlight'
import { copyText, openExternalUrl } from '../../lib/browser'
import { iconMap } from '../../lib/icons'
import { accentStyles, cx } from '../../lib/styles'

interface TradeConfig {
  server: TradeServerId
  league: string
  chipLang: 'zh' | 'en'
}

export function TradeMarketSection() {
  const { build } = useBuild()
  const [config, setConfig] = useGlobalState<TradeConfig>('tradeConfig', {
    server: 'global',
    league: 'Standard',
    chipLang: 'zh',
  })
  const [savedUrls, setSavedUrls] = useBuildState<Record<string, string>>('trade-saved-urls', {})
  const [drafts, setDrafts] = useState<Record<string, string>>({})
  const [copiedChip, setCopiedChip] = useState<string | null>(null)
  const [savedToast, setSavedToast] = useState<string | null>(null)

  const serverInfo = tradeServers[config.server] ?? tradeServers.global
  const cleanLeague = config.league.trim() || 'Standard'
  const baseTradeUrl = `${serverInfo.baseUrl}${encodeURIComponent(cleanLeague)}`

  const handleSaveUrl = (presetId: string) => {
    const raw = (drafts[presetId] ?? savedUrls[presetId] ?? '').trim()
    if (!raw) {
      setSavedUrls((prev) => {
        const next = { ...prev }
        delete next[presetId]
        return next
      })
      return
    }
    const normalized = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
    setSavedUrls((prev) => ({ ...prev, [presetId]: normalized }))
    setDrafts((prev) => {
      const next = { ...prev }
      delete next[presetId]
      return next
    })
    setSavedToast(presetId)
    window.setTimeout(() => setSavedToast((cur) => (cur === presetId ? null : cur)), 1800)
  }

  const handleCopyChip = async (key: string, text: string) => {
    if (!(await copyText(text))) return
    setCopiedChip(key)
    window.setTimeout(() => setCopiedChip((cur) => (cur === key ? null : cur)), 1500)
  }

  return (
    <div id="trade-hub">
      <SectionTitle
        icon="store"
        title="官方市集快搜工作台"
        en="Official Trade Market Hub"
        accent="gold"
        right={
          <div className="inline-flex rounded-lg border border-line bg-panel p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setConfig((p) => ({ ...p, chipLang: 'zh' }))}
              className={cx(
                'rounded-md px-2 py-1 font-medium transition',
                config.chipLang === 'zh' ? 'bg-gold font-bold text-ink' : 'text-mute hover:text-bone',
              )}
            >
              詞綴：繁中
            </button>
            <button
              type="button"
              onClick={() => setConfig((p) => ({ ...p, chipLang: 'en' }))}
              className={cx(
                'rounded-md px-2 py-1 font-medium transition',
                config.chipLang === 'en' ? 'bg-gold font-bold text-ink' : 'text-mute hover:text-bone',
              )}
            >
              詞綴：英文
            </button>
          </div>
        }
      />

      {/* 全域共用：伺服器與賽季設定列 */}
      <Card
        accent="gold"
        className="mb-3"
        searchText="官方市集 快搜 國際服 台服 賽季 Standard"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-mute">
              <Globe className="h-3.5 w-3.5 text-gold" />
              官方市集伺服器（全域共用）
            </span>
            <div className="inline-flex rounded-lg border border-line bg-ink p-0.5 text-xs">
              {(Object.keys(tradeServers) as TradeServerId[]).map((sid) => (
                <button
                  key={sid}
                  type="button"
                  onClick={() => setConfig((p) => ({ ...p, server: sid }))}
                  className={cx(
                    'rounded-md px-2.5 py-1.5 font-semibold transition',
                    config.server === sid ? 'bg-gold text-ink' : 'text-mute hover:text-bone',
                  )}
                >
                  {tradeServers[sid].label}
                </button>
              ))}
            </div>
          </div>

          <label className="block min-w-0 flex-1 sm:max-w-xs">
            <span className="mb-1 block text-xs text-mute">賽季英文名稱（全域共用，預設 Standard）</span>
            <input
              type="text"
              value={config.league}
              onChange={(e) => setConfig((p) => ({ ...p, league: e.target.value }))}
              placeholder="例如 Standard 或 1.0 當前賽季名"
              className="h-9 w-full rounded-md border border-line bg-ink px-2.5 font-mono text-sm text-gold placeholder:text-dim focus:border-gold/60 focus:outline-none"
            />
          </label>
        </div>
        <p className="compact-hide mt-2 text-[11px] text-dim">
          預設市集目標：<code className="text-mute">{baseTradeUrl}</code>（點擊開啟市集一律交由系統預設瀏覽器開啟）。
        </p>
      </Card>

      <div className="grid gap-3 md:grid-cols-2">
        {build.tradePresets.map((preset) => {
          const Icon = iconMap[preset.icon]
          const a = accentStyles[preset.accent]
          const savedUrl = savedUrls[preset.id]
          const draftValue = drafts[preset.id] ?? savedUrl ?? ''
          const targetUrl = savedUrl || baseTradeUrl

          return (
            <Card
              key={preset.id}
              id={preset.id}
              accent={preset.accent}
              searchText={`市集 ${preset.title} ${preset.subtitle} ${preset.budgetTip} ${preset.filters.map((f) => `${f.zh} ${f.en}`).join(' ')}`}
            >
              <div className="mb-2 flex items-start justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <span className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-md border', a.border, a.bg)}>
                    <Icon className={cx('h-4 w-4', a.text)} />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-bone">
                      <HL text={preset.title} />
                    </h3>
                    <p className="compact-hide text-[11px] text-mute">
                      <HL text={preset.subtitle} />
                    </p>
                  </div>
                </div>
                {savedUrl && <Badge accent="gas">已存篩選</Badge>}
              </div>

              <button
                type="button"
                onClick={() => openExternalUrl(targetUrl)}
                className="mb-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-gold px-3 py-2 text-xs font-black text-ink transition hover:brightness-110"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                {savedUrl ? '直達我儲存的官方市集篩選' : `開啟官方市集（${cleanLeague}）`}
              </button>

              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  handleSaveUrl(preset.id)
                }}
                className="mb-2.5 flex items-center gap-1.5"
              >
                <div className="relative min-w-0 flex-1">
                  <Link2 className="pointer-events-none absolute left-2 top-2 h-3.5 w-3.5 text-dim" />
                  <input
                    type="url"
                    value={draftValue}
                    onChange={(e) => setDrafts((prev) => ({ ...prev, [preset.id]: e.target.value }))}
                    placeholder="貼上此流派精準市集網址存檔…"
                    className="h-8 w-full min-w-0 rounded-md border border-line bg-ink pl-7 pr-2 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className={cx(
                    'inline-flex h-8 shrink-0 items-center gap-1 rounded-md border px-2 text-[11px] font-semibold transition',
                    savedToast === preset.id
                      ? 'border-gas/60 bg-gas/20 text-gas'
                      : 'border-gold/45 bg-gold/10 text-gold hover:bg-gold hover:text-ink',
                  )}
                >
                  {savedToast === preset.id ? <Check className="h-3.5 w-3.5" /> : <Save className="h-3.5 w-3.5" />}
                  <span>{savedToast === preset.id ? '已存' : '存檔'}</span>
                </button>
                {savedUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setSavedUrls((prev) => {
                        const next = { ...prev }
                        delete next[preset.id]
                        return next
                      })
                      setDrafts((prev) => {
                        const next = { ...prev }
                        delete next[preset.id]
                        return next
                      })
                    }}
                    title="清除已存網址"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line bg-ink text-dim hover:border-fire/50 hover:text-fire"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </form>

              <div>
                <p className="mb-1 text-[11px] font-semibold text-gold">市集 Stat Filter 一鍵複製小抄：</p>
                <div className="flex flex-wrap gap-1.5">
                  {preset.filters.map((f, idx) => {
                    const chipKey = `${preset.id}-${idx}`
                    const text = config.chipLang === 'zh' ? f.zh : f.en
                    const isCopied = copiedChip === chipKey
                    return (
                      <button
                        key={chipKey}
                        type="button"
                        onClick={() => void handleCopyChip(chipKey, text)}
                        title={`點擊複製（${config.chipLang === 'zh' ? f.en : f.zh}）`}
                        className={cx(
                          'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] transition',
                          isCopied
                            ? 'border-gas/60 bg-gas/20 text-gas'
                            : 'border-line bg-ink/80 text-bone/90 hover:border-gold/60 hover:text-gold',
                        )}
                      >
                        {isCopied ? <Check className="h-3 w-3 shrink-0" /> : <Copy className="h-3 w-3 shrink-0 opacity-70" />}
                        <span className="truncate">{text}</span>
                      </button>
                    )
                  })}
                </div>
                <p className="compact-hide mt-2 text-[11px] leading-relaxed text-dim">
                  💡 <HL text={preset.budgetTip} />
                </p>
              </div>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
