import type { BuildGuide } from '../../types/build'
import { mercenaryGasGrenadeBuild } from './mercenary-gas-grenade'
import { shadowInfiltratorTrapsBuild } from './shadow-infiltrator-traps'

export const DEFAULT_BUILD_ID = mercenaryGasGrenadeBuild.id

/**
 * 內建流派註冊表（Registry）
 * 日後新增職業或流派，只需在 src/data/builds/ 新增 .ts 檔並加入此陣列即可！
 */
export const builtInBuilds: BuildGuide[] = [
  mercenaryGasGrenadeBuild,
  shadowInfiltratorTrapsBuild,
]

/** 驗證使用者透過 JSON 匯入的自訂流派結構是否具備基本必要欄位 */
export function validateCustomBuild(raw: unknown): { ok: true; build: BuildGuide } | { ok: false; error: string } {
  if (!raw || typeof raw !== 'object') return { ok: false, error: 'JSON 必須是物件格式。' }
  const b = raw as Partial<BuildGuide>
  if (!b.id || typeof b.id !== 'string' || !/^[a-z0-9-_]{2,64}$/i.test(b.id.trim())) {
    return { ok: false, error: '缺少合法的 `id`（2～64 字元英數與連字號）。' }
  }
  if (!b.title || typeof b.title !== 'string') return { ok: false, error: '缺少流派標題 `title`。' }
  if (!b.overview || !Array.isArray(b.levelingStages) || !b.passiveTree || !b.skills) {
    return { ok: false, error: '缺少必要攻略區塊（overview / levelingStages / skills / passiveTree）。' }
  }
  const normalized: BuildGuide = {
    ...(mercenaryGasGrenadeBuild as BuildGuide),
    ...b,
    id: b.id.trim(),
    shortTitle: b.shortTitle || b.title.slice(0, 14),
    subtitle: b.subtitle || b.playstyle || b.title,
    version: b.version || '1.0',
    isCustom: true,
    isDemo: false,
    theme: {
      gold: b.theme?.gold || '#c8a86b',
      ice: b.theme?.ice || '#38bdf8',
      gas: b.theme?.gas || '#4ade80',
      fire: b.theme?.fire || '#fb923c',
    },
    passiveTree: {
      ...b.passiveTree,
      ascendancyTrees: b.passiveTree.ascendancyTrees ?? [],
      weaponSetInfo: b.passiveTree.weaponSetInfo,
    },
    anointRecipes: b.anointRecipes ?? [],
    charmsAndFlasks: b.charmsAndFlasks,
    atlasStrategy: b.atlasStrategy,
  }
  return { ok: true, build: normalized }
}
