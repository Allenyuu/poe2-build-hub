import { useMemo, useState } from 'react'
import { AlertTriangle, Check, Copy, Plus, ShieldAlert, Trash2 } from 'lucide-react'
import { useBuild, useBuildState } from '../../context/BuildContext'
import { sharedWaystoneMods } from '../../data/shared/mapMods'
import type { WaystoneMod } from '../../types/build'
import { Badge, Card, SectionTitle } from '../ui/Card'
import { ConfirmButton } from '../ui/ConfirmButton'
import { HL } from '../ui/Highlight'
import { copyText, uid } from '../../lib/browser'
import { cx } from '../../lib/styles'

interface WaystoneStorage {
  lang: 'zh' | 'en'
  mode: 'highlight' | 'exclude'
  selectedIds: string[]
  customMods: WaystoneMod[]
}

export function WaystoneRegexSection() {
  const { build } = useBuild()
  const defaultState = useMemo<WaystoneStorage>(
    () => ({
      lang: 'zh',
      mode: 'exclude',
      selectedIds: build.recommendedAvoidMapMods,
      customMods: [],
    }),
    [build.recommendedAvoidMapMods],
  )
  const [state, setState] = useBuildState<WaystoneStorage>('waystone-state', defaultState)
  const [copied, setCopied] = useState(false)
  const [newLabel, setNewLabel] = useState('')
  const [newPattern, setNewPattern] = useState('')

  const allMods = useMemo(() => [...sharedWaystoneMods, ...state.customMods], [state.customMods])
  const selectedSet = useMemo(() => new Set(state.selectedIds), [state.selectedIds])
  const recommendedSet = useMemo(() => new Set(build.recommendedAvoidMapMods), [build.recommendedAvoidMapMods])

  const regexString = useMemo(() => {
    const pieces = allMods
      .filter((m) => selectedSet.has(m.id))
      .map((m) => (state.lang === 'zh' ? m.regexZh : m.regexEn).trim())
      .filter(Boolean)
    if (pieces.length === 0) return ''
    const joined = pieces.join('|')
    const quoted = joined.includes(' ') ? `"${joined}"` : joined
    return state.mode === 'exclude' ? `!${quoted}` : quoted
  }, [allMods, selectedSet, state.lang, state.mode])

  const toggleMod = (id: string) => {
    setState((prev) => {
      const exists = prev.selectedIds.includes(id)
      return {
        ...prev,
        selectedIds: exists ? prev.selectedIds.filter((x) => x !== id) : [...prev.selectedIds, id],
      }
    })
  }

  const addCustomMod = () => {
    if (!newLabel.trim() || !newPattern.trim()) return
    const item: WaystoneMod = {
      id: uid(),
      labelZh: newLabel.trim(),
      labelEn: newLabel.trim(),
      regexZh: newPattern.trim(),
      regexEn: newPattern.trim(),
      reason: '自訂避雷詞綴',
      severity: 'warn',
    }
    setState((prev) => ({
      ...prev,
      customMods: [...prev.customMods, item],
      selectedIds: [...prev.selectedIds, item.id],
    }))
    setNewLabel('')
    setNewPattern('')
  }

  const handleCopy = async () => {
    if (!regexString || !(await copyText(regexString))) return
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1800)
  }

  return (
    <Card
      id="waystone-regex"
      accent="fire"
      searchText="異界換界石 輿圖石 Waystone 避雷詞綴 Regex 產生器 冷卻時間恢復 冷卻回復 異常狀態門檻 護甲 閃避 回復 暴擊 能量護盾"
    >
      <SectionTitle
        icon="skull"
        title="異界換界石（Waystone）避雷詞綴 ＋ Regex 產生器"
        en="Waystone Mod Avoidance & Regex Builder"
        accent="fire"
        right={
          <div className="flex flex-wrap items-center gap-1.5">
            <div className="inline-flex rounded-lg border border-line bg-ink p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setState((p) => ({ ...p, lang: 'zh' }))}
                className={cx(
                  'rounded-md px-2 py-1 font-medium transition',
                  state.lang === 'zh' ? 'bg-gold font-bold text-ink' : 'text-mute hover:text-bone',
                )}
              >
                繁中
              </button>
              <button
                type="button"
                onClick={() => setState((p) => ({ ...p, lang: 'en' }))}
                className={cx(
                  'rounded-md px-2 py-1 font-medium transition',
                  state.lang === 'en' ? 'bg-gold font-bold text-ink' : 'text-mute hover:text-bone',
                )}
              >
                英文
              </button>
            </div>
            <ConfirmButton
              label="重設流派預設"
              confirmText="還原此流派推薦避雷詞綴？"
              onConfirm={() => setState(defaultState)}
            />
          </div>
        }
      />

      <div className="mb-3 rounded-xl border border-gold/40 bg-ink/80 p-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex rounded-lg border border-line bg-panel p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, mode: 'exclude' }))}
              className={cx(
                'rounded-md px-2.5 py-1 font-semibold transition',
                state.mode === 'exclude' ? 'bg-gas text-ink' : 'text-mute hover:text-bone',
              )}
            >
              反選安全圖（! 排除危險）
            </button>
            <button
              type="button"
              onClick={() => setState((p) => ({ ...p, mode: 'highlight' }))}
              className={cx(
                'rounded-md px-2.5 py-1 font-semibold transition',
                state.mode === 'highlight' ? 'bg-fire text-ink' : 'text-mute hover:text-bone',
              )}
            >
              高亮危險圖（標出避雷）
            </button>
          </div>
          <span className={cx('font-mono text-[11px]', regexString.length > 50 ? 'text-fire' : 'text-dim')}>
            長度：{regexString.length} 字元
          </span>
        </div>

        <div className="flex items-center gap-2">
          <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap rounded-lg border border-line bg-panel px-3 py-2 font-mono text-sm text-gold">
            {regexString || '（請從下方勾選至少 1 個想避開的地圖詞綴）'}
          </code>
          <button
            type="button"
            disabled={!regexString}
            onClick={handleCopy}
            className={cx(
              'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-xs font-bold transition disabled:opacity-40',
              copied
                ? 'border-gas/60 bg-gas/20 text-gas'
                : 'border-gold/60 bg-gold/15 text-gold hover:bg-gold hover:text-ink',
            )}
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? '已複製' : '一鍵複製'}
          </button>
        </div>
      </div>

      <div className="grid gap-2 md:grid-cols-2">
        {allMods.map((m) => {
          const checked = selectedSet.has(m.id)
          const isCustom = state.customMods.some((c) => c.id === m.id)
          const isBuildRec = recommendedSet.has(m.id)
          const pattern = state.lang === 'zh' ? m.regexZh : m.regexEn
          return (
            <div
              key={m.id}
              className={cx(
                'flex items-start gap-2 rounded-lg border p-2.5 transition',
                checked ? 'border-fire/55 bg-fire/[0.08]' : 'border-line bg-ink/40 hover:border-gold/40',
              )}
            >
              <button
                type="button"
                role="checkbox"
                aria-checked={checked}
                onClick={() => toggleMod(m.id)}
                className="flex min-w-0 flex-1 items-start gap-2.5 text-left"
              >
                <span
                  className={cx(
                    'mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded border',
                    checked ? 'border-fire bg-fire text-ink' : 'border-dim bg-panel',
                  )}
                >
                  {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {m.severity === 'danger' ? (
                      <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-fire" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-gold" />
                    )}
                    <span className="text-sm font-bold text-bone">
                      <HL text={state.lang === 'zh' ? m.labelZh : m.labelEn} />
                    </span>
                    {isBuildRec && <Badge accent="fire">本流派必避</Badge>}
                  </div>
                  <p className="compact-hide mt-1 text-xs leading-relaxed text-mute">
                    <HL text={m.reason} />
                  </p>
                  <code className="mt-1 inline-block rounded bg-panel px-1.5 py-0.5 font-mono text-[11px] text-gold">
                    {pattern}
                  </code>
                </div>
              </button>
              {isCustom && (
                <button
                  type="button"
                  onClick={() =>
                    setState((prev) => ({
                      ...prev,
                      customMods: prev.customMods.filter((x) => x.id !== m.id),
                      selectedIds: prev.selectedIds.filter((x) => x !== m.id),
                    }))
                  }
                  aria-label="刪除自訂詞綴"
                  className="rounded p-1 text-dim hover:text-fire"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )
        })}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault()
          addCustomMod()
        }}
        className="mt-3 flex flex-col gap-2 border-t border-line pt-3 sm:flex-row"
      >
        <input
          type="text"
          value={newLabel}
          onChange={(e) => setNewLabel(e.target.value)}
          placeholder="自訂詞綴名稱（例：地面燃燒）"
          className="h-9 min-w-0 flex-1 rounded-md border border-line bg-ink px-2.5 text-sm text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
        />
        <input
          type="text"
          value={newPattern}
          onChange={(e) => setNewPattern(e.target.value)}
          placeholder="搜尋字串（例：燃燒地面 或 burning ground）"
          className="h-9 min-w-0 flex-1 rounded-md border border-line bg-ink px-2.5 font-mono text-sm text-gold placeholder:text-dim focus:border-gold/60 focus:outline-none"
        />
        <button
          type="submit"
          disabled={!newLabel.trim() || !newPattern.trim()}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1 rounded-md bg-gold px-3 text-xs font-bold text-ink hover:brightness-110 disabled:opacity-40"
        >
          <Plus className="h-4 w-4" /> 新增詞綴
        </button>
      </form>
    </Card>
  )
}
