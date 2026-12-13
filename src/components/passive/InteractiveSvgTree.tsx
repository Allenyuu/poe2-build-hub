import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, PointerEvent as ReactPointerEvent } from 'react'
import {
  Check,
  ClipboardPaste,
  Copy,
  Crosshair,
  Download,
  ImagePlus,
  Link2,
  Maximize2,
  Minus,
  MousePointer2,
  Move,
  Plus,
  PlusCircle,
  RotateCcw,
  Sparkles,
  Trash2,
  Undo2,
  Upload,
  X,
} from 'lucide-react'
import { useBuild, useBuildState } from '../../context/BuildContext'
import { useSearch } from '../../context/SearchContext'
import type { AttrNodeType, NotableGlyph, PassiveNodeKind, PassiveTreeNode, WeaponSetId } from '../../types/build'
import { Badge } from '../ui/Card'
import { ConfirmButton } from '../ui/ConfirmButton'
import { HL, Rich } from '../ui/Highlight'
import { copyText, uid } from '../../lib/browser'
import { accentStyles, cx } from '../../lib/styles'

const MIN_ZOOM = 0.7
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

type CanvasTool = 'select' | 'add' | 'connect'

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

interface Props {
  level: number
  onJumpLevel: (lv: number) => void
  weaponFilter?: WeaponSetFilter
  showAdvancedTools?: boolean
  lang?: TreeLangMode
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
  showAdvancedTools = false,
  lang = 'both',
}: Props) {
  const { build, editMode, updateActiveBuild } = useBuild()
  const { active: searchActive, matches } = useSearch()
  const tree = build.passiveTree
  const VIEW_W = tree.config.viewWidth
  const VIEW_H = tree.config.viewHeight

  const svgRef = useRef<SVGSVGElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // 自訂底圖（Electron 優先複製存入 userData/custom-images/ 避免原圖移動後破圖）
  const [storedCustomBg, setStoredCustomBg] = useBuildState<string>('custom-tree-image', '')
  const [resolvedCustomBg, setResolvedCustomBg] = useState<string>('')
  const [bgNotice, setBgNotice] = useState<{ type: 'ok' | 'warn'; text: string } | null>(null)
  const [bgDim, setBgDim] = useState<number>(0.88)

  // 若存的是 Electron userData 檔案路徑，透過 IPC 安全讀回 data URL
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
  const [canvasTool, setCanvasTool] = useState<CanvasTool>('select')
  const [autoConnectNew, setAutoConnectNew] = useState(true)
  const [connectSourceId, setConnectSourceId] = useState<string | null>(null)
  const [undoStack, setUndoStack] = useState<PassiveTreeNode[][]>([])
  const [editorRuleMsg, setEditorRuleMsg] = useState<string | null>(null)
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [copiedJson, setCopiedJson] = useState(false)
  const [copiedNodeKey, setCopiedNodeKey] = useState<string | null>(null)

  const showRuleHint = (text: string) => {
    setEditorRuleMsg(text)
    window.setTimeout(() => setEditorRuleMsg((cur) => (cur === text ? null : cur)), 3200)
  }

  /** 將當前主天賦節點快照推入撤銷堆疊（最多保留 30 步） */
  const pushUndo = useCallback(() => {
    setUndoStack((prev) => [...prev.slice(-29), JSON.parse(JSON.stringify(tree.nodes)) as PassiveTreeNode[]])
  }, [tree.nodes])

  const mutateTreeNodes = useCallback(
    (fn: (prevNodes: PassiveTreeNode[]) => PassiveTreeNode[], recordUndo = true) => {
      if (!editMode) return
      if (recordUndo) pushUndo()
      updateActiveBuild((prev) => ({
        ...prev,
        passiveTree: {
          ...prev.passiveTree,
          nodes: fn(prev.passiveTree.nodes),
        },
      }))
    },
    [editMode, pushUndo, updateActiveBuild],
  )

  const handleUndo = () => {
    if (!editMode || undoStack.length === 0) return
    const prevNodes = undoStack[undoStack.length - 1]
    setUndoStack((s) => s.slice(0, -1))
    updateActiveBuild((prev) => ({
      ...prev,
      passiveTree: { ...prev.passiveTree, nodes: prevNodes },
    }))
  }

  const handleCopyNodeName = async (key: string, text: string) => {
    const clean = text.trim()
    if (!clean || !(await copyText(clean))) return
    setCopiedNodeKey(key)
    window.setTimeout(() => setCopiedNodeKey((cur) => (cur === key ? null : cur)), 1800)
  }

  const [zoom, setZoom] = useState(tree.config.initialZoom)
  const [pan, setPan] = useState(tree.config.initialPan)
  const [selectedId, setSelectedId] = useState<string | null>(tree.defaultSelectedNodeId)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [internalWeaponFilter] = useBuildState<WeaponSetFilter>('weapon-set-filter', 'all')
  const weaponFilter = externalWeaponFilter ?? internalWeaponFilter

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

  const nodes = useMemo<PassiveTreeNode[]>(
    () =>
      tree.nodes.map((n) => {
        const ov = coordOverrides[n.id]
        return ov ? { ...n, x: ov.x, y: ov.y } : n
      }),
    [tree.nodes, coordOverrides],
  )

  const nodeMap = useMemo(() => new Map(nodes.map((n) => [n.id, n])), [nodes])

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

  const nextWindowIds = useMemo(() => {
    const ids = new Set<string>()
    for (const n of nodes) {
      if (n.kind !== 'start' && n.unlockLevel > level && n.unlockLevel <= level + 10) {
        ids.add(n.id)
      }
    }
    return ids
  }, [nodes, level])

  const unlockedCount = useMemo(
    () => nodes.filter((n) => n.kind !== 'start' && n.allocated !== false && n.unlockLevel <= level).length,
    [nodes, level],
  )
  const totalInteractiveNodes = Math.max(0, nodes.length - 1)
  const modifiedCount = Object.keys(coordOverrides).length

  const weaponSetCounts = useMemo(() => {
    let sharedTotal = 0
    let sharedUnlocked = 0
    let set1Total = 0
    let set2Total = 0
    let set1Unlocked = 0
    let set2Unlocked = 0
    for (const n of nodes) {
      if (n.kind === 'start') continue
      const ws = getNodeWeaponSet(n)
      const isOn = n.allocated !== false && n.unlockLevel <= level
      if (ws === 'set1') {
        set1Total += 1
        if (isOn) set1Unlocked += 1
      } else if (ws === 'set2') {
        set2Total += 1
        if (isOn) set2Unlocked += 1
      } else {
        sharedTotal += 1
        if (isOn) sharedUnlocked += 1
      }
    }
    return {
      sharedTotal,
      sharedUnlocked,
      set1Total,
      set2Total,
      set1Unlocked,
      set2Unlocked,
      hasWeaponSets: set1Total > 0 || set2Total > 0,
    }
  }, [nodes, level])

  const applyCustomBg = useCallback(
    async (dataUrl: string, message: string) => {
      if (window.poe2Desktop?.saveCustomImage) {
        const savedPath = await window.poe2Desktop.saveCustomImage(build.id, dataUrl)
        if (savedPath) {
          setStoredCustomBg(savedPath)
          setResolvedCustomBg(dataUrl)
          setBgNotice({ type: 'ok', text: `${message}（已安全備份至 userData 本機資料夾）` })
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
            await applyCustomBg(compressed, '已貼上新底圖！所有發光連線均保留，可開啟「座標校準」拖曳微調對齊。')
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
    const wx = Math.max(10, Math.min(VIEW_W - 10, (vx - pan.x) / zoom))
    const wy = Math.max(10, Math.min(VIEW_H - 10, (vy - pan.y) / zoom))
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

  const resetView = () => {
    setZoom(tree.config.initialZoom)
    setPan(tree.config.initialPan)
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
      text: tree.config.defaultImage ? '已還原內建高清底圖。' : '已切換回內建暗黑奇幻 SVG 星盤。',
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
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handleSvgPointerMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (nodeDragRef.current.nodeId && nodeDragRef.current.pointerId === e.pointerId) {
      if (!nodeDragRef.current.moved) {
        const dist = Math.hypot(e.clientX - nodeDragRef.current.startX, e.clientY - nodeDragRef.current.startY)
        if (dist <= 4) return
        nodeDragRef.current.moved = true
        if (editMode) pushUndo()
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
        mutateTreeNodes((list) => list.map((n) => (n.id === nid ? { ...n, x: pt.x, y: pt.y } : n)), false)
      } else {
        setCoordOverrides((prev) => ({ ...prev, [nid]: pt }))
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
    if (Math.abs(dxScreen) > 4 || Math.abs(dyScreen) > 4) d.moved = true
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

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (panDragRef.current.moved) return
    if (!editMode || canvasTool !== 'add') return
    const pt = clientToWorld(e.clientX, e.clientY)
    if (!pt) return
    const newId = `n-${uid()}`
    const prevSel = selectedId && nodeMap.has(selectedId) ? selectedId : null
    const nextWs: WeaponSetId = weaponFilter === 'set1' ? 'set1' : weaponFilter === 'set2' ? 'set2' : 'shared'
    const newNode: PassiveTreeNode = {
      id: newId,
      name: '新天賦節點',
      en: 'Custom Node',
      x: pt.x,
      y: pt.y,
      kind: 'notable',
      accent: nextWs === 'set1' ? 'fire' : nextWs === 'set2' ? 'gas' : 'gold',
      unlockLevel: level,
      stepOrder: nodes.length,
      stageId: tree.stages[0]?.id ?? 'ps-1',
      connections: autoConnectNew && prevSel ? [prevSel] : [],
      effect: '點擊下方編輯此節點的效果說明。',
      reason: '自訂規劃節點。',
      labelPos: 'right',
      weaponSet: nextWs,
      allocated: true,
    }
    mutateTreeNodes((list) => {
      const updated =
        autoConnectNew && prevSel
          ? list.map((n) => (n.id === prevSel ? { ...n, connections: [...new Set([...n.connections, newId])] } : n))
          : list
      return [...updated, newNode]
    })
    setSelectedId(newId)
  }

  const handleNodePointerDown = (e: ReactPointerEvent<SVGGElement>, node: PassiveTreeNode) => {
    const canDrag = calibrating || (editMode && canvasTool === 'select')
    if (!canDrag) return
    if (e.button !== 0 && e.pointerType === 'mouse') return
    e.stopPropagation()
    nodeDragRef.current = { nodeId: node.id, pointerId: e.pointerId, startX: e.clientX, startY: e.clientY, moved: false }
  }

  const handleNodeClick = (node: PassiveTreeNode) => {
    if (panDragRef.current.moved || nodeDragRef.current.moved) {
      nodeDragRef.current.moved = false
      return
    }
    if (editMode && canvasTool === 'connect') {
      if (!connectSourceId) {
        setConnectSourceId(node.id)
        setSelectedId(node.id)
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
      mutateTreeNodes((list) =>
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
      setSelectedId(bId)
      return
    }
    setSelectedId((cur) => (cur === node.id ? null : node.id))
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

  return (
    <div className="space-y-3">
      <div
        className={cx(
          'tree-canvas-frame overflow-hidden rounded-xl border transition',
          calibrating ? 'border-fire/70 ring-1 ring-fire/40' : 'border-gold/35',
        )}
      >
        {/* 頂部精簡狀態＋縮放列（校準／換底圖移至進階抽屜） */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-panel/95 px-2.5 py-1.5 text-[11px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-mute">
              <Crosshair className="h-3.5 w-3.5 text-gold" />
              <strong className="font-mono text-gold">
                {unlockedCount}/{totalInteractiveNodes}
              </strong>
            </span>
            <span className="font-mono text-[#fbbf24]">共用 {weaponSetCounts.sharedUnlocked}</span>
            {(weaponSetCounts.hasWeaponSets || editMode) && (
              <>
                <span className="font-mono text-[#f87171]">Set I {weaponSetCounts.set1Unlocked}/{weaponSetCounts.set1Total}</span>
                <span className="font-mono text-[#4ade80]">Set II {weaponSetCounts.set2Unlocked}/{weaponSetCounts.set2Total}</span>
              </>
            )}
            {nextWindowIds.size > 0 && (
              <span className="inline-flex items-center gap-1 text-ice">
                <span className="poe-breathe h-1.5 w-1.5 rounded-full bg-ice" />+{nextWindowIds.size}
              </span>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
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
              onClick={resetView}
              title="重置視角"
              className="ml-0.5 inline-flex h-6 items-center gap-1 rounded border border-line bg-ink px-1.5 text-[10px] text-mute hover:border-gold/50 hover:text-gold"
            >
              <Maximize2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        {/* 編輯模式畫布工具列（點選 / 新增節點 / 連線斷線 / 撤銷 / 換底圖） */}
        {editMode && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gas/40 bg-gas/10 px-2.5 py-1.5 text-[11px]">
            <div className="flex flex-wrap items-center gap-1">
              {(
                [
                  { id: 'select', label: '點選／拖曳', icon: MousePointer2 },
                  { id: 'add', label: '新增節點', icon: PlusCircle },
                  { id: 'connect', label: '連線／斷線', icon: Link2 },
                ] as const
              ).map((tool) => {
                const Icon = tool.icon
                const active = canvasTool === tool.id
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => {
                      setCanvasTool(tool.id)
                      setConnectSourceId(null)
                    }}
                    className={cx(
                      'inline-flex items-center gap-1 rounded-md border px-2 py-1 font-bold transition',
                      active ? 'border-gas bg-gas text-ink' : 'border-line bg-ink text-mute hover:text-bone',
                    )}
                  >
                    <Icon className="h-3 w-3" />
                    <span>{tool.label}</span>
                  </button>
                )
              })}
              {canvasTool === 'add' && (
                <label className="ml-1 inline-flex cursor-pointer items-center gap-1 text-[10px] text-bone/85">
                  <input
                    type="checkbox"
                    checked={autoConnectNew}
                    onChange={(e) => setAutoConnectNew(e.target.checked)}
                    className="accent-gas"
                  />
                  自動接續前點
                </label>
              )}
              {canvasTool === 'connect' && (
                <span className="ml-1 text-[10px] text-ice">
                  {connectSourceId ? `已選起點「${nodeMap.get(connectSourceId)?.name}」，點第二顆切換連線` : '依序點兩顆節點建立／斷開連線'}
                </span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                disabled={undoStack.length === 0}
                onClick={handleUndo}
                title="撤銷上一步"
                className="inline-flex items-center gap-1 rounded border border-line bg-ink px-2 py-1 text-[10px] font-bold text-mute hover:border-gold/50 hover:text-gold disabled:opacity-35"
              >
                <Undo2 className="h-3 w-3" />
                撤銷 ({undoStack.length})
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1 rounded border border-gold/45 bg-gold/12 px-2 py-1 text-[10px] font-bold text-gold hover:bg-gold hover:text-ink"
              >
                <Upload className="h-3 w-3" />
                換底圖
              </button>
            </div>
          </div>
        )}

        {editorRuleMsg && (
          <div className="border-b border-fire/40 bg-fire/12 px-3 py-1.5 text-[11px] font-semibold text-fire">
            {editorRuleMsg}
          </div>
        )}

        {/* 校準與換底圖進階列（預設收合，點右上「⚙️ 校準／書籤」才展開） */}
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
                  calibrating
                    ? 'border-fire bg-fire text-ink'
                    : 'border-fire/50 bg-ink text-fire hover:bg-fire/15',
                )}
              >
                <Move className="h-3 w-3" />
                {calibrating ? `拖曳校準中（${modifiedCount}）` : '開啟節點拖曳校準'}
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
              {modifiedCount > 0 && (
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

        {/* 畫布區域 */}
        <div
          ref={containerRef}
          className="relative aspect-[4/3] w-full max-h-[600px] touch-none select-none overflow-hidden bg-[#07090d]"
        >
          {draggingNode && (
            <div className="pointer-events-none absolute left-3 top-3 z-20 rounded-md border border-fire/70 bg-ink/90 px-2.5 py-1 font-mono text-xs text-fire shadow-lg">
              {draggingNode.name} · x: {draggingNode.x}, y: {draggingNode.y}
            </div>
          )}

          {activeBg && (
            <div className="absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1.5 rounded-md border border-line/80 bg-ink/82 px-2 py-1 text-[10px] text-mute backdrop-blur-sm">
              <ImagePlus className="h-3 w-3 text-gold" />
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
              editMode && canvasTool === 'add'
                ? 'cursor-crosshair'
                : draggingNodeId
                  ? 'cursor-grabbing'
                  : 'cursor-grab active:cursor-grabbing',
            )}
            onPointerDown={handleSvgPointerDown}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onPointerCancel={handleSvgPointerUp}
            onClick={handleSvgClick}
            role="img"
            aria-label={`${build.title} 互動天賦樹`}
          >
            <defs>
              <radialGradient id="poe-astro-fallback" cx="45%" cy="45%" r="70%">
                <stop offset="0%" stopColor="#191c28" />
                <stop offset="60%" stopColor="#0c0f16" />
                <stop offset="100%" stopColor="#06070a" />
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
                <feGaussianBlur stdDeviation="2.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect width={VIEW_W} height={VIEW_H} fill={activeBg ? '#07090d' : 'url(#poe-astro-fallback)'} />

            <g transform={`translate(${pan.x} ${pan.y}) scale(${zoom})`}>
              {/* 第一層：專屬高清底圖 OR 自動降級暗黑奇幻 SVG 星盤底圖 */}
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
                {tree.zones.map((z) => {
                  const hex = build.theme[z.accent]
                  return (
                    <g key={z.id} transform={`translate(${z.x}, ${z.y})`}>
                      <rect
                        x="-92"
                        y="-15"
                        width="184"
                        height={z.sub ? 30 : 21}
                        rx="6"
                        fill="#080a0f"
                        fillOpacity="0.72"
                        stroke={hex}
                        strokeOpacity="0.32"
                        strokeWidth="1"
                      />
                      <text textAnchor="middle" y="-1" fill={hex} fontSize="11.5" fontWeight="700">
                        {z.label}
                      </text>
                      {z.sub && (
                        <text
                          textAnchor="middle"
                          y="10.5"
                          fill="#808a9e"
                          fontSize="8.4"
                          letterSpacing="1.1"
                          fontFamily="Cinzel, serif"
                        >
                          {z.sub.toUpperCase()}
                        </text>
                      )}
                    </g>
                  )
                })}
              </g>

              {/* 第二層：透明 SVG 發光連線（支援 Weapon Set I 紅線／Set II 綠線／共用金線） */}
              <g>
                {edges.map(({ key, a, b }) => {
                  const aOn = a.allocated !== false && a.unlockLevel <= level
                  const bOn = b.allocated !== false && b.unlockLevel <= level
                  const bothOn = aOn && bOn
                  const edgeWs = getEdgeWeaponSet(a, b)
                  const dimmedByWs =
                    (weaponFilter === 'set1' && edgeWs === 'set2') ||
                    (weaponFilter === 'set2' && edgeWs === 'set1')
                  const wsStyle = WEAPON_SET_COLORS[edgeWs]
                  const isNextEdge =
                    !bothOn &&
                    ((aOn && nextWindowIds.has(b.id)) ||
                      (bOn && nextWindowIds.has(a.id)) ||
                      (nextWindowIds.has(a.id) && nextWindowIds.has(b.id)))

                  if (bothOn) {
                    return (
                      <g key={key} opacity={dimmedByWs ? 0.14 : 1}>
                        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={wsStyle.glow} strokeWidth="4.6" strokeLinecap="round" opacity="0.22" />
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={wsStyle.stroke}
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          filter={dimmedByWs ? undefined : 'url(#poe-glow)'}
                        />
                      </g>
                    )
                  }
                  if (isNextEdge) {
                    return (
                      <g key={key} className={dimmedByWs ? undefined : 'poe-breathe-line'} opacity={dimmedByWs ? 0.14 : 1}>
                        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={edgeWs === 'shared' ? build.theme.ice : wsStyle.stroke} strokeWidth="3.6" strokeLinecap="round" opacity="0.2" />
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={edgeWs === 'shared' ? build.theme.ice : wsStyle.stroke}
                          strokeWidth="1.8"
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
                      strokeWidth="1.2"
                      strokeDasharray="3.5 4"
                      strokeLinecap="round"
                      opacity={dimmedByWs ? 0.1 : edgeWs === 'shared' ? 0.34 : 0.42}
                    />
                  )
                })}
              </g>

              {/* 第三層：發光節點 */}
              <g>
                {nodes.map((n) => {
                  const unlocked = n.allocated !== false && n.unlockLevel <= level
                  const isNext = n.allocated !== false && nextWindowIds.has(n.id)
                  const isSelected = selectedId === n.id || connectSourceId === n.id
                  const isHovered = hoveredId === n.id
                  const isDragging = draggingNodeId === n.id
                  const nodeWs = getNodeWeaponSet(n)
                  const dimmedByWs =
                    (weaponFilter === 'set1' && nodeWs === 'set2') ||
                    (weaponFilter === 'set2' && nodeWs === 'set1')
                  const wsColor = WEAPON_SET_COLORS[nodeWs].stroke
                  const searchHit =
                    searchActive && matches(`${n.name} ${n.en ?? ''} ${n.effect} ${n.reason} ${n.ascNote ?? ''}`)

                  const accentHex = nodeWs !== 'shared' ? wsColor : build.theme[n.accent]
                  const fillHex =
                    n.kind === 'attr' && n.attrType ? ATTR_COLORS[n.attrType] : unlocked ? wsColor : accentHex

                  return (
                    <g
                      key={n.id}
                      transform={`translate(${n.x}, ${n.y})`}
                      opacity={dimmedByWs ? 0.16 : 1}
                      className={calibrating ? 'cursor-move' : 'cursor-pointer'}
                      onPointerDown={(e) => handleNodePointerDown(e, n)}
                      onClick={(e) => {
                        e.stopPropagation()
                        handleNodeClick(n)
                      }}
                      onPointerEnter={() => setHoveredId(n.id)}
                      onPointerLeave={() => setHoveredId((cur) => (cur === n.id ? null : cur))}
                    >
                      <title>{`${n.name}${n.en ? ` (${n.en})` : ''} · Lv.${n.unlockLevel}${nodeWs !== 'shared' ? ` · ${WEAPON_SET_COLORS[nodeWs].badge}` : ''}`}</title>
                      <circle r={n.kind === 'start' ? 16 : n.kind === 'keystone' ? 13 : n.kind === 'notable' || n.kind === 'jewel' ? 11.5 : 7.5} fill="transparent" />

                      {(calibrating || (editMode && canvasTool === 'select')) && (isHovered || isDragging) && (
                        <circle
                          r={n.kind === 'start' ? 19 : n.kind === 'keystone' ? 15.5 : n.kind === 'notable' || n.kind === 'jewel' ? 14 : 9}
                          fill="none"
                          stroke="#fb923c"
                          strokeWidth="1.5"
                          strokeDasharray="3 2.5"
                        />
                      )}

                      {isNext && (
                        <circle
                          r={n.kind === 'keystone' ? 14.5 : n.kind === 'notable' ? 12.2 : n.kind === 'jewel' ? 12.2 : 6.6}
                          fill="none"
                          stroke={build.theme.ice}
                          strokeWidth={n.kind === 'notable' || n.kind === 'keystone' ? 1.8 : 1.3}
                          className="poe-breathe"
                          filter="url(#poe-glow-next)"
                        />
                      )}

                      {(isSelected || searchHit) && (
                        <circle
                          r={n.kind === 'start' ? 18.5 : n.kind === 'keystone' ? 15.5 : n.kind === 'notable' || n.kind === 'jewel' ? 13 : 7.2}
                          fill="none"
                          stroke={connectSourceId === n.id ? '#38bdf8' : searchHit ? '#facc15' : '#fbbf24'}
                          strokeWidth="1.8"
                          strokeDasharray={searchHit ? undefined : '3.5 2.5'}
                          filter="url(#poe-glow)"
                        />
                      )}

                      {n.kind === 'keystone' && (
                        <g filter={unlocked ? 'url(#poe-glow)' : undefined}>
                          {unlocked && <circle r="13.5" fill="#fbbf24" opacity="0.22" />}
                          <polygon
                            points="0,-11.5 9.5,-6 9.5,6 0,11.5 -9.5,6 -9.5,-6"
                            fill={unlocked ? '#21150c' : '#0b0e14'}
                            fillOpacity="0.94"
                            stroke={unlocked ? '#fbbf24' : isNext ? build.theme.ice : '#94a3b8'}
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
                        <g filter="url(#poe-glow)">
                          <circle r="14.5" fill="#17130d" fillOpacity="0.92" stroke={goldHex} strokeWidth="2.4" />
                          <circle r="9" fill={goldHex} fillOpacity="0.24" stroke="#fef3c7" strokeWidth="1" />
                          <circle r="3" fill={build.theme.gas} />
                        </g>
                      )}

                      {n.kind === 'notable' && (
                        <g filter={unlocked && !dimmedByWs ? 'url(#poe-glow)' : undefined}>
                          {unlocked && <circle r="11.4" fill={wsColor} opacity="0.22" />}
                          <circle
                            r="9"
                            fill={unlocked ? '#1a160c' : isNext ? '#0d1b28' : '#0b0e14'}
                            fillOpacity={unlocked ? 0.94 : 0.82}
                            stroke={unlocked ? wsColor : isNext ? build.theme.ice : nodeWs !== 'shared' ? wsColor : '#64748b'}
                            strokeOpacity={unlocked || isNext ? 1 : 0.6}
                            strokeWidth={isSelected || isHovered ? 2.4 : 1.8}
                          />
                          <circle
                            r="6.2"
                            fill={unlocked ? accentHex : isNext ? build.theme.ice : '#1e2430'}
                            fillOpacity={unlocked ? 0.3 : isNext ? 0.18 : 0.45}
                          />
                          <g transform="scale(0.68)">
                            <NotableIcon glyph={n.glyph} color={unlocked ? '#fef3c7' : isNext ? '#bae6fd' : '#8592a6'} />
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
                            stroke={unlocked ? '#fbbf24' : isNext ? build.theme.ice : '#64748b'}
                            strokeOpacity={unlocked || isNext ? 1 : 0.6}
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
                            fillOpacity={unlocked ? 0.95 : 0.78}
                            stroke={unlocked ? wsColor : isNext ? build.theme.ice : nodeWs !== 'shared' ? wsColor : '#64748b'}
                            strokeOpacity={unlocked || isNext ? 0.98 : 0.5}
                            strokeWidth={isSelected || isHovered ? 2 : 1.4}
                          />
                          <circle
                            r={n.kind === 'attr' ? 2.1 : 1.7}
                            fill={unlocked ? fillHex : isNext ? '#7dd3fc' : '#64748b'}
                            opacity={unlocked || isNext ? 1 : 0.55}
                          />
                        </g>
                      )}
                    </g>
                  )
                })}
              </g>

              {/* 第四層：最上層標籤與懸浮提示（永遠不被節點圓圈遮擋） */}
              <g pointerEvents="none">
                {nodes.map((n) => {
                  const unlocked = n.allocated !== false && n.unlockLevel <= level
                  const isNext = n.allocated !== false && nextWindowIds.has(n.id)
                  const isSelected = selectedId === n.id || connectSourceId === n.id
                  const isHovered = hoveredId === n.id
                  const isDragging = draggingNodeId === n.id
                  const nodeWs = getNodeWeaponSet(n)
                  const dimmedByWs =
                    (weaponFilter === 'set1' && nodeWs === 'set2') ||
                    (weaponFilter === 'set2' && nodeWs === 'set1')

                  if (n.kind === 'start' || n.kind === 'notable' || n.kind === 'keystone' || n.kind === 'jewel') {
                    return (
                      <g key={`lbl-${n.id}`} transform={`translate(${n.x}, ${n.y})`} opacity={dimmedByWs ? 0.16 : 1}>
                        <NodeLabel node={n} unlocked={unlocked} isNext={isNext} nextColor={build.theme.ice} lang={lang} />
                      </g>
                    )
                  }

                  if ((isHovered || isSelected) && !isDragging) {
                    const tipText =
                      lang === 'en'
                        ? `${n.en ?? n.name} · Lv.${n.unlockLevel}`
                        : lang === 'zh'
                          ? `${n.name} · Lv.${n.unlockLevel}`
                          : `${n.name}${n.en && n.en !== n.name ? ` (${n.en})` : ''} · Lv.${n.unlockLevel}`
                    const boxW = Math.max(108, Math.min(260, tipText.length * 6.8 + 18))
                    return (
                      <g key={`tip-${n.id}`} transform={`translate(${n.x}, ${n.y - 14})`}>
                        <rect
                          x={-boxW / 2}
                          y="-11"
                          width={boxW}
                          height="16"
                          rx="4"
                          fill="#080a0f"
                          fillOpacity="0.95"
                          stroke={unlocked ? '#fbbf24' : isNext ? build.theme.ice : '#475569'}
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
            {weaponSetCounts.hasWeaponSets && (
              <>
                <span className="inline-flex items-center gap-1 text-[#f87171]">
                  <span className="h-0.5 w-3 bg-[#f87171]" />
                  Set I
                </span>
                <span className="inline-flex items-center gap-1 text-[#4ade80]">
                  <span className="h-0.5 w-3 bg-[#4ade80]" />
                  Set II
                </span>
              </>
            )}
            <span className="inline-flex items-center gap-1 text-ice">
              <span className="h-0.5 w-3 border-t border-dashed border-ice" />
              +1～10 級
            </span>
          </div>
          <span className="hidden items-center gap-1 text-dim sm:inline-flex">
            <ClipboardPaste className="h-3 w-3 text-gold" />
            可直接 <code className="text-gold">Ctrl+V</code> 換底圖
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
                <Badge accent={selectedNode.unlockLevel <= level ? 'gas' : nextWindowIds.has(selectedNode.id) ? 'ice' : 'gold'}>
                  {selectedNode.unlockLevel <= level
                    ? `已點亮 · Lv.${selectedNode.unlockLevel}`
                    : nextWindowIds.has(selectedNode.id)
                      ? `下一階段（+1～10級）· Lv.${selectedNode.unlockLevel}`
                      : `預計 Lv.${selectedNode.unlockLevel} 點出`}
                </Badge>
                {selectedNode.stepOrder > 0 && (
                  <span className="rounded bg-ink px-1.5 py-0.5 text-[11px] text-mute">第 {selectedNode.stepOrder} 點</span>
                )}
                {selectedStage && (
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
          {selectedNode.unlockLevel > level && (
            <div className="mt-2.5 flex justify-end">
              <button
                type="button"
                onClick={() => onJumpLevel(selectedNode.unlockLevel)}
                className="inline-flex items-center gap-1.5 rounded-md border border-gold/50 bg-gold/15 px-2.5 py-1 text-xs font-semibold text-gold hover:bg-gold hover:text-ink"
              >
                <Sparkles className="h-3.5 w-3.5" />
                將滑桿跳至 Lv.{selectedNode.unlockLevel} 預覽
              </button>
            </div>
          )}

          {/* 編輯模式：精簡節點屬性編輯面板 */}
          {editMode && (
            <div className="mt-3 space-y-2 border-t border-dashed border-gas/40 pt-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-bold text-gas">編輯節點屬性</span>
                <div className="flex items-center gap-1.5">
                  {selectedNode.kind !== 'start' && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          mutateTreeNodes((list) =>
                            list.map((n) =>
                              n.id === selectedNode.id ? { ...n, allocated: n.allocated === false ? true : false } : n,
                            ),
                          )
                        }
                        className={cx(
                          'rounded border px-2 py-0.5 text-[11px] font-bold',
                          selectedNode.allocated === false
                            ? 'border-line bg-ink text-mute'
                            : 'border-gold/60 bg-gold/15 text-gold',
                        )}
                      >
                        {selectedNode.allocated === false ? '未啟用（點此啟用）' : '已啟用（點此取消）'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const delId = selectedNode.id
                          mutateTreeNodes((list) =>
                            list
                              .filter((n) => n.id !== delId)
                              .map((n) => ({ ...n, connections: n.connections.filter((c) => c !== delId) })),
                          )
                          setSelectedId(null)
                        }}
                        className="inline-flex items-center gap-1 rounded border border-fire/50 bg-fire/10 px-2 py-0.5 text-[11px] font-bold text-fire hover:bg-fire hover:text-ink"
                      >
                        <Trash2 className="h-3 w-3" />
                        刪除節點
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="grid gap-1.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={selectedNode.name}
                  onChange={(e) =>
                    mutateTreeNodes(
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
                    mutateTreeNodes(
                      (list) => list.map((n) => (n.id === selectedNode.id ? { ...n, en: e.target.value } : n)),
                      false,
                    )
                  }
                  placeholder="English Name"
                  className="h-7 rounded border border-line bg-ink px-2 text-xs text-bone focus:border-gold/60 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                <select
                  value={selectedNode.kind}
                  disabled={selectedNode.kind === 'start'}
                  onChange={(e) => {
                    const nextKind = e.target.value as PassiveNodeKind
                    const forceShared = nextKind === 'keystone' || nextKind === 'jewel'
                    if (forceShared && selectedNode.weaponSet && selectedNode.weaponSet !== 'shared') {
                      showRuleHint('基石天賦與珠寶插槽依 PoE2 規則固定為共用天賦，已自動重設為「共用」。')
                    }
                    mutateTreeNodes((list) =>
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
                      showRuleHint('基石天賦、珠寶插槽與起點不可設為武器組專屬點數（PoE2 規則限制）。')
                      return
                    }
                    mutateTreeNodes((list) =>
                      list.map((n) => (n.id === selectedNode.id ? { ...n, weaponSet: nextWs } : n)),
                    )
                  }}
                  className="h-7 rounded border border-line bg-ink px-1.5 text-[11px] text-bone focus:outline-none"
                >
                  <option value="shared">共用（金線）</option>
                  <option value="set1">Set I（紅線）</option>
                  <option value="set2">Set II（綠線）</option>
                </select>

                <label className="flex items-center gap-1 rounded border border-line bg-ink px-2 text-[11px] text-mute">
                  <span>Lv.</span>
                  <input
                    type="number"
                    min={1}
                    max={85}
                    value={selectedNode.unlockLevel}
                    onChange={(e) => {
                      const lv = Math.max(1, Math.min(85, Number(e.target.value) || 1))
                      mutateTreeNodes(
                        (list) => list.map((n) => (n.id === selectedNode.id ? { ...n, unlockLevel: lv } : n)),
                        false,
                      )
                    }}
                    className="w-full bg-transparent font-mono text-bone focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid gap-1.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={selectedNode.effect}
                  onChange={(e) =>
                    mutateTreeNodes(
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
                    mutateTreeNodes(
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
          點擊天賦樹上任一發光節點查看詳情；點右上「座標校準」可拖曳對齊自訂底圖。
        </p>
      )}
    </div>
  )
}

/** 無專屬靜態底圖時的暗黑奇幻風 SVG 星盤降級底圖 */
function AstrolabeFallback({ width, height, accentHex }: { width: number; height: number; accentHex: string }) {
  const cx = width * 0.5
  const cy = height * 0.5
  return (
    <g pointerEvents="none" opacity="0.28">
      {[120, 220, 320, 420].map((r, i) => (
        <circle
          key={r}
          cx={cx}
          cy={cy}
          r={r}
          fill="none"
          stroke={accentHex}
          strokeWidth={i % 2 === 0 ? 1.1 : 0.7}
          strokeDasharray={i % 2 === 1 ? '4 8' : undefined}
        />
      ))}
      {Array.from({ length: 12 }, (_, i) => {
        const rad = (i * 30 * Math.PI) / 180
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(rad) * 480}
            y2={cy + Math.sin(rad) * 480}
            stroke={accentHex}
            strokeWidth="0.6"
            strokeDasharray="3 10"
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
}: {
  node: PassiveTreeNode
  unlocked: boolean
  isNext: boolean
  nextColor: string
  lang: TreeLangMode
}) {
  const pos = node.labelPos ?? 'bottom'
  let dx = 0
  let dy = 18
  let anchor: 'middle' | 'start' | 'end' = 'middle'

  if (pos === 'top') dy = node.kind === 'start' ? -24 : -18
  else if (pos === 'right') {
    dx = 13.5
    dy = -1
    anchor = 'start'
  } else if (pos === 'left') {
    dx = -13.5
    dy = -1
    anchor = 'end'
  } else if (node.kind === 'start') dy = 24

  const lvBadge = node.kind === 'start' ? 'Lv.1' : `Lv.${node.unlockLevel}`
  const primaryFill = unlocked ? '#fef3c7' : isNext ? '#bae6fd' : '#94a3b8'
  const subFill = unlocked ? '#fbbf24' : isNext ? nextColor : '#64748b'
  const op = unlocked || isNext ? 1 : 0.72
  const primaryText = lang === 'en' ? (node.en ?? node.name) : node.name
  const showEnSecondLine = lang === 'both' && Boolean(node.en && node.en !== node.name)

  return (
    <g transform={`translate(${dx}, ${dy})`} pointerEvents="none">
      <text
        textAnchor={anchor}
        y="0"
        fill={primaryFill}
        fontSize={node.kind === 'start' ? '10.5' : '9.2'}
        fontWeight="700"
        opacity={op}
        style={{ paintOrder: 'stroke', stroke: '#07090d', strokeWidth: 3.4, strokeLinejoin: 'round' }}
      >
        {primaryText}
        {showEnSecondLine && (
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
          fontSize="7.6"
          fontWeight="600"
          opacity={op}
          style={{ paintOrder: 'stroke', stroke: '#07090d', strokeWidth: 3, strokeLinejoin: 'round' }}
        >
          {node.en}
        </text>
      ) : (
        <text
          textAnchor={anchor}
          y="10"
          fill={subFill}
          fontSize="8.2"
          fontWeight="700"
          opacity={op}
          style={{ paintOrder: 'stroke', stroke: '#07090d', strokeWidth: 3, strokeLinejoin: 'round' }}
        >
          {lvBadge}
          {node.ascNote ? ` · ${node.ascNote}` : ''}
        </text>
      )}
    </g>
  )
}
