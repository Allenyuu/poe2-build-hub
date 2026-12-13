import type { AttributeAnchor, AttributeEstimate, TabMeta, WeaponBaseId } from '../../types/build'

export const platformConfig = {
  brandTitle: 'PoE2 1.0 多職業互動拓荒平台',
  gameVersion: 'Path of Exile 2 · 1.0 正式版',
  storagePrefix: 'poe2-guide',
  legacyPrefix: 'poe2-merc-grenade',
  searchPlaceholder: '搜尋目前流派：關鍵字、技能、抗性、試煉、市集…',
  footerNote:
    '本站為多職業個人拓荒平台，數值為一般安全參考範圍，實際請依走位熟練度與 1.0 平衡調整。所有資料僅儲存在你的本機（localStorage），不讀取遊戲記憶體或進程。',
}

/** 全域共用 localStorage Key（跨所有流派共享） */
export const globalStorageKeys = {
  migratedV2: `${platformConfig.storagePrefix}:migrated-v2`,
  activeBuildId: `${platformConfig.storagePrefix}:global:active-build`,
  activeTab: `${platformConfig.storagePrefix}:global:active-tab`,
  compactMode: `${platformConfig.storagePrefix}:global:compact-mode`,
  hideUnmatched: `${platformConfig.storagePrefix}:global:hide-unmatched`,
  vendorLang: `${platformConfig.storagePrefix}:global:vendor-lang`,
  tradeConfig: `${platformConfig.storagePrefix}:global:trade-config`,
  customBuilds: `${platformConfig.storagePrefix}:global:custom-builds`,
} as const

/** 依 buildId 隔離的 localStorage Key 產生器 */
export type BuildScopedField =
  | 'asc-route'
  | 'leveling-checks'
  | 'leveling-open'
  | 'perm-reward-checks'
  | 'vendor-checks'
  | 'vendor-overrides'
  | 'tree-links'
  | 'passive-level'
  | 'passive-view-mode'
  | 'custom-tree-image'
  | 'custom-tree-pins'
  | 'node-coord-overrides'
  | 'notes'
  | 'dps-state'
  | 'spirit-state'
  | 'resist-state'
  | 'waystone-state'
  | 'trade-saved-urls'
  | 'asc-branch-id'
  | 'asc-tree-images'
  | 'asc-node-overrides'
  | 'weapon-set-filter'
  | 'anoint-notes'
  | 'quest-flow-checks'
  | 'skill-stage-id'
  | 'asc-allocated-ids'
  | 'trial-checks'

export function buildStorageKey(buildId: string, field: BuildScopedField): string {
  return `${platformConfig.storagePrefix}:build:${buildId}:${field}`
}

export const tabs: TabMeta[] = [
  { id: 'overview', label: '流派總覽與昇華', short: '總覽', en: 'Overview & Ascendancy', icon: 'crosshair' },
  { id: 'leveling', label: '拓荒路線與試煉', short: '拓荒', en: 'Leveling & Trials', icon: 'map' },
  { id: 'skills', label: '技能與輔助寶石', short: '寶石', en: 'Skills & Gems', icon: 'gem' },
  { id: 'passive', label: '天賦樹與屬性', short: '天賦', en: 'Passive Tree & Attributes', icon: 'network' },
  { id: 'gear', label: '裝備・商店・市集', short: '裝備', en: 'Gear, Vendor & Market', icon: 'shield' },
  { id: 'tools', label: '實戰工具箱', short: '工具', en: 'Tools', icon: 'wrench' },
]

export const searchSynonyms: string[][] = [
  ['跑速', '移動速度', 'movement speed', '移速'],
  ['電抗', '抗閃電', '閃電', 'lightning'],
  ['冰抗', '冰冷', 'cold'],
  ['火抗', '火焰抗性', 'fire res'],
  ['混抗', '混沌抗性', 'chaos'],
  ['腐蝕', 'corrosion', '破甲'],
  ['試煉', 'trial', '昇華'],
  ['紫晶', 'amethyst'],
  ['精魂', 'spirit'],
  ['手榴彈', '擲彈', 'grenade'],
  ['十字弓', '戰弩', 'crossbow'],
  ['永凍彈', '永凍弩箭', 'permafrost'],
  ['破片彈', '分裂彈藥', 'fragmentation'],
  ['爆炸矢', '爆炸箭矢', 'explosive shot'],
  ['散射', '多重射擊', 'scattershot', 'multishot'],
  ['冰川', '冰凍', 'glaciation', 'freeze'],
  ['武術節奏', '疾速攻擊', 'martial tempo', 'rapid attacks'],
  ['獨創', '冷卻時間恢復', 'ingenuity', 'cooldown recovery'],
  ['火焰灌注', '火焰同調', 'fire infusion', 'fire attunement'],
  ['原始武裝', '元素武裝', 'primal armament', 'elemental armament'],
  ['集中效應', '集中範圍', 'concentrated effect', 'concentrated area'],
  ['範圍擴大', 'magnified effect', 'magnified area'],
  ['疾風之舞', '風魔舞者', 'wind dancer'],
  ['殘暴', '野性殘暴', 'brutality'],
  ['女巫獵人', '獵巫人', 'witchhunter'],
  ['智勇軍師', '戰術家', 'tactician'],
  ['古靈軍團', '寶石軍團', 'gemling'],
  ['冷血執行者', '無情', '殘酷無情', 'pitiless killer', 'remorseless'],
  ['熱誠異端審訊', '狂熱者', '屍爆', 'zealous inquisition'],
  ['審判者', '審判', 'judge, jury'],
  ['巫術護盾', '巫術結界', 'sorcery ward'],
  ['火力抑制', '壓制火力', 'suppressing fire'],
  ['砲兵就位', '砲兵支援', 'cannons, ready'],
  ['疾速裝填', '快速裝填', 'rapid reload'],
  ['重磅彈藥', '重型彈藥', 'heavy ammunition'],
  ['專精射擊', '特化彈藥', 'specialised shots'],
  ['易爆擲彈', '易爆手榴彈', 'volatile grenades'],
  ['連續爆炸', '連環爆破', 'repeating explosives'],
  ['全面齊射', '全彈齊發', 'full salvo'],
  ['權威', '威權', 'authority'],
  ['容錯裝備', '韌性裝備', 'tolerant equipment'],
  ['勇氣化生', '異常強化', 'emboldened avatar'],
  ['絕緣步伐', '絕緣防禦', 'insulated treads'],
  ['凝血', '凝血防禦', 'coagulation'],
  ['砲火打擊', 'artillery strike'],
  ['靈體之舞', '鬼舞', 'ghost dance'],
  ['閃電之捷', '雷霆之捷', 'herald of thunder'],
  ['冰霜之捷', '寒冰之捷', 'herald of ice'],
  ['冷酷之宴', '冷酷饗宴', 'grim feast'],
  ['電能彈藥', '電光碎片', 'galvanic shards'],
  ['電能震擊彈', '電擊爆發彈藥', 'shockburst rounds'],
  ['法師', '魔法使', 'sorceress'],
  ['女獵人', '狩獵者', 'huntress'],
  ['換界石', '輿圖石', 'waystone'],
  ['符文', 'rune'],
  ['陷阱', 'trap'],
  ['暴擊', 'crit', 'critical'],
  ['匕首', 'dagger'],
  ['塗油', 'anoint', '液態情感', '精煉情緒', 'liquid', 'distilled', 'delirium'],
  ['護符', 'charm', '解凍護符', '防冰凍護符', '止血護符', '防流血護符', '黃玉護符', '紫晶護符', '藥水', 'flask'],
  ['靈魂核心', '魂核', 'soul core', '聖物', 'relic'],
  ['預兆', '改善之兆', '削切之兆', 'omen', '先行者碑牌', '前驅者碑牌', '碑牌', 'tablet', '裂隙', '裂痕', 'breach', '祭祀', '祭壇', 'ritual'],
  ['武器組', 'weapon set', '雙武器'],
  ['任務流程', '跑圖', '主線順序', 'quest'],
]

export const tradeServers = {
  global: {
    id: 'global',
    label: '國際服（GGG 官方）',
    baseUrl: 'https://www.pathofexile.com/trade2/search/poe2/',
  },
  tw: {
    id: 'tw',
    label: '台服（熱酷）',
    baseUrl: 'https://pathofexile.tw/trade2/search/poe2/',
  },
} as const

export type TradeServerId = keyof typeof tradeServers

export interface WeaponBaseOption {
  id: WeaponBaseId
  label: string
  en: string
}

export const weaponBaseOptions: WeaponBaseOption[] = [
  { id: 'crossbow', label: '十字弓', en: 'Crossbow' },
  { id: 'bow', label: '弓', en: 'Bow' },
  { id: 'dagger', label: '匕首', en: 'Dagger' },
  { id: 'claw', label: '爪', en: 'Claw' },
  { id: 'mace1h', label: '單手錘', en: 'One Hand Mace' },
  { id: 'mace2h', label: '雙手錘', en: 'Two Hand Mace' },
  { id: 'quarterstaff', label: '長杖', en: 'Quarterstaff' },
  { id: 'spear', label: '長矛', en: 'Spear' },
]

/** 通用等級天賦點數線性插值 */
export function interpolatePoints(level: number, anchors: Array<[number, number]>): number {
  if (!anchors.length) return Math.max(0, level - 1)
  const lv = Math.max(1, Math.min(85, Math.round(level)))
  if (lv <= anchors[0][0]) return anchors[0][1]
  for (let i = 0; i < anchors.length - 1; i++) {
    const [l1, p1] = anchors[i]
    const [l2, p2] = anchors[i + 1]
    if (lv >= l1 && lv <= l2) {
      return Math.round(p1 + (p2 - p1) * ((lv - l1) / Math.max(1, l2 - l1)))
    }
  }
  return anchors[anchors.length - 1][1]
}

/** 通用等級屬性建議值線性插值 */
export function interpolateAttributes(level: number, anchors: AttributeAnchor[]): AttributeEstimate {
  if (!anchors.length) return { str: 20, dex: 20, int: 20 }
  const lv = Math.max(1, Math.min(85, Math.round(level)))
  if (lv <= anchors[0].level) return { str: anchors[0].str, dex: anchors[0].dex, int: anchors[0].int }
  for (let i = 0; i < anchors.length - 1; i++) {
    const a = anchors[i]
    const b = anchors[i + 1]
    if (lv >= a.level && lv <= b.level) {
      const r = (lv - a.level) / Math.max(1, b.level - a.level)
      return {
        str: Math.round(a.str + (b.str - a.str) * r),
        dex: Math.round(a.dex + (b.dex - a.dex) * r),
        int: Math.round(a.int + (b.int - a.int) * r),
      }
    }
  }
  const last = anchors[anchors.length - 1]
  return { str: last.str, dex: last.dex, int: last.int }
}

/**
 * 舊版單一流派 localStorage 資料自動遷移至 `mercenary-gas-grenade` 命名空間。
 * 非破壞性遷移：保留舊 key 不刪除，只在目標 key 尚未存在時搬移。
 */
export function migrateLegacyStorage(defaultBuildId = 'mercenary-gas-grenade'): void {
  if (typeof window === 'undefined') return
  try {
    const ls = window.localStorage
    if (ls.getItem(globalStorageKeys.migratedV2) === '1') return

    const oldPrefix = `${platformConfig.legacyPrefix}:`
    const globalMap: Record<string, string> = {
      'active-tab': globalStorageKeys.activeTab,
      'compact-mode': globalStorageKeys.compactMode,
      'hide-unmatched': globalStorageKeys.hideUnmatched,
      'vendor-lang': globalStorageKeys.vendorLang,
      'trade-config': globalStorageKeys.tradeConfig,
    }
    const scopedFields = new Set<BuildScopedField>([
      'asc-route',
      'leveling-checks',
      'leveling-open',
      'perm-reward-checks',
      'vendor-checks',
      'vendor-overrides',
      'tree-links',
      'passive-level',
      'passive-view-mode',
      'custom-tree-image',
      'custom-tree-pins',
      'node-coord-overrides',
      'notes',
      'dps-state',
      'spirit-state',
      'resist-state',
      'waystone-state',
      'trade-saved-urls',
    ])

    let foundLegacy = false
    for (let i = 0; i < ls.length; i++) {
      const key = ls.key(i)
      if (!key || !key.startsWith(oldPrefix)) continue
      foundLegacy = true
      const suffix = key.slice(oldPrefix.length)
      const val = ls.getItem(key)
      if (val === null) continue

      if (globalMap[suffix]) {
        const dest = globalMap[suffix]
        if (ls.getItem(dest) === null) ls.setItem(dest, val)
      } else if (scopedFields.has(suffix as BuildScopedField)) {
        const dest = buildStorageKey(defaultBuildId, suffix as BuildScopedField)
        if (ls.getItem(dest) === null) ls.setItem(dest, val)
      }
    }

    if (foundLegacy && ls.getItem(globalStorageKeys.activeBuildId) === null) {
      ls.setItem(globalStorageKeys.activeBuildId, JSON.stringify(defaultBuildId))
    }
    ls.setItem(globalStorageKeys.migratedV2, '1')
  } catch {
    /* ignore storage disabled */
  }
}
