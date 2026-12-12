/** 移除 **粗體** 與 `code` 標記，用於搜尋比對 */
export function stripMarkup(s: string): string {
  return s.replace(/\*\*|`/g, '')
}

/** 遞迴收集任意資料物件中的所有字串（略過 id / tag / accent / icon 等技術欄位） */
const SKIP_KEYS = new Set(['id', 'tag', 'accent', 'icon', 'color', 'url', 'share', 'order', 'step', 'recommended', 'highlight'])

export function collectText(value: unknown): string {
  if (value == null) return ''
  if (typeof value === 'string') return stripMarkup(value)
  if (typeof value === 'number') return String(value)
  if (Array.isArray(value)) return value.map(collectText).join(' ')
  if (typeof value === 'object') {
    return Object.entries(value as Record<string, unknown>)
      .filter(([k]) => !SKIP_KEYS.has(k))
      .map(([, v]) => collectText(v))
      .join(' ')
  }
  return ''
}

/**
 * 將查詢字串拆成「群組」：每個空白分隔的關鍵字是一個群組（AND），
 * 群組內包含該字的同義詞（OR）。
 */
export function buildTermGroups(query: string, synonyms: string[][]): string[][] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  return words.map((w) => {
    const set = new Set<string>([w])
    for (const group of synonyms) {
      if (group.some((s) => s.toLowerCase() === w)) {
        group.forEach((s) => set.add(s.toLowerCase()))
      }
    }
    return [...set]
  })
}

export function matchesGroups(text: string, groups: string[][]): boolean {
  if (groups.length === 0) return true
  const t = text.toLowerCase()
  return groups.every((g) => g.some((term) => t.includes(term)))
}

export function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
