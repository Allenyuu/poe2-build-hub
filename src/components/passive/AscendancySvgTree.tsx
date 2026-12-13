import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, PointerEvent as ReactPointerEvent } from 'react'
import {
  Check,
  Copy,
  Crown,
  Download,
  ImagePlus,
  Maximize2,
  Minus,
  Move,
  Plus,
  RotateCcw,
  Sparkles,
  Upload,
  X,
} from 'lucide-react'
import { useBuild, useBuildState } from '../../context/BuildContext'
import { useGlobalState } from '../../context/StoreContext'
import { useSearch } from '../../context/SearchContext'
import { useToast } from '../../context/ToastContext'
import type { AscendancyTreeBranch, AscendancyTreeNode, NotableGlyph } from '../../types/build'
import type { TreeLangMode } from './InteractiveSvgTree'
import { Badge } from '../ui/Card'
import { ConfirmButton } from '../ui/ConfirmButton'
import { HL, Rich } from '../ui/Highlight'
import { copyText } from '../../lib/browser'
import { buildAdjacency, findPrunedNodesOnRemove, findShortestAllocationPath } from '../../lib/passiveGraph'
import { accentStyles, cx } from '../../lib/styles'

const MIN_ZOOM = 0.75
const MAX_ZOOM = 2.6

type CoordMap = Record<string, { x: number; y: number }>

interface Props {
  level: number
  ascPoints: number
  isManualPoints: boolean
  onSelectManualPoints: (pts: number) => void
  onSyncLevelPoints: () => void
  selectedBranchId: string
  onSelectBranch: (branchId: string) => void
  lang?: TreeLangMode
}

interface AscEdge {
  key: string
  a: AscendancyTreeNode
  b: AscendancyTreeNode
}

export function levelToAscPoints(level: number): number {
  if (level >= 80) return 8
  if (level >= 62) return 6
  if (level >= 38) return 4
  if (level >= 22) return 2
  return 0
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
        resolve(canvas.toDataURL('image/jpeg', 0.86))
      }
      img.src = dataUrl
    }
    reader.readAsDataURL(file)
  })
}

export function AscendancySvgTree({
  level,
  ascPoints,
  isManualPoints,
  onSelectManualPoints,
  onSyncLevelPoints,
  selectedBranchId,
  onSelectBranch,
  lang = 'both',
}: Props) {
  const { build, editMode, updateActiveBuild } = useBuild()
  const { active: searchActive, matches } = useSearch()
  const { pushToast } = useToast()
  const [dismissHint, setDismissHint] = useGlobalState<boolean>('dismissTreeHint', false)
  const branches = build.passiveTree.ascendancyTrees ?? []

  const branch: AscendancyTreeBranch | undefined = useMemo(
    () => branches.find((b) => b.id === selectedBranchId) ?? branches.find((b) => b.recommended) ?? branches[0],
    [branches, selectedBranchId],
  )

  const VIEW_W = branch?.viewWidth ?? 900
  const VIEW_H = branch?.viewHeight ?? 640

  const svgRef = useRef<SVGSVGElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [storedBgs, setStoredBgs] = useBuildState<Record<string, string>>('asc-tree-images', {})
  const [resolvedBg, setResolvedBg] = useState<string>('')
  const [bgDim, setBgDim] = useState(0.85)
  const [bgNotice, setBgNotice] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null)

  const [allOverrides, setAllOverrides] = useBuildState<Record<string, CoordMap>>('asc-node-overrides', {})
  const [allocatedMap, setAllocatedMap] = useBuildState<Record<string, string[]>>('asc-allocated-ids', {})
  const [limitNotice, setLimitNotice] = useState<string | null>(null)
  const [calibrating, setCalibrating] = useState(false)
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [copiedJson, setCopiedJson] = useState(false)
  const [copiedNodeKey, setCopiedNodeKey] = useState<string | null>(null)

  const handleCopyNodeName = async (key: string, text: string) => {
    const clean = text.trim()
    if (!clean || !(await copyText(clean))) return
    setCopiedNodeKey(key)
    window.setTimeout(() => setCopiedNodeKey((cur) => (cur === key ? null : cur)), 1800)
  }

  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)

  const branchId = branch?.id ?? ''
  const storedCustomBg = branchId ? (storedBgs[branchId] ?? '') : ''
  const coordOverrides = useMemo(() => (branchId ? (allOverrides[branchId] ?? {}) : {}), [allOverrides, branchId])
  const customAllocatedIds = branchId ? allocatedMap[branchId] : undefined
  const isCustomAllocated = Array.isArray(customAllocatedIds)

  const mutateBranchNodes = useCallback(
    (fn: (prevNodes: AscendancyTreeNode[]) => AscendancyTreeNode[]) => {
      if (!editMode || !branchId) return
      updateActiveBuild((prev) => ({
        ...prev,
        passiveTree: {
          ...prev.passiveTree,
          ascendancyTrees: (prev.passiveTree.ascendancyTrees ?? []).map((b) =>
            b.id === branchId ? { ...b, nodes: fn(b.nodes) } : b,
          ),
        },
      }))
    },
    [branchId, editMode, updateActiveBuild],
  )

  useEffect(() => {
    setSelectedId(branch?.nodes.find((n) => n.kind === 'notable')?.id ?? null)
    setZoom(1)
    setPan({ x: 0, y: 0 })
    setExportOpen(false)
  }, [branch?.id])

  useEffect(() => {
    let alive = true
    if (!storedCustomBg) {
      setResolvedBg('')
      return
    }
    if (storedCustomBg.startsWith('data:') || storedCustomBg.startsWith('http') || storedCustomBg.startsWith('./')) {
      setResolvedBg(storedCustomBg)
      return
    }
    if (window.poe2Desktop?.loadCustomImage) {
      window.poe2Desktop
        .loadCustomImage(storedCustomBg)
        .then((url) => {
          if (alive) setResolvedBg(url || '')
        })
        .catch(() => {
          if (alive) setResolvedBg('')
        })
    }
    return () => {
      alive = false
    }
  }, [storedCustomBg])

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

  const nodes = useMemo<AscendancyTreeNode[]>(() => {
    if (!branch) return []
    return branch.nodes.map((n) => {
      const ov = coordOverrides[n.id]
      return ov ? { ...n, x: ov.x, y: ov.y } : n
    })
  }, [branch, coordOverrides])

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes])
  const adjMap = useMemo(() => buildAdjacency(nodes), [nodes])
  const startNodeId = useMemo(() => nodes.find((n) => n.kind === 'start')?.id ?? '', [nodes])

  const edges = useMemo<AscEdge[]>(() => {
    const seen = new Set<string>()
    const list: AscEdge[] = []
    for (const a of nodes) {
      for (const tid of a.connections) {
        const b = nodeMap.get(tid)
        if (!b) continue
        const key = a.id < b.id ? `${a.id}--${b.id}` : `${b.id}--${a.id}`
        if (seen.has(key)) continue
        seen.add(key)
        list.push({ key, a, b })
      }
    }
    return list
  }, [nodes, nodeMap])

  const applyCustomBg = useCallback(
    async (dataUrl: string, message: string) => {
      if (!branchId) return
      if (window.poe2Desktop?.saveCustomImage) {
        const savedPath = await window.poe2Desktop.saveCustomImage(`${build.id}-asc-${branchId}`, dataUrl)
        if (savedPath) {
          setStoredBgs((prev) => ({ ...prev, [branchId]: savedPath }))
          setResolvedBg(dataUrl)
          setBgNotice({ type: 'ok', text: `${message}（已備份至 userData）` })
          return
        }
      }
      setStoredBgs((prev) => ({ ...prev, [branchId]: dataUrl }))
      setResolvedBg(dataUrl)
      setBgNotice({ type: 'ok', text: message })
    },
    [branchId, build.id, setStoredBgs],
  )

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

  if (!branch) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-ink/50 p-6 text-center text-sm text-mute">
        此流派尚未定義昇華天賦樹（`passiveTree.ascendancyTrees`），可參考 `src/data/builds/template.ts` 新增。
      </div>
    )
  }

  const activeBg = resolvedBg || branch.defaultImage || ''
  const isUsingCustomBg = !!storedCustomBg
  const modifiedCount = Object.keys(coordOverrides).length
  const selectedNode = selectedId ? (nodeMap.get(selectedId) ?? null) : null
  const draggingNode = draggingNodeId ? (nodeMap.get(draggingNodeId) ?? null) : null

  const clientToWorld = (clientX: number, clientY: number): { x: number; y: number } | null => {
    const svg = svgRef.current
    if (!svg) return null
    const rect = svg.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    const vx = ((clientX - rect.left) / rect.width) * VIEW_W
    const vy = ((clientY - rect.top) / rect.height) * VIEW_H
    return {
      x: Math.round(Math.max(16, Math.min(VIEW_W - 16, (vx - pan.x) / zoom)) * 10) / 10,
      y: Math.round(Math.max(16, Math.min(VIEW_H - 16, (vy - pan.y) / zoom)) * 10) / 10,
    }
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
      await applyCustomBg(compressed, '已套用自訂昇華天賦底圖！可開啟「座標校準」拖曳微調對齊。')
    } catch {
      setBgNotice({ type: 'warn', text: '圖片讀取失敗，請確認格式為 PNG / JPG / WebP。' })
    }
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
    if (nodeDragRef.current.nodeId && nodeDragRef.current.pointerId === e.pointerId) {
      if (!nodeDragRef.current.moved) {
        const dist = Math.hypot(e.clientX - nodeDragRef.current.startX, e.clientY - nodeDragRef.current.startY)
        if (dist <= 4) return
        nodeDragRef.current.moved = true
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
      if (editMode) {
        mutateBranchNodes((list) => list.map((n) => (n.id === nid ? { ...n, x: pt.x, y: pt.y } : n)))
      } else {
        setAllOverrides((prev) => ({
          ...prev,
          [branchId]: { ...(prev[branchId] ?? {}), [nid]: pt },
        }))
      }
      return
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

  // 昇華畫布預設鎖定座標禁止誤拖；僅明確開啟「座標校準」時才允許拖曳節點位置
  const handleNodePointerDown = (e: ReactPointerEvent<SVGGElement>, node: AscendancyTreeNode) => {
    if (!calibrating) return
    if (e.button !== 0 && e.pointerType === 'mouse') return
    e.stopPropagation()
    nodeDragRef.current = { nodeId: node.id, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false }
  }

  // 計算當前有效已點昇華節點順序（上限嚴格 8 點）
  const activeAllocatedIds = useMemo<string[]>(() => {
    if (isCustomAllocated) return customAllocatedIds
    return nodes
      .filter((n) => n.kind !== 'start' && n.pointOrder > 0 && n.pointOrder <= ascPoints)
      .sort((a, b) => a.pointOrder - b.pointOrder)
      .slice(0, 8)
      .map((n) => n.id)
  }, [isCustomAllocated, customAllocatedIds, nodes, ascPoints])

  const allocatedSetWithStart = useMemo(() => {
    const s = new Set<string>(activeAllocatedIds)
    if (startNodeId) s.add(startNodeId)
    return s
  }, [activeAllocatedIds, startNodeId])

  // Hover 預覽自動前置連通路徑
  const hoverPathIds = useMemo<string[]>(() => {
    if (calibrating || !hoveredId || hoveredId === startNodeId) return []
    if (allocatedSetWithStart.has(hoveredId)) return []
    return findShortestAllocationPath(adjMap, allocatedSetWithStart, startNodeId, hoveredId) ?? []
  }, [adjMap, allocatedSetWithStart, calibrating, hoveredId, startNodeId])
  const hoverPathSet = useMemo(() => new Set(hoverPathIds), [hoverPathIds])

  const allocatedOrderMap = useMemo(() => {
    const m = new Map<string, number>()
    activeAllocatedIds.forEach((id, idx) => m.set(id, idx + 1))
    return m
  }, [activeAllocatedIds])

  const effectivePoints = activeAllocatedIds.length

  const setBranchAllocated = (nextIds: string[]) => {
    if (!branchId) return
    setAllocatedMap((prev) => ({ ...prev, [branchId]: nextIds }))
  }

  const clearBranchAllocated = () => {
    setLimitNotice(null)
    setBranchAllocated([])
    pushToast(`已清空「${branch.name}」昇華配點`, 'info')
  }

  const handleSelectPresetPoints = (pts: number) => {
    setLimitNotice(null)
    if (branchId && isCustomAllocated) {
      setAllocatedMap((prev) => {
        const next = { ...prev }
        delete next[branchId]
        return next
      })
    }
    onSelectManualPoints(pts)
  }

  const handleNodeClick = (node: AscendancyTreeNode) => {
    if (panDragRef.current.moved || nodeDragRef.current.moved) {
      nodeDragRef.current.moved = false
      return
    }
    setSelectedId(node.id)
    if (calibrating || node.kind === 'start') return
    setLimitNotice(null)

    const current = [...activeAllocatedIds]
    const existingIdx = current.indexOf(node.id)
    if (existingIdx >= 0) {
      // 取消節點時自動連同失去連通性的下游大點一併取消
      const toRemove = new Set(findPrunedNodesOnRemove(adjMap, allocatedSetWithStart, startNodeId, node.id))
      const next = current.filter((id) => !toRemove.has(id))
      setBranchAllocated(next)
      if (toRemove.size > 1) {
        pushToast(`已取消「${node.name}」及相依下游節點（共 -${toRemove.size} 點）`, 'info')
      }
      return
    }

    // BFS 找出自動連通前置小點＋目標大點的路徑
    const path = findShortestAllocationPath(adjMap, allocatedSetWithStart, startNodeId, node.id) ?? [node.id]
    if (current.length + path.length > 8) {
      const msg = `點亮「${node.name}」需 ${path.length} 點，將超過 8 點上限（目前已用 ${current.length}/8 點），請先取消其他節點。`
      setLimitNotice(msg)
      pushToast(msg, 'warn')
      return
    }

    const next = [...current, ...path]
    setBranchAllocated(next)
    if (path.length > 1) {
      pushToast(`已連同前置自動點亮「${node.name}」（+${path.length} 點，累計 ${next.length}/8）`, 'ok')
    }
  }

  const exportedJson = JSON.stringify(
    nodes.map((n) => ({ id: n.id, name: n.name, x: n.x, y: n.y })),
    null,
    2,
  )

  const handleCopyJson = async () => {
    if (!(await copyText(exportedJson))) return
    setCopiedJson(true)
    window.setTimeout(() => setCopiedJson(false), 1800)
  }

  const branchColor = branch.accent === 'ice' ? build.theme.ice : '#ef4444'
  const goldHex = build.theme.gold

  return (
    <div className="space-y-3">
      {/* 昇華分支切換 ＋ 0/2/4/6/8 試煉進度按鈕列 */}
      <div className="space-y-2.5 rounded-xl border border-gold/30 bg-ink/70 p-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="昇華分支切換">
            {branches.map((b) => {
              const active = b.id === branch.id
              return (
                <button
                  key={b.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onSelectBranch(b.id)}
                  className={cx(
                    'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition',
                    active
                      ? cx(accentStyles[b.accent].borderStrong, accentStyles[b.accent].bg, accentStyles[b.accent].text)
                      : 'border-line bg-panel text-mute hover:border-gold/45 hover:text-bone',
                  )}
                >
                  <Crown className="h-3.5 w-3.5" />
                  <span>{b.name}</span>
                  <span className="hidden text-[10px] opacity-75 sm:inline">{b.en}</span>
                  {b.recommended && (
                    <span className="rounded bg-gold/20 px-1 py-0.5 text-[9px] text-gold">推薦</span>
                  )}
                </button>
              )
            })}
          </div>
          <span className="text-[11px] text-mute">
            已點亮：<strong className="font-mono text-sm text-gold">{effectivePoints} / 8 點</strong>
            {isCustomAllocated ? (
              <button
                type="button"
                onClick={() => {
                  if (!branchId) return
                  setAllocatedMap((prev) => {
                    const next = { ...prev }
                    delete next[branchId]
                    return next
                  })
                  onSyncLevelPoints()
                }}
                className="ml-2 rounded border border-ice/40 bg-ice/10 px-1.5 py-0.5 text-[10px] text-ice hover:bg-ice hover:text-ink"
              >
                切回推薦順序
              </button>
            ) : isManualPoints ? (
              <button
                type="button"
                onClick={onSyncLevelPoints}
                className="ml-2 rounded border border-ice/40 bg-ice/10 px-1.5 py-0.5 text-[10px] text-ice hover:bg-ice hover:text-ink"
              >
                切回跟隨 Lv.{level}
              </button>
            ) : (
              <span className="ml-1.5 text-[10px] text-dim">（自動連動 Lv.{level}）</span>
            )}
          </span>
        </div>

        {/* 獨立昇華試煉進度快選鈕 ＋ 一鍵清空重配 */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-dim">直接點擊星盤節點配點，或快速預覽：</span>
          {[
            { pts: 0, label: '0 點', short: '0' },
            { pts: 2, label: '2 點（1昇）', short: '2' },
            { pts: 4, label: '4 點（2昇）', short: '4' },
            { pts: 6, label: '6 點（3昇）', short: '6' },
            { pts: 8, label: '8 點（滿昇）', short: '8' },
          ].map((btn) => {
            const active = !isCustomAllocated && ascPoints === btn.pts
            return (
              <button
                key={btn.pts}
                type="button"
                onClick={() => handleSelectPresetPoints(btn.pts)}
                className={cx(
                  'rounded-md border px-2 py-0.5 text-[11px] font-semibold transition',
                  active
                    ? 'border-gold bg-gold font-bold text-ink'
                    : 'border-line bg-panel text-mute hover:border-gold/50 hover:text-bone',
                )}
              >
                <span className="sm:hidden">{btn.short}</span>
                <span className="hidden sm:inline">{btn.label}</span>
              </button>
            )
          })}
          <button
            type="button"
            onClick={clearBranchAllocated}
            className="ml-auto inline-flex items-center gap-1 rounded-md border border-fire/45 bg-fire/10 px-2 py-0.5 text-[11px] font-bold text-fire hover:bg-fire hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" />
            一鍵清空重配
          </button>
        </div>
        {limitNotice && (
          <div className="rounded-lg border border-fire/45 bg-fire/12 px-2.5 py-1.5 text-[11px] font-semibold text-fire">
            {limitNotice}
          </div>
        )}
        <p className="text-xs text-mute">{branch.tagline}</p>
      </div>

      {/* 昇華星盤主畫布 */}
      <div
        className={cx(
          'tree-canvas-frame overflow-hidden rounded-xl border transition',
          calibrating ? 'border-fire/70 ring-1 ring-fire/40' : 'border-gold/35',
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-panel/95 px-3 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex h-7 items-center gap-1 rounded border border-gold/45 bg-gold/10 px-2 text-[11px] font-semibold text-gold hover:bg-gold hover:text-ink"
            >
              <Upload className="h-3 w-3" />
              上傳昇華截圖
            </button>
            {isUsingCustomBg && (
              <button
                type="button"
                onClick={() => {
                  setStoredBgs((prev) => {
                    const next = { ...prev }
                    delete next[branchId]
                    return next
                  })
                  setResolvedBg('')
                }}
                className="inline-flex h-7 items-center gap-1 rounded border border-line bg-ink px-2 text-[11px] text-mute hover:border-gold/50 hover:text-gold"
              >
                <RotateCcw className="h-3 w-3" />
                還原星盤
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setCalibrating((c) => !c)
                if (calibrating) setExportOpen(false)
              }}
              className={cx(
                'inline-flex h-7 items-center gap-1 rounded border px-2 text-[11px] font-bold transition',
                calibrating
                  ? 'border-fire bg-fire text-ink'
                  : 'border-line bg-ink text-mute hover:border-fire/60 hover:text-fire',
              )}
            >
              <Move className="h-3 w-3" />
              {calibrating ? '校準中' : '座標校準'}
            </button>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => zoomBy(1 / 1.2)}
                aria-label="縮小昇華天賦樹"
                className="grid h-7 w-7 place-items-center rounded border border-line bg-ink text-mute hover:border-gold/50 hover:text-gold"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-10 text-center font-mono text-[11px] text-mute">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => zoomBy(1.2)}
                aria-label="放大昇華天賦樹"
                className="grid h-7 w-7 place-items-center rounded border border-line bg-ink text-mute hover:border-gold/50 hover:text-gold"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1)
                  setPan({ x: 0, y: 0 })
                }}
                className="ml-0.5 inline-flex h-7 items-center gap-1 rounded border border-line bg-ink px-2 text-[11px] text-mute hover:border-gold/50 hover:text-gold"
              >
                <Maximize2 className="h-3 w-3" />
                <span className="hidden sm:inline">重置</span>
              </button>
            </div>
          </div>
        </div>

        {calibrating && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fire/35 bg-fire/10 px-3 py-2 text-xs">
            <span className="text-fire">
              <strong>昇華校準模式</strong>：拖曳任一昇華節點對齊截圖（已微調 <strong className="font-mono">{modifiedCount}</strong> 點）。
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setExportOpen((o) => !o)}
                className="inline-flex items-center gap-1 rounded border border-gold/60 bg-gold/15 px-2.5 py-1 text-[11px] font-bold text-gold hover:bg-gold hover:text-ink"
              >
                <Download className="h-3.5 w-3.5" />
                匯出座標 JSON
              </button>
              {modifiedCount > 0 && (
                <ConfirmButton
                  label="還原預設"
                  confirmText="清除此昇華校準座標？"
                  confirmLabel="確定"
                  onConfirm={() => {
                    setAllOverrides((prev) => {
                      const next = { ...prev }
                      delete next[branchId]
                      return next
                    })
                    setExportOpen(false)
                  }}
                />
              )}
            </div>
          </div>
        )}

        {exportOpen && (
          <div className="border-b border-line bg-ink/95 p-3 text-xs">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="font-semibold text-gold">{branch.name} 座標 JSON</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleCopyJson()}
                  className="inline-flex items-center gap-1 rounded border border-gold/60 bg-gold/15 px-2.5 py-1 text-[11px] font-bold text-gold hover:bg-gold hover:text-ink"
                >
                  {copiedJson ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiedJson ? '已複製' : '複製 JSON'}
                </button>
                <button type="button" onClick={() => setExportOpen(false)} className="rounded p-1 text-dim hover:text-bone">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
            <pre className="max-h-36 overflow-auto rounded border border-line bg-[#06070a] p-2 font-mono text-[11px] text-bone/85">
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

        <div
          ref={containerRef}
          className="relative aspect-[900/640] w-full max-h-[540px] touch-none select-none overflow-hidden bg-[#07080d]"
        >
          {draggingNode && (
            <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-md border border-fire/70 bg-ink/90 px-2.5 py-1 font-mono text-xs text-fire">
              {draggingNode.name} · x: {draggingNode.x}, y: {draggingNode.y}
            </div>
          )}

          {hoverPathIds.length > 0 && hoveredId && (
            <div className="pointer-events-none absolute right-3 top-3 z-20 rounded-md border border-ice/60 bg-[#0b1320]/95 px-2.5 py-1 text-[11px] font-bold text-ice shadow-lg">
              點擊連同前置點亮 <strong className="font-mono text-[#fbbf24]">+{hoverPathIds.length} 點</strong>（累計{' '}
              {effectivePoints + hoverPathIds.length}/8）
            </div>
          )}

          {!dismissHint && (
            <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b0e15]/88 px-2.5 py-1 text-[10px] text-[#cbd5e1] backdrop-blur-sm">
              <span>左鍵點擊直接配點（自動連通前置，上限 8 點）｜滾輪縮放｜拖曳移動視角</span>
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
            <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1.5 rounded-md border border-line/80 bg-ink/82 px-2 py-1 text-[10px] text-mute">
              <ImagePlus className="h-3 w-3 text-gold" />
              <span>底圖亮度</span>
              <input
                type="range"
                min={0.35}
                max={1}
                step={0.05}
                value={bgDim}
                onChange={(e) => setBgDim(Number(e.target.value))}
                className="h-1 w-14 accent-gold"
              />
            </div>
          )}

          <svg
            ref={svgRef}
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            className={cx('h-full w-full', draggingNodeId ? 'cursor-grabbing' : 'cursor-grab active:cursor-grabbing')}
            onPointerDown={handleSvgPointerDown}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onPointerCancel={handleSvgPointerUp}
            role="img"
            aria-label={`${branch.name} 昇華天賦樹`}
          >
            <defs>
              <radialGradient id="asc-plate-bg" cx="50%" cy="62%" r="68%">
                <stop offset="0%" stopColor={branch.accent === 'ice' ? '#132235' : '#2a1215'} />
                <stop offset="52%" stopColor="#10121a" />
                <stop offset="100%" stopColor="#06070a" />
              </radialGradient>
              <filter id="asc-glow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="4.5" result="b1" />
                <feGaussianBlur stdDeviation="1.8" result="b2" />
                <feMerge>
                  <feMergeNode in="b1" />
                  <feMergeNode in="b2" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width={VIEW_W} height={VIEW_H} fill="url(#asc-plate-bg)" />

            <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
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
                <AscendancyOrnatePlate
                  width={VIEW_W}
                  height={VIEW_H}
                  goldHex={goldHex}
                  crimsonHex={branchColor}
                  title={branch.name}
                  subtitle={branch.en}
                />
              )}

              {/* 連線 */}
              <g>
                {edges.map(({ key, a, b }) => {
                  const aOn = a.kind === 'start' || allocatedOrderMap.has(a.id)
                  const bOn = b.kind === 'start' || allocatedOrderMap.has(b.id)
                  const bothOn = aOn && bOn
                  const isNext =
                    !bothOn &&
                    !isCustomAllocated &&
                    Math.max(a.pointOrder, b.pointOrder) <= ascPoints + 2 &&
                    Math.min(a.pointOrder, b.pointOrder) <= ascPoints

                  if (bothOn) {
                    return (
                      <g key={key}>
                        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={branchColor} strokeWidth="10" strokeLinecap="round" opacity="0.28" />
                        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" filter="url(#asc-glow)" />
                      </g>
                    )
                  }
                  if (isNext) {
                    return (
                      <g key={key} className="poe-breathe-line">
                        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={build.theme.ice} strokeWidth="7" strokeLinecap="round" opacity="0.22" />
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={build.theme.ice}
                          strokeWidth="2.8"
                          strokeDasharray="7 5"
                          strokeLinecap="round"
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
                      stroke="#64748b"
                      strokeWidth="2"
                      strokeDasharray="5 5"
                      opacity="0.38"
                    />
                  )
                })}
              </g>

              {/* 節點 */}
              <g>
                {nodes.map((n) => {
                  const allocOrder = allocatedOrderMap.get(n.id)
                  const unlocked = n.kind === 'start' || allocOrder !== undefined
                  const isPreview = !unlocked && hoverPathSet.has(n.id)
                  const isNext = !unlocked && !isCustomAllocated && n.pointOrder <= ascPoints + 2
                  const trialNum = allocOrder !== undefined ? Math.ceil(allocOrder / 2) : n.trialUnlock
                  const trialBadgeText = trialNum === 1 ? '1st' : trialNum === 2 ? '2nd' : trialNum === 3 ? '3rd' : trialNum === 4 ? '4th' : ''
                  const isSelected = selectedId === n.id
                  const isHovered = hoveredId === n.id
                  const searchHit = searchActive && matches(`${n.name} ${n.en ?? ''} ${n.effect} ${n.reason}`)

                  const radius = n.kind === 'start' ? 28 : n.kind === 'notable' ? 23 : 11

                  return (
                    <g
                      key={n.id}
                      transform={`translate(${n.x}, ${n.y})`}
                      className={calibrating ? 'cursor-move' : 'cursor-pointer'}
                      onPointerDown={(e) => handleNodePointerDown(e, n)}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleNodeClick(n)
                      }}
                      onPointerEnter={() => setHoveredId(n.id)}
                      onPointerLeave={() => setHoveredId((c) => (c === n.id ? null : c))}
                    >
                      <title>{`${n.name}${n.en ? ` (${n.en})` : ''} · ${n.trialUnlock ? `第 ${n.trialUnlock} 次試煉（${n.pointOrder}/8 點）` : '起點'}`}</title>
                      <circle r={radius + 9} fill="transparent" />

                      {(isNext || isPreview) && (
                        <circle
                          r={radius + 8}
                          fill={isPreview ? '#38bdf8' : 'none'}
                          fillOpacity={isPreview ? 0.16 : 0}
                          stroke={build.theme.ice}
                          strokeWidth="2.4"
                          strokeDasharray={isPreview ? '5 3' : undefined}
                          className="poe-breathe"
                        />
                      )}

                      {(isSelected || searchHit) && (
                        <circle
                          r={radius + 11}
                          fill="none"
                          stroke={searchHit ? '#facc15' : '#fbbf24'}
                          strokeWidth="2.5"
                          strokeDasharray={searchHit ? undefined : '5 3'}
                          filter="url(#asc-glow)"
                        />
                      )}

                      {n.kind === 'start' && (
                        <g filter="url(#asc-glow)">
                          <circle r="31" fill={branchColor} opacity="0.18" />
                          <circle r="26" fill="#18120e" stroke={goldHex} strokeWidth="3.2" />
                          <circle r="18" fill="none" stroke={branchColor} strokeWidth="1.5" strokeDasharray="3 3" />
                          <text textAnchor="middle" y="4" fill="#fef3c7" fontSize="11" fontWeight="900">
                            {branch.name}
                          </text>
                        </g>
                      )}

                      {n.kind === 'notable' && (
                        <g filter={unlocked ? 'url(#asc-glow)' : undefined}>
                          {unlocked && <circle r="31" fill={branchColor} opacity="0.26" />}
                          <circle
                            r="23"
                            fill={unlocked ? '#21130e' : isNext ? '#0d1b28' : '#0b0e14'}
                            stroke={unlocked ? '#fbbf24' : isNext ? build.theme.ice : '#64748b'}
                            strokeWidth={isSelected || isHovered ? 3.5 : 2.6}
                          />
                          <circle
                            r="16.5"
                            fill={unlocked ? branchColor : isNext ? build.theme.ice : '#1e2430'}
                            fillOpacity={unlocked ? 0.34 : isNext ? 0.16 : 0.4}
                          />
                          <AscGlyph glyph={n.glyph} color={unlocked ? '#fef3c7' : isNext ? '#bae6fd' : '#94a3b8'} />
                          {/* 試煉順位徽章（1st / 2nd / 3rd / 4th） */}
                          {trialBadgeText && (
                            <g transform="translate(20, -20)">
                              <rect
                                x="-14"
                                y="-9"
                                width="28"
                                height="18"
                                rx="9"
                                fill={unlocked ? '#fbbf24' : '#1e2430'}
                                stroke="#07080d"
                                strokeWidth="2"
                              />
                              <text textAnchor="middle" y="3.2" fill={unlocked ? '#0d0f12' : '#94a3b8'} fontSize="9" fontWeight="900">
                                {trialBadgeText}
                              </text>
                            </g>
                          )}
                        </g>
                      )}

                      {n.kind === 'small' && (
                        <g filter={unlocked ? 'url(#asc-glow)' : undefined}>
                          {unlocked && <circle r="15" fill={branchColor} opacity="0.24" />}
                          <circle
                            r="10.5"
                            fill={unlocked ? '#21140d' : '#0b0e14'}
                            stroke={unlocked ? '#fbbf24' : isNext ? build.theme.ice : '#64748b'}
                            strokeWidth="2.2"
                          />
                          <circle r="4.5" fill={unlocked ? branchColor : isNext ? build.theme.ice : '#64748b'} />
                        </g>
                      )}

                      {n.kind !== 'small' && (
                        <AscNodeLabel node={n} unlocked={unlocked} isNext={isNext} nextColor={build.theme.ice} lang={lang} />
                      )}

                      {n.kind === 'small' && (isHovered || isSelected) && (
                        <g transform="translate(0, -20)" pointerEvents="none">
                          {(() => {
                            const txt =
                              lang === 'en'
                                ? `${n.en ?? n.name} (#${n.pointOrder})`
                                : lang === 'zh'
                                  ? `${n.name}（第 ${n.pointOrder} 點）`
                                  : `${n.name}${n.en ? ` · ${n.en}` : ''}（第 ${n.pointOrder} 點）`
                            const w = Math.max(140, Math.min(290, txt.length * 7.2 + 20))
                            return (
                              <>
                                <rect x={-w / 2} y="-11" width={w} height="18" rx="4" fill="#080a0f" fillOpacity="0.94" stroke="#fbbf24" strokeWidth="1" />
                                <text textAnchor="middle" y="1" fill="#fef3c7" fontSize="9.5" fontWeight="600">
                                  {txt}
                                </text>
                              </>
                            )
                          })()}
                        </g>
                      )}
                    </g>
                  )
                })}
              </g>
            </g>
          </svg>
        </div>

        {/* 圖例 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-panel/95 px-3 py-2 text-[11px] text-mute">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5 text-[#fbbf24]">
              <span className="h-0.5 w-4 bg-[#fbbf24] shadow-[0_0_6px_#fbbf24]" />
              已解鎖（≤ {ascPoints} 點）
            </span>
            <span className="inline-flex items-center gap-1.5 text-ice">
              <span className="poe-breathe h-0.5 w-4 border-t-2 border-dashed border-ice" />
              下一次試煉目標（+2 點）
            </span>
            <span className="inline-flex items-center gap-1.5 text-dim">
              <span className="h-0.5 w-4 border-t border-dashed border-slate-500" />
              尚未解鎖
            </span>
          </div>
          <span className="text-[10px] text-dim">節點右上數字 1～4 代表推薦試煉點選順序</span>
        </div>
      </div>

      {/* 點擊昇華節點詳情卡 */}
      {selectedNode ? (
        <div className="rounded-xl border border-gold/50 bg-panel p-3.5 sm:p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="mb-1 flex flex-wrap items-center gap-1.5">
                <Badge accent={selectedNode.kind === 'notable' ? 'fire' : 'gold'}>
                  {selectedNode.kind === 'start' ? '昇華起點' : selectedNode.kind === 'notable' ? '核心昇華大點' : '昇華過路小點'}
                </Badge>
                {selectedNode.trialUnlock > 0 && (
                  <Badge accent={selectedNode.pointOrder <= ascPoints ? 'gas' : 'ice'}>
                    第 {selectedNode.trialUnlock} 次試煉 · 第 {selectedNode.pointOrder}/8 點
                  </Badge>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => void handleCopyNodeName(`${selectedNode.id}:zh`, selectedNode.name)}
                  title={`點擊複製繁中「${selectedNode.name}」`}
                  className={cx(
                    'group inline-flex items-center gap-1 rounded-md px-1.5 -ml-1.5 py-0.5 text-base font-bold transition',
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
                {selectedNode.en && (
                  <button
                    type="button"
                    onClick={() => void handleCopyNodeName(`${selectedNode.id}:en`, selectedNode.en!)}
                    title={`點擊複製英文「${selectedNode.en}」`}
                    className={cx(
                      'group inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-xs transition',
                      copiedNodeKey === `${selectedNode.id}:en`
                        ? 'border-gas/60 bg-gas/20 font-semibold text-gas'
                        : 'border-line bg-ink/70 text-mute hover:border-gold/50 hover:text-bone',
                    )}
                  >
                    <span>{selectedNode.en}</span>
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
              <p className="mb-1 text-[11px] font-semibold text-gold">機制效果</p>
              <p className="text-sm leading-relaxed text-bone/90">
                <Rich text={selectedNode.effect} />
              </p>
            </div>
            <div className="rounded-lg border border-line bg-ink/50 p-2.5">
              <p className="mb-1 text-[11px] font-semibold text-gas">推薦順序理由</p>
              <p className="text-sm leading-relaxed text-bone/90">
                <Rich text={selectedNode.reason} />
              </p>
            </div>
          </div>
          {selectedNode.pointOrder > ascPoints && !isCustomAllocated && (
            <div className="mt-2.5 flex justify-end">
              <button
                type="button"
                onClick={() => handleSelectPresetPoints(selectedNode.trialUnlock * 2)}
                className="inline-flex items-center gap-1.5 rounded-md border border-gold/50 bg-gold/15 px-2.5 py-1 text-xs font-semibold text-gold hover:bg-gold hover:text-ink"
              >
                <Sparkles className="h-3.5 w-3.5" />
                預覽第 {selectedNode.trialUnlock} 次試煉（{selectedNode.trialUnlock * 2} 點）
              </button>
            </div>
          )}

          {/* 編輯模式：修改昇華節點名稱與效果（拖曳星盤可直接改座標） */}
          {editMode && (
            <div className="mt-3 space-y-2 border-t border-dashed border-gas/40 pt-3 text-xs">
              <div className="flex items-center justify-between text-[11px] font-bold text-gas">
                <span>編輯昇華節點（可直接拖曳畫布調整座標）</span>
                <span className="font-mono text-dim">
                  x:{selectedNode.x} y:{selectedNode.y}
                </span>
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={selectedNode.name}
                  onChange={(e) =>
                    mutateBranchNodes((list) =>
                      list.map((n) => (n.id === selectedNode.id ? { ...n, name: e.target.value } : n)),
                    )
                  }
                  placeholder="中文名稱"
                  className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
                />
                <input
                  type="text"
                  value={selectedNode.en ?? ''}
                  onChange={(e) =>
                    mutateBranchNodes((list) =>
                      list.map((n) => (n.id === selectedNode.id ? { ...n, en: e.target.value } : n)),
                    )
                  }
                  placeholder="English Name"
                  className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
                />
              </div>
              <div className="grid gap-1.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={selectedNode.effect}
                  onChange={(e) =>
                    mutateBranchNodes((list) =>
                      list.map((n) => (n.id === selectedNode.id ? { ...n, effect: e.target.value } : n)),
                    )
                  }
                  placeholder="機制效果說明…"
                  className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
                />
                <input
                  type="text"
                  value={selectedNode.reason}
                  onChange={(e) =>
                    mutateBranchNodes((list) =>
                      list.map((n) => (n.id === selectedNode.id ? { ...n, reason: e.target.value } : n)),
                    )
                  }
                  placeholder="推薦順序理由…"
                  className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-line px-3 py-2 text-center text-xs text-dim">
          點擊昇華星盤上的任一大點查看詳細機制與點選順序。
        </p>
      )}
    </div>
  )
}

function AscendancyOrnatePlate({
  width,
  height,
  goldHex,
  crimsonHex,
  title,
  subtitle,
}: {
  width: number
  height: number
  goldHex: string
  crimsonHex: string
  title: string
  subtitle: string
}) {
  const cxPos = width / 2
  const cyPos = height * 0.52
  return (
    <g pointerEvents="none">
      {/* 華麗同心星盤刻環 */}
      {[120, 210, 290, 360].map((r, i) => (
        <circle
          key={r}
          cx={cxPos}
          cy={cyPos}
          r={r}
          fill="none"
          stroke={i % 2 === 0 ? goldHex : crimsonHex}
          strokeOpacity={i % 2 === 0 ? 0.2 : 0.14}
          strokeWidth={i === 2 ? 1.8 : 1}
          strokeDasharray={i % 2 === 1 ? '6 10' : undefined}
        />
      ))}
      {/* 羅盤放射線 */}
      {Array.from({ length: 16 }, (_, i) => {
        const rad = (i * 22.5 * Math.PI) / 180
        return (
          <line
            key={i}
            x1={cxPos + Math.cos(rad) * 75}
            y1={cyPos + Math.sin(rad) * 75}
            x2={cxPos + Math.cos(rad) * 380}
            y2={cyPos + Math.sin(rad) * 380}
            stroke={goldHex}
            strokeOpacity="0.1"
            strokeWidth="0.8"
          />
        )
      })}
      {/* 背景浮水印徽章 */}
      <text
        x={cxPos}
        y="46"
        textAnchor="middle"
        fill={goldHex}
        fillOpacity="0.32"
        fontSize="13"
        fontWeight="700"
        letterSpacing="4"
        fontFamily="Cinzel, serif"
      >
        ASCENDANCY · {subtitle.toUpperCase()}（{title}）
      </text>
    </g>
  )
}

function AscGlyph({ glyph, color }: { glyph?: NotableGlyph; color: string }) {
  switch (glyph) {
    case 'crossbow':
      return (
        <g stroke={color} strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M-7 7 L7 -7 M2 -7 H7 V-2" />
          <path d="M-6.5 -2 Q0 -7 6.5 -2" />
        </g>
      )
    case 'flame':
      return (
        <path
          d="M0 -8 C3.5 -3 6.5 -1 5.5 3.8 C4.8 6.5 2.5 8 0 8 C-2.5 8 -5 6.5 -5.5 3.5 C-5.8 0 -2.6 -2 -1 -4.8 C-1 -2.5 0.6 -2 0 -8 Z"
          fill={color}
          opacity="0.92"
        />
      )
    case 'shield':
      return (
        <path
          d="M0 -7.5 L6.5 -4.8 V0.6 C6.5 4.8 3.6 7.2 0 8.5 C-3.6 7.2 -6.5 4.8 -6.5 0.6 V-4.8 Z"
          fill="none"
          stroke={color}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )
    case 'skull':
      return (
        <g fill="none" stroke={color} strokeWidth="1.8">
          <path d="M-6 0 A6 6 0 1 1 6 0 C6 2.8 4.2 3.8 3.3 5 V7 H-3.3 V5 C-4.2 3.8 -6 2.8 -6 0 Z" />
          <circle cx="-2.2" cy="0" r="1.1" fill={color} />
          <circle cx="2.2" cy="0" r="1.1" fill={color} />
        </g>
      )
    case 'turret':
      return (
        <g stroke={color} strokeWidth="2" strokeLinecap="round" fill="none">
          <path d="M-6.5 5.5 L0 -5.5 L6.5 5.5 M-3.8 2.2 H3.8 M0 -5.5 V-8.5" />
        </g>
      )
    case 'snowflake':
      return (
        <g stroke={color} strokeWidth="1.9" strokeLinecap="round">
          <path d="M0 -7.5 V7.5 M-6.5 -3.8 L6.5 3.8 M6.5 -3.8 L-6.5 3.8" />
        </g>
      )
    default:
      return <path d="M0 -6.5 L4.5 0 L0 6.5 L-4.5 0 Z" fill={color} />
  }
}

function AscNodeLabel({
  node,
  unlocked,
  isNext,
  nextColor,
  lang,
}: {
  node: AscendancyTreeNode
  unlocked: boolean
  isNext: boolean
  nextColor: string
  lang: TreeLangMode
}) {
  const pos = node.labelPos ?? 'bottom'
  let dx = 0
  let dy = node.kind === 'start' ? 42 : 38
  let anchor: 'middle' | 'start' | 'end' = 'middle'

  if (pos === 'top') dy = lang === 'both' && node.en ? -46 : -34
  else if (pos === 'right') {
    dx = 32
    dy = lang === 'both' && node.en ? -6 : 0
    anchor = 'start'
  } else if (pos === 'left') {
    dx = -32
    dy = lang === 'both' && node.en ? -6 : 0
    anchor = 'end'
  }

  const primaryText = lang === 'en' ? (node.en ?? node.name) : node.name
  const showEnSecondLine = lang === 'both' && Boolean(node.en && node.en !== node.name)

  return (
    <g transform={`translate(${dx}, ${dy})`} pointerEvents="none">
      <text
        textAnchor={anchor}
        y="0"
        fill={unlocked ? '#fef3c7' : isNext ? '#bae6fd' : '#94a3b8'}
        fontSize="13"
        fontWeight="700"
        style={{ paintOrder: 'stroke', stroke: '#07080d', strokeWidth: 4.5, strokeLinejoin: 'round' }}
      >
        {primaryText}
      </text>
      {showEnSecondLine && (
        <text
          textAnchor={anchor}
          y="13"
          fill={unlocked ? '#cbd5e1' : isNext ? '#93c5fd' : '#64748b'}
          fontSize="10"
          fontWeight="600"
          style={{ paintOrder: 'stroke', stroke: '#07080d', strokeWidth: 3.5, strokeLinejoin: 'round' }}
        >
          {node.en}
        </text>
      )}
      {node.trialUnlock > 0 && (
        <text
          textAnchor={anchor}
          y={showEnSecondLine ? 26 : 14}
          fill={unlocked ? '#fbbf24' : isNext ? nextColor : '#64748b'}
          fontSize="10.5"
          fontWeight="700"
          style={{ paintOrder: 'stroke', stroke: '#07080d', strokeWidth: 3.5, strokeLinejoin: 'round' }}
        >
          第 {node.trialUnlock} 次試煉（{node.trialUnlock * 2} 點）
        </text>
      )}
    </g>
  )
}
