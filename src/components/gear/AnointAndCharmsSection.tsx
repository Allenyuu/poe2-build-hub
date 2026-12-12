import { useState } from 'react'
import { Check, FlaskConical, Pencil, RotateCcw, ShieldCheck, Sparkles, X } from 'lucide-react'
import { useBuild, useBuildState } from '../../context/BuildContext'
import { DISTILLED_EMOTIONS } from '../../data/shared/endgame'
import type { AnointRecipe, EmotionTier } from '../../types/build'
import { Badge, Callout, Card, SectionTitle } from '../ui/Card'
import { HL, Rich } from '../ui/Highlight'
import { accentStyles, cx } from '../../lib/styles'
import { collectText } from '../../lib/text'

export function AnointAndCharmsSection() {
  const { build } = useBuild()
  const recipes = build.anointRecipes ?? []
  const charmsGuide = build.charmsAndFlasks

  if (recipes.length === 0 && !charmsGuide) return null

  return (
    <div className="space-y-6">
      {recipes.length > 0 && <AnointingSection recipes={recipes} />}
      {charmsGuide && <CharmsFlasksSection />}
    </div>
  )
}

function EmotionBottle({ tier, index }: { tier: EmotionTier; index: number }) {
  const meta = DISTILLED_EMOTIONS[tier]
  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-semibold"
      style={{ borderColor: meta.border, backgroundColor: meta.bg, color: meta.hex }}
      title={`第 ${index + 1} 瓶：${meta.name} (${meta.en}) · T${meta.order}`}
    >
      <FlaskConical className="h-3.5 w-3.5 shrink-0" />
      <span>{meta.name}</span>
      <span className="hidden text-[10px] opacity-80 sm:inline">{meta.en.replace('Distilled ', '')}</span>
    </span>
  )
}

function AnointingSection({ recipes }: { recipes: AnointRecipe[] }) {
  const [customNotes, setCustomNotes] = useBuildState<Record<string, string>>('anoint-notes', {})
  const [editingId, setEditingId] = useState<string | null>(null)
  const [draft, setDraft] = useState('')

  const budget = recipes.filter((r) => r.tier === 'budget')
  const endgame = recipes.filter((r) => r.tier === 'endgame')

  const saveNote = (id: string) => {
    const cleaned = draft.trim()
    setCustomNotes((prev) => {
      const next = { ...prev }
      if (!cleaned) delete next[id]
      else next[id] = cleaned
      return next
    })
    setEditingId(null)
  }

  const renderGroup = (title: string, badge: string, accent: 'gold' | 'fire', list: AnointRecipe[]) => {
    if (list.length === 0) return null
    return (
      <div className="space-y-2.5">
        <div className="flex items-center gap-2">
          <Badge accent={accent}>{badge}</Badge>
          <span className="text-xs font-semibold text-mute">{title}</span>
        </div>
        <div className="grid gap-3 lg:grid-cols-2">
          {list.map((r) => {
            const note = customNotes[r.id]
            const isEditing = editingId === r.id
            return (
              <Card
                key={r.id}
                id={r.id}
                accent={r.tier === 'endgame' ? 'fire' : 'gold'}
                searchText={`項鍊塗油 Anoint 精煉情緒 ${collectText(r)} ${r.emotions.map((e) => `${DISTILLED_EMOTIONS[e].name} ${DISTILLED_EMOTIONS[e].en}`).join(' ')} ${note ?? ''}`}
              >
                <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="text-sm font-bold text-bone sm:text-base">
                        <HL text={r.notableName} />
                      </h3>
                      {r.isAnointOnly && <Badge accent="fire">1.0 塗油專屬</Badge>}
                    </div>
                    <p className="text-[11px] text-dim">{r.notableEn}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(r.id)
                      setDraft(note ?? '')
                    }}
                    title="自訂情緒配方備註（因應熱修或版本調整）"
                    className="inline-flex items-center gap-1 rounded border border-line bg-ink px-2 py-1 text-[11px] text-mute hover:border-gold/50 hover:text-gold"
                  >
                    <Pencil className="h-3 w-3" />
                    配方備註
                  </button>
                </div>

                {/* 3 瓶精煉情緒順序 */}
                <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                  {r.emotions.map((em, i) => (
                    <span key={`${r.id}-${i}`} className="inline-flex items-center gap-1.5">
                      {i > 0 && <span className="text-[10px] text-dim">+</span>}
                      <EmotionBottle tier={em} index={i} />
                    </span>
                  ))}
                </div>

                <p className="text-xs leading-relaxed text-bone/90 sm:text-sm">
                  <span className="mr-1 font-semibold text-gold">效果：</span>
                  <Rich text={r.effect} />
                </p>
                <p className="mt-1 text-xs leading-relaxed text-mute">
                  <span className="mr-1 font-semibold text-gas">定位：</span>
                  <Rich text={r.reason} />
                </p>

                {isEditing ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault()
                      saveNote(r.id)
                    }}
                    className="mt-2.5 space-y-1.5 rounded-lg border border-gold/45 bg-ink/80 p-2"
                  >
                    <input
                      type="text"
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder="例：1.0 實測配方為 怒＋貪＋絕 或目前市價備忘…"
                      className="h-8 w-full rounded border border-line bg-panel px-2 text-xs text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
                      autoFocus
                    />
                    <div className="flex items-center justify-end gap-1.5">
                      {note && (
                        <button
                          type="button"
                          onClick={() => {
                            setDraft('')
                            setCustomNotes((p) => {
                              const next = { ...p }
                              delete next[r.id]
                              return next
                            })
                            setEditingId(null)
                          }}
                          className="mr-auto inline-flex items-center gap-1 text-[11px] text-mute hover:text-fire"
                        >
                          <RotateCcw className="h-3 w-3" /> 清除備註
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="inline-flex items-center gap-1 rounded border border-line px-2 py-0.5 text-[11px] text-mute"
                      >
                        <X className="h-3 w-3" /> 取消
                      </button>
                      <button
                        type="submit"
                        className="inline-flex items-center gap-1 rounded bg-gold px-2.5 py-0.5 text-[11px] font-bold text-ink"
                      >
                        <Check className="h-3 w-3" /> 儲存
                      </button>
                    </div>
                  </form>
                ) : note ? (
                  <div className="mt-2 rounded-md border border-ice/30 bg-ice/[0.07] px-2.5 py-1.5 text-xs text-ice">
                    📝 個人配方筆記：{note}
                  </div>
                ) : null}
              </Card>
            )
          })}
        </div>
      </div>
    )
  }

  return (
    <div id="anoint-recipes">
      <SectionTitle
        icon="sparkles"
        title="項鍊塗油配方（精煉情緒 Delirium Anointing）"
        en="Amulet Anointing Recipes"
        accent="fire"
      />
      <Callout accent="gold" icon="book" className="mb-3">
        右鍵點擊「精煉情緒（Distilled Emotions）」開啟灌注視窗，依序放入 3 瓶情緒即可在項鍊上額外獲得一顆天賦大點（包含部分天賦樹點不到的塗油專屬大點）；遊戲內按住 `Alt` 懸停天賦大點即可確認該版本確切情緒配方，也可點每張卡片右上「配方備註」記錄微調。
      </Callout>
      <div className="space-y-4">
        {renderGroup('低造價開荒過渡省點推薦', '低造價過渡塗油', 'gold', budget)}
        {renderGroup('異界畢業與 1.0 塗油專屬大點參考', '異界畢業／專屬塗油', 'fire', endgame)}
      </div>
    </div>
  )
}

function CharmsFlasksSection() {
  const { build } = useBuild()
  const guide = build.charmsAndFlasks
  if (!guide) return null

  return (
    <div id="charms-flasks">
      <SectionTitle
        icon="shield"
        title="腰帶護符（Charms）與藥水配置"
        en="Belt Charms & Flask Setup"
        accent="ice"
      />

      <Callout accent="ice" icon="sparkles" className="mb-3">
        <Rich text={guide.beltSlotTip} />
      </Callout>

      <div className="grid gap-3 md:grid-cols-2">
        {guide.charms.map((ch) => {
          const a = accentStyles[ch.accent]
          return (
            <Card
              key={ch.id}
              id={ch.id}
              accent={ch.accent}
              searchText={`護符 Charm 腰帶 ${collectText(ch)}`}
            >
              <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldCheck className={cx('h-4 w-4 shrink-0', a.text)} />
                  <h3 className={cx('font-bold', a.text)}>
                    <HL text={ch.name} />
                  </h3>
                </div>
                <Badge accent={ch.role === 'core' ? 'gas' : 'gold'}>
                  {ch.role === 'core' ? '常駐必備' : '動態替換'}
                </Badge>
              </div>
              <div className="mb-1.5 text-[11px] text-dim">{ch.en} · 觸發：{ch.trigger}</div>
              <p className="text-xs leading-relaxed text-bone/90 sm:text-sm">
                <Rich text={ch.desc} />
              </p>
            </Card>
          )
        })}
      </div>

      {guide.flasks.length > 0 && (
        <div className="mt-3 grid gap-3 md:grid-cols-2">
          {guide.flasks.map((fl) => {
            const isLife = fl.kind === 'life'
            return (
              <Card
                key={fl.id}
                id={fl.id}
                accent={isLife ? 'fire' : 'ice'}
                searchText={`藥水 Flask 血瓶 魔瓶 ${collectText(fl)}`}
              >
                <div className="mb-2 flex items-center gap-2">
                  <Sparkles className={cx('h-4 w-4 shrink-0', isLife ? 'text-fire' : 'text-ice')} />
                  <h3 className="font-bold text-bone">
                    <HL text={fl.name} />
                  </h3>
                </div>
                <ul className="space-y-1 text-xs text-bone/90 sm:text-sm">
                  {fl.priorityAffixes.map((af, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className={cx('mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full', isLife ? 'bg-fire' : 'bg-ice')} />
                      <HL text={af} />
                    </li>
                  ))}
                </ul>
                <p className="mt-2 rounded-md border border-line bg-ink/55 px-2.5 py-1.5 text-xs text-mute">
                  💡 <HL text={fl.tip} />
                </p>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
