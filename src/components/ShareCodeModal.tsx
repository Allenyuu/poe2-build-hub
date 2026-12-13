import { useEffect, useState } from 'react'
import { Check, ClipboardPaste, Share2, X } from 'lucide-react'
import { useBuild } from '../context/BuildContext'
import { useToast } from '../context/ToastContext'
import { decodeBuildShareCode } from '../lib/shareCode'

interface ShareCodeModalProps {
  open: boolean
  onClose: () => void
  onImported?: (buildId: string) => void
}

export function ShareCodeModal({ open, onClose, onImported }: ShareCodeModalProps) {
  const { allBuilds, importCustomBuild } = useBuild()
  const { pushToast } = useToast()
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setCode('')
    setError(null)
    setBusy(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const handlePasteClipboard = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text) {
        setCode(text.trim())
        setError(null)
      }
    } catch {
      setError('無法直接讀取剪貼簿，請在下方輸入框按 Ctrl+V 貼上。')
    }
  }

  const handleImport = async () => {
    setBusy(true)
    setError(null)
    try {
      const existingIds = allBuilds.map((b) => b.id)
      const decoded = await decodeBuildShareCode(code, existingIds)
      if (!decoded.ok) {
        setError(decoded.error)
        return
      }
      const res = importCustomBuild(decoded.build)
      if (!res.ok) {
        setError(res.error)
        return
      }
      pushToast(`已從分享碼匯入「${res.build.shortTitle}」！`, 'ok')
      onClose()
      onImported?.(res.build.id)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="匯入流派分享碼"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="w-full max-w-lg rounded-2xl border border-gold/50 bg-panel p-4 shadow-2xl">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Share2 className="h-4 w-4 text-gold" />
            <h2 className="text-sm font-black text-gold">貼上流派分享碼匯入</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉分享碼匯入視窗"
            className="rounded-md p-1 text-dim hover:bg-panel2 hover:text-bone"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mb-2 text-xs leading-relaxed text-mute">
          貼上朋友分享的 <code className="rounded bg-ink px-1 py-0.5 font-mono text-[11px] text-gold">POE2BH:...</code>{' '}
          單行字串，即可一鍵匯入為全新的自訂流派（包含技能、天賦樹與昇華配點）。
        </p>

        <div className="mb-2 flex justify-end">
          <button
            type="button"
            onClick={handlePasteClipboard}
            className="inline-flex items-center gap-1 rounded-md border border-line bg-ink px-2 py-1 text-[11px] font-semibold text-mute hover:border-gold/50 hover:text-gold"
          >
            <ClipboardPaste className="h-3 w-3" />
            從剪貼簿貼上
          </button>
        </div>

        <textarea
          rows={5}
          value={code}
          onChange={(e) => {
            setCode(e.target.value)
            if (error) setError(null)
          }}
          placeholder="在此貼上 POE2BH:v1z:... 分享碼"
          autoFocus
          className="w-full resize-y rounded-lg border border-line bg-ink p-2.5 font-mono text-[11px] leading-relaxed text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
        />

        {error && (
          <p className="mt-2 rounded-md border border-fire/50 bg-fire/12 px-2.5 py-1.5 text-xs text-fire">
            {error}
          </p>
        )}

        <div className="mt-3 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-line bg-ink px-3 py-1.5 text-xs font-semibold text-mute hover:text-bone"
          >
            取消
          </button>
          <button
            type="button"
            disabled={busy || !code.trim()}
            onClick={handleImport}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3.5 py-1.5 text-xs font-black text-ink transition hover:opacity-90 disabled:opacity-40"
          >
            <Check className="h-3.5 w-3.5" />
            {busy ? '解析中…' : '匯入流派'}
          </button>
        </div>
      </div>
    </div>
  )
}
