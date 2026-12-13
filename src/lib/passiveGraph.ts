/**
 * 天賦樹與昇華星盤圖論工具：
 * 1. BFS 最短路徑智慧尋路（點遠處大點自動連通整條路徑）
 * 2. 取消節點時自動檢查連通性並移除失去支撐的孤立末端
 * 3. 邊線投影吸附（Snap to Edge）與最近節點磁吸（Auto Attach）
 */

export interface GraphNodeLike {
  id: string
  x: number
  y: number
  connections: string[]
}

export function buildAdjacency<T extends GraphNodeLike>(nodes: T[]): Map<string, Set<string>> {
  const map = new Map<string, Set<string>>()
  const idSet = new Set(nodes.map((n) => n.id))
  for (const n of nodes) {
    if (!map.has(n.id)) map.set(n.id, new Set())
  }
  for (const n of nodes) {
    const aSet = map.get(n.id)!
    for (const cid of n.connections) {
      if (!idSet.has(cid) || cid === n.id) continue
      aSet.add(cid)
      map.get(cid)!.add(n.id)
    }
  }
  return map
}

/**
 * 從「目前已點亮的所有節點集合（若為空則從起點）」出發，
 * 以 BFS 找出連通至 `targetId` 的最短新增節點序列（不含已點節點，包含 targetId）。
 */
export function findShortestAllocationPath(
  adj: Map<string, Set<string>>,
  allocatedSet: Set<string>,
  startId: string,
  targetId: string,
): string[] | null {
  if (allocatedSet.has(targetId)) return []
  if (!adj.has(targetId)) return null

  const seeds = allocatedSet.size > 0 ? [...allocatedSet].filter((id) => adj.has(id)) : adj.has(startId) ? [startId] : []
  if (seeds.length === 0) return null

  const visited = new Set<string>(seeds)
  const parent = new Map<string, string>()
  const queue: string[] = [...seeds]

  let found = false
  let head = 0
  while (head < queue.length) {
    const cur = queue[head++]
    const neighbors = adj.get(cur)
    if (!neighbors) continue
    for (const nxt of neighbors) {
      if (visited.has(nxt)) continue
      visited.add(nxt)
      parent.set(nxt, cur)
      if (nxt === targetId) {
        found = true
        break
      }
      queue.push(nxt)
    }
    if (found) break
  }

  if (!found) return null

  const path: string[] = []
  let cur: string | undefined = targetId
  while (cur && !allocatedSet.has(cur)) {
    path.push(cur)
    cur = parent.get(cur)
  }
  path.reverse()
  return path
}

/**
 * 取消 `removeId` 後，從 `startId` 進行 BFS，回傳所有失去連通性應一併取消的節點 ID（含 removeId 本身）。
 * 起點 `startId` 永遠保留不被移除。
 */
export function findPrunedNodesOnRemove(
  adj: Map<string, Set<string>>,
  allocatedSet: Set<string>,
  startId: string,
  removeId: string,
): string[] {
  if (removeId === startId || !allocatedSet.has(removeId)) return []
  const remaining = new Set<string>(allocatedSet)
  remaining.delete(removeId)

  const reachable = new Set<string>()
  if (remaining.has(startId)) {
    reachable.add(startId)
    const queue: string[] = [startId]
    let head = 0
    while (head < queue.length) {
      const cur = queue[head++]
      const neighbors = adj.get(cur)
      if (!neighbors) continue
      for (const nxt of neighbors) {
        if (!remaining.has(nxt) || reachable.has(nxt)) continue
        reachable.add(nxt)
        queue.push(nxt)
      }
    }
  }

  const pruned: string[] = [removeId]
  for (const id of remaining) {
    if (!reachable.has(id)) pruned.push(id)
  }
  return pruned
}

export interface EdgeSnapResult {
  key: string
  aId: string
  bId: string
  x: number
  y: number
  dist: number
}

/**
 * 計算游標點 `pt` 到所有現存線段 (a, b) 的最短垂直投影；
 * 若在 `threshold` 距離內且投影位於線段中段（t ∈ [0.14, 0.86]），回傳吸附插點位置。
 */
export function findNearestEdgeSnap<T extends GraphNodeLike>(
  edges: Array<{ key: string; a: T; b: T }>,
  pt: { x: number; y: number },
  threshold = 24,
): EdgeSnapResult | null {
  let best: EdgeSnapResult | null = null
  for (const e of edges) {
    const dx = e.b.x - e.a.x
    const dy = e.b.y - e.a.y
    const lenSq = dx * dx + dy * dy
    if (lenSq < 16) continue
    const t = ((pt.x - e.a.x) * dx + (pt.y - e.a.y) * dy) / lenSq
    if (t < 0.14 || t > 0.86) continue
    const projX = e.a.x + t * dx
    const projY = e.a.y + t * dy
    const dist = Math.hypot(pt.x - projX, pt.y - projY)
    if (dist <= threshold && (!best || dist < best.dist)) {
      best = {
        key: e.key,
        aId: e.a.id,
        bId: e.b.id,
        x: Math.round(projX * 10) / 10,
        y: Math.round(projY * 10) / 10,
        dist,
      }
    }
  }
  return best
}

/** 在指定半徑內找出最接近 `pt` 的既有節點，用於空白處加點時自動磁吸連線 */
export function findNearestNode<T extends GraphNodeLike>(
  nodes: T[],
  pt: { x: number; y: number },
  maxRadius = 320,
): { node: T; dist: number } | null {
  let best: { node: T; dist: number } | null = null
  for (const n of nodes) {
    const dist = Math.hypot(pt.x - n.x, pt.y - n.y)
    if (dist <= maxRadius && (!best || dist < best.dist)) {
      best = { node: n, dist }
    }
  }
  return best
}
