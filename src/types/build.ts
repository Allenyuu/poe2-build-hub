/**
 * ============================================================================
 *  Path of Exile 2 多職業互動攻略平台 — 通用型別定義（BuildGuide）
 * ============================================================================
 */

export type TabId = 'overview' | 'leveling' | 'skills' | 'passive' | 'gear' | 'tools'

export type Accent = 'gold' | 'ice' | 'gas' | 'fire'

export type GemTag = 'ice' | 'gas' | 'fire' | 'phys' | 'utility'

export type WeaponSetId = 'shared' | 'set1' | 'set2'

export type TrafficLight = 'red' | 'yellow' | 'green'

export type EmotionTier =
  | 'ire'
  | 'guilt'
  | 'greed'
  | 'paranoia'
  | 'envy'
  | 'disgust'
  | 'despair'
  | 'fear'
  | 'suffering'
  | 'isolation'

export type BaseClassId =
  | 'mercenary'
  | 'shadow'
  | 'warrior'
  | 'ranger'
  | 'witch'
  | 'sorceress'
  | 'monk'
  | 'duelist'
  | 'huntress'
  | 'druid'

export type WeaponBaseId =
  | 'crossbow'
  | 'bow'
  | 'dagger'
  | 'claw'
  | 'mace1h'
  | 'mace2h'
  | 'quarterstaff'
  | 'spear'

export type IconKey =
  | 'crosshair'
  | 'sparkles'
  | 'zap'
  | 'swords'
  | 'map'
  | 'gem'
  | 'network'
  | 'shield'
  | 'snowflake'
  | 'skull'
  | 'flame'
  | 'bomb'
  | 'target'
  | 'trophy'
  | 'coins'
  | 'hammer'
  | 'store'
  | 'footprints'
  | 'wind'
  | 'heart'
  | 'book'
  | 'wrench'
  | 'gauge'
  | 'ring'

export interface BaseClassInfo {
  id: BaseClassId
  name: string
  en: string
  attrs: string
  color: string
}

export interface BuildTheme {
  /** 主強調色（覆寫 CSS 變數 --color-gold） */
  gold: string
  /** 控場／次要強調色（覆寫 --color-ice） */
  ice: string
  /** 毒氣／異常／成功強調色（覆寫 --color-gas） */
  gas: string
  /** 爆發／警示強調色（覆寫 --color-fire） */
  fire: string
}

export interface HeroTag {
  label: string
  accent: Accent
}

export interface BuildHero {
  title: string
  en: string
  summary: string
  tags: HeroTag[]
}

export interface InfoCard {
  id: string
  title: string
  en: string
  icon: IconKey
  accent: Accent
  points: string[]
}

export interface AscendancyNode {
  trial: string
  name: string
  en?: string
  desc: string
  highlight?: boolean
}

export interface AscendancyRoute {
  id: string
  route: string
  name: string
  en: string
  tagline: string
  recommended: boolean
  accent: Accent
  icon: IconKey
  nodes: AscendancyNode[]
}

export interface ComboSkill {
  name: string
  accent: Accent
}

export interface ComboStep {
  action: string
  skills: ComboSkill[]
}

export type ComboScenarioId = 'mapping' | 'bossing' | 'defensive'

export interface ComboFlow {
  id: string
  /** 情境分類（選填，向後相容舊流派：預設依順序對應清圖／打王／保命） */
  scenario?: ComboScenarioId
  title: string
  en: string
  accent: Accent
  icon: IconKey
  summary: string
  steps: ComboStep[]
}

export interface KeybindHint {
  key: string
  skill: string
  reason: string
  weaponSet?: WeaponSetId
}

export interface PlaystyleGuide {
  keybindHints: KeybindHint[]
  weaponSwapTips: string[]
}

export type ChecklistTag = 'core' | 'boss' | 'trial'

export interface ChecklistItem {
  id: string
  text: string
  tag?: ChecklistTag
}

export interface LevelingStage {
  id: string
  order: number
  range: string
  title: string
  accent: Accent
  items: ChecklistItem[]
}

export interface PermanentReward {
  id: string
  act: 'Act 1' | 'Act 2' | 'Act 3'
  actLabel: string
  questOrBoss: string
  en?: string
  zone: string
  reward: string
  recommendation: string
  accent: Accent
}

export type QuestStepKind = 'main' | 'reward' | 'trial' | 'boss'

export interface QuestFlowStep {
  id: string
  act: 'Act 1' | 'Act 2' | 'Act 3'
  order: number
  zone: string
  zoneEn: string
  kind: QuestStepKind
  objective: string
  rewardTag?: string
}

export interface TrialThreshold {
  id: string
  order: number
  name: string
  en?: string
  level: string
  life: string
  resist: string
  tips: string
  accent: Accent
}

export interface TrialNoteOverride {
  life?: string
  resist?: string
  tips?: string
}

export interface RelicAffixTier {
  tier: 'T1' | 'T2'
  title: string
  en: string
  desc: string
}

export interface SekhemaBoon {
  id: string
  name: string
  en: string
  effect: string
  priority: 'S' | 'A'
}

export interface TrialHazardItem {
  id: string
  light: TrafficLight
  name: string
  en: string
  reason: string
  action: string
}

export interface SoulCoreItem {
  id: string
  name: string
  en: string
  weaponEffect: string
  armourEffect: string
  tip: string
  accent: Accent
}

export interface SupportGem {
  name: string
  en: string
  tag: GemTag
  /** 舊版／社群舊譯（僅供對照與搜尋，複製時只會複製現用官方名） */
  alias?: string
}

export interface SupportSlot {
  options: SupportGem[]
}

export type GemQualityPriority = 'high' | 'medium' | 'low'

export interface SkillUsageGuide {
  /** 施放時機：針對白怪／稀有／頭目何時使用 */
  timing: string
  /** 1～3 條實戰操作技巧與避坑提醒 */
  tips: string[]
  /** 拓荒過渡與後期開孔替換建議 */
  progression?: string
  /** 寶石品質優先度 */
  qualityPriority?: GemQualityPriority
  /** 品質優先度簡短理由 */
  qualityNote?: string
}

export interface SkillLink {
  id: string
  category: string
  name: string
  en: string
  /** 舊版／社群舊譯 */
  alias?: string
  unlock: string
  tag: GemTag
  icon: IconKey
  supports: SupportSlot[]
  usage: string
  /** 結構化實戰使用說明（預設收合、按需展開） */
  usageGuide?: SkillUsageGuide
  note?: string
  /** 雙武器組自動切換標示：set1（紅）／set2（綠）／shared（共用） */
  weaponSet?: WeaponSetId
  weaponSetNote?: string
}

/** 語意別名：單一技能組（與 SkillLink 等價） */
export type SkillSetup = SkillLink

export interface SimpleGem {
  id: string
  name: string
  en: string
  /** 舊版／社群舊譯 */
  alias?: string
  tag: GemTag
  timing: string
  desc: string
  /** 結構化實戰使用說明（適用於精魂光環與備用技能） */
  usageGuide?: SkillUsageGuide
}

export interface GemTagLegend {
  tag: GemTag
  label: string
  desc: string
}

export interface SkillLoadoutSlot {
  /** 建議放置鍵位／欄位（如 左鍵／右鍵／Q／E／R／光環） */
  slotKey: string
  name: string
  en: string
  /** 舊版／社群舊譯 */
  alias?: string
  tag: GemTag
  weaponSet?: WeaponSetId
  gemTier?: string
  supports: SupportGem[]
  /** 此等級區間的重點更換提示 */
  changeNote?: string
}

export interface SkillProgressionStage {
  id: string
  range: string
  short: string
  title: string
  minLevel: number
  maxLevel: number
  accent: Accent
  summary: string
  slots: SkillLoadoutSlot[]
}

export interface PassiveStep {
  label?: string
  text: string
}

export interface PassiveStage {
  id: string
  phase: string
  range: string
  title: string
  points?: string
  accent: Accent
  steps: PassiveStep[]
}

export interface AttributeAllocation {
  id: 'attr-str' | 'attr-dex' | 'attr-int'
  name: string
  en: string
  share: number
  shareLabel: string
  target: string
  desc: string
  color: string
}

export interface AttributeAnchor {
  level: number
  str: number
  dex: number
  int: number
}

export interface AttributeEstimate {
  str: number
  dex: number
  int: number
}

export interface TreeLink {
  id: string
  title: string
  url: string
  note?: string
}

export type PassiveNodeKind = 'start' | 'notable' | 'keystone' | 'jewel' | 'small' | 'attr'
export type AttrNodeType = 'str' | 'dex' | 'int' | 'hybrid'
export type NotableGlyph =
  | 'crossbow'
  | 'reload'
  | 'grenade'
  | 'flame'
  | 'aoe'
  | 'snowflake'
  | 'shield'
  | 'skull'
  | 'turret'

export interface PassiveTreeNode {
  id: string
  name: string
  en?: string
  x: number
  y: number
  kind: PassiveNodeKind
  attrType?: AttrNodeType
  glyph?: NotableGlyph
  accent: Accent
  unlockLevel: number
  stepOrder: number
  stageId: string
  connections: string[]
  effect: string
  reason: string
  labelPos?: 'top' | 'bottom' | 'left' | 'right'
  ascNote?: string
  /** 雙武器組專精標示（未指定時視為 shared；珠寶槽與基石天賦固定為 shared） */
  weaponSet?: WeaponSetId
  /** 自訂規劃模式中是否啟用（未指定時預設視為 true，隨等級滑桿連動） */
  allocated?: boolean
  /** 供天賦搜尋與分類比對之關鍵字標籤（中英文皆可） */
  tags?: string[]
  /** 所屬屬性方位區（int / dex_int / dex / str_dex / str / str_int） */
  sector?: string
}

export type AscendancyNodeKind = 'start' | 'small' | 'notable'

export interface AscendancyTreeNode {
  id: string
  name: string
  en?: string
  x: number
  y: number
  kind: AscendancyNodeKind
  /** 解鎖對應試煉次數：0=起點, 1=第1次試煉(2點), 2=第2次試煉(4點), 3=第3次試煉(6點), 4=第4次試煉(8點) */
  trialUnlock: 0 | 1 | 2 | 3 | 4
  /** 累計昇華點數順序（0～8） */
  pointOrder: number
  connections: string[]
  effect: string
  reason: string
  glyph?: NotableGlyph
  labelPos?: 'top' | 'bottom' | 'left' | 'right'
}

export interface AscendancyTreeBranch {
  id: string
  name: string
  en: string
  tagline: string
  recommended?: boolean
  accent: Accent
  defaultImage?: string | null
  viewWidth: number
  viewHeight: number
  nodes: AscendancyTreeNode[]
}

export interface WeaponSetInfo {
  set1: {
    label: string
    short: string
    focus: string
    skills: string[]
  }
  set2: {
    label: string
    short: string
    focus: string
    skills: string[]
  }
  maxPointsHint?: string
}

export interface AnointRecipe {
  id: string
  tier: 'budget' | 'endgame'
  notableName: string
  notableEn: string
  emotions: [EmotionTier, EmotionTier, EmotionTier]
  effect: string
  reason: string
  isAnointOnly?: boolean
}

export interface CharmSetupItem {
  id: string
  name: string
  en: string
  role: 'core' | 'swap'
  accent: Accent
  trigger: string
  desc: string
}

export interface FlaskSetupItem {
  id: string
  kind: 'life' | 'mana'
  name: string
  priorityAffixes: string[]
  tip: string
}

export interface CharmsAndFlasksGuide {
  beltSlotTip: string
  charms: CharmSetupItem[]
  flasks: FlaskSetupItem[]
}

export interface AtlasMechanicRating {
  id: string
  name: string
  en: string
  rating: 'S' | 'A' | 'B'
  accent: Accent
  reason: string
  keyTip: string
}

export interface EndgameAtlasStrategy {
  summary: string
  mechanics: AtlasMechanicRating[]
  tabletPriorities: string[]
  omenTips: string[]
}

export interface PassiveTreeZone {
  id: string
  label: string
  sub?: string
  x: number
  y: number
  accent: Accent
}

export interface PassiveTreeConfig {
  /** 本機預設底圖路徑（放於 public/images/）；若為 null 則自動降級顯示暗黑奇幻 SVG 星盤 */
  defaultImage: string | null
  viewWidth: number
  viewHeight: number
  initialZoom: number
  initialPan: { x: number; y: number }
}

export interface LevelQuickPreset {
  level: number
  label: string
  short: string
  stageId: string
}

export interface CustomTreePin {
  id: string
  xPct: number
  yPct: number
  unlockLevel: number
  name: string
  note?: string
  accent: Accent
}

export interface VendorSearch {
  id: string
  title: string
  zh: string
  en: string
  note: string
  icon: IconKey
}

export interface CraftStep {
  id: string
  step: number
  title: string
  body: string
  accent: Accent
}

export interface AffixGuide {
  id: string
  slot: string
  icon: IconKey
  base?: string
  t1: string[]
  t2: string[]
}

export interface UniqueSuggestion {
  id: string
  text: string
}

export interface StrategyCard {
  id: string
  title: string
  body: string
  accent: Accent
  icon: IconKey
}

export interface FaqEntry {
  id: string
  q: string
  checks: string[]
}

export interface WaystoneMod {
  id: string
  labelZh: string
  labelEn: string
  regexZh: string
  regexEn: string
  reason: string
  severity: 'danger' | 'warn'
  defaultSelected?: boolean
}

export interface TradeStatFilterChip {
  zh: string
  en: string
}

export interface TradePreset {
  id: string
  title: string
  subtitle: string
  icon: IconKey
  accent: Accent
  budgetTip: string
  filters: TradeStatFilterChip[]
}

export interface WeaponStats {
  label: string
  weaponType: WeaponBaseId
  physMin: number
  physMax: number
  elemMin: number
  elemMax: number
  aps: number
  critChance: number
  extraQuality: number
}

export interface DpsCalcConfig {
  defaultWeaponType: WeaponBaseId
  primaryMetric: 'pDPS' | 'eDPS' | 'totalDPS'
  tip: string
  sampleCurrent: WeaponStats
  sampleCandidate: WeaponStats
}

export interface SpiritItem {
  id: string
  name: string
  en: string
  cost: number
  enabled: boolean
  category: 'aura' | 'support' | 'custom'
  note?: string
}

export interface ResistState {
  fire: number
  cold: number
  lightning: number
  chaos: number
  elemTarget: number
  chaosTarget: number
  elemRuneValue: number
  chaosRuneValue: number
}

export interface TabMeta {
  id: TabId
  label: string
  short: string
  en: string
  icon: IconKey
}

/* ---------------------------------------------------------------------------
 * 完整通用流派資料結構：BuildGuide
 * ------------------------------------------------------------------------- */
export interface BuildGuide {
  id: string
  title: string
  shortTitle: string
  subtitle: string
  version: string
  baseClass: BaseClassId
  ascendancies: string[]
  tags: string[]
  playstyle: string
  /** 是否為示範範本（介面顯示「範本示範」徽章） */
  isDemo?: boolean
  /** 是否為使用者自行匯入的自訂流派 */
  isCustom?: boolean
  theme: BuildTheme

  overview: {
    hero: BuildHero
    identityCards: InfoCard[]
    ascendancyRoutes: AscendancyRoute[]
    quickKeywords: string[]
  }

  combos: ComboFlow[]
  /** 鍵位配置與雙武器切換建議（預設收合於總覽頁連招卡下方） */
  playstyleGuide?: PlaystyleGuide
  levelingStages: LevelingStage[]
  /** 覆寫全職業共用永久獎勵表中的「推薦選擇」文字（key 為 PermanentReward.id） */
  actRewardOverrides?: Record<string, string>
  /** 覆寫或補充四次試煉門檻表的流派專屬建議（key 為 trial-1 ～ trial-4） */
  trialNotes: Record<string, TrialNoteOverride>

  skills: {
    main: SkillLink[]
    spirit: SimpleGem[]
    backup: SimpleGem[]
    legend: GemTagLegend[]
    /** 依角色等級推薦的技能與輔助放置配置 */
    progression?: SkillProgressionStage[]
  }

  passiveTree: {
    tip: string
    startNote: string
    config: PassiveTreeConfig
    zones: PassiveTreeZone[]
    nodes: PassiveTreeNode[]
    stages: PassiveStage[]
    quickLevels: LevelQuickPreset[]
    stageJumpLevels: Record<string, number>
    defaultSelectedNodeId: string
    attributes: AttributeAllocation[]
    attributeAnchors: AttributeAnchor[]
    pointAnchors: Array<[number, number]>
    attributeCheatSheet: string
    defaultTreeLinks: TreeLink[]
    /** 昇華天賦樹（支援同流派多條昇華分支，每條 0～8 點試煉連動） */
    ascendancyTrees?: AscendancyTreeBranch[]
    /** 雙武器組天賦（Weapon Set I / II）策略說明 */
    weaponSetInfo?: WeaponSetInfo
  }

  vendorRegex: {
    items: VendorSearch[]
    note: string
    checklist: ChecklistItem[]
  }

  craftingGuide: {
    title: string
    en: string
    steps: CraftStep[]
  }

  gearAffixes: AffixGuide[]

  uniques: {
    note: string
    items: UniqueSuggestion[]
  }

  endgameDefense: {
    title: string
    en: string
    cards: StrategyCard[]
  }

  tradePresets: TradePreset[]
  /** 項鍊塗油配方（Distilled Emotions） */
  anointRecipes?: AnointRecipe[]
  /** 腰帶護符（Charms）與藥水配置 */
  charmsAndFlasks?: CharmsAndFlasksGuide
  /** 異界輿圖機制相性、碑牌（Tablets）與預兆（Omens）策略 */
  atlasStrategy?: EndgameAtlasStrategy
  /** 預設勾選的異界輿圖石避雷詞綴 ID（對應 shared/mapMods.ts） */
  recommendedAvoidMapMods: string[]
  faq: FaqEntry[]
  notesPlaceholder: string

  dpsCalcConfig: DpsCalcConfig
  defaultSpiritItems: SpiritItem[]
  defaultResistState: ResistState
}
