import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, PointerEvent as ReactPointerEvent } from 'react'
import {
  Check,
  ChevronDown,
  ChevronUp,
  ClipboardPaste,
  Copy,
  CopyPlus,
  Crosshair,
  Download,
  ImagePlus,
  Link2,
  LocateFixed,
  Maximize2,
  Minus,
  MousePointer2,
  Move,
  Plus,
  PlusCircle,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react'
import { useBuild, useBuildState } from '../../context/BuildContext'
import { useGlobalState } from '../../context/StoreContext'
import { useSearch } from '../../context/SearchContext'
import { useToast } from '../../context/ToastContext'
import {
  buildMergedSkeletonNodes,
  getClassSkeletonFocus,
  shouldUseSharedSkeleton,
} from '../../data/shared/passiveTreeSkeleton'
import { searchSynonyms } from '../../data/shared/siteConfig'
import type { AttrNodeType, NotableGlyph, PassiveNodeKind, PassiveTreeNode, WeaponSetId } from '../../types/build'
import { Badge } from '../ui/Card'
import { ConfirmButton } from '../ui/ConfirmButton'
import { HL, Rich } from '../ui/Highlight'
import { copyText, uid } from '../../lib/browser'
import {
  buildAdjacency,
  findNearestEdgeSnap,
  findNearestNode,
  findPrunedNodesOnRemove,
  findShortestAllocationPath,
} from '../../lib/passiveGraph'
import type { EdgeSnapResult } from '../../lib/passiveGraph'
import { accentStyles, cx } from '../../lib/styles'
import { buildTermGroups, matchesGroups } from '../../lib/text'

const MIN_ZOOM = 0.5
const MAX_ZOOM = 3.2

const ATTR_COLORS: Record<AttrNodeType, string> = {
  str: '#ef4444',
  dex: '#4ade80',
  int: '#60a5fa',
  hybrid: '#eab308',
}

const KIND_LABELS: Record<PassiveNodeKind, string> = {
  start: '職業起點',
  notable: '核心大點',
  keystone: '基石天賦',
  jewel: '珠寶插槽',
  attr: '屬性節點',
  small: '過路小點',
}

type CustomizeSubTool = 'drag' | 'add' | 'connect'

export type WeaponSetFilter = 'all' | 'set1' | 'set2'
export type TreeLangMode = 'both' | 'zh' | 'en'

const WEAPON_SET_COLORS: Record<WeaponSetId, { stroke: string; glow: string; label: string; badge: string }> = {
  shared: { stroke: '#fbbf24', glow: '#fbbf24', label: '共用天賦（金線）', badge: '共用' },
  set1: { stroke: '#f87171', glow: '#ef4444', label: 'Weapon Set I（紅線）', badge: 'Set I' },
  set2: { stroke: '#4ade80', glow: '#22c55e', label: 'Weapon Set II（綠線）', badge: 'Set II' },
}

function getNodeWeaponSet(n: PassiveTreeNode): WeaponSetId {
  if (n.kind === 'start' || n.kind === 'jewel' || n.kind === 'keystone') return 'shared'
  return n.weaponSet ?? 'shared'
}

function getEdgeWeaponSet(a: PassiveTreeNode, b: PassiveTreeNode): WeaponSetId {
  const wa = getNodeWeaponSet(a)
  const wb = getNodeWeaponSet(b)
  if (wa === 'set1' || wb === 'set1') return wa === 'set2' || wb === 'set2' ? 'shared' : 'set1'
  if (wa === 'set2' || wb === 'set2') return 'set2'
  return 'shared'
}

type CoordMap = Record<string, { x: number; y: number }>

export interface TreeStatsSnapshot {
  allocatedCount: number
  sharedCount: number
  set1Count: number
  set2Count: number
  canUndo: boolean
}

interface Props {
  level: number
  onJumpLevel: (lv: number) => void
  weaponFilter?: WeaponSetFilter
  activeBrush: WeaponSetId
  customizeMode: boolean
  showAdvancedTools?: boolean
  lang?: TreeLangMode
  actionSignal?: { type: 'undo' | 'clear' | 'focus-start'; nonce: number } | null
  onStatsChange?: (stats: TreeStatsSnapshot) => void
}

interface Edge {
  key: string
  a: PassiveTreeNode
  b: PassiveTreeNode
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('讀取圖片失敗'))
    reader.onload = () => {
      const dataUrl = String(reader.result ?? '')
      const img = new Image()
      img.onerror = () => resolve(dataUrl)
      img.onload = () => {
        const maxSide = 2000
        let { width, height } = img
        if (width <= maxSide && height <= maxSide && file.size < 1_000_000) {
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
        resolve(canvas.toDataURL('image/jpeg', 0.86))
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  })
}

export function InteractiveSvgTree({
  level,
  onJumpLevel,
  weaponFilter: externalWeaponFilter,
  activeBrush,
  customizeMode,
  showAdvancedTools = false,
  lang = 'both',
  actionSignal,
  onStatsChange,
}: Props) {
  const { build, isCustomBuild, editMode, duplicateBuild, updateActiveBuild } = useBuild()
  const { active: globalSearchActive, matches: globalMatches } = useSearch()
  const { pushToast } = useToast()
  const [dismissHint, setDismissHint] = useGlobalState<boolean>('dismissTreeHint', false)
  const tree = build.passiveTree

  // 若無專屬底圖且未自帶完整大樹（例如所有非傭兵職業與新建立流派），自動載入全職業共用星盤骨架
  const useSkeleton = useMemo(() => shouldUseSharedSkeleton(tree), [tree])

  const resolvedSkeleton = useMemo(() => {
    if (!useSkeleton) return null
    return buildMergedSkeletonNodes(build.baseClass, tree.nodes)
  }, [useSkeleton, build.baseClass, tree.nodes])

  const VIEW_W = resolvedSkeleton ? resolvedSkeleton.viewWidth : tree.config.viewWidth
  const VIEW_H = resolvedSkeleton ? resolvedSkeleton.viewHeight : tree.config.viewHeight
  const zones = resolvedSkeleton ? resolvedSkeleton.zones : tree.zones
  const initialZoom = resolvedSkeleton ? resolvedSkeleton.initialZoom : tree.config.initialZoom
  const initialPan = resolvedSkeleton ? resolvedSkeleton.initialPan : tree.config.initialPan

  const svgRef = useRef<SVGSVGElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // 自訂底圖
  const [storedCustomBg, setStoredCustomBg] = useBuildState<string>('custom-tree-image', '')
  const [resolvedCustomBg, setResolvedCustomBg] = useState<string>('')
  const [bgNotice, setBgNotice] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null)
  const [bgDim, setBgDim] = useState<number>(0.88)

  useEffect(() => {
    let alive = true
    if (!storedCustomBg) {
      setResolvedCustomBg('')
      return
    }
    if (storedCustomBg.startsWith('data:') || storedCustomBg.startsWith('http') || storedCustomBg.startsWith('./')) {
      setResolvedCustomBg(storedCustomBg)
      return
    }
    if (window.poe2Desktop?.loadCustomImage) {
      window.poe2Desktop
        .loadCustomImage(storedCustomBg)
        .then((url) => {
          if (alive) setResolvedCustomBg(url || '')
        })
        .catch(() => {
          if (alive) setResolvedCustomBg('')
        })
    }
    return () => {
      alive = false
    }
  }, [storedCustomBg])

  const [coordOverrides, setCoordOverrides] = useBuildState<CoordMap>('node-coord-overrides', {})
  const [calibrating, setCalibrating] = useState(false)
  const [subTool, setSubTool] = useState<CustomizeSubTool>('add')
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null)
  const [undoStack, setUndoStack] = useState<PassiveTreeNode[][]>([])
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [copiedJson, setCopiedJson] = useState(false)
  const [copiedNodeKey, setCopiedNodeKey] = useState<string | null>(null)

  // 天賦樹專屬即時搜尋狀態
  const [treeSearch, setTreeSearch] = useState('')
  const [matchCursor, setMatchCursor] = useState(0)

  // 吸附預覽狀態（僅在自訂節點／吸附微調模式的 add 子工具啟用）
  const [hoverWorldPt, setHoverWorldPt] = useState<{ x: number; y: number } | null>(null)

  const [zoom, setZoom] = useState(initialZoom)
  const [pan, setPan] = useState(initialPan)
  const [selectedId, setSelectedId] = useState<string | null>(
    resolvedSkeleton ? resolvedSkeleton.startNodeId : tree.defaultSelectedNodeId,
  )
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [internalWeaponFilter] = useBuildState<WeaponSetFilter>('weapon-set-filter', 'all')
  const weaponFilter = externalWeaponFilter ?? internalWeaponFilter

  // 切換流派或職業時自動平滑置中到該職業起點
  useEffect(() => {
    setZoom(initialZoom)
    setPan(initialPan)
    setSelectedId(resolvedSkeleton ? resolvedSkeleton.startNodeId : tree.defaultSelectedNodeId)
    setUndoStack([])
    setTreeSearch('')
    setMatchCursor(0)
    setConnectSourceId(null)
  }, [build.id, build.baseClass]) // eslint-disable-line react-hooks/exhaustive-deps

  const panDragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  })
  const nodeDragRef = useRef<{ nodeId: string | null; pointerId: number; startX: number; startY: number; moved: boolean }>({
    nodeId: null,
    pointerId: -1,
    startX: 0,
    startY: 0,
    moved: false,
  })

  const activeBg = resolvedCustomBg || tree.config.defaultImage
  const isUsingCustomBg = !!storedCustomBg

  const baseNodes = useMemo<PassiveTreeNode[]>(
    () => (resolvedSkeleton ? resolvedSkeleton.nodes : tree.nodes),
    [resolvedSkeleton, tree.nodes],
  )

  const nodes = useMemo<PassiveTreeNode[]>(
    () =>
      baseNodes.map((n) => {
        const ov = coordOverrides[n.id]
        return ov ? { ...n, x: ov.x, y: ov.y } : n
      }),
    [baseNodes, coordOverrides],
  )

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes])
  const adjMap = useMemo(() => buildAdjacency(nodes), [nodes])

  const startNodeId = useMemo(() => {
    if (resolvedSkeleton) return resolvedSkeleton.startNodeId
    return nodes.find((n) => n.kind === 'start')?.id ?? nodes[0]?.id ?? ''
  }, [nodes, resolvedSkeleton])

  const edges = useMemo<Edge[]>(() => {
    const seen = new Set<string>()
    const list: Edge[] = []
    for (const a of nodes) {
      for (const targetId of a.connections) {
        const b = nodeMap.get(targetId)
        if (!b) continue
        const key = a.id < b.id ? `${a.id}--${b.id}` : `${b.id}--${a.id}`
        if (seen.has(key)) continue
        seen.add(key)
        list.push({ key, a, b })
      }
    }
    return list
  }, [nodes, nodeMap])

  // 判斷某節點是否為「已點亮」：
  // - 自訂流派：以使用者實際點選的 allocated 狀態為準（起點永遠點亮），純點擊即可隨時加減點！
  // - 內建唯讀流派：依等級滑桿 unlockLevel <= level 呈現官方路線進度預覽
  const isNodeAllocated = useCallback(
    (n: PassiveTreeNode): boolean => {
      if (n.id === startNodeId) return true
      if (isCustomBuild) {
        return n.allocated === true
      }
      return n.allocated !== false && n.unlockLevel <= level
    },
    [isCustomBuild, level, startNodeId],
  )

  const allocatedSet = useMemo(() => {
    const set = new Set<string>()
    for (const n of nodes) {
      if (isNodeAllocated(n)) set.add(n.id)
    }
    if (startNodeId) set.add(startNodeId)
    return set
  }, [nodes, isNodeAllocated, startNodeId])

  // Hover 時的智慧最短路徑預覽（BFS）
  const hoverPathIds = useMemo<string[]>(() => {
    if (customizeMode || calibrating || !hoveredId) return []
    if (!isCustomBuild) return []
    if (allocatedSet.has(hoveredId)) return []
    return findShortestAllocationPath(adjMap, allocatedSet, startNodeId, hoveredId) ?? []
  }, [adjMap, allocatedSet, calibrating, customizeMode, hoveredId, isCustomBuild, startNodeId])

  const hoverPathSet = useMemo(() => new Set(hoverPathIds), [hoverPathIds])

  const hoverPathEdgeKeys = useMemo(() => {
    const keys = new Set<string>()
    if (hoverPathIds.length === 0) return keys
    // 找出起點連接到 hoverPathIds[0] 的已點鄰居
    const first = hoverPathIds[0]
    const firstNeighbors = adjMap.get(first)
    if (firstNeighbors) {
      for (const nb of firstNeighbors) {
        if (allocatedSet.has(nb)) {
          keys.add(nb < first ? `${nb}--${first}` : `${first}--${nb}`)
          break
        }
      }
    }
    for (let i = 0; i < hoverPathIds.length - 1; i++) {
      const a = hoverPathIds[i]
      const b = hoverPathIds[i + 1]
      keys.add(a < b ? `${a}--${b}` : `${b}--${a}`)
    }
    return keys
  }, [adjMap, allocatedSet, hoverPathIds])

  // 吸附預覽計算（僅於自訂節點模式的「新增／吸附節點」子工具時計算）
  const snapPreview = useMemo<{
    edgeSnap: EdgeSnapResult | null
    nodeSnap: { node: PassiveTreeNode; dist: number } | null
  }>(() => {
    if (!customizeMode || !isCustomBuild || subTool !== 'add' || !hoverWorldPt) {
      return { edgeSnap: null, nodeSnap: null }
    }
    const edgeSnap = findNearestEdgeSnap(edges, hoverWorldPt, 28)
    if (edgeSnap) return { edgeSnap, nodeSnap: null }
    const nodeSnap = findNearestNode(nodes, hoverWorldPt, 340)
    return { edgeSnap: null, nodeSnap }
  }, [customizeMode, edges, hoverWorldPt, isCustomBuild, nodes, subTool])

  // 天賦樹即時搜尋匹配列表
  const treeSearchMatches = useMemo<PassiveTreeNode[]>(() => {
    const q = treeSearch.trim()
    if (!q) return []
    const groups = buildTermGroups(q, searchSynonyms)
    return nodes.filter((n) => {
      const hay = `${n.name} ${n.en ?? ''} ${n.effect} ${n.reason} ${n.ascNote ?? ''} ${(n.tags ?? []).join(' ')} ${n.sector ?? ''}`
      return matchesGroups(hay, groups)
    })
  }, [nodes, treeSearch])

  const treeSearchMatchSet = useMemo(() => new Set(treeSearchMatches.map((n) => n.id)), [treeSearchMatches])
  const hasTreeSearch = treeSearch.trim().length > 0

  const centerOnNode = useCallback(
    (target: PassiveTreeNode, targetZoom?: number) => {
      const z = targetZoom ?? Math.max(zoom, 1.45)
      setZoom(z)
      setPan({
        x: Math.round(VIEW_W / 2 - target.x * z),
        y: Math.round(VIEW_H / 2 - target.y * z),
      })
      setSelectedId(target.id)
    },
    [VIEW_H, VIEW_W, zoom],
  )

  const focusNextMatch = useCallback(
    (step: 1 | -1) => {
      if (treeSearchMatches.length === 0) return
      const nextIdx = (matchCursor + step + treeSearchMatches.length) % treeSearchMatches.length
      setMatchCursor(nextIdx)
      centerOnNode(treeSearchMatches[nextIdx])
    },
    [centerOnNode, matchCursor, treeSearchMatches],
  )

  useEffect(() => {
    setMatchCursor(0)
    if (treeSearchMatches.length > 0) {
      centerOnNode(treeSearchMatches[0])
    }
  }, [treeSearch]) // eslint-disable-line react-hooks/exhaustive-deps

  const nextWindowIds = useMemo(() => {
    if (isCustomBuild) return new Set<string>()
    const ids = new Set<string>()
    for (const n of nodes) {
      if (n.kind !== 'start' && n.unlockLevel > level && n.unlockLevel <= level + 10) {
        ids.add(n.id)
      }
    }
    return ids
  }, [isCustomBuild, nodes, level])

  const weaponSetCounts = useMemo(() => {
    let sharedOn = 0
    let set1On = 0
    let set2On = 0
    let set1Total = 0
    let set2Total = 0
    for (const n of nodes) {
      if (n.id === startNodeId) continue
      const ws = getNodeWeaponSet(n)
      const isOn = allocatedSet.has(n.id)
      if (ws === 'set1') {
        set1Total += 1
        if (isOn) set1On += 1
      } else if (ws === 'set2') {
        set2Total += 1
        if (isOn) set2On += 1
      } else if (isOn) {
        sharedOn += 1
      }
    }
    return {
      allocatedTotal: sharedOn + set1On + set2On,
      sharedOn,
      set1On,
      set2On,
      set1Total,
      set2Total,
      hasWeaponSets: set1Total > 0 || set2Total > 0,
    }
  }, [allocatedSet, nodes, startNodeId])

  useEffect(() => {
    onStatsChange?.({
      allocatedCount: weaponSetCounts.allocatedTotal,
      sharedCount: weaponSetCounts.sharedOn,
      set1Count: weaponSetCounts.set1On,
      set2Count: weaponSetCounts.set2On,
      canUndo: undoStack.length > 0,
    })
  }, [onStatsChange, undoStack.length, weaponSetCounts])

  /** 寫入自訂流派天賦節點（無須先切換全域 editMode，自訂流派點選即可即時配點存檔） */
  const pushUndo = useCallback(() => {
    setUndoStack((prev) => [...prev.slice(-29), JSON.parse(JSON.stringify(baseNodes)) as PassiveTreeNode[]])
  }, [baseNodes])

  const mutateCustomTreeNodes = useCallback(
    (fn: (prevNodes: PassiveTreeNode[]) => PassiveTreeNode[], recordUndo = true) => {
      if (!isCustomBuild) return
      if (recordUndo) pushUndo()
      updateActiveBuild((prev) => {
        const currentBase = shouldUseSharedSkeleton(prev.passiveTree)
          ? buildMergedSkeletonNodes(prev.baseClass, prev.passiveTree.nodes).nodes
          : prev.passiveTree.nodes
        const nextNodes = fn(currentBase)
        return {
          ...prev,
          passiveTree: {
            ...prev.passiveTree,
            config: resolvedSkeleton
              ? {
                  ...prev.passiveTree.config,
                  viewWidth: resolvedSkeleton.viewWidth,
                  viewHeight: resolvedSkeleton.viewHeight,
                }
              : prev.passiveTree.config,
            zones: resolvedSkeleton ? resolvedSkeleton.zones : prev.passiveTree.zones,
            nodes: nextNodes,
          },
        }
      })
    },
    [isCustomBuild, pushUndo, resolvedSkeleton, updateActiveBuild],
  )

  const handleUndo = useCallback(() => {
    if (!isCustomBuild || undoStack.length === 0) return
    const prevNodes = undoStack[undoStack.length - 1]
    setUndoStack((s) => s.slice(0, -1))
    updateActiveBuild((prev) => ({
      ...prev,
      passiveTree: { ...prev.passiveTree, nodes: prevNodes },
    }))
    pushToast('已撤銷上一步天賦操作', 'info')
  }, [isCustomBuild, pushToast, undoStack, updateActiveBuild])

  const handleClearAllocations = useCallback(() => {
    if (!isCustomBuild) return
    mutateCustomTreeNodes((list) =>
      list.map((n) => ({
        ...n,
        allocated: n.id === startNodeId,
        weaponSet: 'shared',
      })),
    )
    pushToast('已清空所有已配天賦點數並保留職業起點', 'info')
  }, [isCustomBuild, mutateCustomTreeNodes, pushToast, startNodeId])

  const handleFocusStart = useCallback(() => {
    if (resolvedSkeleton) {
      const f = getClassSkeletonFocus(build.baseClass, 1.35)
      setZoom(1.35)
      setPan(f.initialPan)
      return
    }
    const startNode = nodeMap.get(startNodeId)
    if (startNode) centerOnNode(startNode, tree.config.initialZoom)
    else {
      setZoom(tree.config.initialZoom)
      setPan(tree.config.initialPan)
    }
  }, [build.baseClass, centerOnNode, nodeMap, resolvedSkeleton, startNodeId, tree.config.initialPan, tree.config.initialZoom])

  // 響應來自右側面板的動作信號（撤銷 / 清空重置 / 聚焦起點）
  const lastSignalRef = useRef<number>(0)
  useEffect(() => {
    if (!actionSignal || actionSignal.nonce === lastSignalRef.current) return
    lastSignalRef.current = actionSignal.nonce
    if (actionSignal.type === 'undo') handleUndo()
    else if (actionSignal.type === 'clear') handleClearAllocations()
    else if (actionSignal.type === 'focus-start') handleFocusStart()
  }, [actionSignal, handleClearAllocations, handleFocusStart, handleUndo])

  const handleCopyNodeName = async (key: string, text: string) => {
    const clean = text.trim()
    if (!clean || !(await copyText(clean))) return
    setCopiedNodeKey(key)
    pushToast(`已複製「${clean}」`, 'ok')
    window.setTimeout(() => setCopiedNodeKey((cur) => (cur === key ? null : cur)), 1800)
  }

  const applyCustomBg = useCallback(
    async (dataUrl: string, message: string) => {
      if (window.poe2Desktop?.saveCustomImage) {
        const savedPath = await window.poe2Desktop.saveCustomImage(build.id, dataUrl)
        if (savedPath) {
          setStoredCustomBg(savedPath)
          setResolvedCustomBg(dataUrl)
          setBgNotice({ type: 'ok', text: `${message}（已備份至 userData 本機資料夾）` })
          return
        }
      }
      setStoredCustomBg(dataUrl)
      setResolvedCustomBg(dataUrl)
      setBgNotice({ type: 'ok', text: message })
    },
    [build.id, setStoredCustomBg],
  )

  useEffect(() => {
    const onPaste = async (e: ClipboardEvent) => {
      const target = e.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return
      const items = e.clipboardData?.items
      if (!items) return
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (!file) continue
          e.preventDefault()
          try {
            const compressed = await compressImageFile(file)
            await applyCustomBg(compressed, '已貼上新底圖！所有發光連線均保留。')
          } catch {
            setBgNotice({ type: 'warn', text: '無法讀取剪貼簿圖片，請改點「更換底圖」上傳檔案。' })
          }
          break
        }
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [applyCustomBg])

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const svg = svgRef.current
      if (!svg) return
      const rect = svg.getBoundingClientRect()
      if (!rect.width || !rect.height) return

      const vx = ((e.clientX - rect.left) / rect.width) * VIEW_W
      const vy = ((e.clientY - rect.top) / rect.height) * VIEW_H

      const factor = e.deltaY < 0 ? 1.15 : 1 / 1.15
      setZoom((prevZoom) => {
        const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((prevZoom * factor).toFixed(3))))
        if (nextZoom === prevZoom) return prevZoom
        const ratio = nextZoom / prevZoom
        setPan((prevPan) => ({
          x: vx - (vx - prevPan.x) * ratio,
          y: vy - (vy - prevPan.y) * ratio,
        }))
        return nextZoom
      })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [VIEW_W, VIEW_H])

  const clientToWorld = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    const vx = ((clientX - rect.left) / rect.width) * VIEW_W
    const vy = ((clientY - rect.top) / rect.height) * VIEW_H
    const wx = Math.max(16, Math.min(VIEW_W - 16, (vx - pan.x) / zoom))
    const wy = Math.max(16, Math.min(VIEW_H - 16, (vy - pan.y) / zoom))
    return { x: Math.round(wx * 10) / 10, y: Math.round(wy * 10) / 10 }
  }

  const zoomBy = (factor: number) => {
    const cxView = VIEW_W / 2
    const cyView = VIEW_H / 2
    setZoom((prevZoom) => {
      const nextZoom = Math.max(MIN_ZOOM, Math.min(MAX_ZOOM, Number((prevZoom * factor).toFixed(3))))
      if (nextZoom === prevZoom) return prevZoom
      const ratio = nextZoom / prevZoom
      setPan((prevPan) => ({
        x: cxView - (cxView - prevPan.x) * ratio,
        y: cyView - (cyView - prevPan.y) * ratio,
      }))
      return nextZoom
    })
  }

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const compressed = await compressImageFile(file)
      await applyCustomBg(compressed, '已套用自訂天賦樹底圖！所有發光連線與節點皆已保留。')
    } catch {
      setBgNotice({ type: 'warn', text: '圖片讀取失敗，請確認格式為 PNG / JPG / WebP。' })
    }
  }

  const handleRestoreDefaultBg = () => {
    setStoredCustomBg('')
    setResolvedCustomBg('')
    setBgNotice({
      type: 'ok',
      text: tree.config.defaultImage ? '已還原內建高清底圖。' : '已切換回內建全職業星盤底圖。',
    })
  }

  const handleSvgPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return
    if (nodeDragRef.current.nodeId) return
    panDragRef.current = {
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
      moved: false,
    }
  }

  const handleSvgPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    // 僅在「座標校準」或「進階自訂模式的拖曳子工具」啟用時才允許拖曳節點位置
    if (nodeDragRef.current.nodeId && nodeDragRef.current.pointerId === e.pointerId) {
      if (!nodeDragRef.current.moved) {
        const dist = Math.hypot(e.clientX - nodeDragRef.current.startX, e.clientY - nodeDragRef.current.startY)
        if (dist <= 4) return
        nodeDragRef.current.moved = true
        if (isCustomBuild && customizeMode) pushUndo()
        setDraggingNodeId(nodeDragRef.current.nodeId)
        try {
          e.currentTarget.setPointerCapture(e.pointerId)
        } catch {
          /* ignore */
        }
      }
      const pt = clientToWorld(e.clientX, e.clientY)
      if (!pt) return
      const nid = nodeDragRef.current.nodeId
      if (isCustomBuild && customizeMode) {
        mutateCustomTreeNodes((list) => list.map((n) => (n.id === nid ? { ...n, x: pt.x, y: pt.y } : n)), false)
      } else {
        setCoordOverrides((prev) => ({ ...prev, [nid]: pt }))
      }
      return
    }

    if (customizeMode && isCustomBuild && subTool === 'add') {
      setHoverWorldPt(clientToWorld(e.clientX, e.clientY))
    } else if (hoverWorldPt) {
      setHoverWorldPt(null)
    }

    const d = panDragRef.current
    if (!d.active || d.pointerId !== e.pointerId) return
    const svg = svgRef.current
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    if (!rect.width || !rect.height) return

    const dxScreen = e.clientX - d.startX
    const dyScreen = e.clientY - d.startY
    if (!d.moved && (Math.abs(dxScreen) > 4 || Math.abs(dyScreen) > 4)) {
      d.moved = true
      try {
        e.currentTarget.setPointerCapture(e.pointerId)
      } catch {
        /* ignore */
      }
    }
    if (!d.moved) return

    setPan({
      x: d.originX + dxScreen * (VIEW_W / rect.width),
      y: d.originY + dyScreen * (VIEW_H / rect.height),
    })
  }

  const handleSvgPointerUp = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (nodeDragRef.current.nodeId && nodeDragRef.current.pointerId === e.pointerId) {
      nodeDragRef.current.nodeId = null
      nodeDragRef.current.pointerId = -1
      setDraggingNodeId(null)
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
      return
    }
    const d = panDragRef.current
    if (d.pointerId === e.pointerId) {
      d.active = false
      if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId)
    }
  }

  // 自訂節點模式：點選空白處或既有連線吸附新增節點（永遠黏在天賦樹上不懸空）
  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (panDragRef.current.moved) return
    if (!customizeMode || !isCustomBuild || subTool !== 'add') return
    const pt = clientToWorld(e.clientX, e.clientY)
    if (!pt) return

    const edgeSnap = findNearestEdgeSnap(edges, pt, 28)
    const nodeSnap = edgeSnap ? null : findNearestNode(nodes, pt, 340)

    const newId = `n-${uid()}`
    const nextWs: WeaponSetId = activeBrush
    const targetX = edgeSnap ? edgeSnap.x : pt.x
    const targetY = edgeSnap ? edgeSnap.y : pt.y
    const attachIds = edgeSnap
      ? [edgeSnap.aId, edgeSnap.bId]
      : nodeSnap
        ? [nodeSnap.node.id]
        : startNodeId
          ? [startNodeId]
          : []

    const newNode: PassiveTreeNode = {
      id: newId,
      name: edgeSnap ? '路線插點節點' : '自訂天賦節點',
      en: edgeSnap ? 'Inserted Node' : 'Custom Node',
      x: targetX,
      y: targetY,
      kind: 'notable',
      accent: nextWs === 'set1' ? 'fire' : nextWs === 'set2' ? 'gas' : 'gold',
      unlockLevel: level,
      stepOrder: nodes.length,
      stageId: tree.stages[0]?.id ?? 'ps-1',
      connections: attachIds,
      effect: '可於下方節點詳情卡修改此自訂節點的名稱與效果。',
      reason: edgeSnap ? '已自動吸附並嵌入既有連線中。' : '已自動吸附連接至最近天賦節點。',
      labelPos: 'right',
      weaponSet: nextWs,
      allocated: true,
      tags: ['自訂', 'custom'],
    }

    mutateCustomTreeNodes((list) => {
      if (edgeSnap) {
        // 拆開原連線 (a, b) 為 (a, newNode) 與 (newNode, b)
        return [
          ...list.map((n) => {
            if (n.id === edgeSnap.aId) {
              return { ...n, connections: [...new Set([...n.connections.filter((c) => c !== edgeSnap.bId), newId])] }
            }
            if (n.id === edgeSnap.bId) {
              return { ...n, connections: [...new Set([...n.connections.filter((c) => c !== edgeSnap.aId), newId])] }
            }
            return n
          }),
          newNode,
        ]
      }
      const attachTargetId = attachIds[0]
      return [
        ...list.map((n) =>
          n.id === attachTargetId ? { ...n, connections: [...new Set([...n.connections, newId])] } : n,
        ),
        newNode,
      ]
    })

    setSelectedId(newId)
    pushToast(
      edgeSnap
        ? '已於連線上插入新節點並自動黏合雙邊連線！'
        : nodeSnap
          ? `已新增節點並自動吸附連接至「${nodeSnap.node.name}」`
          : '已新增節點並連接至職業起點',
      'ok',
    )
  }

  // 嚴格分離模式：預設「配點模式」完全鎖定節點座標禁止拖曳，只有開啟校準或自訂拖曳工具才能拖動節點
  const canDragNodes = calibrating || (customizeMode && isCustomBuild && subTool === 'drag')

  const handleNodePointerDown = (e: ReactPointerEvent<SVGGElement>, node: PassiveTreeNode) => {
    if (!canDragNodes) return
    if (e.button !== 0 && e.pointerType === 'mouse') return
    e.stopPropagation()
    nodeDragRef.current = { nodeId: node.id, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false }
  }

  // 左鍵點擊節點：預設為純點擊智慧配點（BFS 自動尋路／武器組塗色／自動剪除孤立分支）
  const handleNodeClick = (node: PassiveTreeNode) => {
    if (panDragRef.current.moved || nodeDragRef.current.moved) {
      nodeDragRef.current.moved = false
      return
    }
    setSelectedId(node.id)

    // 1. 自訂模式「連線／斷線」工具
    if (customizeMode && isCustomBuild && subTool === 'connect') {
      if (!connectSourceId) {
        setConnectSourceId(node.id)
        return
      }
      if (connectSourceId === node.id) {
        setConnectSourceId(null)
        return
      }
      const aId = connectSourceId
      const bId = node.id
      const aNode = nodeMap.get(aId)
      const exists = Boolean(aNode?.connections.includes(bId) || node.connections.includes(aId))
      mutateCustomTreeNodes((list) =>
        list.map((item) => {
          if (item.id === aId) {
            return {
              ...item,
              connections: exists ? item.connections.filter((c) => c !== bId) : [...new Set([...item.connections, bId])],
            }
          }
          if (item.id === bId) {
            return {
              ...item,
              connections: exists ? item.connections.filter((c) => c !== aId) : [...new Set([...item.connections, aId])],
            }
          }
          return item
        }),
      )
      setConnectSourceId(null)
      pushToast(exists ? '已斷開兩節點連線' : '已建立兩節點連線', 'info')
      return
    }

    // 2. 座標校準模式或自訂拖曳工具：只選取不改配點
    if (calibrating || (customizeMode && subTool === 'drag')) {
      return
    }

    // 3. 預設「配點模式（Allocate Mode）」
    if (!isCustomBuild) {
      // 內建唯讀流派：友善提示並附帶一鍵「複製並自訂」動作按鈕
      pushToast('內建流派為唯讀保護，複製為自訂流派即可自由點擊配點！', 'info', {
        durationMs: 5500,
        action: {
          label: '複製並自訂',
          onClick: () => {
            const cloned = duplicateBuild(build)
            pushToast(`已建立「${cloned.shortTitle}」，現在可直接點擊配點！`, 'ok')
          },
        },
      })
      return
    }

    if (node.id === startNodeId) return

    const currentlyAllocated = allocatedSet.has(node.id)
    const isRestrictedKind = node.kind === 'keystone' || node.kind === 'jewel' || node.kind === 'start'

    if (currentlyAllocated) {
      // 若正在使用 Set I / Set II 筆刷且此節點目前不是該武器組 ➔ 一鍵改塗色（基石／珠寶防呆）
      const curWs = getNodeWeaponSet(node)
      if (activeBrush !== 'shared' && curWs !== activeBrush) {
        if (isRestrictedKind) {
          pushToast('基石天賦與珠寶插槽依 PoE2 規則固定為共用天賦，無法設為武器組專屬。', 'warn')
          return
        }
        mutateCustomTreeNodes((list) =>
          list.map((n) => (n.id === node.id ? { ...n, weaponSet: activeBrush } : n)),
        )
        return
      }

      // 否則取消配點，並以 BFS 自動一併取消失去連通性的孤立末端
      const toRemove = new Set(findPrunedNodesOnRemove(adjMap, allocatedSet, startNodeId, node.id))
      mutateCustomTreeNodes((list) =>
        list.map((n) => (toRemove.has(n.id) ? { ...n, allocated: false, weaponSet: 'shared' } : n)),
      )
      if (toRemove.size > 1) {
        pushToast(`已取消「${node.name}」並自動回收 ${toRemove.size - 1} 顆孤立分支節點`, 'info')
      }
      return
    }

    // 尚未點亮 ➔ BFS 自動尋找從最近已點節點出發的最短路徑並一次全數點亮！
    const path = findShortestAllocationPath(adjMap, allocatedSet, startNodeId, node.id)
    if (!path || path.length === 0) {
      pushToast('此節點尚未與主幹連線，請開啟「自訂節點模式」建立連線後再配點。', 'warn')
      return
    }

    const pathSet = new Set(path)
    let hitRestrictedWarning = false
    mutateCustomTreeNodes((list) =>
      list.map((n) => {
        if (!pathSet.has(n.id)) return n
        const restricted = n.kind === 'keystone' || n.kind === 'jewel' || n.kind === 'start'
        if (restricted && activeBrush !== 'shared') hitRestrictedWarning = true
        return {
          ...n,
          allocated: true,
          weaponSet: restricted ? 'shared' : activeBrush,
        }
      }),
    )

    if (hitRestrictedWarning) {
      pushToast('路徑中包含基石或珠寶插槽，已依 PoE2 規則自動設為「共用天賦（金線）」。', 'info')
    } else if (path.length > 1) {
      pushToast(`已自動尋路並點亮 ${path.length} 點至「${node.name}」`, 'ok')
    }
  }

  const exportedJson = useMemo(
    () => JSON.stringify(nodes.map((n) => ({ id: n.id, name: n.name, x: n.x, y: n.y })), null, 2),
    [nodes],
  )

  const handleCopyExportJson = async () => {
    if (!(await copyText(exportedJson))) return
    setCopiedJson(true)
    window.setTimeout(() => setCopiedJson(false), 1800)
  }

  const selectedNode = selectedId ? (nodeMap.get(selectedId) ?? null) : null
  const selectedStage = selectedNode ? tree.stages.find((s) => s.id === selectedNode.stageId) : null
  const draggingNode = draggingNodeId ? (nodeMap.get(draggingNodeId) ?? null) : null
  const goldHex = build.theme.gold
  const isLargeSkeleton = VIEW_W >= 1500
  const nodeScale = isLargeSkeleton ? 1.25 : 1

  return (
    <div className="space-y-3">
      <div
        className={cx(
          'tree-canvas-frame overflow-hidden rounded-xl border transition',
          calibrating || customizeMode ? 'border-fire/70 ring-1 ring-fire/40' : 'border-gold/35',
        )}
      >
        {/* 頂部狀態、即時天賦搜尋欄與縮放控制 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-panel/95 px-2.5 py-1.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-mute">
              <Crosshair className="h-3.5 w-3.5 text-gold" />
              <strong className="font-mono text-gold">{weaponSetCounts.allocatedTotal} 點</strong>
            </span>
            <span className="font-mono text-[#fbbf24]">共用 {weaponSetCounts.sharedOn}</span>
            {(weaponSetCounts.hasWeaponSets || isCustomBuild) && (
              <>
                <span className="font-mono text-[#f87171]">Set I {weaponSetCounts.set1On}</span>
                <span className="font-mono text-[#4ade80]">Set II {weaponSetCounts.set2On}</span>
              </>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </div>

          {/* 天賦樹即時搜尋定位欄 */}
          <div className="flex min-w-[180px] flex-1 items-center gap-1 sm:max-w-[290px]">
            <label className="relative flex min-w-0 flex-1 items-center">
              <Search className="pointer-events-none absolute left-2 h-3 w-3 text-dim" />
              <input
                type="text"
                value={treeSearch}
                onChange={(e) => setTreeSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    focusNextMatch(e.shiftKey ? -1 : 1)
                  } else if (e.key === 'Escape') {
                    setTreeSearch('')
                  }
                }}
                placeholder="搜天賦：生命、冰凍、擲彈、暴擊、精魂…"
                aria-label="天賦樹即時搜尋"
                className="h-6 w-full rounded-md border border-line bg-ink pl-6 pr-6 text-[11px] text-bone placeholder:text-dim focus:border-gold/60 focus:outline-none"
              />
              {hasTreeSearch && (
                <button
                  type="button"
                  onClick={() => setTreeSearch('')}
                  aria-label="清除天賦搜尋"
                  className="absolute right-1 rounded p-0.5 text-dim hover:text-bone"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </label>
            {hasTreeSearch && (
              <div className="flex shrink-0 items-center gap-0.5">
                <span className={cx('font-mono text-[10px]', treeSearchMatches.length > 0 ? 'text-gold' : 'text-fire')}>
                  {treeSearchMatches.length > 0 ? `${matchCursor + 1}/${treeSearchMatches.length}` : '0'}
                </span>
                <button
                  type="button"
                  disabled={treeSearchMatches.length === 0}
                  onClick={() => focusNextMatch(-1)}
                  title="上一個符合節點"
                  className="grid h-5 w-5 place-items-center rounded border border-line bg-ink text-mute hover:text-gold disabled:opacity-35"
                >
                  <ChevronUp className="h-3 w-3" />
                </button>
                <button
                  type="button"
                  disabled={treeSearchMatches.length === 0}
                  onClick={() => focusNextMatch(1)}
                  title="下一個符合節點 (Enter)"
                  className="grid h-5 w-5 place-items-center rounded border border-line bg-ink text-mute hover:text-gold disabled:opacity-35"
                >
                  <ChevronDown className="h-3 w-3" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              onClick={() => zoomBy(1 / 1.2)}
              aria-label="縮小天賦樹"
              className="grid h-6 w-6 place-items-center rounded border border-line bg-ink text-mute hover:border-gold/50 hover:text-gold"
            >
              <Minus className="h-3 w-3" />
            </button>
            <span className="min-w-9 text-center font-mono text-[10px] text-mute">{Math.round(zoom * 100)}%</span>
            <button
              type="button"
              onClick={() => zoomBy(1.2)}
              aria-label="放大天賦樹"
              className="grid h-6 w-6 place-items-center rounded border border-line bg-ink text-mute hover:border-gold/50 hover:text-gold"
            >
              <Plus className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={handleFocusStart}
              title="聚焦職業起點並重置視角"
              className="ml-0.5 inline-flex h-6 items-center gap-1 rounded border border-line bg-ink px-1.5 text-[10px] text-mute hover:border-gold/50 hover:text-gold"
            >
              <LocateFixed className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(isLargeSkeleton ? 0.92 : tree.config.initialZoom)
                setPan(isLargeSkeleton ? { x: Math.round(VIEW_W * 0.04), y: Math.round(VIEW_H * 0.04) } : tree.config.initialPan)
              }}
              title="顯示全覽星盤"
              className="inline-flex h-6 items-center gap-1 rounded border border-line bg-ink px-1.5 text-[10px] text-mute hover:border-gold/50 hover:text-gold"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* 進階「自訂節點／吸附微調模式」專屬工具列（預設關閉，僅開啟時顯示） */}
        {customizeMode && isCustomBuild && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fire/45 bg-fire/10 px-2.5 py-1.5 text-[11px]">
            <div className="flex flex-wrap items-center gap-1">
              <span className="mr-1 font-bold text-fire">自訂吸附模式：</span>
              {(
                [
                  { id: 'add', label: '吸附插點／加點', icon: PlusCircle },
                  { id: 'drag', label: '拖曳微調座標', icon: MousePointer2 },
                  { id: 'connect', label: '手動連線／斷線', icon: Link2 },
                ] as const
              ).map((tool) => {
                const Icon = tool.icon
                const active = subTool === tool.id
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      setSubTool(tool.id)
                      setConnectSourceId(null)
                    }}
                    className={cx(
                      'inline-flex items-center gap-1 rounded-md border px-2 py-0.5 font-bold transition',
                      active ? 'border-fire bg-fire text-ink' : 'border-line bg-ink text-mute hover:text-bone',
                    )}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{tool.label}</span>
                  </button>
                )
              })}
              {subTool === 'add' && (
                <span className="ml-1 text-[10px] text-bone/80">
                  移到既有連線附近可「插點黏合」，點空白處自動吸附最近節點
                </span>
              )}
              {subTool === 'connect' && (
                <span className="ml-1 text-[10px] text-ice">
                  {connectSourceId ? `已選「${nodeMap.get(connectSourceId)?.name}」，點第二顆切換連線` : '依序點兩顆節點連線／斷線'}
                </span>
              )}
            </div>
            <button
              type="button"
              disabled={undoStack.length === 0}
              onClick={handleUndo}
              className="inline-flex items-center gap-1 rounded border border-line bg-ink px-2 py-0.5 text-[10px] font-bold text-mute hover:border-gold/50 hover:text-gold disabled:opacity-35"
            >
              <Undo2 className="h-3 w-3" />
              撤銷 ({undoStack.length})
            </button>
          </div>
        )}

        {/* 校準與換底圖進階列（點右上「⚙️ 校準／書籤」才展開） */}
        {(showAdvancedTools || calibrating) && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fire/35 bg-fire/10 px-3 py-2 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setCalibrating((c) => !c)
                  if (calibrating) setExportOpen(false)
                }}
                aria-pressed={calibrating}
                className={cx(
                  'inline-flex h-7 items-center gap-1 rounded border px-2 text-[11px] font-bold transition',
                  calibrating ? 'border-fire bg-fire text-ink' : 'border-fire/50 bg-ink text-fire hover:bg-fire/15',
                )}
              >
                <Move className="h-3 w-3" />
                {calibrating ? `拖曳校準中（${Object.keys(coordOverrides).length}）` : '開啟底圖座標校準'}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-7 items-center gap-1 rounded border border-gold/45 bg-gold/10 px-2 text-[11px] font-semibold text-gold hover:bg-gold hover:text-ink"
              >
                <Upload className="h-3 w-3" />
                更換底圖
              </button>
              {isUsingCustomBg && (
                <button
                  type="button"
                  onClick={handleRestoreDefaultBg}
                  className="inline-flex h-7 items-center gap-1 rounded border border-line bg-ink px-2 text-[11px] text-mute hover:text-gold"
                >
                  <RotateCcw className="h-3 w-3" />
                  還原底圖
                </button>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setExportOpen((o) => !o)}
                className="inline-flex items-center gap-1 rounded border border-gold/60 bg-gold/15 px-2 py-1 text-[11px] font-bold text-gold hover:bg-gold hover:text-ink"
              >
                <Download className="h-3 w-3" />
                匯出座標
              </button>
              {Object.keys(coordOverrides).length > 0 && (
                <ConfirmButton
                  label="還原座標"
                  confirmText="清除校準座標？"
                  confirmLabel="確定"
                  onConfirm={() => {
                    setCoordOverrides({})
                    setExportOpen(false)
                  }}
                />
              )}
            </div>
          </div>
        )}

        {exportOpen && (
          <div className="border-b border-line bg-ink/95 p-3 text-xs">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-gold">已對齊座標 JSON（共 {nodes.length} 點）</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleCopyExportJson}
                  className={cx(
                    'inline-flex items-center gap-1 rounded border px-2.5 py-1 text-[11px] font-bold',
                    copiedJson
                      ? 'border-gas/60 bg-gas/20 text-gas'
                      : 'border-gold/60 bg-gold/15 text-gold hover:bg-gold hover:text-ink',
                  )}
                >
                  {copiedJson ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedJson ? '已複製 JSON' : '一鍵複製 JSON'}
                </button>
                <button type="button" onClick={() => setExportOpen(false)} className="rounded p-1 text-dim hover:text-bone">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <pre className="max-h-44 overflow-auto rounded-lg border border-line bg-[#06070a] p-2.5 font-mono text-[11px] text-bone/85">
              {exportedJson}
            </pre>
          </div>
        )}

        {bgNotice && (
          <div
            className={cx(
              'flex items-center justify-between gap-2 border-b px-3 py-1.5 text-xs',
              bgNotice.type === 'ok' ? 'border-gas/30 bg-gas/10 text-gas' : 'border-fire/30 bg-fire/10 text-fire',
            )}
          >
            <span>{bgNotice.text}</span>
            <button type="button" onClick={() => setBgNotice(null)} className="rounded p-0.5">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {/* 畫布區域（固定深色星盤底框，保護淺色主題下的發光對比度） */}
        <div
          ref={containerRef}
          className="relative aspect-[4/3] w-full max-h-[620px] touch-none select-none overflow-hidden bg-[#07090d]"
        >
          {draggingNode && (
            <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-md border border-fire/70 bg-[#0d1017]/95 px-2.5 py-1 font-mono text-xs text-fire shadow-lg">
              {draggingNode.name} · x: {draggingNode.x}, y: {draggingNode.y}
            </div>
          )}

          {/* 懸浮 BFS 最短路徑所需點數預覽徽章 */}
          {hoverPathIds.length > 0 && hoveredId && (
            <div className="pointer-events-none absolute right-3 top-3 z-20 rounded-md border border-ice/60 bg-[#0b1320]/95 px-2.5 py-1 text-[11px] font-bold text-ice shadow-lg">
              點擊將自動連通 <strong className="font-mono text-[#fbbf24]">+{hoverPathIds.length} 點</strong> 至「
              {nodeMap.get(hoveredId)?.name}」
            </div>
          )}

          {/* 左下角極精簡可關閉操作微提示 */}
          {!dismissHint && (
            <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b0e15]/88 px-2.5 py-1 text-[10px] text-[#cbd5e1] backdrop-blur-sm">
              <span>
                {isCustomBuild
                  ? '左鍵點選自動連通配點｜滾輪縮放｜拖曳空白處移動視角'
                  : '左鍵檢視節點（複製自訂後可點擊配點）｜滾輪縮放｜拖曳移動視角'}
              </span>
              <button
                type="button"
                onClick={() => setDismissHint(true)}
                aria-label="關閉操作提示"
                className="rounded-full p-0.5 text-[#94a3b8] hover:text-white"
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </div>
          )}

          {activeBg && (
            <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1.5 rounded-md border border-line/80 bg-[#0b0e15]/85 px-2 py-1 text-[10px] text-[#94a3b8] backdrop-blur-sm">
              <ImagePlus className="h-3 w-3 text-[#d4a359]" />
              <span>底圖亮度</span>
              <input
                type="range"
                min={0.35}
                max={1}
                step={0.05}
                value={bgDim}
                onChange={(e) => setBgDim(Number(e.target.value))}
                aria-label="底圖亮度調整"
                className="h-1 w-14 accent-gold"
              />
            </div>
          )}

          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className={cx(
              'h-full w-full',
              customizeMode && isCustomBuild && subTool === 'add'
                ? 'cursor-crosshair'
                : draggingNodeId
                  ? 'cursor-grabbing'
                  : 'cursor-grab active:cursor-grabbing',
            )}
            onPointerDown={handleSvgPointerDown}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onPointerCancel={handleSvgPointerUp}
            onPointerLeave={() => setHoverWorldPt(null)}
            onClick={handleSvgClick}
            role="img"
            aria-label={`${build.title} 互動天賦樹`}
          >
            <defs>
              <radialGradient id="poe-astro-fallback" cx="50%" cy="50%" r="65%">
                <stop offset="0%" stopColor="#1b2030" />
                <stop offset="55%" stopColor="#0d1018" />
                <stop offset="100%" stopColor="#06070b" />
              </radialGradient>
              <filter id="poe-glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="2.4" result="blur1" />
                <feGaussianBlur stdDeviation="1.1" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur1" />
                  <feMergeNode in="blur2" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="poe-glow-next" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="2.4" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width={VIEW_W} height={VIEW_H} fill={activeBg ? '#07090d' : 'url(#poe-astro-fallback)'} />

            <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
              {/* 第一層：專屬高清底圖 OR 暗黑奇幻 SVG 星盤底圖 */}
              {activeBg ? (
                <image
                  href={activeBg}
                  x="0"
                  y="0"
                  width={VIEW_W}
                  height={VIEW_H}
                  preserveAspectRatio="xMidYMid meet"
                  opacity={bgDim}
                />
              ) : (
                <AstrolabeFallback width={VIEW_W} height={VIEW_H} accentHex={goldHex} />
              )}

              {/* 區域標籤 */}
              <g pointerEvents="none">
                {zones.map((z) => {
                  const hex = build.theme[z.accent]
                  return (
                    <g key={z.id} transform={`translate(${z.x}, ${z.y})`}>
                      <rect
                        x="-96"
                        y="-16"
                        width="192"
                        height={z.sub ? 32 : 22}
                        rx="6"
                        fill="#080a0f"
                        fillOpacity="0.74"
                        stroke={hex}
                        strokeOpacity="0.34"
                        strokeWidth="1"
                      />
                      <text textAnchor="middle" y="-1" fill={hex} fontSize="11.5" fontWeight="700">
                        {z.label}
                      </text>
                      {z.sub && (
                        <text
                          textAnchor="middle"
                          y="11"
                          fill="#808a9e"
                          fontSize="8.2"
                          letterSpacing="0.9"
                          fontFamily="Cinzel, serif"
                        >
                          {z.sub.toUpperCase()}
                        </text>
                      )}
                    </g>
                  )
                })}
              </g>

              {/* 第二層：SVG 發光連線（含 BFS 預覽線與吸附邊線高亮） */}
              <g>
                {edges.map(({ key, a, b }) => {
                  const aOn = allocatedSet.has(a.id)
                  const bOn = allocatedSet.has(b.id)
                  const bothOn = aOn && bOn
                  const isPreviewEdge = hoverPathEdgeKeys.has(key)
                  const isSnappedEdge = snapPreview.edgeSnap?.key === key
                  const edgeWs = getEdgeWeaponSet(a, b)
                  const dimmedByWs =
                    (weaponFilter === 'set1' && edgeWs === 'set2') ||
                    (weaponFilter === 'set2' && edgeWs === 'set1')
                  const wsStyle = WEAPON_SET_COLORS[edgeWs]
                  const isNextEdge =
                    !bothOn &&
                    !isPreviewEdge &&
                    ((aOn && nextWindowIds.has(b.id)) ||
                      (bOn && nextWindowIds.has(a.id)) ||
                      (nextWindowIds.has(a.id) && nextWindowIds.has(b.id)))

                  if (isSnappedEdge) {
                    return (
                      <line
                        key={key}
                        x1={a.x}
                        y1={a.y}
                        x2={b.x}
                        y2={b.y}
                        stroke="#38bdf8"
                        strokeWidth={3.6 * nodeScale}
                        strokeLinecap="round"
                        filter="url(#poe-glow-next)"
                      />
                    )
                  }

                  if (bothOn) {
                    return (
                      <g key={key} opacity={dimmedByWs ? 0.14 : hasTreeSearch ? 0.55 : 1}>
                        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={wsStyle.glow} strokeWidth={4.6 * nodeScale} strokeLinecap="round" opacity="0.22" />
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={wsStyle.stroke}
                          strokeWidth={2.3 * nodeScale}
                          strokeLinecap="round"
                          filter={dimmedByWs ? undefined : 'url(#poe-glow)'}
                        />
                      </g>
                    )
                  }
                  if (isPreviewEdge) {
                    const brushCol = WEAPON_SET_COLORS[activeBrush].stroke
                    return (
                      <g key={key}>
                        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={brushCol} strokeWidth={5.2 * nodeScale} strokeLinecap="round" opacity="0.28" />
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={brushCol}
                          strokeWidth={2.4 * nodeScale}
                          strokeDasharray="6 4"
                          strokeLinecap="round"
                          filter="url(#poe-glow-next)"
                        />
                      </g>
                    )
                  }
                  if (isNextEdge) {
                    return (
                      <g key={key} className={dimmedByWs ? undefined : 'poe-breathe-line'} opacity={dimmedByWs ? 0.14 : 1}>
                        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={edgeWs === 'shared' ? build.theme.ice : wsStyle.stroke} strokeWidth={3.6 * nodeScale} strokeLinecap="round" opacity="0.2" />
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={edgeWs === 'shared' ? build.theme.ice : wsStyle.stroke}
                          strokeWidth={1.8 * nodeScale}
                          strokeDasharray="5 4"
                          strokeLinecap="round"
                          filter={dimmedByWs ? undefined : 'url(#poe-glow-next)'}
                        />
                      </g>
                    )
                  }
                  return (
                    <line
                      key={key}
                      x1={a.x}
                      y1={a.y}
                      x2={b.x}
                      y2={b.y}
                      stroke={edgeWs === 'shared' ? '#64748b' : wsStyle.stroke}
                      strokeWidth={1.3 * nodeScale}
                      strokeLinecap="round"
                      opacity={dimmedByWs ? 0.1 : hasTreeSearch ? 0.18 : 0.36}
                    />
                  )
                })}

                {/* 自訂吸附模式預覽：磁吸到最近節點或邊線插點高亮 */}
                {snapPreview.edgeSnap && (
                  <g pointerEvents="none" transform={`translate(${snapPreview.edgeSnap.x}, ${snapPreview.edgeSnap.y})`}>
                    <circle r={12 * nodeScale} fill="#38bdf8" opacity="0.25" />
                    <circle r={7 * nodeScale} fill="#0b1320" stroke="#38bdf8" strokeWidth="2.2" />
                    <circle r={2.5 * nodeScale} fill="#fef3c7" />
                  </g>
                )}
                {snapPreview.nodeSnap && hoverWorldPt && (
                  <g pointerEvents="none">
                    <line
                      x1={snapPreview.nodeSnap.node.x}
                      y1={snapPreview.nodeSnap.node.y}
                      x2={hoverWorldPt.x}
                      y2={hoverWorldPt.y}
                      stroke="#4ade80"
                      strokeWidth={2 * nodeScale}
                      strokeDasharray="5 4"
                    />
                    <circle cx={hoverWorldPt.x} cy={hoverWorldPt.y} r={7 * nodeScale} fill="#0b1320" stroke="#4ade80" strokeWidth="2" />
                  </g>
                )}
              </g>

              {/* 第三層：發光節點 */}
              <g>
                {nodes.map((n) => {
                  const unlocked = allocatedSet.has(n.id)
                  const isPreviewNode = hoverPathSet.has(n.id)
                  const isNext = !unlocked && nextWindowIds.has(n.id)
                  const isSelected = selectedId === n.id || connectSourceId === n.id
                  const isHovered = hoveredId === n.id
                  const isDragging = draggingNodeId === n.id
                  const nodeWs = getNodeWeaponSet(n)
                  const dimmedByWs =
                    (weaponFilter === 'set1' && nodeWs === 'set2') ||
                    (weaponFilter === 'set2' && nodeWs === 'set1')
                  const wsColor = WEAPON_SET_COLORS[nodeWs].stroke
                  const localHit = treeSearchMatchSet.has(n.id)
                  const globalHit =
                    globalSearchActive && globalMatches(`${n.name} ${n.en ?? ''} ${n.effect} ${n.reason} ${n.ascNote ?? ''}`)
                  const searchHit = localHit || globalHit
                  const dimmedBySearch = hasTreeSearch && !localHit

                  const accentHex = nodeWs !== 'shared' ? wsColor : build.theme[n.accent]
                  const fillHex =
                    n.kind === 'attr' && n.attrType ? ATTR_COLORS[n.attrType] : unlocked ? wsColor : accentHex

                  const isActiveClassStart = n.id === startNodeId
                  const brushPreviewHex = WEAPON_SET_COLORS[activeBrush].stroke

                  return (
                    <g
                      key={n.id}
                      transform={`translate(${n.x}, ${n.y}) scale(${nodeScale})`}
                      opacity={dimmedByWs ? 0.16 : dimmedBySearch ? 0.34 : 1}
                      className={canDragNodes ? 'cursor-move' : 'cursor-pointer'}
                      onPointerDown={(e) => handleNodePointerDown(e, n)}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleNodeClick(n)
                      }}
                      onPointerEnter={() => setHoveredId(n.id)}
                      onPointerLeave={() => setHoveredId((cur) => (cur === n.id ? null : cur))}
                    >
                      <title>{`${n.name}${n.en ? ` (${n.en})` : ''}${unlocked ? ' · 已點亮' : ''}${nodeWs !== 'shared' ? ` · ${WEAPON_SET_COLORS[nodeWs].badge}` : ''}`}</title>
                      <circle r={n.kind === 'start' ? 16 : n.kind === 'keystone' ? 14 : n.kind === 'notable' || n.kind === 'jewel' ? 12 : 8} fill="transparent" />

                      {canDragNodes && (isHovered || isDragging) && (
                        <circle
                          r={n.kind === 'start' ? 19 : n.kind === 'keystone' ? 16 : n.kind === 'notable' || n.kind === 'jewel' ? 14 : 9.5}
                          fill="none"
                          stroke="#fb923c"
                          strokeWidth="1.6"
                          strokeDasharray="3 2.5"
                        />
                      )}

                      {/* BFS 預覽光環 */}
                      {isPreviewNode && (
                        <circle
                          r={n.kind === 'keystone' ? 15 : n.kind === 'notable' || n.kind === 'jewel' ? 13 : 7.5}
                          fill={brushPreviewHex}
                          fillOpacity="0.22"
                          stroke={brushPreviewHex}
                          strokeWidth="1.9"
                          strokeDasharray="4 2.5"
                          filter="url(#poe-glow-next)"
                        />
                      )}

                      {isNext && (
                        <circle
                          r={n.kind === 'keystone' ? 14.5 : n.kind === 'notable' || n.kind === 'jewel' ? 12.2 : 6.6}
                          fill="none"
                          stroke={build.theme.ice}
                          strokeWidth={n.kind === 'notable' || n.kind === 'keystone' ? 1.8 : 1.3}
                          className="poe-breathe"
                          filter="url(#poe-glow-next)"
                        />
                      )}

                      {/* 天賦搜尋脈衝發光定位環 */}
                      {searchHit && (
                        <>
                          <circle
                            r={n.kind === 'start' ? 22 : n.kind === 'keystone' ? 20 : n.kind === 'notable' || n.kind === 'jewel' ? 17 : 11}
                            fill="#facc15"
                            fillOpacity="0.22"
                            className="poe-breathe"
                          />
                          <circle
                            r={n.kind === 'start' ? 20 : n.kind === 'keystone' ? 17.5 : n.kind === 'notable' || n.kind === 'jewel' ? 15 : 9.5}
                            fill="none"
                            stroke="#facc15"
                            strokeWidth="2.4"
                            filter="url(#poe-glow)"
                          />
                        </>
                      )}

                      {isSelected && !searchHit && (
                        <circle
                          r={n.kind === 'start' ? 18.5 : n.kind === 'keystone' ? 15.5 : n.kind === 'notable' || n.kind === 'jewel' ? 13 : 7.5}
                          fill="none"
                          stroke={connectSourceId === n.id ? '#38bdf8' : '#fbbf24'}
                          strokeWidth="1.8"
                          strokeDasharray="3.5 2.5"
                          filter="url(#poe-glow)"
                        />
                      )}

                      {n.kind === 'keystone' && (
                        <g filter={unlocked ? 'url(#poe-glow)' : undefined}>
                          {unlocked && <circle r="13.5" fill="#fbbf24" opacity="0.24" />}
                          <polygon
                            points="0,-11.5 9.5,-6 9.5,6 0,11.5 -9.5,6 -9.5,-6"
                            fill={unlocked ? '#21150c' : '#0b0e14'}
                            fillOpacity="0.95"
                            stroke={unlocked ? '#fbbf24' : isPreviewNode ? brushPreviewHex : isNext ? build.theme.ice : '#94a3b8'}
                            strokeWidth={isSelected || isHovered ? 2.6 : 2}
                          />
                          <polygon
                            points="0,-7 5.8,-3.6 5.8,3.6 0,7 -5.8,3.6 -5.8,-3.6"
                            fill={unlocked ? '#fb923c' : '#1e2430'}
                            fillOpacity={unlocked ? 0.35 : 0.45}
                            stroke={unlocked ? '#fef3c7' : '#64748b'}
                            strokeWidth="0.9"
                          />
                          <circle r="2.2" fill={unlocked ? '#fef3c7' : '#94a3b8'} />
                        </g>
                      )}

                      {n.kind === 'start' && (
                        <g filter={isActiveClassStart ? 'url(#poe-glow)' : undefined}>
                          <circle
                            r="14.5"
                            fill="#17130d"
                            fillOpacity="0.94"
                            stroke={isActiveClassStart ? goldHex : '#64748b'}
                            strokeWidth={isActiveClassStart ? '2.6' : '1.6'}
                          />
                          <circle
                            r="9"
                            fill={isActiveClassStart ? goldHex : '#475569'}
                            fillOpacity={isActiveClassStart ? '0.28' : '0.16'}
                            stroke={isActiveClassStart ? '#fef3c7' : '#64748b'}
                            strokeWidth="1"
                          />
                          <circle r="3.2" fill={isActiveClassStart ? build.theme.gas : '#64748b'} />
                        </g>
                      )}

                      {n.kind === 'notable' && (
                        <g filter={unlocked && !dimmedByWs ? 'url(#poe-glow)' : undefined}>
                          {unlocked && <circle r="11.4" fill={wsColor} opacity="0.22" />}
                          <circle
                            r="9"
                            fill={unlocked ? '#1a160c' : isPreviewNode ? '#102232' : isNext ? '#0d1b28' : '#0b0e14'}
                            fillOpacity={unlocked ? 0.95 : 0.85}
                            stroke={unlocked ? wsColor : isPreviewNode ? brushPreviewHex : isNext ? build.theme.ice : nodeWs !== 'shared' ? wsColor : '#64748b'}
                            strokeOpacity={unlocked || isNext || isPreviewNode ? 1 : 0.65}
                            strokeWidth={isSelected || isHovered ? 2.4 : 1.8}
                          />
                          <circle
                            r="6.2"
                            fill={unlocked ? accentHex : isNext ? build.theme.ice : '#1e2430'}
                            fillOpacity={unlocked ? 0.32 : isNext ? 0.18 : 0.45}
                          />
                          <g transform="scale(0.68)">
                            <NotableIcon glyph={n.glyph} color={unlocked ? '#fef3c7' : isPreviewNode || isNext ? '#bae6fd' : '#8592a6'} />
                          </g>
                        </g>
                      )}

                      {n.kind === 'jewel' && (
                        <g filter={unlocked ? 'url(#poe-glow)' : undefined}>
                          {unlocked && (
                            <rect x="-8.8" y="-8.8" width="17.6" height="17.6" rx="2" transform="rotate(45)" fill="#fbbf24" opacity="0.22" />
                          )}
                          <rect
                            x="-7.2"
                            y="-7.2"
                            width="14.4"
                            height="14.4"
                            rx="1.8"
                            transform="rotate(45)"
                            fill={unlocked ? '#102232' : '#0b0e14'}
                            fillOpacity="0.92"
                            stroke={unlocked ? '#fbbf24' : isPreviewNode ? brushPreviewHex : isNext ? build.theme.ice : '#64748b'}
                            strokeOpacity={unlocked || isNext || isPreviewNode ? 1 : 0.65}
                            strokeWidth="1.8"
                          />
                          <rect
                            x="-3.2"
                            y="-3.2"
                            width="6.4"
                            height="6.4"
                            rx="0.8"
                            transform="rotate(45)"
                            fill={unlocked ? build.theme.ice : isNext ? build.theme.ice : '#475569'}
                          />
                        </g>
                      )}

                      {(n.kind === 'small' || n.kind === 'attr') && (
                        <g filter={unlocked && !dimmedByWs ? 'url(#poe-glow)' : undefined}>
                          {unlocked && <circle r="5.8" fill={wsColor} opacity="0.2" />}
                          <circle
                            r={n.kind === 'attr' ? 4.5 : 4}
                            fill={unlocked ? '#1a160c' : '#0b0e14'}
                            fillOpacity={unlocked ? 0.95 : 0.8}
                            stroke={unlocked ? wsColor : isPreviewNode ? brushPreviewHex : isNext ? build.theme.ice : nodeWs !== 'shared' ? wsColor : '#64748b'}
                            strokeOpacity={unlocked || isNext || isPreviewNode ? 1 : 0.55}
                            strokeWidth={isSelected || isHovered ? 2 : 1.4}
                          />
                          <circle
                            r={n.kind === 'attr' ? 2.1 : 1.7}
                            fill={unlocked ? fillHex : isPreviewNode ? brushPreviewHex : isNext ? '#7dd3fc' : '#64748b'}
                            opacity={unlocked || isNext || isPreviewNode ? 1 : 0.6}
                          />
                        </g>
                      )}
                    </g>
                  )
                })}
              </g>

              {/* 第四層：最上層標籤與懸浮提示 */}
              <g pointerEvents="none">
                {nodes.map((n) => {
                  const unlocked = allocatedSet.has(n.id)
                  const isNext = !unlocked && nextWindowIds.has(n.id)
                  const isSelected = selectedId === n.id || connectSourceId === n.id
                  const isHovered = hoveredId === n.id
                  const isDragging = draggingNodeId === n.id
                  const nodeWs = getNodeWeaponSet(n)
                  const dimmedByWs =
                    (weaponFilter === 'set1' && nodeWs === 'set2') ||
                    (weaponFilter === 'set2' && nodeWs === 'set1')
                  const localHit = treeSearchMatchSet.has(n.id)
                  const dimmedBySearch = hasTreeSearch && !localHit

                  if (n.kind === 'start' || n.kind === 'notable' || n.kind === 'keystone' || n.kind === 'jewel') {
                    return (
                      <g
                        key={`lbl-${n.id}`}
                        transform={`translate(${n.x}, ${n.y}) scale(${nodeScale})`}
                        opacity={dimmedByWs ? 0.16 : dimmedBySearch ? 0.3 : 1}
                      >
                        <NodeLabel
                          node={n}
                          unlocked={unlocked}
                          isNext={isNext || hoverPathSet.has(n.id)}
                          nextColor={build.theme.ice}
                          lang={lang}
                          showLevel={!isCustomBuild}
                        />
                      </g>
                    )
                  }

                  if ((isHovered || isSelected || localHit) && !isDragging) {
                    const tipText =
                      lang === 'en'
                        ? `${n.en ?? n.name}`
                        : lang === 'zh'
                          ? `${n.name}`
                          : `${n.name}${n.en && n.en !== n.name ? ` (${n.en})` : ''}`
                    const boxW = Math.max(96, Math.min(250, tipText.length * 6.8 + 18))
                    return (
                      <g key={`tip-${n.id}`} transform={`translate(${n.x}, ${n.y - 16 * nodeScale}) scale(${nodeScale})`}>
                        <rect
                          x={-boxW / 2}
                          y="-11"
                          width={boxW}
                          height="16"
                          rx="4"
                          fill="#080a0f"
                          fillOpacity="0.95"
                          stroke={localHit ? '#facc15' : unlocked ? '#fbbf24' : '#475569'}
                          strokeWidth="1"
                        />
                        <text textAnchor="middle" y="0" fill="#f3e6c6" fontSize="8.5" fontWeight="600">
                          {tipText}
                        </text>
                      </g>
                    )
                  }
                  return null
                })}
              </g>
            </g>
          </svg>
        </div>

        {/* 精簡圖例 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-panel/95 px-2.5 py-1.5 text-[10px] text-mute">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="inline-flex items-center gap-1 text-[#fbbf24]">
              <span className="h-0.5 w-3 bg-[#fbbf24]" />
              共用
            </span>
            <span className="inline-flex items-center gap-1 text-[#f87171]">
              <span className="h-0.5 w-3 bg-[#f87171]" />
              Set I
            </span>
            <span className="inline-flex items-center gap-1 text-[#4ade80]">
              <span className="h-0.5 w-3 bg-[#4ade80]" />
              Set II
            </span>
            {!isCustomBuild && (
              <span className="inline-flex items-center gap-1 text-ice">
                <span className="h-0.5 w-3 border-t border-dashed border-ice" />
                +1～10 級
              </span>
            )}
          </div>
          <span className="hidden items-center gap-1 text-dim sm:inline-flex">
            <ClipboardPaste className="h-3 w-3 text-gold" />
            支援 <code className="text-gold">Ctrl+V</code> 換底圖
          </span>
        </div>
      </div>

      {/* 節點詳情卡 */}
      {selectedNode ? (
        <div
          className={cx(
            'rounded-xl border bg-panel p-3.5 transition sm:p-4',
            accentStyles[selectedNode.accent].borderStrong,
          )}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                <Badge accent={selectedNode.accent}>{KIND_LABELS[selectedNode.kind]}</Badge>
                <Badge accent={allocatedSet.has(selectedNode.id) ? 'gas' : 'gold'}>
                  {allocatedSet.has(selectedNode.id) ? '已點亮' : '未點亮'}
                </Badge>
                {!isCustomBuild && selectedNode.stepOrder > 0 && (
                  <span className="rounded bg-ink px-1.5 py-0.5 text-[11px] text-mute">第 {selectedNode.stepOrder} 點</span>
                )}
                {selectedStage && !isCustomBuild && (
                  <span className="rounded bg-ink px-1.5 py-0.5 text-[11px] text-dim">{selectedStage.phase}</span>
                )}
                {(() => {
                  const ws = getNodeWeaponSet(selectedNode)
                  return ws === 'set1' ? (
                    <span className="rounded border border-[#f87171]/60 bg-[#f87171]/15 px-1.5 py-0.5 text-[11px] font-bold text-[#f87171]">
                      Weapon Set I（紅線）
                    </span>
                  ) : ws === 'set2' ? (
                    <span className="rounded border border-[#4ade80]/60 bg-[#4ade80]/15 px-1.5 py-0.5 text-[11px] font-bold text-[#4ade80]">
                      Weapon Set II（綠線）
                    </span>
                  ) : (
                    <span className="rounded border border-gold/40 bg-gold/10 px-1.5 py-0.5 text-[11px] font-semibold text-gold">
                      共用天賦
                    </span>
                  )
                })()}
                {selectedNode.ascNote && <Badge accent="fire">{selectedNode.ascNote}</Badge>}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleCopyNodeName(`${selectedNode.id}:zh`, selectedNode.name)}
                  title={`點擊複製繁中「${selectedNode.name}」貼到遊戲天賦搜尋`}
                  className={cx(
                    'group -ml-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-base font-bold transition',
                    copiedNodeKey === `${selectedNode.id}:zh`
                      ? 'bg-gas/20 text-gas'
                      : 'text-bone hover:bg-gold/15 hover:text-gold',
                  )}
                >
                  <HL text={selectedNode.name} />
                  {copiedNodeKey === `${selectedNode.id}:zh` ? (
                    <Check className="h-3.5 w-3.5 text-gas" />
                  ) : (
                    <Copy className="h-3 w-3 text-dim opacity-60 group-hover:text-gold group-hover:opacity-100" />
                  )}
                </button>
                {selectedNode.en && selectedNode.en !== selectedNode.name && (
                  <button
                    type="button"
                    onClick={() => void handleCopyNodeName(`${selectedNode.id}:en`, selectedNode.en!)}
                    title={`點擊複製英文「${selectedNode.en}」貼到遊戲天賦搜尋`}
                    className={cx(
                      'group inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs transition',
                      copiedNodeKey === `${selectedNode.id}:en`
                        ? 'border-gas/60 bg-gas/20 font-semibold text-gas'
                        : 'border-line bg-ink/70 text-mute hover:border-gold/50 hover:text-bone',
                    )}
                  >
                    <HL text={selectedNode.en} />
                    {copiedNodeKey === `${selectedNode.id}:en` ? (
                      <Check className="h-3 w-3 text-gas" />
                    ) : (
                      <Copy className="h-2.5 w-2.5 opacity-60 group-hover:opacity-100" />
                    )}
                  </button>
                )}
              </div>
            </div>
            <button type="button" onClick={() => setSelectedId(null)} className="rounded p-1 text-dim hover:text-bone">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            <div className="rounded-lg border border-line bg-ink/50 p-2.5">
              <p className="mb-1 text-[11px] font-semibold text-gold">核心效果</p>
              <p className="text-sm leading-relaxed text-bone/90">
                <Rich text={selectedNode.effect} />
              </p>
            </div>
            <div className="rounded-lg border border-line bg-ink/50 p-2.5">
              <p className="mb-1 text-[11px] font-semibold text-gas">為什麼要點它</p>
              <p className="text-sm leading-relaxed text-bone/90">
                <Rich text={selectedNode.reason} />
              </p>
            </div>
          </div>

          {!isCustomBuild && (
            <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
              {selectedNode.unlockLevel > level && (
                <button
                  type="button"
                  onClick={() => onJumpLevel(selectedNode.unlockLevel)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-gold/50 bg-gold/15 px-2.5 py-1 text-xs font-semibold text-gold hover:bg-gold hover:text-ink"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  滑桿跳至 Lv.{selectedNode.unlockLevel} 預覽
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  const cloned = duplicateBuild(build)
                  pushToast(`已複製建立「${cloned.shortTitle}」，現在可直接點擊配點！`, 'ok')
                }}
                className="inline-flex items-center gap-1.5 rounded-md border border-gas/50 bg-gas/15 px-2.5 py-1 text-xs font-bold text-gas hover:bg-gas hover:text-ink"
              >
                <CopyPlus className="h-3.5 w-3.5" />
                複製並自訂配點
              </button>
            </div>
          )}

          {/* 自訂流派進階屬性編輯（僅在編輯模式或自訂節點模式展開） */}
          {(customizeMode || editMode) && isCustomBuild && (
            <div className="mt-3 space-y-2 border-t border-dashed border-gas/40 pt-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-gas">進階編輯節點屬性</span>
                {selectedNode.kind !== 'start' && (
                  <button
                    type="button"
                    onClick={() => {
                      const delId = selectedNode.id
                      mutateCustomTreeNodes((list) =>
                        list
                          .filter((n) => n.id !== delId)
                          .map((n) => ({ ...n, connections: n.connections.filter((c) => c !== delId) })),
                      )
                      setSelectedId(null)
                      pushToast(`已刪除節點「${selectedNode.name}」`, 'info')
                    }}
                    className="inline-flex items-center gap-1 rounded border border-fire/50 bg-fire/10 px-2 py-0.5 text-[11px] font-bold text-fire hover:bg-fire hover:text-ink"
                  >
                    <Trash2 className="h-3 w-3" />
                    刪除節點
                  </button>
                )}
              </div>

              <div className="grid gap-1.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={selectedNode.name}
                  onChange={(e) =>
                    mutateCustomTreeNodes(
                      (list) => list.map((n) => (n.id === selectedNode.id ? { ...n, name: e.target.value } : n)),
                      false,
                    )
                  }
                  placeholder="中文名稱"
                  className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
                />
                <input
                  type="text"
                  value={selectedNode.en ?? ''}
                  onChange={(e) =>
                    mutateCustomTreeNodes(
                      (list) => list.map((n) => (n.id === selectedNode.id ? { ...n, en: e.target.value } : n)),
                      false,
                    )
                  }
                  placeholder="English Name"
                  className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                <select
                  value={selectedNode.kind}
                  disabled={selectedNode.kind === 'start'}
                  onChange={(e) => {
                    const nextKind = e.target.value as PassiveNodeKind
                    const forceShared = nextKind === 'keystone' || nextKind === 'jewel'
                    if (forceShared && selectedNode.weaponSet && selectedNode.weaponSet !== 'shared') {
                      pushToast('基石天賦與珠寶插槽依 PoE2 規則固定為共用天賦。', 'info')
                    }
                    mutateCustomTreeNodes((list) =>
                      list.map((n) =>
                        n.id === selectedNode.id
                          ? { ...n, kind: nextKind, weaponSet: forceShared ? 'shared' : n.weaponSet }
                          : n,
                      ),
                    )
                  }}
                  className="h-7 rounded border border-line bg-ink px-1.5 text-[11px] text-bone focus:outline-none disabled:opacity-50"
                >
                  <option value="notable">核心大點 Notable</option>
                  <option value="keystone">基石天賦 Keystone</option>
                  <option value="jewel">珠寶插槽 Jewel</option>
                  <option value="small">過路小點 Small</option>
                  <option value="attr">屬性節點 Attr</option>
                  {selectedNode.kind === 'start' && <option value="start">職業起點</option>}
                </select>

                <select
                  value={getNodeWeaponSet(selectedNode)}
                  onChange={(e) => {
                    const nextWs = e.target.value as WeaponSetId
                    if (
                      nextWs !== 'shared' &&
                      (selectedNode.kind === 'keystone' || selectedNode.kind === 'jewel' || selectedNode.kind === 'start')
                    ) {
                      pushToast('基石天賦、珠寶插槽與起點不可設為武器組專屬點數。', 'warn')
                      return
                    }
                    mutateCustomTreeNodes((list) =>
                      list.map((n) => (n.id === selectedNode.id ? { ...n, weaponSet: nextWs } : n)),
                    )
                  }}
                  className="h-7 rounded border border-line bg-ink px-1.5 text-[11px] text-bone focus:outline-none"
                >
                  <option value="shared">共用（金線）</option>
                  <option value="set1">Set I（紅線）</option>
                  <option value="set2">Set II（綠線）</option>
                </select>
              </div>

              <div className="grid gap-1.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={selectedNode.effect}
                  onChange={(e) =>
                    mutateCustomTreeNodes(
                      (list) => list.map((n) => (n.id === selectedNode.id ? { ...n, effect: e.target.value } : n)),
                      false,
                    )
                  }
                  placeholder="核心效果說明…"
                  className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
                />
                <input
                  type="text"
                  value={selectedNode.reason}
                  onChange={(e) =>
                    mutateCustomTreeNodes(
                      (list) => list.map((n) => (n.id === selectedNode.id ? { ...n, reason: e.target.value } : n)),
                      false,
                    )
                  }
                  placeholder="點選理由／備註…"
                  className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-line px-3 py-2 text-center text-xs text-dim">
          左鍵點擊天賦星盤節點即可查看詳情與智慧連通配點。
        </p>
      )}
    </div>
  )
}

/** 無專屬靜態底圖時的暗黑奇幻風 SVG 星盤底圖（自動適配 1800×1800 共用環狀星盤） */
function AstrolabeFallback({ width, height, accentHex }: { width: number; height: number; accentHex: string }) {
  const cx = width * 0.5
  const cy = height * 0.5
  const maxR = Math.min(width, height) * 0.47
  const rings = [0.16, 0.25, 0.38, 0.52, 0.66, 0.8, 0.94].map((ratio) => Math.round(maxR * ratio))

  return (
    <g pointerEvents="none" opacity="0.26">
      {rings.map((r, i) => (
        <circle
          key={r}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={accentHex}
          strokeWidth={i % 2 === 0 ? 1.2 : 0.7}
          strokeDasharray={i % 2 === 1 ? '5 9' : undefined}
        />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const rad = (i * 30 * Math.PI) / 180
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(rad) * maxR}
            y2={cy + Math.sin(rad) * maxR}
            stroke={accentHex}
            strokeWidth={i % 2 === 0 ? '0.9' : '0.5'}
            strokeDasharray="4 10"
          />
        )
      })}
    </g>
  )
}

function NotableIcon({ glyph, color }: { glyph?: NotableGlyph; color: string }) {
  switch (glyph) {
    case 'crossbow':
      return (
        <g stroke={color} strokeWidth="1.6" strokeLinecap="round" fill="none">
          <path d="M-5.5 5.5 L5.5 -5.5 M1.5 -5.5 H5.5 V-1.5" />
          <path d="M-5 -1.5 Q0 -5.5 5 -1.5" />
        </g>
      )
    case 'reload':
      return (
        <g stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
          <path d="M4 -3.2 A5.2 5.2 0 1 0 5.2 1" />
          <path d="M4 -6 V-2.8 H0.8" />
        </g>
      )
    case 'grenade':
      return (
        <g stroke={color} strokeWidth="1.4" fill="none">
          <circle cx="0" cy="1.5" r="4.3" />
          <path d="M-1.5 -2.8 H1.5 M0 -2.8 V-5.2 M1.5 -5.2 L4 -4" strokeLinecap="round" />
          <circle cx="0" cy="1.5" r="1.2" fill={color} />
        </g>
      )
    case 'flame':
      return (
        <path
          d="M0 -6 C2.5 -2.4 4.8 -0.8 4 2.8 C3.6 4.8 2 6 0 6 C-2 6 -3.8 4.8 -4 2.6 C-4.2 0 -2 -1.6 -0.8 -3.6 C-0.8 -2 0.4 -1.6 0 -6 Z"
          fill={color}
          opacity="0.92"
        />
      )
    case 'aoe':
      return (
        <g stroke={color} strokeWidth="1.4" fill="none">
          <circle r="5.5" strokeDasharray="2 1.8" />
          <circle r="2" fill={color} />
        </g>
      )
    case 'snowflake':
      return (
        <g stroke={color} strokeWidth="1.4" strokeLinecap="round">
          <path d="M0 -5.5 V5.5 M-4.8 -2.8 L4.8 2.8 M4.8 -2.8 L-4.8 2.8" />
        </g>
      )
    case 'shield':
      return (
        <path
          d="M0 -5.6 L4.8 -3.6 V0.4 C4.8 3.4 2.7 5.2 0 6.2 C-2.7 5.2 -4.8 3.4 -4.8 0.4 V-3.6 Z"
          fill="none"
          stroke={color}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      )
    case 'skull':
      return (
        <g fill="none" stroke={color} strokeWidth="1.4">
          <path d="M-4.4 0 A4.4 4.4 0 1 1 4.4 0 C4.4 2 3.2 2.8 2.5 3.6 V5.2 H-2.5 V3.6 C-3.2 2.8 -4.4 2 -4.4 0 Z" />
          <circle cx="-1.6" cy="0" r="0.8" fill={color} />
          <circle cx="1.6" cy="0" r="0.8" fill={color} />
        </g>
      )
    case 'turret':
      return (
        <g stroke={color} strokeWidth="1.5" strokeLinecap="round" fill="none">
          <path d="M-4.8 4 L0 -4 L4.8 4 M-2.8 1.6 H2.8 M0 -4 V-6.4" />
        </g>
      )
    default:
      return <path d="M0 -4.8 L3.2 0 L0 4.8 L-3.2 0 Z" fill={color} />
  }
}

function NodeLabel({
  node,
  unlocked,
  isNext,
  nextColor,
  lang,
  showLevel,
}: {
  node: PassiveTreeNode
  unlocked: boolean
  isNext: boolean
  nextColor: string
  lang: TreeLangMode
  showLevel: boolean
}) {
  const pos = node.labelPos ?? 'bottom'
  let dx = 0
  let dy = 18
  let anchor: 'middle' | 'start' | 'end' = 'middle'

  if (pos === 'top') dy = node.kind === 'start' ? -24 : -18
  else if (pos === 'right') {
    dx = 14
    dy = -1
    anchor = 'start'
  } else if (pos === 'left') {
    dx = -14
    dy = -1
    anchor = 'end'
  } else if (node.kind === 'start') dy = 24

  const lvBadge = showLevel ? (node.kind === 'start' ? 'Lv.1' : `Lv.${node.unlockLevel}`) : ''
  const primaryFill = unlocked ? '#fef3c7' : isNext ? '#bae6fd' : '#94a3b8'
  const subFill = unlocked ? '#fbbf24' : isNext ? nextColor : '#64748b'
  const op = unlocked || isNext ? 1 : 0.78
  const primaryText = lang === 'en' ? (node.en ?? node.name) : node.name
  const showEnSecondLine = lang === 'both' && Boolean(node.en && node.en !== node.name)

  return (
    <g transform={`translate(${dx}, ${dy})`} pointerEvents="none">
      <text
        textAnchor={anchor}
        y="0"
        fill={primaryFill}
        fontSize={node.kind === 'start' ? '10.2' : '9.2'}
        fontWeight="700"
        opacity={op}
        style={{ paintOrder: 'stroke', stroke: '#07090d', strokeWidth: 3.4, strokeLinejoin: 'round' }}
      >
        {primaryText}
        {showEnSecondLine && lvBadge && (
          <tspan fill={subFill} fontSize="7.6" fontWeight="700">
            {' '}
            {lvBadge}
          </tspan>
        )}
      </text>
      {showEnSecondLine ? (
        <text
          textAnchor={anchor}
          y="9.5"
          fill={unlocked ? '#cbd5e1' : isNext ? '#93c5fd' : '#64748b'}
          fontSize="7.5"
          fontWeight="600"
          opacity={op}
          style={{ paintOrder: 'stroke', stroke: '#07090d', strokeWidth: 3, strokeLinejoin: 'round' }}
        >
          {node.en}
        </text>
      ) : lvBadge ? (
        <text
          textAnchor={anchor}
          y="10"
          fill={subFill}
          fontSize="8"
          fontWeight="700"
          opacity={op}
          style={{ paintOrder: 'stroke', stroke: '#07090d', strokeWidth: 3, strokeLinejoin: 'round' }}
        >
          {lvBadge}
          {node.ascNote ? ` · ${node.ascNote}` : ''}
        </text>
      ) : null}
    </g>
  )
}
