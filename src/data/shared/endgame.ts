import type { Accent, EmotionTier } from '../../types/build'

export interface DistilledEmotionMeta {
  id: EmotionTier
  name: string
  en: string
  order: number
  hex: string
  bg: string
  border: string
}

/** 精煉情緒瓶（Distilled Emotions）10 階色票與中英文對照，供項鍊塗油卡片渲染 */
export const DISTILLED_EMOTIONS: Record<EmotionTier, DistilledEmotionMeta> = {
  ire: {
    id: 'ire',
    name: '精煉之怒',
    en: 'Distilled Ire',
    order: 1,
    hex: '#f87171',
    bg: 'rgba(248, 113, 113, 0.16)',
    border: 'rgba(248, 113, 113, 0.55)',
  },
  guilt: {
    id: 'guilt',
    name: '精煉之疚',
    en: 'Distilled Guilt',
    order: 2,
    hex: '#fb923c',
    bg: 'rgba(251, 146, 60, 0.16)',
    border: 'rgba(251, 146, 60, 0.55)',
  },
  greed: {
    id: 'greed',
    name: '精煉之貪',
    en: 'Distilled Greed',
    order: 3,
    hex: '#facc15',
    bg: 'rgba(250, 204, 21, 0.16)',
    border: 'rgba(250, 204, 21, 0.55)',
  },
  paranoia: {
    id: 'paranoia',
    name: '精煉之妄',
    en: 'Distilled Paranoia',
    order: 4,
    hex: '#a3e635',
    bg: 'rgba(163, 230, 53, 0.16)',
    border: 'rgba(163, 230, 53, 0.55)',
  },
  envy: {
    id: 'envy',
    name: '精煉之妒',
    en: 'Distilled Envy',
    order: 5,
    hex: '#4ade80',
    bg: 'rgba(74, 222, 128, 0.16)',
    border: 'rgba(74, 222, 128, 0.55)',
  },
  disgust: {
    id: 'disgust',
    name: '精煉之厭',
    en: 'Distilled Disgust',
    order: 6,
    hex: '#2dd4bf',
    bg: 'rgba(45, 212, 191, 0.16)',
    border: 'rgba(45, 212, 191, 0.55)',
  },
  despair: {
    id: 'despair',
    name: '精煉之絕',
    en: 'Distilled Despair',
    order: 7,
    hex: '#38bdf8',
    bg: 'rgba(56, 189, 248, 0.16)',
    border: 'rgba(56, 189, 248, 0.55)',
  },
  fear: {
    id: 'fear',
    name: '精煉之懼',
    en: 'Distilled Fear',
    order: 8,
    hex: '#818cf8',
    bg: 'rgba(129, 140, 248, 0.16)',
    border: 'rgba(129, 140, 248, 0.55)',
  },
  suffering: {
    id: 'suffering',
    name: '精煉之苦',
    en: 'Distilled Suffering',
    order: 9,
    hex: '#c084fc',
    bg: 'rgba(192, 132, 252, 0.16)',
    border: 'rgba(192, 132, 252, 0.55)',
  },
  isolation: {
    id: 'isolation',
    name: '精煉之孤',
    en: 'Distilled Isolation',
    order: 10,
    hex: '#f472b6',
    bg: 'rgba(244, 114, 182, 0.16)',
    border: 'rgba(244, 114, 182, 0.55)',
  },
}

export interface TabletAffixGuide {
  id: string
  tier: 'T1' | 'T2'
  zh: string
  en: string
  note: string
}

/** 異界前驅者碑牌（Precursor Tablets）通用核心詞綴推薦 */
export const sharedTabletAffixes: TabletAffixGuide[] = [
  {
    id: 'tab-quant',
    tier: 'T1',
    zh: '區域內物品數量增加（Quantity of Items found）',
    en: '#% increased Quantity of Items found in your Maps',
    note: '收益乘區最高的核心詞綴，多塔重疊時優先挑選帶數量的碑牌。',
  },
  {
    id: 'tab-rare-monsters',
    tier: 'T1',
    zh: '區域內稀有怪物數量增加',
    en: '#% increased number of Rare Monsters',
    note: 'PoE2 異界通貨與高階基底主要來自稀有黃怪，疊加越多越賺。',
  },
  {
    id: 'tab-pack-size',
    tier: 'T1',
    zh: '怪物群大小增加（Monster Pack Size）',
    en: '#% increased Pack Size',
    note: '同時拉高刷圖經驗、獵巫人屍爆連鎖密度與裂痕／譫妄總擊殺數。',
  },
  {
    id: 'tab-rarity',
    tier: 'T2',
    zh: '物品稀有度增加（Rarity of Items found）',
    en: '#% increased Rarity of Items found in your Maps',
    note: '提升暗金、高階崇高／神聖石轉化率，搭配高黃怪數量效果極佳。',
  },
  {
    id: 'tab-waystone',
    tier: 'T2',
    zh: '輿圖石掉落機率增加（Waystone Drop Chance）',
    en: '#% increased Waystones found in your Maps',
    note: '拓荒爬 T1～T15 階段缺圖時優先放，維持穩定永續刷圖不斷檔。',
  },
  {
    id: 'tab-mechanic',
    tier: 'T2',
    zh: '額外裂痕／祭壇／譫妄裂片與特殊怪加成',
    en: 'Additional Breach Splinters / Delirium / Abyssal Density',
    note: '專刷單一機制時（如裂痕碑牌），優先找額外裂痕數與碎片掉落加成。',
  },
]

export interface OmenGuideItem {
  id: string
  name: string
  en: string
  source: '祭壇 Ritual' | '深淵／綜合'
  category: '進階做裝' | '防掉經驗／保命'
  accent: Accent
  effect: string
  timing: string
}

/** 常用預兆（Omens）進階做裝與刷圖保命速查表 */
export const sharedOmens: OmenGuideItem[] = [
  {
    id: 'omen-amelioration',
    name: '改善之預兆（防掉經驗）',
    en: 'Omen of Amelioration',
    source: '祭壇 Ritual',
    category: '防掉經驗／保命',
    accent: 'gas',
    effect: '角色死亡時減少 75% 經驗值損失（需帶在背包中生效）。',
    timing: 'Lv 88+ 衝等或打高風險 T15／頭目時必備一顆放背包，省下數小時練等心血！',
  },
  {
    id: 'omen-resurgence',
    name: '復甦之預兆（瀕死瞬回）',
    en: 'Omen of Resurgence',
    source: '祭壇 Ritual',
    category: '防掉經驗／保命',
    accent: 'ice',
    effect: '生命掉入低血量時自動觸發大量回血／回魔救急。',
    timing: '打高階試煉或終局頭目拓荒時可放背包當作額外保命保險。',
  },
  {
    id: 'omen-greater-exalt',
    name: '高階崇高之預兆（雙重崇高）',
    en: 'Omen of Greater Exaltation',
    source: '祭壇 Ritual',
    category: '進階做裝',
    accent: 'gold',
    effect: '下一顆崇高石（Exalted Orb）一次新增 2 條詞綴（配合左／右偏預兆可精準鎖定前綴或後綴）。',
    timing: '幫已經骰出 T1 物理底傷的十字弓或雙抗防具補滿詞綴時使用。',
  },
  {
    id: 'omen-dextral-sinistral-exalt',
    name: '右偏／左偏崇高之預兆',
    en: 'Omen of Dextral / Sinistral Exaltation',
    source: '祭壇 Ritual',
    category: '進階做裝',
    accent: 'gold',
    effect: '右偏（Dextral）保證下一顆崇高石只出後綴（抗性／攻速／裝填）；左偏（Sinistral）只出前綴（物理傷／最大生命）。',
    timing: '做高階十字弓前綴全滿要補攻速／技能等級，或後綴已滿要拚高生命時必用。',
  },
  {
    id: 'omen-whittling',
    name: '削鑿之預兆（定向洗最低階詞綴）',
    en: 'Omen of Whittling',
    source: '祭壇 Ritual',
    category: '進階做裝',
    accent: 'fire',
    effect: '下一顆混沌石（Chaos Orb）強制移除裝備上「需求等級最低」的那條廢詞並重骰一條新詞綴。',
    timing: '神級做裝預兆！把已經有 4～5 條高階詞綴裝備上的單一低階廢詞安全洗掉。',
  },
  {
    id: 'omen-erasure',
    name: '左偏／右偏抹除之預兆（定向鎖前後綴剝離）',
    en: 'Omen of Sinistral / Dextral Erasure & Annulment',
    source: '深淵／綜合',
    category: '進階做裝',
    accent: 'fire',
    effect: '讓下一顆混沌石或無效石（Orb of Annulment）只影響前綴（Sinistral）或只影響後綴（Dextral），保護另一側畢業詞綴。',
    timing: '做終局十字弓（前綴雙物理已成型）想重洗後綴出「+投射物等級＋攻速」時使用。',
  },
  {
    id: 'omen-corruption',
    name: '腐化之預兆',
    en: 'Omen of Corruption',
    source: '祭壇 Ritual',
    category: '進階做裝',
    accent: 'fire',
    effect: '下一顆瓦爾寶珠（Vaal Orb）移除「無變化」結果，提高出現額外瓦爾基底詞綴或額外插槽的機率。',
    timing: '替平價暗金、高跑速鞋或已經準備好備品的畢業裝搏最後一步瓦爾附魔。',
  },
]
