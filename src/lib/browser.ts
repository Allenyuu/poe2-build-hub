/** 一鍵複製：優先使用 Clipboard API，非安全環境（例如 file:// 或 http 區網）退回 execCommand */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* fall through */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(ta)
    return ok
  } catch {
    return false
  }
}

export function uid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto && window.isSecureContext) {
    return crypto.randomUUID()
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

/** 開啟外部連結：Electron 桌面版透過 shell.openExternal 交由系統預設瀏覽器開啟，網頁版另開新分頁 */
export function openExternalUrl(url: string): void {
  const safe = url.trim()
  if (!safe || !/^https?:\/\//i.test(safe)) return
  if (typeof window !== 'undefined' && window.poe2Desktop?.openExternal) {
    void window.poe2Desktop.openExternal(safe)
    return
  }
  window.open(safe, '_blank', 'noopener,noreferrer')
}
