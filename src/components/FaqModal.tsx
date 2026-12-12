import { useEffect } from 'react'
import { HelpCircle, X } from 'lucide-react'
import { useBuild } from '../context/BuildContext'
import { Rich } from './ui/Highlight'

interface FaqModalProps {
  open: boolean
  onClose: () => void
}

/** 頂部「? 救急」卡關自我診斷彈窗（平時不佔畫面空間） */
export function FaqModal({ open, onClose }: FaqModalProps) {
  const { build } = useBuild()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-3" role="dialog" aria-modal="true" aria-label="卡關救急診斷">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-[1px]" onClick={onClose} />
      <div className="relative z-10 max-h-[82vh] w-full max-w-lg overflow-hidden rounded-xl border border-fire/50 bg-[#12151c] shadow-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
          <div className="flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-fire" />
            <h2 className="text-sm font-bold text-bone">卡關救急診斷 · {build.shortTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="關閉救急彈窗"
            className="rounded-md p-1 text-mute hover:bg-panel2 hover:text-bone"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[calc(82vh-52px)] space-y-2.5 overflow-y-auto p-3.5">
          {build.faq.length === 0 ? (
            <p className="py-4 text-center text-xs text-dim">此流派尚無 FAQ 診斷項目。</p>
          ) : (
            build.faq.map((faq, idx) => (
              <div key={faq.id} className="rounded-lg border border-line bg-ink/70 p-3">
                <div className="mb-1.5 flex items-baseline gap-2">
                  <span className="rounded bg-fire/20 px-1.5 py-px font-mono text-[10px] font-bold text-fire">
                    Q{idx + 1}
                  </span>
                  <h3 className="text-sm font-bold text-bone">{faq.q}</h3>
                </div>
                <ul className="space-y-1 text-xs leading-relaxed text-bone/85">
                  {faq.checks.map((c, i) => (
                    <li key={i} className="flex gap-2">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
                      <Rich text={c} />
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
