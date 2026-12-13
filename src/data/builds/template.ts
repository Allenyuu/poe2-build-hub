/**
 * ============================================================================
 *  新職業／新流派空白範本檔（不顯示於選單）
 * ============================================================================
 *  使用方式：
 *  1. 複製此檔案並重新命名，例如：`warrior-titan-slam.ts`
 *  2. 修改下方 `id`（全站唯一英文短名）與所有攻略內容
 *  3. 到 `src/data/builds/index.ts` 匯入並加入 `builtInBuilds` 陣列即可生效！
 *  （或在軟體左上角流派切換器中直接用「匯入自訂流派 JSON」免編譯載入）
 * ============================================================================
 */

import type { BuildGuide } from '../../types/build'

export const newBuildTemplate: BuildGuide = {
  /** 全站唯一流派 ID（將作為存檔命名空間 key，定案後建議不要隨意改名） */
  id: 'my-new-build-id',
  /** 完整流派名稱 */
  title: '職業：流派主標題',
  /** 頂部切換器窄視窗短標題 */
  shortTitle: '職業・簡稱',
  /** 副標題說明 */
  subtitle: '核心技能與昇華簡介',
  /** 適用遊戲版本 */
  version: '1.0',
  /** 基礎職業：mercenary | shadow | warrior | ranger | witch | sorceress | monk | duelist | huntress | druid */
  baseClass: 'warrior',
  /** 適用昇華名稱列表 */
  ascendancies: ['泰坦', '戰爭使者'],
  /** 篩選用標籤 */
  tags: ['拓荒', '低造價'],
  /** 一句話玩法核心 */
  playstyle: '起手技 ➔ 增傷技 ➔ 核心爆發',

  /** 流派專屬配色（切換此流派時動態套用至全站 CSS Variables） */
  theme: {
    gold: '#c8a86b',
    ice: '#38bdf8',
    gas: '#4ade80',
    fire: '#fb923c',
  },

  /** 分頁 1：流派總覽與昇華 */
  overview: {
    hero: {
      title: '流派主標題',
      en: 'Build English Subtitle',
      summary: '一句話總結這個流派的開荒優勢與成型特色。',
      tags: [
        { label: '標籤一', accent: 'gold' },
        { label: '標籤二', accent: 'fire' },
      ],
    },
    identityCards: [
      {
        id: 'tpl-class',
        title: '創角職業',
        en: 'Starting Class',
        icon: 'crosshair',
        accent: 'gold',
        points: ['填寫創角職業與武器取得方式。'],
      },
    ],
    ascendancyRoutes: [
      {
        id: 'tpl-asc-a',
        route: '路線 A',
        name: '昇華名稱',
        en: 'Ascendancy Name',
        tagline: '推薦理由',
        recommended: true,
        accent: 'fire',
        icon: 'flame',
        nodes: [
          { trial: '第 1 次試煉', name: '一昇大點', en: 'Node Name', desc: '說明效果與開荒價值。', highlight: true },
        ],
      },
    ],
    quickKeywords: ['跑速', '試煉', '抗性'],
  },

  /** 實戰三情境連招流程（mapping 清圖 / bossing 打王 / defensive 保命） */
  combos: [
    {
      id: 'tpl-combo-mapping',
      scenario: 'mapping',
      title: '清圖循環',
      en: 'Mapping Loop',
      accent: 'ice',
      icon: 'map',
      summary: '起手技 ➔ 主力清群技，維持高速推進節奏。',
      steps: [
        { action: '起手控場', skills: [{ name: '技能 A', accent: 'ice' }] },
        { action: '主力收割', skills: [{ name: '技能 B', accent: 'fire' }] },
      ],
    },
    {
      id: 'tpl-combo-bossing',
      scenario: 'bossing',
      title: '打王爆發',
      en: 'Bossing Burst',
      accent: 'fire',
      icon: 'skull',
      summary: '破防／印記 ➔ 核心爆發輸出。',
      steps: [
        { action: '掛上增傷', skills: [{ name: '技能 A', accent: 'gas' }] },
        { action: '單體爆發', skills: [{ name: '技能 B', accent: 'fire' }] },
      ],
    },
    {
      id: 'tpl-combo-defensive',
      scenario: 'defensive',
      title: '危機保命',
      en: 'Defensive Escape',
      accent: 'gas',
      icon: 'shield',
      summary: '翻滾拉開 ➔ 反手控場拉出安全空間。',
      steps: [
        { action: '拉開距離', skills: [{ name: '翻滾閃避', accent: 'gold' }] },
        { action: '反手控場', skills: [{ name: '技能 A', accent: 'ice' }] },
      ],
    },
  ],

  /** 選填：鍵位配置與雙武器切換建議（總覽頁預設折疊收合） */
  playstyleGuide: {
    keybindHints: [
      { key: '滑鼠右鍵', skill: '主力清圖技能', reason: '最常使用，走位點射順手', weaponSet: 'set1' },
      { key: 'Q / E', skill: '爆發／引爆技能', reason: '打精英與頭目連按順手', weaponSet: 'set2' },
    ],
    weaponSwapTips: [
      '於遊戲內技能面板展開詳細設定，手動勾選各技能對應的「武器組 I／II」即可按鍵自動切換。',
    ],
  },

  /** 分頁 2：分階段拓荒勾選清單 */
  levelingStages: [
    {
      id: 'tpl-lv-1',
      order: 1,
      range: 'Lv 1～15',
      title: '第一章開荒',
      accent: 'gold',
      items: [{ id: 'tpl-lv-1-1', text: '填寫第一階段要做的事。', tag: 'core' }],
    },
  ],

  /** 選填：覆寫全職業共用永久獎勵表（shared/actRewards.ts）的推薦說明 */
  actRewardOverrides: {},

  /** 選填：補充或覆寫四次試煉門檻表（shared/trials.ts）的流派專屬提醒 */
  trialNotes: {
    'trial-1': { tips: '填寫此流派打絲克瑪試煉的專屬要訣。' },
  },

  /** 分頁 3：技能與輔助寶石連線 */
  skills: {
    legend: [
      { tag: 'ice', label: '冰冷控場', desc: '控場／冰緩' },
      { tag: 'gas', label: '持續異常', desc: '中毒／流血' },
      { tag: 'fire', label: '核心爆發', desc: '火焰／暴擊' },
      { tag: 'phys', label: '物理核心', desc: '物理直傷' },
      { tag: 'utility', label: '功能通用', desc: '位移／範圍' },
    ],
    main: [
      {
        id: 'tpl-gem-1',
        category: '核心主力',
        name: '主力技能',
        en: 'Main Skill',
        unlock: 'Lv 1+',
        tag: 'fire',
        icon: 'flame',
        supports: [{ options: [{ name: '輔助寶石 A', en: 'Support A', tag: 'phys' }] }],
        usage: '填寫實戰一句話定位。',
        /** 選填：折疊式實戰使用說明（施放時機、技巧、過渡替換與品質優先度） */
        usageGuide: {
          timing: '說明對白怪／稀有／頭目何時施放。',
          tips: ['實戰技巧或避坑提醒 1', '實戰技巧或避坑提醒 2'],
          progression: '拓荒前期與後期開孔替換建議。',
          qualityPriority: 'high',
          qualityNote: '簡短說明為何優先投資品質。',
        },
        /** 選填：雙武器組自動切換標示（'set1' 紅標 | 'set2' 綠標 | 'shared' 共用） */
        weaponSet: 'set1',
        weaponSetNote: '選填：武器組切換備註。',
      },
    ],
    spirit: [
      { id: 'tpl-sp-1', name: '核心光環', en: 'Core Aura', tag: 'fire', timing: '第一章開啟', desc: '說明光環效果。' },
    ],
    backup: [],
    /** 選填：依等級階段推薦的技能與輔助放置（鍵位／Weapon Set／中英雙語） */
    progression: [
      {
        id: 'tpl-sk-1',
        range: 'Lv 1～20',
        short: 'Lv 1–20',
        title: '前期開荒配置',
        minLevel: 1,
        maxLevel: 20,
        accent: 'gold',
        summary: '填寫前期技能與輔助放置重點。',
        slots: [
          {
            slotKey: '右鍵',
            name: '主力技能',
            en: 'Main Skill',
            tag: 'fire',
            weaponSet: 'set1',
            gemTier: '1階 Lv.1',
            supports: [{ name: '輔助寶石 A', en: 'Support A', tag: 'phys' }],
          },
        ],
      },
    ],
  },

  /** 分頁 4：天賦樹（defaultImage 設為 null 時自動啟用暗黑星盤降級模式） */
  passiveTree: {
    tip: '可在遊戲天賦樹右上角搜尋關鍵字對照點選。',
    startNote: '起點方位說明。',
    config: {
      defaultImage: null,
      viewWidth: 1000,
      viewHeight: 760,
      initialZoom: 1,
      initialPan: { x: 0, y: 0 },
    },
    zones: [{ id: 'tpl-z-1', label: '職業起點', sub: 'Start', x: 250, y: 120, accent: 'gold' }],
    nodes: [
      {
        id: 'tpl-n-start',
        name: '職業起點',
        x: 250,
        y: 220,
        kind: 'start',
        accent: 'gold',
        unlockLevel: 1,
        stepOrder: 0,
        stageId: 'tpl-tree-1',
        connections: ['tpl-n-1'],
        effect: '起點。',
        reason: '出發方向。',
      },
      {
        id: 'tpl-n-1',
        name: '第一個大點',
        en: 'First Notable',
        x: 420,
        y: 220,
        kind: 'notable',
        glyph: 'crossbow',
        accent: 'fire',
        unlockLevel: 10,
        stepOrder: 8,
        stageId: 'tpl-tree-1',
        connections: ['tpl-n-start'],
        effect: '核心效果說明。',
        reason: '為什麼要點它。',
        /** 選填：指定武器專精組（'shared' 金線 | 'set1' 紅線 | 'set2' 綠線；珠寶槽與基石天賦固定 shared） */
        weaponSet: 'set1',
      },
    ],
    stages: [
      {
        id: 'tpl-tree-1',
        phase: '階段 1',
        range: 'Lv 1～30',
        title: '前期核心路線',
        accent: 'gold',
        steps: [{ label: '方向', text: '填寫點法說明。' }],
      },
    ],
    quickLevels: [
      { level: 15, label: 'Lv 15', short: 'Lv 15', stageId: 'tpl-tree-1' },
      { level: 30, label: 'Lv 30', short: 'Lv 30', stageId: 'tpl-tree-1' },
      { level: 50, label: 'Lv 50', short: 'Lv 50', stageId: 'tpl-tree-1' },
      { level: 65, label: 'Lv 65', short: 'Lv 65', stageId: 'tpl-tree-1' },
      { level: 80, label: 'Lv 80+', short: 'Lv 80+', stageId: 'tpl-tree-1' },
    ],
    stageJumpLevels: { 'tpl-tree-1': 15 },
    defaultSelectedNodeId: 'tpl-n-1',
    attributes: [
      { id: 'attr-str', name: '力量', en: 'Strength', share: 60, shareLabel: '約 60%', target: '主力屬性', desc: '血量與重武需求。', color: '#ef4444' },
      { id: 'attr-dex', name: '敏捷', en: 'Dexterity', share: 20, shareLabel: '約 20%', target: '夠用即可', desc: '命中需求。', color: '#4ade80' },
      { id: 'attr-int', name: '智慧', en: 'Intelligence', share: 20, shareLabel: '約 20%', target: '夠用即可', desc: '輔助寶石需求。', color: '#60a5fa' },
    ],
    attributeAnchors: [
      { level: 1, str: 12, dex: 8, int: 8 },
      { level: 30, str: 65, dex: 24, int: 24 },
      { level: 70, str: 135, dex: 40, int: 40 },
    ],
    pointAnchors: [
      [1, 0],
      [30, 34],
      [70, 80],
    ],
    attributeCheatSheet: '**防卡裝小抄**：找兜帽人花金幣即可隨時調整單一 `+5 屬性點`。',
    defaultTreeLinks: [{ id: 'tpl-link-1', title: 'PoE2DB', url: 'https://poe2db.tw/tw/' }],
    /** 選填：雙武器組（Weapon Set I / II）策略說明 */
    weaponSetInfo: {
      set1: { label: 'Set I（清圖組）', short: 'Set I 清圖', focus: '填寫第一組武器天賦方向。', skills: ['主力清圖技'] },
      set2: { label: 'Set II（打王組）', short: 'Set II 打王', focus: '填寫第二組武器天賦方向。', skills: ['單體爆發技'] },
      maxPointsHint: '透過《專精之書》取得武器專精點數，不可用於點珠寶槽或基石天賦（Keystone）。',
    },
    /** 選填：昇華天賦樹（支援多條昇華分支，每條 0～8 點對應 1～4 次試煉） */
    ascendancyTrees: [
      {
        id: 'tpl-asc-tree-1',
        name: '昇華名稱',
        en: 'Ascendancy Name',
        tagline: '昇華路線定位簡介',
        recommended: true,
        accent: 'fire',
        defaultImage: null,
        viewWidth: 900,
        viewHeight: 640,
        nodes: [
          { id: 'tpl-as-0', name: '昇華起點', en: 'Start', x: 450, y: 540, kind: 'start', trialUnlock: 0, pointOrder: 0, connections: ['tpl-as-1'], effect: '起點', reason: '起點' },
          { id: 'tpl-as-1', name: '1 昇過路小點', x: 350, y: 420, kind: 'small', trialUnlock: 1, pointOrder: 1, connections: ['tpl-as-0', 'tpl-as-2'], effect: '過路小點', reason: '1 昇第 1 點' },
          { id: 'tpl-as-2', name: '1 昇核心大點', en: 'First Ascendancy Notable', x: 260, y: 300, kind: 'notable', glyph: 'flame', trialUnlock: 1, pointOrder: 2, connections: ['tpl-as-1'], effect: '填寫核心大點效果', reason: '第 1 次試煉取得' },
        ],
      },
    ],
  },

  /** 分頁 5：商店過濾、製作、詞綴、市集與輿圖避雷 */
  vendorRegex: {
    items: [{ id: 'tpl-vs-1', title: '跑速鞋快篩', zh: '移動速度', en: 'movement speed', note: '升級必掃', icon: 'footprints' }],
    note: '可點擊鉛筆微調字串。',
    checklist: [{ id: 'tpl-vc-1', text: '檢查最新等級武器與跑速鞋。' }],
  },
  craftingGuide: {
    title: '基礎通貨過渡武器製作 SOP',
    en: 'Budget Weapon Crafting',
    steps: [{ id: 'tpl-cr-1', step: 1, title: '挑基底', body: '挑選最高等級白色基底。', accent: 'gold' }],
  },
  gearAffixes: [{ id: 'tpl-af-1', slot: '武器', icon: 'swords', t1: ['高物理傷'], t2: ['攻速'] }],
  uniques: { note: '全黃裝即可順刷。', items: [] },
  endgameDefense: { title: '異界防禦策略', en: 'Endgame Defense', cards: [] },
  tradePresets: [
    {
      id: 'tpl-trade-1',
      title: '過渡主力武器',
      subtitle: '依流派主屬性篩選',
      icon: 'swords',
      accent: 'gold',
      budgetTip: '預算優先花在武器與鞋子。',
      filters: [{ zh: '附加 # 至 # 物理傷害', en: 'Adds # to # Physical Damage' }],
    },
  ],
  recommendedAvoidMapMods: ['ws-recovery', 'ws-maxres'],
  /** 選填：項鍊塗油配方（Liquid Emotions） */
  anointRecipes: [
    {
      id: 'tpl-anoint-1',
      tier: 'budget',
      notableName: '過渡塗油大點',
      notableEn: 'Budget Notable',
      emotions: ['ire', 'guilt', 'greed'],
      effect: '填寫大點效果。',
      reason: '低造價過渡省點推薦。',
    },
  ],
  /** 選填：腰帶護符（Charms）與藥水配置 */
  charmsAndFlasks: {
    beltSlotTip: '優先 2～3 格護符腰帶＋最大生命＋抗性。',
    charms: [
      { id: 'tpl-charm-1', name: '解凍護符', en: 'Thawing Charm', role: 'core', accent: 'ice', trigger: '防冰凍常駐', desc: '預防被冰凍在原地暴斃。' },
    ],
    flasks: [
      { id: 'tpl-flask-1', kind: 'life', name: '高階生命藥水', priorityAffixes: ['立即回復', '增加回復量'], tip: '每章節同步換新階血瓶。' },
    ],
  },
  /** 選填：異界輿圖機制相性、碑牌（Tablets）與預兆（Omens）策略 */
  atlasStrategy: {
    summary: '填寫此流派最擅長的異界機制方向。',
    mechanics: [
      { id: 'tpl-at-1', name: '裂隙', en: 'Breach', rating: 'S', accent: 'fire', reason: '填寫相性理由。', keyTip: '填寫搭配碑牌要訣。' },
    ],
    tabletPriorities: ['物品數量（Quantity）＋稀有怪物數量'],
    omenTips: ['衝等常駐改善之兆防掉經驗'],
  },
  faq: [{ id: 'tpl-faq-1', q: '常見問題？', checks: ['檢查武器等級與抗性。'] }],
  notesPlaceholder: '輸入此流派專屬實戰筆記…',

  /** 分頁 6：實戰工具箱預設值 */
  dpsCalcConfig: {
    defaultWeaponType: 'mace2h',
    primaryMetric: 'pDPS',
    tip: '此流派優先看重物理 pDPS。',
    sampleCurrent: { label: '目前武器', weaponType: 'mace2h', physMin: 50, physMax: 110, elemMin: 0, elemMax: 0, aps: 1.2, critChance: 5, extraQuality: 0 },
    sampleCandidate: { label: '新武器', weaponType: 'mace2h', physMin: 68, physMax: 145, elemMin: 0, elemMax: 0, aps: 1.25, critChance: 5, extraQuality: 0 },
  },
  defaultSpiritItems: [{ id: 'tpl-sp-item-1', name: '核心光環', en: 'Core Aura', cost: 30, enabled: true, category: 'aura' }],
  defaultResistState: { fire: 50, cold: 50, lightning: 50, chaos: 0, elemTarget: 75, chaosTarget: 75, elemRuneValue: 12, chaosRuneValue: 7 },
}
