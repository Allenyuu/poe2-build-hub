import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { searchSynonyms } from '../data/shared/siteConfig'
import { buildTermGroups, matchesGroups } from '../lib/text'
import { useGlobalState } from './StoreContext'

interface SearchContextValue {
  query: string
  setQuery: (q: string) => void
  active: boolean
  groups: string[][]
  terms: string[]
  hideUnmatched: boolean
  setHideUnmatched: (v: boolean) => void
  matches: (text: string) => boolean
}

const SearchContext = createContext<SearchContextValue | null>(null)

export function SearchProvider({ children }: { children: ReactNode }) {
  const [query, setQuery] = useState('')
  const [hideUnmatched, setHideUnmatched] = useGlobalState<boolean>('hideUnmatched', false)

  const groups = useMemo(() => buildTermGroups(query, searchSynonyms), [query])
  const terms = useMemo(() => [...new Set(groups.flat())].sort((a, b) => b.length - a.length), [groups])
  const active = groups.length > 0
  const matches = useCallback((text: string) => matchesGroups(text, groups), [groups])

  const value = useMemo<SearchContextValue>(
    () => ({ query, setQuery, active, groups, terms, hideUnmatched, setHideUnmatched, matches }),
    [query, active, groups, terms, hideUnmatched, setHideUnmatched, matches],
  )
  return <SearchContext.Provider value={value}>{children}</SearchContext.Provider>
}

export function useSearch(): SearchContextValue {
  const ctx = useContext(SearchContext)
  if (!ctx) throw new Error('useSearch must be used inside <SearchProvider>')
  return ctx
}
