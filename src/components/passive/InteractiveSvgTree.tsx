import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { ChangeEvent, PointerEvent as ReactPointerEvent } from 'react'
import {
  Check,
  ClipboardPaste,
  Copy,
  Crosshair,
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
import { useSearch } from '../../context/SearchContext'
import type { AttrNodeType, NotableGlyph, PassiveNodeKind, PassiveTreeNode, WeaponSetId } from '../../types/build'
import { Badge } from '../ui/Card'
import { ConfirmButton } from '../ui/ConfirmButton'
import { HL, Rich } from '../ui/Highlight'
import { copyText } from '../../lib/browser'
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
  jewel: '珠寶插槽',
  attr: '屬性節點',
  small: '過路小點',
}

type WeaponSetFilter = 'all' | 'set1' | 'set2'

const WEAPON_SET_COLORS: Record<WeaponSetId, { stroke: string; glow: string; label: string; badge: string }> = {
  shared: { stroke: '#fbbf24', glow: '#fbbf24', label: '共用天賦（金線）', badge: '共用' },
  set1: { stroke: '#f87171', glow: '#ef4444', label: 'Weapon Set I（紅線）', badge: 'Set I' },
  set2: { stroke: '#4ade80', glow: '#22c55e', label: 'Weapon Set II（綠線）', badge: 'Set II' },
}

function getNodeWeaponSet(n: PassiveTreeNode): WeaponSetId {
  if (n.kind === 'start' || n.kind === 'jewel') return 'shared'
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

export function InteractiveSvgTree({ level, onJumpLevel }: Props) {
  const { build } = useBuild()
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
  const [draggingNodeId, setDraggingNodeId] = useState<string | null>(null)
  const [exportOpen, setExportOpen] = useState(false)
  const [copiedJson, setCopiedJson] = useState(false)

  const [zoom, setZoom] = useState(tree.config.initialZoom)
  const [pan, setPan] = useState(tree.config.initialPan)
  const [selectedId, setSelectedId] = useState<string | null>(tree.defaultSelectedNodeId)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [weaponFilter, setWeaponFilter] = useBuildState<WeaponSetFilter>('weapon-set-filter', 'all')

  const panDragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  })
  const nodeDragRef = useRef<{ nodeId: string | null; pointerId: number; moved: boolean }>({
    nodeId: null,
    pointerId: -1,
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
    () => nodes.filter((n) => n.kind !== 'start' && n.unlockLevel <= level).length,
    [nodes, level],
  )
  const totalInteractiveNodes = Math.max(0, nodes.length - 1)
  const modifiedCount = Object.keys(coordOverrides).length

  const weaponSetCounts = useMemo(() => {
    let sharedTotal = 0
    let set1Total = 0
    let set2Total = 0
    let set1Unlocked = 0
    let set2Unlocked = 0
    for (const n of nodes) {
      if (n.kind === 'start') continue
      const ws = getNodeWeaponSet(n)
      if (ws === 'set1') {
        set1Total += 1
        if (n.unlockLevel <= level) set1Unlocked += 1
      } else if (ws === 'set2') {
        set2Total += 1
        if (n.unlockLevel <= level) set2Unlocked += 1
      } else {
        sharedTotal += 1
      }
    }
    return { sharedTotal, set1Total, set2Total, set1Unlocked, set2Unlocked, hasWeaponSets: set1Total > 0 || set2Total > 0 }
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
      const pt = clientToWorld(e.clientX, e.clientY)
      if (!pt) return
      nodeDragRef.current.moved = true
      const nid = nodeDragRef.current.nodeId
      setCoordOverrides((prev) => ({ ...prev, [nid]: pt }))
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

  const handleNodePointerDown = (e: ReactPointerEvent<SVGGElement>, node: PassiveTreeNode) => {
    if (!calibrating) return
    if (e.button !== 0 && e.pointerType === 'mouse') return
    e.stopPropagation()
    nodeDragRef.current = { nodeId: node.id, pointerId: e.pointerId, moved: false }
    setDraggingNodeId(node.id)
    setSelectedId(node.id)
    svgRef.current?.setPointerCapture(e.pointerId)
  }

  const handleNodeClick = (node: PassiveTreeNode) => {
    if (panDragRef.current.moved || nodeDragRef.current.moved) {
      nodeDragRef.current.moved = false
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
          'overflow-hidden rounded-xl border bg-[#07090d] shadow-[0_0_32px_rgba(0,0,0,0.55)] transition',
          calibrating ? 'border-fire/70 ring-1 ring-fire/40' : 'border-gold/35',
        )}
      >
        {/* 頂部功能工具列 */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-panel/95 px-3 py-2 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-mute">
              <Crosshair className="h-3.5 w-3.5 text-gold" />
              <strong className="text-gold">
                {unlockedCount}/{totalInteractiveNodes}
              </strong>
            </span>
            {nextWindowIds.size > 0 && (
              <span className="inline-flex items-center gap-1 text-ice">
                <span className="poe-breathe h-2 w-2 rounded-full bg-ice" />+{nextWindowIds.size} 預覽
              </span>
            )}
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="上傳自訂天賦樹截圖（或按 Win+Shift+S 後直接 Ctrl+V 貼上，桌面版會自動備份到 userData）"
              className="inline-flex h-7 items-center gap-1 rounded border border-gold/45 bg-gold/10 px-2 text-[11px] font-semibold text-gold transition hover:bg-gold hover:text-ink"
            >
              <Upload className="h-3 w-3" />
              更換底圖
            </button>
            {isUsingCustomBg && (
              <button
                type="button"
                onClick={handleRestoreDefaultBg}
                className="inline-flex h-7 items-center gap-1 rounded border border-line bg-ink px-2 text-[11px] text-mute hover:border-gold/50 hover:text-gold"
              >
                <RotateCcw className="h-3 w-3" />
                還原預設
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
              aria-pressed={calibrating}
              className={cx(
                'inline-flex h-7 items-center gap-1 rounded border px-2 text-[11px] font-bold transition',
                calibrating
                  ? 'border-fire bg-fire text-ink shadow-[0_0_12px_rgba(251,146,60,0.45)]'
                  : 'border-line bg-ink text-mute hover:border-fire/60 hover:text-fire',
              )}
            >
              <Move className="h-3 w-3" />
              {calibrating ? '校準模式：開' : '座標校準'}
            </button>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => zoomBy(1 / 1.2)}
                aria-label="縮小天賦樹"
                className="grid h-7 w-7 place-items-center rounded border border-line bg-ink text-mute hover:border-gold/50 hover:text-gold"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-10 text-center font-mono text-[11px] text-mute">{Math.round(zoom * 100)}%</span>
              <button
                type="button"
                onClick={() => zoomBy(1.2)}
                aria-label="放大天賦樹"
                className="grid h-7 w-7 place-items-center rounded border border-line bg-ink text-mute hover:border-gold/50 hover:text-gold"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={resetView}
                className="ml-0.5 inline-flex h-7 items-center gap-1 rounded border border-line bg-ink px-2 text-[11px] text-mute hover:border-gold/50 hover:text-gold"
              >
                <Maximize2 className="h-3 w-3" />
                <span className="hidden sm:inline">重置視角</span>
              </button>
            </div>
          </div>
        </div>

        {/* 雙武器組天賦切換與武器專精點數列 */}
        {weaponSetCounts.hasWeaponSets && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-ink/85 px-3 py-2 text-[11px]">
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="雙武器組天賦濾鏡">
              <span className="mr-1 text-dim">武器組濾鏡：</span>
              {(
                [
                  { id: 'all', label: '全部顯示', activeCls: 'border-gold bg-gold text-ink' },
                  { id: 'set1', label: '共用＋Set I（紅）', activeCls: 'border-[#f87171] bg-[#f87171] text-ink' },
                  { id: 'set2', label: '共用＋Set II（綠）', activeCls: 'border-[#4ade80] bg-[#4ade80] text-ink' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setWeaponFilter(opt.id)}
                  className={cx(
                    'rounded border px-2 py-0.5 font-semibold transition',
                    weaponFilter === opt.id
                      ? opt.activeCls
                      : 'border-line bg-panel text-mute hover:border-gold/45 hover:text-bone',
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
              <span
                className="inline-flex items-center gap-1 rounded border border-[#f87171]/40 bg-[#f87171]/10 px-1.5 py-0.5 text-[#f87171]"
                title={tree.weaponSetInfo?.set1.focus}
              >
                Set I: <strong>{weaponSetCounts.set1Unlocked}</strong>/{weaponSetCounts.set1Total}（上限 24）
              </span>
              <span
                className="inline-flex items-center gap-1 rounded border border-[#4ade80]/40 bg-[#4ade80]/10 px-1.5 py-0.5 text-[#4ade80]"
                title={tree.weaponSetInfo?.set2.focus}
              >
                Set II: <strong>{weaponSetCounts.set2Unlocked}</strong>/{weaponSetCounts.set2Total}（上限 24）
              </span>
            </div>
          </div>
        )}

        {/* 校準模式工具列 */}
        {calibrating && (
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-fire/35 bg-fire/10 px-3 py-2 text-xs">
            <span className="text-fire">
              <strong>編輯模式</strong>：拖曳任一節點對齊底圖（自動寫入本機存檔）；已微調{' '}
              <strong className="font-mono">{modifiedCount}</strong> 點。
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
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
                  label="還原預設座標"
                  confirmText="清除此流派校準座標？"
                  confirmLabel="確定還原"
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
            className={cx('h-full w-full', draggingNodeId ? 'cursor-grabbing' : 'cursor-grab active:cursor-grabbing')}
            onPointerDown={handleSvgPointerDown}
            onPointerMove={handleSvgPointerMove}
            onPointerUp={handleSvgPointerUp}
            onPointerCancel={handleSvgPointerUp}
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
                <feGaussianBlur stdDeviation="4.2" result="blur1" />
                <feGaussianBlur stdDeviation="1.8" result="blur2" />
                <feMerge>
                  <feMergeNode in="blur1" />
                  <feMergeNode in="blur2" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
              <filter id="poe-glow-next" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="3.5" result="blur" />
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
                  const aOn = a.unlockLevel <= level
                  const bOn = b.unlockLevel <= level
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
                        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={wsStyle.glow} strokeWidth="8.5" strokeLinecap="round" opacity="0.26" />
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={wsStyle.stroke}
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          filter={dimmedByWs ? undefined : 'url(#poe-glow)'}
                        />
                      </g>
                    )
                  }
                  if (isNextEdge) {
                    return (
                      <g key={key} className={dimmedByWs ? undefined : 'poe-breathe-line'} opacity={dimmedByWs ? 0.14 : 1}>
                        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={edgeWs === 'shared' ? build.theme.ice : wsStyle.stroke} strokeWidth="6.5" strokeLinecap="round" opacity="0.24" />
                        <line
                          x1={a.x}
                          y1={a.y}
                          x2={b.x}
                          y2={b.y}
                          stroke={edgeWs === 'shared' ? build.theme.ice : wsStyle.stroke}
                          strokeWidth="2.6"
                          strokeDasharray="7 5"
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
                      strokeWidth="1.7"
                      strokeDasharray="4 5"
                      strokeLinecap="round"
                      opacity={dimmedByWs ? 0.1 : edgeWs === 'shared' ? 0.34 : 0.42}
                    />
                  )
                })}
              </g>

              {/* 第三層：發光節點 */}
              <g>
                {nodes.map((n) => {
                  const unlocked = n.unlockLevel <= level
                  const isNext = nextWindowIds.has(n.id)
                  const isSelected = selectedId === n.id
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
                      <circle r={n.kind === 'notable' || n.kind === 'start' ? 22 : 13} fill="transparent" />

                      {calibrating && (isHovered || isDragging) && (
                        <circle
                          r={n.kind === 'notable' || n.kind === 'start' ? 25 : 15}
                          fill="none"
                          stroke="#fb923c"
                          strokeWidth="1.8"
                          strokeDasharray="3 3"
                        />
                      )}

                      {isNext && (
                        <circle
                          r={n.kind === 'notable' ? 21 : n.kind === 'jewel' ? 19 : 11}
                          fill="none"
                          stroke={build.theme.ice}
                          strokeWidth={n.kind === 'notable' ? 2.4 : 1.7}
                          className="poe-breathe"
                          filter="url(#poe-glow-next)"
                        />
                      )}

                      {(isSelected || searchHit) && (
                        <circle
                          r={n.kind === 'start' ? 28 : n.kind === 'notable' ? 24 : n.kind === 'jewel' ? 21 : 13}
                          fill="none"
                          stroke={searchHit ? '#facc15' : '#fbbf24'}
                          strokeWidth="2.3"
                          strokeDasharray={searchHit ? undefined : '4 3'}
                          filter="url(#poe-glow)"
                        />
                      )}

                      {n.kind === 'start' && (
                        <g filter="url(#poe-glow)">
                          <circle r="21" fill="#17130d" fillOpacity="0.82" stroke={goldHex} strokeWidth="3" />
                          <circle r="13" fill={goldHex} fillOpacity="0.24" stroke="#fef3c7" strokeWidth="1.2" />
                          <circle r="4" fill={build.theme.gas} />
                        </g>
                      )}

                      {n.kind === 'notable' && (
                        <g filter={unlocked && !dimmedByWs ? 'url(#poe-glow)' : undefined}>
                          {unlocked && <circle r="19" fill={wsColor} opacity="0.24" />}
                          <circle
                            r="14.5"
                            fill={unlocked ? '#1a160c' : isNext ? '#0d1b28' : '#0b0e14'}
                            fillOpacity={unlocked ? 0.88 : 0.72}
                            stroke={unlocked ? wsColor : isNext ? build.theme.ice : nodeWs !== 'shared' ? wsColor : '#64748b'}
                            strokeOpacity={unlocked || isNext ? 1 : 0.55}
                            strokeWidth={isSelected || isHovered ? 3 : 2.3}
                          />
                          <circle
                            r="9.8"
                            fill={unlocked ? accentHex : isNext ? build.theme.ice : '#1e2430'}
                            fillOpacity={unlocked ? 0.3 : isNext ? 0.18 : 0.45}
                          />
                          <NotableIcon glyph={n.glyph} color={unlocked ? '#fef3c7' : isNext ? '#bae6fd' : '#8592a6'} />
                        </g>
                      )}

                      {n.kind === 'jewel' && (
                        <g filter={unlocked ? 'url(#poe-glow)' : undefined}>
                          {unlocked && (
                            <rect x="-14" y="-14" width="28" height="28" rx="2.5" transform="rotate(45)" fill="#fbbf24" opacity="0.24" />
                          )}
                          <rect
                            x="-11"
                            y="-11"
                            width="22"
                            height="22"
                            rx="2.5"
                            transform="rotate(45)"
                            fill={unlocked ? '#102232' : '#0b0e14'}
                            fillOpacity="0.86"
                            stroke={unlocked ? '#fbbf24' : isNext ? build.theme.ice : '#64748b'}
                            strokeOpacity={unlocked || isNext ? 1 : 0.55}
                            strokeWidth="2.2"
                          />
                          <rect
                            x="-5"
                            y="-5"
                            width="10"
                            height="10"
                            rx="1"
                            transform="rotate(45)"
                            fill={unlocked ? build.theme.ice : isNext ? build.theme.ice : '#475569'}
                          />
                        </g>
                      )}

                      {(n.kind === 'small' || n.kind === 'attr') && (
                        <g filter={unlocked && !dimmedByWs ? 'url(#poe-glow)' : undefined}>
                          {unlocked && <circle r="9.5" fill={wsColor} opacity="0.22" />}
                          <circle
                            r={n.kind === 'attr' ? 6.8 : 5.8}
                            fill={unlocked ? '#1a160c' : '#0b0e14'}
                            fillOpacity={unlocked ? 0.9 : 0.65}
                            stroke={unlocked ? wsColor : isNext ? build.theme.ice : nodeWs !== 'shared' ? wsColor : '#64748b'}
                            strokeOpacity={unlocked || isNext ? 0.98 : 0.45}
                            strokeWidth={isSelected || isHovered ? 2.4 : 1.7}
                          />
                          <circle
                            r={n.kind === 'attr' ? 3.2 : 2.5}
                            fill={unlocked ? fillHex : isNext ? '#7dd3fc' : '#64748b'}
                            opacity={unlocked || isNext ? 1 : 0.5}
                          />
                        </g>
                      )}

                      {(n.kind === 'start' || n.kind === 'notable' || n.kind === 'jewel') && (
                        <NodeLabel node={n} unlocked={unlocked} isNext={isNext} nextColor={build.theme.ice} />
                      )}

                      {(n.kind === 'small' || n.kind === 'attr') && (isHovered || isSelected) && !isDragging && (
                        <g transform="translate(0, -18)" pointerEvents="none">
                          <rect
                            x="-64"
                            y="-11"
                            width="128"
                            height="17"
                            rx="4"
                            fill="#080a0f"
                            fillOpacity="0.94"
                            stroke={unlocked ? '#fbbf24' : isNext ? build.theme.ice : '#475569'}
                            strokeWidth="1"
                          />
                          <text textAnchor="middle" y="0.5" fill="#f3e6c6" fontSize="9.5" fontWeight="600">
                            {n.name} · Lv.{n.unlockLevel}
                          </text>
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
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-t border-line bg-panel/95 px-3 py-2 text-[11px] text-mute">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5 text-[#fbbf24]">
              <span className="h-0.5 w-4 bg-[#fbbf24] shadow-[0_0_6px_#fbbf24]" />
              共用金線（≤ Lv.{level}）
            </span>
            {weaponSetCounts.hasWeaponSets && (
              <>
                <span className="inline-flex items-center gap-1.5 text-[#f87171]">
                  <span className="h-0.5 w-4 bg-[#f87171] shadow-[0_0_6px_#ef4444]" />
                  Weapon Set I
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#4ade80]">
                  <span className="h-0.5 w-4 bg-[#4ade80] shadow-[0_0_6px_#22c55e]" />
                  Weapon Set II
                </span>
              </>
            )}
            <span className="inline-flex items-center gap-1.5 text-ice">
              <span className="poe-breathe h-0.5 w-4 border-t-2 border-dashed border-ice" />
              下一階段（+1～10 級）
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[10px] text-dim">
            <ClipboardPaste className="h-3 w-3 text-gold" />
            支援 <code className="text-mute">Win+Shift+S</code> 後直接 <code className="text-gold">Ctrl+V</code> 換底圖
          </span>
        </div>
      </div>

      {/* 雙武器組配置說明卡 */}
      {tree.weaponSetInfo && (
        <div className="rounded-xl border border-line bg-panel/80 p-3 text-xs">
          <div className="grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setWeaponFilter((f) => (f === 'set1' ? 'all' : 'set1'))}
              className={cx(
                'rounded-lg border p-2.5 text-left transition',
                weaponFilter === 'set1'
                  ? 'border-[#f87171] bg-[#f87171]/12'
                  : 'border-[#f87171]/35 bg-ink/55 hover:border-[#f87171]/70',
              )}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="font-bold text-[#f87171]">● {tree.weaponSetInfo.set1.label}</span>
                <span className="font-mono text-[10px] text-mute">{weaponSetCounts.set1Unlocked}/{weaponSetCounts.set1Total} 點</span>
              </div>
              <p className="leading-relaxed text-bone/85">{tree.weaponSetInfo.set1.focus}</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {tree.weaponSetInfo.set1.skills.map((s) => (
                  <span key={s} className="rounded bg-[#f87171]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#fca5a5]">
                    {s}
                  </span>
                ))}
              </div>
            </button>

            <button
              type="button"
              onClick={() => setWeaponFilter((f) => (f === 'set2' ? 'all' : 'set2'))}
              className={cx(
                'rounded-lg border p-2.5 text-left transition',
                weaponFilter === 'set2'
                  ? 'border-[#4ade80] bg-[#4ade80]/12'
                  : 'border-[#4ade80]/35 bg-ink/55 hover:border-[#4ade80]/70',
              )}
            >
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="font-bold text-[#4ade80]">● {tree.weaponSetInfo.set2.label}</span>
                <span className="font-mono text-[10px] text-mute">{weaponSetCounts.set2Unlocked}/{weaponSetCounts.set2Total} 點</span>
              </div>
              <p className="leading-relaxed text-bone/85">{tree.weaponSetInfo.set2.focus}</p>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {tree.weaponSetInfo.set2.skills.map((s) => (
                  <span key={s} className="rounded bg-[#4ade80]/15 px-1.5 py-0.5 text-[10px] font-semibold text-[#86efac]">
                    {s}
                  </span>
                ))}
              </div>
            </button>
          </div>
          {tree.weaponSetInfo.maxPointsHint && (
            <p className="compact-hide mt-2 text-[11px] leading-relaxed text-dim">
              ※ {tree.weaponSetInfo.maxPointsHint}
            </p>
          )}
        </div>
      )}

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
              <h3 className="text-base font-bold text-bone">
                <HL text={selectedNode.name} />
                {selectedNode.en && (
                  <span className="ml-2 text-xs font-normal text-mute">
                    <HL text={selectedNode.en} />
                  </span>
                )}
              </h3>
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
}: {
  node: PassiveTreeNode
  unlocked: boolean
  isNext: boolean
  nextColor: string
}) {
  const pos = node.labelPos ?? 'bottom'
  let dx = 0
  let dy = 26
  let anchor: 'middle' | 'start' | 'end' = 'middle'

  if (pos === 'top') dy = -22
  else if (pos === 'right') {
    dx = 21
    dy = 1
    anchor = 'start'
  } else if (pos === 'left') {
    dx = -21
    dy = 1
    anchor = 'end'
  } else if (node.kind === 'start') dy = 34

  const lvBadge = node.kind === 'start' ? 'Lv.1' : `Lv.${node.unlockLevel}`

  return (
    <g transform={`translate(${dx}, ${dy})`} pointerEvents="none">
      <text
        textAnchor={anchor}
        y="0"
        fill={unlocked ? '#fef3c7' : isNext ? '#bae6fd' : '#94a3b8'}
        fontSize={node.kind === 'start' ? '12' : '11'}
        fontWeight="700"
        opacity={unlocked || isNext ? 1 : 0.72}
        style={{ paintOrder: 'stroke', stroke: '#07090d', strokeWidth: 4, strokeLinejoin: 'round' }}
      >
        {node.name}
      </text>
      <text
        textAnchor={anchor}
        y="12"
        fill={unlocked ? '#fbbf24' : isNext ? nextColor : '#64748b'}
        fontSize="9.5"
        fontWeight="700"
        opacity={unlocked || isNext ? 1 : 0.72}
        style={{ paintOrder: 'stroke', stroke: '#07090d', strokeWidth: 3.5, strokeLinejoin: 'round' }}
      >
        {lvBadge}
        {node.ascNote ? ` · ${node.ascNote}` : ''}
      </text>
    </g>
  )
}
