import { useCallback, useEffect, useRef, useState } from 'react'
import type { ChangeEvent, MouseEvent as ReactMouseEvent } from 'react'
import {
  Check,
  ClipboardPaste,
  Eye,
  EyeOff,
  ImagePlus,
  Link2,
  MapPin,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { useBuild, useBuildState } from '../../context/BuildContext'
import type { Accent, CustomTreePin } from '../../types/build'
import { Badge } from '../ui/Card'
import { ConfirmButton } from '../ui/ConfirmButton'
import { uid } from '../../lib/browser'
import { accentStyles, cx } from '../../lib/styles'

const ACCENT_OPTIONS: Array<{ value: Accent; label: string }> = [
  { value: 'gold', label: '古銅金' },
  { value: 'gas', label: '毒氣綠' },
  { value: 'ice', label: '冰凍藍' },
  { value: 'fire', label: '火焰橘' },
]

interface Props {
  level: number
  onJumpLevel: (lv: number) => void
}

/** 將上傳截圖等比縮放至最大 1600px，確保可安全存入 localStorage */
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('讀取圖片失敗'))
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '')
      const img = new Image()
      img.onerror = () => resolve(dataUrl)
      img.onload = () => {
        const maxSide = 1600
        let { width, height } = img
        if (width <= maxSide && height <= maxSide && file.size < 900_000) {
          resolve(dataUrl)
          return
        }
        const scale = Math.min(1, maxSide / Math.max(width, height))
        width = Math.max(1, Math.round(width * scale))
        height = Math.max(1, Math.round(height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(dataUrl)
          return
        }
        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.84))
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  })
}

export function CustomImageTree({ level, onJumpLevel }: Props) {
  const { build } = useBuild()
  const [savedImage, setSavedImage] = useBuildState<string>('custom-tree-image', '')
  const [resolvedImage, setResolvedImage] = useState<string>('')
  const [storageWarning, setStorageWarning] = useState<string | null>(null)
  const [pasteNotice, setPasteNotice] = useState<string | null>(null)
  const [pins, setPins] = useBuildState<CustomTreePin[]>('custom-tree-pins', [])

  useEffect(() => {
    let alive = true
    if (!savedImage) {
      setResolvedImage('')
      return
    }
    if (savedImage.startsWith('data:') || savedImage.startsWith('http') || savedImage.startsWith('./')) {
      setResolvedImage(savedImage)
      return
    }
    if (window.poe2Desktop?.loadCustomImage) {
      window.poe2Desktop
        .loadCustomImage(savedImage)
        .then((u) => {
          if (alive) setResolvedImage(u || '')
        })
        .catch(() => {
          if (alive) setResolvedImage('')
        })
    }
    return () => {
      alive = false
    }
  }, [savedImage])

  const [urlInput, setUrlInput] = useState('')
  const [imgError, setImgError] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [hideFuture, setHideFuture] = useState(false)

  // 新增中座標
  const [pendingPos, setPendingPos] = useState<{ xPct: number; yPct: number } | null>(null)
  const [newLevel, setNewLevel] = useState<number>(level)
  const [newName, setNewName] = useState('')
  const [newNote, setNewNote] = useState('')
  const [newAccent, setNewAccent] = useState<Accent>('gold')

  // 選取 / 編輯既有 Pin
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null)
  const [editingPin, setEditingPin] = useState<CustomTreePin | null>(null)

  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const activeImage = resolvedImage

  const saveImageUrl = useCallback(
    async (src: string) => {
      setImgError(false)
      setStorageWarning(null)
      if (src.startsWith('data:') && window.poe2Desktop?.saveCustomImage) {
        const savedPath = await window.poe2Desktop.saveCustomImage(build.id, src)
        if (savedPath) {
          setSavedImage(savedPath)
          setResolvedImage(src)
          return
        }
      }
      setSavedImage(src)
      setResolvedImage(src)
    },
    [build.id, setSavedImage],
  )

  // 支援遊戲中 Win+Shift+S 截圖後直接按 Ctrl+V 貼上到畫布
  useEffect(() => {
    const onPaste = async (e: ClipboardEvent) => {
      const items = e.clipboardData?.items
      if (!items) return
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (!file) continue
          e.preventDefault()
          try {
            const compressed = await compressImageFile(file)
            saveImageUrl(compressed)
            setPasteNotice('已從剪貼簿貼上截圖！點擊「新增等級標記點」即可開始釘選。')
            window.setTimeout(() => setPasteNotice(null), 3500)
          } catch {
            setStorageWarning('剪貼簿圖片讀取失敗，請改用「上傳本機截圖」。')
          }
          break
        }
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [saveImageUrl])

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const compressed = await compressImageFile(file)
      saveImageUrl(compressed)
    } catch {
      setStorageWarning('無法讀取這張圖片，請確認檔案格式是否為 PNG / JPG / WebP。')
    }
  }

  const handleUrlSubmit = () => {
    const trimmed = urlInput.trim()
    if (!trimmed) return
    const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    saveImageUrl(normalized)
    setUrlInput('')
  }

  const handleClearImage = () => {
    setSavedImage('')
    setResolvedImage('')
    setStorageWarning(null)
    setImgError(false)
    setPendingPos(null)
    setPlacing(false)
  }

  const handleImageClick = (e: ReactMouseEvent<HTMLDivElement>) => {
    if (!placing) return
    const rect = e.currentTarget.getBoundingClientRect()
    if (!rect.width || !rect.height) return
    const xPct = Math.max(2, Math.min(98, Number((((e.clientX - rect.left) / rect.width) * 100).toFixed(2))))
    const yPct = Math.max(2, Math.min(98, Number((((e.clientY - rect.top) / rect.height) * 100).toFixed(2))))
    setPendingPos({ xPct, yPct })
    setNewLevel(level)
    setNewName('')
    setNewNote('')
    setSelectedPinId(null)
    setEditingPin(null)
  }

  const handleAddPin = () => {
    if (!pendingPos || !newName.trim()) return
    const clampedLv = Math.max(1, Math.min(85, Math.round(Number(newLevel) || 1)))
    const created: CustomTreePin = {
      id: uid(),
      xPct: pendingPos.xPct,
      yPct: pendingPos.yPct,
      unlockLevel: clampedLv,
      name: newName.trim(),
      note: newNote.trim() || undefined,
      accent: newAccent,
    }
    setPins((prev) => [...prev, created])
    setPendingPos(null)
    setNewName('')
    setNewNote('')
    setSelectedPinId(created.id)
  }

  const handleSaveEditPin = () => {
    if (!editingPin || !editingPin.name.trim()) return
    const clampedLv = Math.max(1, Math.min(85, Math.round(Number(editingPin.unlockLevel) || 1)))
    const updated: CustomTreePin = {
      ...editingPin,
      unlockLevel: clampedLv,
      name: editingPin.name.trim(),
      note: editingPin.note?.trim() || undefined,
    }
    setPins((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
    setEditingPin(null)
    setSelectedPinId(updated.id)
  }

  const sortedPins = [...pins].sort((a, b) => a.unlockLevel - b.unlockLevel)
  const visiblePins = hideFuture ? sortedPins.filter((p) => p.unlockLevel <= level) : sortedPins
  const unlockedPinsCount = pins.filter((p) => p.unlockLevel <= level).length
  const selectedPin = selectedPinId ? (pins.find((p) => p.id === selectedPinId) ?? null) : null

  const inputCls =
    'h-9 w-full min-w-0 rounded-md border border-line bg-ink px-2.5 text-sm text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none'

  return (
    <div className="space-y-3">
      {/* 圖片來源設定列 */}
      <div className="rounded-xl border border-line bg-panel p-3 sm:p-4">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-sm font-bold text-gold">
            <ImagePlus className="h-4 w-4" />
            <span>自訂天賦樹截圖／規劃器圖片</span>
            <span className="inline-flex items-center gap-1 rounded-full border border-gas/40 bg-gas/10 px-2 py-0.5 text-[11px] font-medium text-gas">
              <ClipboardPaste className="h-3 w-3" />
              支援 Win+Shift+S 後直接 Ctrl+V 貼上
            </span>
          </div>
          {activeImage && (
            <ConfirmButton
              label="移除圖片"
              confirmText="移除目前圖片？（標記點會保留）"
              confirmLabel="確定移除"
              onConfirm={handleClearImage}
            />
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-md border border-gold/50 bg-gold/15 px-3 text-xs font-bold text-gold transition hover:bg-gold hover:text-ink"
          >
            <Upload className="h-3.5 w-3.5" />
            上傳本機截圖
          </button>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleUrlSubmit()
            }}
            className="flex min-w-0 flex-1 gap-2"
          >
            <div className="relative min-w-0 flex-1">
              <Link2 className="pointer-events-none absolute left-2.5 top-2.5 h-4 w-4 text-dim" />
              <input
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                placeholder="或貼上圖片網址（https://...png / jpg）"
                className={cx(inputCls, 'pl-8')}
              />
            </div>
            <button
              type="submit"
              disabled={!urlInput.trim()}
              className="inline-flex h-9 shrink-0 items-center gap-1 rounded-md bg-gold px-3 text-xs font-bold text-ink transition hover:brightness-110 disabled:opacity-40"
            >
              載入
            </button>
          </form>
        </div>

        {pasteNotice && (
          <p className="mt-2 rounded-md border border-gas/40 bg-gas/10 px-2.5 py-1.5 text-xs text-gas">
            {pasteNotice}
          </p>
        )}

        {storageWarning && (
          <p className="mt-2 rounded-md border border-fire/40 bg-fire/10 px-2.5 py-1.5 text-xs text-fire">
            {storageWarning}
          </p>
        )}
      </div>

      {/* 標記畫布 */}
      {activeImage ? (
        <div className="overflow-hidden rounded-xl border border-gold/30 bg-[#090b0f]">
          {/* 畫布工具列 */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-panel/90 px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPlacing((p) => !p)
                  setPendingPos(null)
                }}
                className={cx(
                  'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-semibold transition',
                  placing
                    ? 'border-gas bg-gas/20 text-gas'
                    : 'border-gold/50 bg-gold/10 text-gold hover:bg-gold hover:text-ink',
                )}
              >
                <MapPin className="h-3.5 w-3.5" />
                {placing ? '標記模式已開啟（點圖片任意處釘選）' : '新增等級標記點（Pin）'}
              </button>
              <span className="text-mute">
                已達標 <strong className="text-gold">{unlockedPinsCount}</strong> / {pins.length} 個標記
              </span>
            </div>

            <button
              type="button"
              onClick={() => setHideFuture((v) => !v)}
              className={cx(
                'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] transition',
                hideFuture ? 'border-gold/60 bg-gold/15 text-gold' : 'border-line bg-ink text-mute hover:text-bone',
              )}
            >
              {hideFuture ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              {hideFuture ? `僅顯示 ≤ Lv.${level}` : '預覽後續標記'}
            </button>
          </div>

          {/* 圖片與釘選覆蓋層 */}
          <div
            onClick={handleImageClick}
            className={cx(
              'relative w-full overflow-hidden bg-ink',
              placing ? 'cursor-crosshair' : 'cursor-default',
            )}
          >
            {imgError ? (
              <div className="px-4 py-12 text-center text-sm text-fire">
                圖片網址載入失敗，請確認連結是否為直接圖片網址（或改用「上傳本機截圖」）。
              </div>
            ) : (
              <img
                src={activeImage}
                alt="自訂 PoE2 天賦樹截圖"
                onError={() => setImgError(true)}
                draggable={false}
                className="block max-h-[600px] w-full select-none object-contain"
              />
            )}

            {/* 尚未儲存的暫時釘點 */}
            {pendingPos && (
              <span
                style={{ left: `${pendingPos.xPct}%`, top: `${pendingPos.yPct}%` }}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2"
              >
                <span className="block h-6 w-6 animate-ping rounded-full bg-gas/45" />
                <span className="absolute left-1/2 top-1/2 block h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-ink bg-gas shadow-[0_0_12px_#4ade80]" />
              </span>
            )}

            {/* 已儲存的 Pins */}
            {visiblePins.map((pin) => {
              const unlocked = pin.unlockLevel <= level
              const isSelected = selectedPinId === pin.id
              const a = accentStyles[pin.accent]
              return (
                <button
                  key={pin.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setSelectedPinId((cur) => (cur === pin.id ? null : pin.id))
                    setEditingPin(null)
                  }}
                  style={{ left: `${pin.xPct}%`, top: `${pin.yPct}%` }}
                  title={`${pin.name}（Lv.${pin.unlockLevel}）`}
                  className={cx(
                    'group absolute -translate-x-1/2 -translate-y-1/2 transition-transform hover:z-20 hover:scale-110',
                    isSelected && 'z-20 scale-110',
                    !unlocked && 'opacity-45',
                  )}
                >
                  <span
                    className={cx(
                      'flex items-center gap-1 whitespace-nowrap rounded-full border-2 px-2 py-0.5 text-[11px] font-bold shadow-lg',
                      unlocked
                        ? cx(a.borderStrong, 'bg-ink/92', a.text)
                        : 'border-dashed border-dim bg-ink/85 text-mute',
                      isSelected && 'ring-2 ring-gold',
                    )}
                    style={unlocked ? { boxShadow: `0 0 14px ${a.hex}66` } : undefined}
                  >
                    <span className={cx('h-2 w-2 rounded-full', unlocked ? a.solid : 'bg-dim')} />
                    <span>Lv.{pin.unlockLevel}</span>
                    <span className="max-w-[96px] truncate">{pin.name}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-line bg-panel/60 px-4 py-10 text-center">
          <ImagePlus className="mx-auto mb-2.5 h-9 w-9 text-gold/70" />
          <p className="text-sm font-semibold text-bone">尚未放入天賦樹截圖</p>
          <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-mute">
            玩遊戲時直接按 <code className="rounded bg-ink px-1.5 py-0.5 font-mono text-gold">Win+Shift+S</code> 截圖，再切回這裡按{' '}
            <code className="rounded bg-ink px-1.5 py-0.5 font-mono text-gas">Ctrl+V</code> 即可瞬間貼上（或從上方上傳檔案／貼上圖片網址），接著點圖片任意處釘選等級圖釘！
          </p>
        </div>
      )}

      {/* 新增 Pin 表單（點擊圖片後展開） */}
      {pendingPos && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            handleAddPin()
          }}
          className="rounded-xl border border-gas/60 bg-panel p-3.5 sm:p-4"
        >
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-sm font-bold text-gas">
              <Plus className="h-4 w-4" />
              在座標 ({Math.round(pendingPos.xPct)}%, {Math.round(pendingPos.yPct)}%) 新增標記點
            </span>
            <button
              type="button"
              onClick={() => setPendingPos(null)}
              className="rounded p-1 text-dim hover:text-bone"
              aria-label="取消新增標記"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-2 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block text-[11px] text-mute">幾等該點（1～85）</span>
              <input
                type="number"
                min={1}
                max={85}
                value={newLevel}
                onChange={(e) => setNewLevel(Number(e.target.value))}
                className={inputCls}
                required
              />
            </label>
            <label className="block sm:col-span-2">
              <span className="mb-1 block text-[11px] text-mute">天賦名稱</span>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="例：擲彈兵 Grenadier / 集束炸彈"
                className={inputCls}
                autoFocus
                required
              />
            </label>
          </div>

          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block text-[11px] text-mute">備註（選填）</span>
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="例：第二章必搶，+1 手榴彈"
                className={inputCls}
              />
            </label>
            <div>
              <span className="mb-1 block text-[11px] text-mute">標記光環顏色</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {ACCENT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setNewAccent(opt.value)}
                    className={cx(
                      'inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs transition',
                      newAccent === opt.value
                        ? cx(accentStyles[opt.value].borderStrong, accentStyles[opt.value].bg, accentStyles[opt.value].text)
                        : 'border-line bg-ink text-mute hover:text-bone',
                    )}
                  >
                    <span className={cx('h-2 w-2 rounded-full', accentStyles[opt.value].solid)} />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setPendingPos(null)}
              className="rounded-md border border-line px-3 py-1.5 text-xs text-mute hover:text-bone"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={!newName.trim()}
              className="inline-flex items-center gap-1 rounded-md bg-gas px-3 py-1.5 text-xs font-bold text-ink hover:brightness-110 disabled:opacity-40"
            >
              <Check className="h-3.5 w-3.5" /> 釘選標記
            </button>
          </div>
        </form>
      )}

      {/* 選取中的標記詳情或編輯卡 */}
      {selectedPin && (
        <div className={cx('rounded-xl border bg-panel p-3.5', accentStyles[selectedPin.accent].borderStrong)}>
          {editingPin && editingPin.id === selectedPin.id ? (
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleSaveEditPin()
              }}
              className="space-y-2"
            >
              <div className="grid gap-2 sm:grid-cols-3">
                <input
                  type="number"
                  min={1}
                  max={85}
                  value={editingPin.unlockLevel}
                  onChange={(e) => setEditingPin({ ...editingPin, unlockLevel: Number(e.target.value) })}
                  className={inputCls}
                />
                <input
                  type="text"
                  value={editingPin.name}
                  onChange={(e) => setEditingPin({ ...editingPin, name: e.target.value })}
                  className={cx(inputCls, 'sm:col-span-2')}
                />
              </div>
              <input
                type="text"
                value={editingPin.note ?? ''}
                onChange={(e) => setEditingPin({ ...editingPin, note: e.target.value })}
                placeholder="備註（選填）"
                className={inputCls}
              />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1">
                  {ACCENT_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setEditingPin({ ...editingPin, accent: opt.value })}
                      className={cx(
                        'inline-flex items-center gap-1 rounded border px-2 py-0.5 text-xs',
                        editingPin.accent === opt.value
                          ? cx(accentStyles[opt.value].borderStrong, accentStyles[opt.value].bg, accentStyles[opt.value].text)
                          : 'border-line text-mute',
                      )}
                    >
                      <span className={cx('h-2 w-2 rounded-full', accentStyles[opt.value].solid)} />
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="flex gap-1.5">
                  <button
                    type="button"
                    onClick={() => setEditingPin(null)}
                    className="rounded border border-line px-2.5 py-1 text-xs text-mute"
                  >
                    取消
                  </button>
                  <button type="submit" className="rounded bg-gold px-2.5 py-1 text-xs font-bold text-ink">
                    儲存
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-1.5">
                  <Badge accent={selectedPin.accent}>Lv.{selectedPin.unlockLevel}</Badge>
                  <Badge accent={selectedPin.unlockLevel <= level ? 'gas' : 'gold'}>
                    {selectedPin.unlockLevel <= level ? '已達標' : '後續預覽'}
                  </Badge>
                </div>
                <h4 className="font-bold text-bone">{selectedPin.name}</h4>
                {selectedPin.note && <p className="mt-0.5 text-xs text-mute">{selectedPin.note}</p>}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onJumpLevel(selectedPin.unlockLevel)}
                  className="inline-flex items-center gap-1 rounded border border-gold/40 bg-gold/10 px-2 py-1 text-xs text-gold hover:bg-gold hover:text-ink"
                >
                  <Sparkles className="h-3 w-3" /> 跳至 Lv.{selectedPin.unlockLevel}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingPin({ ...selectedPin })}
                  className="rounded border border-line p-1.5 text-mute hover:border-gold/50 hover:text-gold"
                  title="編輯標記"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPins((prev) => prev.filter((p) => p.id !== selectedPin.id))
                    setSelectedPinId(null)
                  }}
                  className="rounded border border-line p-1.5 text-mute hover:border-fire/50 hover:text-fire"
                  title="刪除標記"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 已釘選標記清單（方便在窄螢幕快速管理） */}
      {sortedPins.length > 0 && (
        <div className="rounded-xl border border-line bg-panel p-3 sm:p-4">
          <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-bold text-gold">已釘選標記清單（依等級排序 · {sortedPins.length} 筆）</h4>
            <ConfirmButton
              label="清空全部標記"
              confirmText="確定刪除所有自訂標記？"
              confirmLabel="確定清空"
              onConfirm={() => {
                setPins([])
                setSelectedPinId(null)
                setEditingPin(null)
              }}
            />
          </div>
          <ul className="space-y-1.5">
            {sortedPins.map((p) => {
              const unlocked = p.unlockLevel <= level
              return (
                <li
                  key={p.id}
                  className={cx(
                    'flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs transition',
                    selectedPinId === p.id ? 'border-gold/60 bg-gold/10' : 'border-line bg-ink/40',
                    !unlocked && 'opacity-55',
                  )}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPinId(p.id)
                      onJumpLevel(p.unlockLevel)
                    }}
                    className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  >
                    <span className={cx('h-2 w-2 shrink-0 rounded-full', accentStyles[p.accent].solid)} />
                    <span className="shrink-0 font-mono font-bold text-gold">Lv.{p.unlockLevel}</span>
                    <span className="truncate font-semibold text-bone">{p.name}</span>
                    {p.note && <span className="hidden truncate text-dim sm:inline">— {p.note}</span>}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPins((prev) => prev.filter((x) => x.id !== p.id))
                      if (selectedPinId === p.id) setSelectedPinId(null)
                    }}
                    className="rounded p-1 text-dim hover:text-fire"
                    title="刪除"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
