import type { Accent, BaseClassId, BuildGuide, BuildTheme, WeaponBaseId } from '../../types/build'
import { ASCENDANCIES_BY_CLASS, COMMON_CHARM_PRESETS } from '../shared/ascendanciesCatalog'
import { baseClasses } from '../shared/classes'

export interface ThemePreset {
  id: string
  label: string
  theme: BuildTheme
}

export const THEME_PRESETS: ThemePreset[] = [
  { id: 'bronze', label: '古銅金', theme: { gold: '#c8a86b', ice: '#38bdf8', gas: '#4ade80', fire: '#fb923c' } },
  { id: 'arcane', label: '秘法紫', theme: { gold: '#a78bfa', ice: '#38bdf8', gas: '#34d399', fire: '#f472b6' } },
  { id: 'frost', label: '冰霜青', theme: { gold: '#38bdf8', ice: '#818cf8', gas: '#2dd4bf', fire: '#fb923c' } },
  { id: 'crimson', label: '烈焰紅', theme: { gold: '#f87171', ice: '#60a5fa', gas: '#4ade80', fire: '#fbbf24' } },
  { id: 'venom', label: '毒瘴綠', theme: { gold: '#4ade80', ice: '#38bdf8', gas: '#a3e635', fire: '#fb923c' } },
]

export interface NewCustomBuildInput {
  title: string
  shortTitle?: string
  baseClass: BaseClassId
  ascendancyIds: string[]
  tags: string[]
  theme: BuildTheme
  playstyle?: string
}

const DEFAULT_WEAPON_BY_CLASS: Record<BaseClassId, WeaponBaseId> = {
  mercenary: 'crossbow',
  ranger: 'bow',
  warrior: 'mace2h',
  shadow: 'dagger',
  monk: 'quarterstaff',
  huntress: 'spear',
  duelist: 'mace1h',
  witch: 'quarterstaff',
  sorceress: 'quarterstaff',
  druid: 'quarterstaff',
}

function makeCustomId(baseClass: BaseClassId): string {
  const rand = Math.random().toString(36).slice(2, 7)
  return `custom-${baseClass}-${Date.now().toString(36).slice(-4)}${rand}`
}

/** 建立一份全新的可編輯自訂流派（含完整合法預設結構） */
export function createBlankCustomBuild(input: NewCustomBuildInput): BuildGuide {
  const cls = baseClasses[input.baseClass] ?? baseClasses.mercenary
  const presets = ASCENDANCIES_BY_CLASS[input.baseClass] ?? ASCENDANCIES_BY_CLASS.mercenary
  const pickedPresets =
    input.ascendancyIds.length > 0
      ? presets.filter((p) => input.ascendancyIds.includes(p.id))
      : presets.slice(0, 1)
  const finalPresets = pickedPresets.length > 0 ? pickedPresets : presets.slice(0, 1)

  const ascTrees = finalPresets.map((p, idx) => {
    const t = p.buildTree()
    return { ...t, recommended: idx === 0 }
  })

  const ascRoutes = ascTrees.map((t, idx) => ({
    id: `route-${t.id}`,
    route: idx === 0 ? '路線 A' : '路線 B',
    name: t.name,
    en: t.en,
    tagline: t.tagline,
    recommended: idx === 0,
    accent: t.accent,
    icon: (idx === 0 ? 'flame' : 'shield') as BuildGuide['overview']['ascendancyRoutes'][number]['icon'],
    nodes: t.nodes
      .filter((n) => n.kind === 'notable')
      .map((n, ni) => ({
        trial: `第 ${n.trialUnlock || ni + 1} 次試煉`,
        name: n.name,
        en: n.en,
        desc: n.effect,
        highlight: ni === 1,
      })),
  }))

  const cleanTitle = input.title.trim() || `${cls.name}自訂流派`
  const shortTitle = (input.shortTitle?.trim() || cleanTitle).slice(0, 16)
  const tags = input.tags.length > 0 ? input.tags : [cls.name, '自訂流派']
  const accents: Accent[] = ['gold', 'ice', 'gas', 'fire']
  const weaponType = DEFAULT_WEAPON_BY_CLASS[input.baseClass] ?? 'crossbow'

  return {
    id: makeCustomId(input.baseClass),
    title: cleanTitle,
    shortTitle,
    subtitle: input.playstyle?.trim() || `${cls.name}（${finalPresets.map((p) => p.name).join('／')}）自訂互動攻略`,
    version: '1.0',
    baseClass: input.baseClass,
    ascendancies: finalPresets.map((p) => p.name),
    tags,
    playstyle: input.playstyle?.trim() || '自訂流派規劃',
    isCustom: true,
    isDemo: false,
    theme: { ...input.theme },

    overview: {
      hero: {
        title: cleanTitle,
        en: `${cls.en} Custom Build`,
        summary: `${cls.name}自訂流派，可在編輯模式自由配置技能、連招、天賦與裝備詞綴。`,
        tags: tags.slice(0, 4).map((label, i) => ({ label, accent: accents[i % accents.length] })),
      },
      identityCards: [],
      ascendancyRoutes: ascRoutes,
      quickKeywords: [cls.name, ...finalPresets.map((p) => p.name), '抗性', '試煉'].slice(0, 5),
    },

    combos: [
      {
        id: 'combo-mapping',
        scenario: 'mapping',
        title: '清圖循環',
        en: 'Mapping Loop',
        accent: 'ice',
        icon: 'map',
        summary: '開啟編輯模式後，可從分頁 3 已選技能點選加入清圖連招步驟。',
        steps: [],
      },
      {
        id: 'combo-bossing',
        scenario: 'bossing',
        title: '打王爆發',
        en: 'Bossing Burst',
        accent: 'fire',
        icon: 'skull',
        summary: '設定頭目戰的破防、增傷與核心爆發施放順序。',
        steps: [],
      },
      {
        id: 'combo-defensive',
        scenario: 'defensive',
        title: '危機保命',
        en: 'Defensive Escape',
        accent: 'gas',
        icon: 'shield',
        summary: '被包圍或吃招時的拉開距離、控場與保命操作。',
        steps: [],
      },
    ],

    playstyleGuide: {
      keybindHints: [
        { key: '左鍵 / 右鍵', skill: '主力清圖技能', reason: '最常施放，方便走位節奏', weaponSet: 'set1' },
        { key: 'Q / E', skill: '爆發／輔助控場技', reason: '精英與頭目戰順手連按', weaponSet: 'set2' },
      ],
      weaponSwapTips: [
        '於遊戲內技能面板展開詳細設定，手動勾選各技能對應的「武器組 I／II」即可按鍵自動無縫切換。',
      ],
    },

    levelingStages: [
      {
        id: 'c-lv-1',
        order: 1,
        range: 'Lv 1～20',
        title: '第一章～第二章：起手與首次試煉',
        accent: 'gold',
        items: [
          { id: 'c-lv-1-1', text: '兌換起手主力技能與基礎輔助寶石。', tag: 'core' },
          { id: 'c-lv-1-2', text: '商店掃跑速鞋與高傷過渡武器。' },
          { id: 'c-lv-1-3', text: '完成第 1 次昇華試煉取得前 2 點昇華。', tag: 'trial' },
        ],
      },
      {
        id: 'c-lv-2',
        order: 2,
        range: 'Lv 21～45',
        title: '第三章～中期：核心技能與二昇',
        accent: 'ice',
        items: [
          { id: 'c-lv-2-1', text: '補齊核心精魂光環與 3～4 連輔助。', tag: 'core' },
          { id: 'c-lv-2-2', text: '完成第 2 次昇華試煉（4/8 點）。', tag: 'trial' },
        ],
      },
      {
        id: 'c-lv-3',
        order: 3,
        range: 'Lv 46～70+',
        title: '進異界～終局成型',
        accent: 'gas',
        items: [
          { id: 'c-lv-3-1', text: '拉滿三元素抗性 75% 並補混沌抗性。' },
          { id: 'c-lv-3-2', text: '完成第 3、4 次昇華試煉（8/8 點）。', tag: 'trial' },
        ],
      },
    ],

    trialNotes: {},

    skills: {
      main: [],
      spirit: [],
      backup: [],
      legend: [
        { tag: 'ice', label: '冰冷／控場', desc: '凍結／冰緩／閃電' },
        { tag: 'gas', label: '毒氣／混沌', desc: '中毒／持續傷' },
        { tag: 'fire', label: '火焰／爆發', desc: '引爆／高傷' },
        { tag: 'phys', label: '物理／攻擊', desc: '基礎物理／投射' },
        { tag: 'utility', label: '功能／光環', desc: '位移／保命／精魂' },
      ],
      progression: [],
    },

    passiveTree: {
      tip: '開啟「編輯模式」即可直接在星盤上點擊新增節點、拉線、切換雙武器組與調整解鎖等級。',
      startNote: `${cls.name}起點（${cls.attrs}）`,
      config: {
        defaultImage: input.baseClass === 'mercenary' ? './images/mercenary-tree.png' : null,
        viewWidth: 1000,
        viewHeight: 1000,
        initialZoom: 1,
        initialPan: { x: 0, y: 0 },
      },
      zones: [
        { id: 'z-start', label: `${cls.name}起點（${cls.attrs}）`, sub: `${cls.en} Start`, x: 500, y: 90, accent: 'gold' },
      ],
      nodes: [
        {
          id: 'n-start',
          name: `${cls.name}起點`,
          en: `${cls.en} Start`,
          x: 500,
          y: 160,
          kind: 'start',
          accent: 'gold',
          unlockLevel: 1,
          stepOrder: 0,
          stageId: 'ps-1',
          connections: [],
          effect: `${cls.name}起始節點（${cls.attrs}）。`,
          reason: '開啟編輯模式後，可點選「新增節點」自動從此處向外拉出你的專屬路線。',
          labelPos: 'top',
          weaponSet: 'shared',
          allocated: true,
        },
      ],
      stages: [
        {
          id: 'ps-1',
          phase: '階段 1',
          range: 'Lv 1～30',
          title: '前期核心輸出與過路',
          accent: 'gold',
          steps: [{ text: '優先拿起點周邊核心增傷與手感大點。' }],
        },
        {
          id: 'ps-2',
          phase: '階段 2',
          range: 'Lv 31～65',
          title: '中期防禦與雙武器專精',
          accent: 'ice',
          steps: [{ text: '補齊主要防禦層、珠寶槽與武器組專精。' }],
        },
        {
          id: 'ps-3',
          phase: '階段 3',
          range: 'Lv 66～85',
          title: '異界終局成型',
          accent: 'gas',
          steps: [{ text: '依裝備詞綴補強暴擊／異常／範圍與生存大點。' }],
        },
      ],
      quickLevels: [
        { level: 15, label: '前期', short: 'Lv 15', stageId: 'ps-1' },
        { level: 30, label: '核心', short: 'Lv 30', stageId: 'ps-1' },
        { level: 50, label: '中期', short: 'Lv 50', stageId: 'ps-2' },
        { level: 65, label: '防禦', short: 'Lv 65', stageId: 'ps-2' },
        { level: 80, label: '終局', short: 'Lv 80+', stageId: 'ps-3' },
      ],
      stageJumpLevels: { 'ps-1': 15, 'ps-2': 50, 'ps-3': 80 },
      defaultSelectedNodeId: 'n-start',
      attributes: [
        { id: 'attr-str', name: '力量', en: 'Strength', share: 35, shareLabel: '約 35%', target: '滿足裝備需求', desc: '生命與力量裝備門檻', color: '#ef4444' },
        { id: 'attr-dex', name: '敏捷', en: 'Dexterity', share: 35, shareLabel: '約 35%', target: '滿足裝備需求', desc: '命中與敏捷寶石門檻', color: '#4ade80' },
        { id: 'attr-int', name: '智慧', en: 'Intelligence', share: 30, shareLabel: '約 30%', target: '滿足裝備需求', desc: '魔力與智慧寶石門檻', color: '#60a5fa' },
      ],
      attributeAnchors: [
        { level: 1, str: 10, dex: 10, int: 10 },
        { level: 30, str: 40, dex: 40, int: 35 },
        { level: 60, str: 75, dex: 75, int: 65 },
        { level: 85, str: 105, dex: 105, int: 90 },
      ],
      pointAnchors: [
        [1, 0],
        [15, 17],
        [30, 34],
        [50, 56],
        [70, 80],
        [85, 98],
      ],
      attributeCheatSheet: '依主力技能與胸甲／武器需求動態調整過路屬性節點。',
      defaultTreeLinks: [],
      ascendancyTrees: ascTrees,
      weaponSetInfo: {
        set1: { label: 'Weapon Set I（紅線）', short: '清圖組', focus: '範圍／手感／控場', skills: ['清圖主力'] },
        set2: { label: 'Weapon Set II（綠線）', short: '打王組', focus: '單體爆發／異常', skills: ['打王爆發'] },
      },
    },

    vendorRegex: {
      items: [
        { id: 'cv-boots', title: '跑速鞋', zh: '移動速度', en: 'movement speed', note: '優先 15%～30% 跑速', icon: 'footprints' },
        { id: 'cv-life', title: '生命抗性裝', zh: '最大生命|抗性', en: 'maximum life|resist', note: '補血量與三抗', icon: 'shield' },
      ],
      note: '每次升級順手掃商店 10 秒。',
      checklist: [
        { id: 'cv-c1', text: '檢查最新基底武器與跑速鞋。' },
        { id: 'cv-c2', text: '順手買帶洞／品質白裝拆解工匠石。' },
      ],
    },

    craftingGuide: {
      title: '過渡裝備自製 3 步驟',
      en: 'Quick Crafting SOP',
      steps: [
        { id: 'cr-1', step: 1, title: '挑高等白裝基底', body: '挑選符合當前等級的最高基底武器或防具。', accent: 'gold' },
        { id: 'cr-2', step: 2, title: '蛻變＋增幅＋富豪', body: '出核心傷害或生命抗性詞綴即升級稀有裝。', accent: 'ice' },
        { id: 'cr-3', step: 3, title: '鑲嵌符文補缺口', body: '武器插物理／元素符文，防具補最缺抗性。', accent: 'gas' },
      ],
    },

    gearAffixes: [
      { id: 'ga-weapon', slot: '主武器', icon: 'crosshair', t1: ['核心基礎傷害', '技能等級'], t2: ['攻擊／施法速度'] },
      { id: 'ga-armour', slot: '頭盔／胸甲', icon: 'shield', t1: ['最大生命', '2～3 條元素抗性'], t2: ['精魂上限'] },
      { id: 'ga-gloves', slot: '手套', icon: 'swords', t1: ['最大生命', '元素抗性'], t2: ['攻擊速度', '附加點傷'] },
      { id: 'ga-boots', slot: '鞋子', icon: 'footprints', t1: ['25%～30% 移動速度', '最大生命'], t2: ['元素抗性'] },
      { id: 'ga-amulet', slot: '項鍊', icon: 'sparkles', t1: ['技能等級', '最大生命'], t2: ['精魂上限', '全屬性'] },
      { id: 'ga-rings', slot: '戒指（×2）', icon: 'ring', t1: ['最大生命', '元素／混沌抗性'], t2: ['附加點傷', '擊殺回魔'] },
    ],

    uniques: { note: '', items: [] },
    endgameDefense: { title: '異界防禦', en: 'Endgame Defense', cards: [] },
    tradePresets: [],
    anointRecipes: [
      {
        id: 'anoint-custom-1',
        tier: 'budget',
        notableName: '過渡目標大點',
        notableEn: 'Budget Notable',
        emotions: ['ire', 'guilt', 'greed'],
        effect: '開啟編輯模式即可點選調整 3 瓶液態情感與目標大點。',
        reason: '低造價過渡塗油。',
      },
    ],
    charmsAndFlasks: {
      beltSlotTip: '優先找 2～3 護符格腰帶，常駐解凍／止血並依頭目替換抗性護符。',
      charms: [
        { ...COMMON_CHARM_PRESETS[0], id: 'charm-thawing' },
        { ...COMMON_CHARM_PRESETS[1], id: 'charm-staunching' },
      ],
      flasks: [
        { id: 'fl-life', kind: 'life', name: '終極生命藥劑', priorityAffixes: ['立即回復部分生命', '充能回復速度'], tip: '保命瞬間拉血線。' },
        { id: 'fl-mana', kind: 'mana', name: '終極魔力藥劑', priorityAffixes: ['增加回復量', '充能上限'], tip: '長時間打王續航。' },
      ],
    },
    recommendedAvoidMapMods: [],
    faq: [],
    notesPlaceholder: '記錄此自訂流派的實戰筆記、裝備市價與優化方向…',
    dpsCalcConfig: {
      defaultWeaponType: weaponType,
      primaryMetric: 'totalDPS',
      tip: '可依流派屬性重點對照 pDPS / eDPS / Total DPS。',
      sampleCurrent: { label: '目前武器', weaponType, physMin: 40, physMax: 90, elemMin: 10, elemMax: 25, aps: 1.5, critChance: 5, extraQuality: 0 },
      sampleCandidate: { label: '比較武器', weaponType, physMin: 55, physMax: 115, elemMin: 15, elemMax: 30, aps: 1.55, critChance: 6, extraQuality: 0 },
    },
    defaultSpiritItems: [
      { id: 'sp-1', name: '灰燼之捷', en: 'Herald of Ash', cost: 30, enabled: true, category: 'aura' },
      { id: 'sp-2', name: '風魔舞者', en: 'Wind Dancer', cost: 30, enabled: false, category: 'aura' },
      { id: 'sp-3', name: '清晰', en: 'Clarity', cost: 10, enabled: false, category: 'support' },
    ],
    defaultResistState: { fire: 50, cold: 50, lightning: 50, chaos: 0, elemTarget: 75, chaosTarget: 75, elemRuneValue: 12, chaosRuneValue: 7 },
  }
}

/** 深度複製任意流派為可自由修改的自訂流派 */
export function cloneAsCustomBuild(source: BuildGuide, customTitle?: string): BuildGuide {
  const cloned = JSON.parse(JSON.stringify(source)) as BuildGuide
  const title = customTitle?.trim() || `${source.title}（自訂）`
  const shortTitle = customTitle?.trim()
    ? customTitle.trim().slice(0, 16)
    : `${source.shortTitle.replace(/（自訂）$/, '')}·自訂`.slice(0, 16)
  return {
    ...cloned,
    id: makeCustomId(source.baseClass),
    title,
    shortTitle,
    isCustom: true,
    isDemo: false,
  }
}
