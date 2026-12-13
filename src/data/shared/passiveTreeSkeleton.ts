import type { Accent, AttrNodeType, BaseClassId, NotableGlyph, PassiveTreeNode, PassiveTreeZone } from '../../types/build'

export type PassiveSectorId = 'int' | 'dex_int' | 'dex' | 'str_dex' | 'str' | 'str_int'

export interface SkeletonEdge {
  a: string
  b: string
}

export interface SharedPassiveSkeleton {
  viewWidth: number
  viewHeight: number
  center: { x: number; y: number }
  nodes: PassiveTreeNode[]
  edges: SkeletonEdge[]
  zones: PassiveTreeZone[]
}

const VIEW_W = 1800
const VIEW_H = 1800
const CX = 900
const CY = 900

function polar(deg: number, r: number): { x: number; y: number } {
  const rad = (deg * Math.PI) / 180
  return {
    x: Math.round((CX + Math.cos(rad) * r) * 10) / 10,
    y: Math.round((CY + Math.sin(rad) * r) * 10) / 10,
  }
}

interface SectorSpec {
  id: PassiveSectorId
  angleDeg: number
  label: string
  sub: string
  startName: string
  startEn: string
  attrType: AttrNodeType
  accent: Accent
  smallStatName: string
  smallStatEn: string
  smallStatEffect: string
  smallTags: string[]
  keystone: {
    id: string
    name: string
    en: string
    effect: string
    reason: string
    glyph: NotableGlyph
    tags: string[]
  }
  notables: [
    {
      id: string
      name: string
      en: string
      effect: string
      reason: string
      glyph: NotableGlyph
      tags: string[]
      smallLabel: string
      smallEn: string
      smallEffect: string
    },
    {
      id: string
      name: string
      en: string
      effect: string
      reason: string
      glyph: NotableGlyph
      tags: string[]
      smallLabel: string
      smallEn: string
      smallEffect: string
    },
    {
      id: string
      name: string
      en: string
      effect: string
      reason: string
      glyph: NotableGlyph
      tags: string[]
      smallLabel: string
      smallEn: string
      smallEffect: string
    },
  ]
}

const SECTORS: SectorSpec[] = [
  {
    id: 'int',
    angleDeg: -90,
    label: '智慧星域（女巫／法師）',
    sub: 'Intelligence · Witch / Sorceress',
    startName: '智慧起點（女巫／法師）',
    startEn: 'Witch / Sorceress Start',
    attrType: 'int',
    accent: 'ice',
    smallStatName: '法術與魔力過路',
    smallStatEn: 'Spell & Mana',
    smallStatEffect: '+10% 法術傷害、+5 智慧。',
    smallTags: ['法術', 'spell', '魔力', 'mana', '智慧', 'int'],
    keystone: {
      id: 'sk-ks-mom',
      name: '心靈昇華',
      en: 'Mind Over Matter',
      effect: '所有承受傷害優先由魔力扣除，魔力回復率降低 50%。',
      reason: '高魔力法師與大法師流派核心生存基石。',
      glyph: 'shield',
      tags: ['基石', 'keystone', '魔力', 'mana', '防禦', '法術', 'spell'],
    },
    notables: [
      {
        id: 'sk-int-n1',
        name: '秘法洪流',
        en: 'Raw Power',
        effect: '+20% 法術傷害、+8% 施法速度、+10 智慧。',
        reason: '法系起手最高性價比輸出與施法手感大點。',
        glyph: 'flame',
        tags: ['法術', 'spell', '施法速度', 'cast', '傷害', '智慧'],
        smallLabel: '法術傷害',
        smallEn: 'Spell Damage',
        smallEffect: '+10% 法術傷害。',
      },
      {
        id: 'sk-int-n2',
        name: '充能護盾',
        en: 'Enhanced Barrier',
        effect: '+25% 最大能量護盾、+20% 能量護盾充能速度。',
        reason: '女巫與法師進入異界必備的能量護盾核心防禦大點。',
        glyph: 'shield',
        tags: ['能量護盾', 'es', 'energy shield', '防禦', '充能', '抗性'],
        smallLabel: '最大能量護盾',
        smallEn: 'Energy Shield',
        smallEffect: '+12% 最大能量護盾。',
      },
      {
        id: 'sk-int-n3',
        name: '冰雷元素精通',
        en: 'Thin Ice & Storm',
        effect: '+25% 元素傷害、+20% 冰凍與感電累積、+15 精魂或魔力上限。',
        reason: '全面放大冰霜、閃電法術與異常狀態爆發。',
        glyph: 'snowflake',
        tags: ['冰凍', 'freeze', '閃電', 'lightning', '元素', 'elemental', '精魂', 'spirit', '召喚', 'minion'],
        smallLabel: '元素異常累積',
        smallEn: 'Elemental Ailments',
        smallEffect: '+12% 元素傷害與異常累積。',
      },
    ],
  },
  {
    id: 'dex_int',
    angleDeg: -30,
    label: '敏智星域（武僧／暗影）',
    sub: 'Dex / Int · Monk / Shadow',
    startName: '敏智起點（武僧／暗影）',
    startEn: 'Monk / Shadow Start',
    attrType: 'hybrid',
    accent: 'ice',
    smallStatName: '暴擊與閃避護盾',
    smallStatEn: 'Crit & Evasion/ES',
    smallStatEffect: '+10% 暴擊率或 +10% 閃避與能量護盾。',
    smallTags: ['暴擊', 'crit', '閃避', 'evasion', '能量護盾', 'es', '武僧', '暗影'],
    keystone: {
      id: 'sk-ks-ci',
      name: '異靈之體',
      en: 'Chaos Inoculation',
      effect: '最大生命變為 1，完全免疫混沌傷害與流血穿盾風險。',
      reason: '高能量護盾武僧、暗影與法師終局防混傷基石。',
      glyph: 'shield',
      tags: ['基石', 'keystone', '混沌', 'chaos', '能量護盾', 'es', '防禦'],
    },
    notables: [
      {
        id: 'sk-di-n1',
        name: '致死穿心',
        en: 'Heartstopping',
        effect: '+35% 暴擊率、+25% 暴擊傷害加成。',
        reason: '武僧長杖、暗影匕首與陷阱高暴擊流派核心倍率點。',
        glyph: 'skull',
        tags: ['暴擊', 'crit', 'critical', '暴傷', '傷害', '長杖', '匕首'],
        smallLabel: '暴擊機率',
        smallEn: 'Critical Chance',
        smallEffect: '+12% 暴擊機率。',
      },
      {
        id: 'sk-di-n2',
        name: '幽影庇護',
        en: 'Spectral Ward',
        effect: '依胸甲閃避值獲得額外最大能量護盾、+20% 閃避與護盾。',
        reason: '搭配靈體之舞（Ghost Dance）大幅拉高有效血量。',
        glyph: 'shield',
        tags: ['閃避', 'evasion', '能量護盾', 'es', '防禦', '靈體之舞'],
        smallLabel: '閃避與護盾',
        smallEn: 'Evasion & ES',
        smallEffect: '+12% 閃避值與能量護盾。',
      },
      {
        id: 'sk-di-n3',
        name: '寒霜迅雷',
        en: 'Stormcharged',
        effect: '暴擊後獲得 +30% 元素傷害與 +25% 冰凍／感電累積。',
        reason: '強化冰霜與閃電近戰／陷阱清圖手感與連鎖控場。',
        glyph: 'snowflake',
        tags: ['冰凍', 'freeze', '閃電', 'lightning', '暴擊', 'crit', '元素', '精魂'],
        smallLabel: '元素攻擊傷害',
        smallEn: 'Elemental Attacks',
        smallEffect: '+10% 攻擊元素傷害。',
      },
    ],
  },
  {
    id: 'dex',
    angleDeg: 30,
    label: '敏捷星域（遊俠／女獵人）',
    sub: 'Dexterity · Ranger / Huntress',
    startName: '敏捷起點（遊俠／女獵人）',
    startEn: 'Ranger / Huntress Start',
    attrType: 'dex',
    accent: 'gas',
    smallStatName: '投射物與攻速過路',
    smallStatEn: 'Projectile & Speed',
    smallStatEffect: '+10% 投射物傷害、+4% 攻擊速度。',
    smallTags: ['投射物', 'projectile', '弓', 'bow', '長矛', 'spear', '攻速', '敏捷', 'dex'],
    keystone: {
      id: 'sk-ks-acro',
      name: '雜技特技',
      en: 'Acrobatics',
      effect: '閃避可躲避所有類型擊中（包含範圍技與法術），閃避值降低 70%。',
      reason: '純閃避遊俠與女獵人極限閃招防禦基石。',
      glyph: 'shield',
      tags: ['基石', 'keystone', '閃避', 'evasion', '防禦', '跑速'],
    },
    notables: [
      {
        id: 'sk-dex-n1',
        name: '羽箭精準',
        en: 'Fletching',
        effect: '+25% 投射物傷害、+20% 投射物速度、+10% 攻擊速度。',
        reason: '弓箭、長矛與十字弓投射物起手必拿高效率增傷大點。',
        glyph: 'crossbow',
        tags: ['投射物', 'projectile', '弓', 'bow', '長矛', 'spear', '攻速', '速度'],
        smallLabel: '投射物傷害',
        smallEn: 'Projectile Damage',
        smallEffect: '+10% 投射物傷害。',
      },
      {
        id: 'sk-dex-n2',
        name: '疾風步履',
        en: 'Blur & Escape',
        effect: '+8% 移動速度、+25% 閃避值、+15% 異常狀態門檻。',
        reason: '大幅改善刷圖跑速與走位閃招容錯。',
        glyph: 'reload',
        tags: ['移動速度', '跑速', 'movement', '閃避', 'evasion', '防禦'],
        smallLabel: '閃避與移速',
        smallEn: 'Evasion & Speed',
        smallEffect: '+12% 閃避值與 +2% 移動速度。',
      },
      {
        id: 'sk-dex-n3',
        name: '劇毒與霜矢',
        en: 'Venomous Barrage',
        effect: '+25% 中毒與異常狀態幅度、+20% 冰凍累積、+15% 暴擊率。',
        reason: '同時支援毒弓、冰箭與元素長矛流派爆發。',
        glyph: 'grenade',
        tags: ['中毒', 'poison', '毒氣', '冰凍', 'freeze', '暴擊', 'crit', '異常'],
        smallLabel: '異常與毒傷',
        smallEn: 'Ailment Damage',
        smallEffect: '+12% 中毒與異常傷害。',
      },
    ],
  },
  {
    id: 'str_dex',
    angleDeg: 90,
    label: '力敏星域（傭兵／決鬥者）',
    sub: 'Str / Dex · Mercenary / Duelist',
    startName: '力敏起點（傭兵／決鬥者）',
    startEn: 'Mercenary / Duelist Start',
    attrType: 'hybrid',
    accent: 'gold',
    smallStatName: '十字弓與護甲閃避',
    smallStatEn: 'Crossbow & Armour/Evasion',
    smallStatEffect: '+10% 投射物／物理傷害或 +10% 護甲閃避。',
    smallTags: ['十字弓', 'crossbow', '投射物', 'projectile', '手榴彈', '擲彈', 'grenade', '護甲', '閃避'],
    keystone: {
      id: 'sk-ks-pb',
      name: '零點射擊',
      en: 'Point Blank',
      effect: '近距離投射物擊中造成最多 30% 更多傷害，遠距離傷害衰減。',
      reason: '貼臉散射十字弓與高爆發投射流派特化基石。',
      glyph: 'crossbow',
      tags: ['基石', 'keystone', '投射物', 'projectile', '十字弓', '傷害'],
    },
    notables: [
      {
        id: 'sk-sd-n1',
        name: '疾速裝填',
        en: 'Rapid Reload',
        effect: '+40% 十字弓裝填速度、+15% 投射物傷害。',
        reason: '大幅縮短換彈延遲，彈藥連招流暢不卡手。',
        glyph: 'reload',
        tags: ['裝填', 'reload', '十字弓', 'crossbow', '投射物', '攻速'],
        smallLabel: '戰弩裝填速度',
        smallEn: 'Reload Speed',
        smallEffect: '+15% 十字弓裝填速度。',
      },
      {
        id: 'sk-sd-n2',
        name: '擲彈兵與集束炸彈',
        en: 'Grenadier & Cluster',
        effect: '擲彈 +1 冷卻充能上限、額外投射物與 +15% 範圍效果。',
        reason: '毒氣與爆炸擲彈流派最核心的鋪場與爆發大點。',
        glyph: 'grenade',
        tags: ['手榴彈', '擲彈', 'grenade', '範圍', 'aoe', '冷卻', '爆炸', '毒氣'],
        smallLabel: '擲彈傷害範圍',
        smallEn: 'Grenade AoE',
        smallEffect: '+12% 擲彈傷害與範圍。',
      },
      {
        id: 'sk-sd-n3',
        name: '容錯裝備',
        en: 'Tolerant Equipment',
        effect: '+25% 護甲與閃避值、+10% 全部元素抗性與流血防護。',
        reason: '進異界前一次穩固雙防與元素抗性的高 CP 值防禦大點。',
        glyph: 'shield',
        tags: ['護甲', 'armour', '閃避', 'evasion', '抗性', 'resistance', '防禦', '生命', 'life'],
        smallLabel: '護甲與閃避',
        smallEn: 'Armour & Evasion',
        smallEffect: '+12% 護甲與閃避值。',
      },
    ],
  },
  {
    id: 'str',
    angleDeg: 150,
    label: '力量星域（戰士）',
    sub: 'Strength · Warrior',
    startName: '力量起點（戰士）',
    startEn: 'Warrior Start',
    attrType: 'str',
    accent: 'fire',
    smallStatName: '物理近戰與生命護甲',
    smallStatEn: 'Melee & Life/Armour',
    smallStatEffect: '+12% 近戰物理傷害、+10 力量／護甲。',
    smallTags: ['力量', 'str', '生命', 'life', '護甲', 'armour', '近戰', 'melee', '猛擊', 'slam'],
    keystone: {
      id: 'sk-ks-rt',
      name: '必中（堅毅之心）',
      en: 'Resolute Technique',
      effect: '你的攻擊永遠不會被閃避（100% 命中），但永遠不會造成暴擊。',
      reason: '純力量戰士與非暴擊物理流派免撐命中核心基石。',
      glyph: 'skull',
      tags: ['基石', 'keystone', '命中', '近戰', 'melee', '力量', '物理'],
    },
    notables: [
      {
        id: 'sk-str-n1',
        name: '泰坦重擊',
        en: 'Titanic Might',
        effect: '+30% 近戰與猛擊傷害、+25% 暈眩累積、+15% 範圍效果。',
        reason: '戰士開荒打王重暈與猛擊清群的核心輸出點。',
        glyph: 'flame',
        tags: ['近戰', 'melee', '猛擊', 'slam', '暈眩', 'stun', '範圍', 'aoe', '物理'],
        smallLabel: '近戰物理傷害',
        smallEn: 'Melee Physical',
        smallEffect: '+12% 近戰物理傷害。',
      },
      {
        id: 'sk-str-n2',
        name: '鋼鐵壁壘',
        en: 'Ironclad Bastion',
        effect: '+35% 護甲值、+3% 最大生命回復、+1% 最大火焰抗性。',
        reason: '站樁硬扛高階頭目與物理齊射的核心坦度大點。',
        glyph: 'shield',
        tags: ['生命', 'life', '護甲', 'armour', '抗性', 'resistance', '防禦', '回復'],
        smallLabel: '生命與護甲',
        smallEn: 'Life & Armour',
        smallEffect: '+15% 護甲值與生命回復。',
      },
      {
        id: 'sk-str-n3',
        name: '戰吼餘震',
        en: 'Aftershock Slam',
        effect: '+20% 戰吼冷卻時間恢復率、猛擊機率觸發額外範圍餘震。',
        reason: '放大戰吼爆發與圖騰／猛擊覆蓋範圍。',
        glyph: 'aoe',
        tags: ['戰吼', 'warcry', '圖騰', 'totem', '範圍', 'aoe', '冷卻', '火焰', 'fire'],
        smallLabel: '範圍與圖騰',
        smallEn: 'Area & Totem',
        smallEffect: '+10% 範圍效果與圖騰傷害。',
      },
    ],
  },
  {
    id: 'str_int',
    angleDeg: -150,
    label: '力智星域（德魯伊／聖堂）',
    sub: 'Str / Int · Druid / Templar',
    startName: '力智起點（德魯伊／聖堂）',
    startEn: 'Druid / Templar Start',
    attrType: 'hybrid',
    accent: 'gold',
    smallStatName: '元素與生命護盾',
    smallStatEn: 'Elemental & Life/ES',
    smallStatEffect: '+10% 元素傷害、+10% 護甲與能量護盾。',
    smallTags: ['元素', 'elemental', '火焰', 'fire', '生命', 'life', '能量護盾', 'es', '精魂', 'spirit', '德魯伊'],
    keystone: {
      id: 'sk-ks-zo',
      name: '狂熱誓言',
      en: "Zealot's Oath",
      effect: '過量生命回復轉為套用於能量護盾回復。',
      reason: '力智複合護甲＋能量護盾與變身續航核心基石。',
      glyph: 'shield',
      tags: ['基石', 'keystone', '生命', 'life', '回復', '能量護盾', 'es', '防禦'],
    },
    notables: [
      {
        id: 'sk-si-n1',
        name: '自然烈焰',
        en: 'Primal Fire',
        effect: '+25% 火焰與元素傷害、+20% 範圍效果、+25% 點燃幅度。',
        reason: '自然元素法術、圖騰與火系爆發主力增傷大點。',
        glyph: 'flame',
        tags: ['火焰', 'fire', '元素', 'elemental', '法術', 'spell', '範圍', 'aoe'],
        smallLabel: '元素範圍傷害',
        smallEn: 'Elemental AoE',
        smallEffect: '+10% 元素與範圍傷害。',
      },
      {
        id: 'sk-si-n2',
        name: '神聖庇護',
        en: 'Sacred Aegis',
        effect: '+20% 護甲與能量護盾、+12% 全部元素抗性、+15 最大生命。',
        reason: '大幅減輕裝備湊抗壓力並補齊雙防基底。',
        glyph: 'shield',
        tags: ['生命', 'life', '抗性', 'resistance', '護甲', 'armour', '能量護盾', 'es', '防禦'],
        smallLabel: '抗性與護盾',
        smallEn: 'Resist & Armour/ES',
        smallEffect: '+6% 全部元素抗性與防禦。',
      },
      {
        id: 'sk-si-n3',
        name: '靈魂共鳴',
        en: 'Spirit Resonance',
        effect: '+20% 魔力回復率、+15% 光環與召喚／圖騰效能、+10 精魂參考加成。',
        reason: '強化精魂光環、召喚與多圖騰流派整體效率。',
        glyph: 'turret',
        tags: ['精魂', 'spirit', '魔力', 'mana', '圖騰', 'totem', '召喚', 'minion', '光環'],
        smallLabel: '精魂與魔力',
        smallEn: 'Spirit & Mana',
        smallEffect: '+10% 魔力回復與圖騰／召喚傷。',
      },
    ],
  },
]

export const CLASS_START_NODE_ID: Record<BaseClassId, string> = {
  witch: 'sk-start-int',
  sorceress: 'sk-start-int',
  monk: 'sk-start-dex_int',
  shadow: 'sk-start-dex_int',
  ranger: 'sk-start-dex',
  huntress: 'sk-start-dex',
  mercenary: 'sk-start-str_dex',
  duelist: 'sk-start-str_dex',
  warrior: 'sk-start-str',
  druid: 'sk-start-str_int',
}

function buildSharedSkeleton(): SharedPassiveSkeleton {
  const nodes: PassiveTreeNode[] = []
  const edgeList: SkeletonEdge[] = []
  const nodeMap = new Map<string, PassiveTreeNode>()

  const addNode = (node: PassiveTreeNode) => {
    nodes.push(node)
    nodeMap.set(node.id, node)
  }

  const link = (aId: string, bId: string) => {
    const a = nodeMap.get(aId)
    const b = nodeMap.get(bId)
    if (!a || !b || aId === bId) return
    if (!a.connections.includes(bId)) a.connections.push(bId)
    if (!b.connections.includes(aId)) b.connections.push(aId)
    edgeList.push({ a: aId, b: bId })
  }

  const zones: PassiveTreeZone[] = []

  // 1. 建立 6 大屬性方位起點與中圈樞紐、珠寶槽、3 個大點群與 1 個外圈基石
  SECTORS.forEach((sec, sIdx) => {
    const startId = `sk-start-${sec.id}`
    const pStart = polar(sec.angleDeg, 225)
    addNode({
      id: startId,
      name: sec.startName,
      en: sec.startEn,
      x: pStart.x,
      y: pStart.y,
      kind: 'start',
      attrType: sec.attrType,
      accent: sec.accent,
      unlockLevel: 1,
      stepOrder: 0,
      stageId: 'ps-1',
      connections: [],
      effect: `${sec.startName}，點擊周圍任何節點即可由起點自動尋路連通配點。`,
      reason: '全職業共用環狀天賦樹的職業起始位置。',
      labelPos: sec.angleDeg === -90 ? 'top' : sec.angleDeg === 90 ? 'bottom' : sec.angleDeg > -90 && sec.angleDeg < 90 ? 'right' : 'left',
      allocated: false,
      sector: sec.id,
      tags: ['起點', 'start', sec.id, ...sec.smallTags],
    })

    const zPos = polar(sec.angleDeg, 128)
    zones.push({
      id: `sk-z-${sec.id}`,
      label: sec.label,
      sub: sec.sub,
      x: zPos.x,
      y: zPos.y,
      accent: sec.accent,
    })

    // 起點往中圈樞紐的 2 顆主幹輻射小點
    const spoke1Id = `sk-${sec.id}-sp1`
    const spoke2Id = `sk-${sec.id}-sp2`
    const hubId = `sk-${sec.id}-hub`
    const pSp1 = polar(sec.angleDeg, 305)
    const pSp2 = polar(sec.angleDeg, 385)
    const pHub = polar(sec.angleDeg, 465)

    addNode({
      id: spoke1Id,
      name: sec.smallStatName,
      en: sec.smallStatEn,
      x: pSp1.x,
      y: pSp1.y,
      kind: 'small',
      attrType: sec.attrType,
      accent: sec.accent,
      unlockLevel: 3,
      stepOrder: sIdx * 10 + 1,
      stageId: 'ps-1',
      connections: [],
      effect: sec.smallStatEffect,
      reason: '出門主幹必經節點。',
      allocated: false,
      sector: sec.id,
      tags: sec.smallTags,
    })
    addNode({
      id: spoke2Id,
      name: '屬性旅行點 (+5)',
      en: 'Attribute Travel',
      x: pSp2.x,
      y: pSp2.y,
      kind: 'attr',
      attrType: sec.attrType,
      accent: sec.accent,
      unlockLevel: 5,
      stepOrder: sIdx * 10 + 2,
      stageId: 'ps-1',
      connections: [],
      effect: '可選 +5 力量／敏捷／智慧（依裝備與寶石需求切換）。',
      reason: '通往中圈核心大點與珠寶插槽。',
      allocated: false,
      sector: sec.id,
      tags: ['屬性', 'attribute', '力量', '敏捷', '智慧', ...sec.smallTags],
    })
    addNode({
      id: hubId,
      name: `${sec.label.slice(0, 4)}樞紐`,
      en: `${sec.id.toUpperCase()} Hub`,
      x: pHub.x,
      y: pHub.y,
      kind: 'attr',
      attrType: sec.attrType,
      accent: sec.accent,
      unlockLevel: 8,
      stepOrder: sIdx * 10 + 3,
      stageId: 'ps-1',
      connections: [],
      effect: '+5 任意屬性；向左右延伸核心大點群與外圈珠寶槽。',
      reason: '區域交通樞紐，連接三大核心天賦叢集。',
      allocated: false,
      sector: sec.id,
      tags: ['屬性', '樞紐', 'hub', ...sec.smallTags],
    })

    link(startId, spoke1Id)
    link(spoke1Id, spoke2Id)
    link(spoke2Id, hubId)

    // 3 組核心大點叢集（左翼 -16°、右翼 +16°、外翼 0°）
    const clusterOffsets = [
      { ang1: sec.angleDeg - 13, r1: 495, ang2: sec.angleDeg - 19, r2: 565, angN: sec.angleDeg - 14, rN: 635, lv: 12 },
      { ang1: sec.angleDeg + 13, r1: 495, ang2: sec.angleDeg + 19, r2: 565, angN: sec.angleDeg + 14, rN: 635, lv: 18 },
      { ang1: sec.angleDeg - 6, r1: 585, ang2: sec.angleDeg + 6, r2: 655, angN: sec.angleDeg, rN: 705, lv: 28 },
    ]

    sec.notables.forEach((notable, nIdx) => {
      const c = clusterOffsets[nIdx]
      const s1Id = `${notable.id}-s1`
      const s2Id = `${notable.id}-s2`
      const p1 = polar(c.ang1, c.r1)
      const p2 = polar(c.ang2, c.r2)
      const pN = polar(c.angN, c.rN)

      addNode({
        id: s1Id,
        name: notable.smallLabel,
        en: notable.smallEn,
        x: p1.x,
        y: p1.y,
        kind: 'small',
        attrType: sec.attrType,
        accent: sec.accent,
        unlockLevel: c.lv - 2,
        stepOrder: sIdx * 10 + nIdx * 3 + 4,
        stageId: nIdx === 2 ? 'ps-2' : 'ps-1',
        connections: [],
        effect: notable.smallEffect,
        reason: `通往「${notable.name}」前置小點。`,
        allocated: false,
        sector: sec.id,
        tags: notable.tags,
      })
      addNode({
        id: s2Id,
        name: notable.smallLabel,
        en: notable.smallEn,
        x: p2.x,
        y: p2.y,
        kind: 'small',
        attrType: sec.attrType,
        accent: sec.accent,
        unlockLevel: c.lv - 1,
        stepOrder: sIdx * 10 + nIdx * 3 + 5,
        stageId: nIdx === 2 ? 'ps-2' : 'ps-1',
        connections: [],
        effect: notable.smallEffect,
        reason: `通往「${notable.name}」前置小點。`,
        allocated: false,
        sector: sec.id,
        tags: notable.tags,
      })
      addNode({
        id: notable.id,
        name: notable.name,
        en: notable.en,
        x: pN.x,
        y: pN.y,
        kind: 'notable',
        glyph: notable.glyph,
        attrType: sec.attrType,
        accent: sec.accent,
        unlockLevel: c.lv,
        stepOrder: sIdx * 10 + nIdx * 3 + 6,
        stageId: nIdx === 2 ? 'ps-2' : 'ps-1',
        connections: [],
        effect: notable.effect,
        reason: notable.reason,
        labelPos: pN.x >= CX ? 'right' : 'left',
        allocated: false,
        sector: sec.id,
        tags: notable.tags,
      })

      if (nIdx < 2) {
        link(hubId, s1Id)
        link(s1Id, s2Id)
        link(s2Id, notable.id)
      } else {
        // 第 3 群從珠寶槽外延
        const jewelId = `sk-${sec.id}-jewel`
        const pJewel = polar(sec.angleDeg, 545)
        addNode({
          id: jewelId,
          name: `珠寶插槽（${sec.label.slice(0, 2)}）`,
          en: `Jewel Socket (${sec.id.toUpperCase()})`,
          x: pJewel.x,
          y: pJewel.y,
          kind: 'jewel',
          accent: 'ice',
          unlockLevel: 24,
          stepOrder: sIdx * 10 + 9,
          stageId: 'ps-2',
          connections: [],
          effect: '開啟珠寶插槽（武器組專精點數不可用於珠寶槽）。',
          reason: '中後期高性價比詞綴插槽，順路開槽必拿。',
          labelPos: pJewel.x >= CX ? 'right' : 'left',
          weaponSet: 'shared',
          allocated: false,
          sector: sec.id,
          tags: ['珠寶', 'jewel', 'socket', ...sec.smallTags],
        })
        link(hubId, jewelId)
        link(jewelId, s1Id)
        link(s1Id, s2Id)
        link(s2Id, notable.id)

        // 外圈基石槽（連接到外翼大點與外環）
        const ksPreId = `${sec.keystone.id}-pre`
        const pKsPre = polar(sec.angleDeg, 765)
        const pKs = polar(sec.angleDeg, 825)
        addNode({
          id: ksPreId,
          name: '基石過路點 (+5)',
          en: 'Keystone Path',
          x: pKsPre.x,
          y: pKsPre.y,
          kind: 'attr',
          attrType: sec.attrType,
          accent: sec.accent,
          unlockLevel: 45,
          stepOrder: sIdx * 10 + 11,
          stageId: 'ps-3',
          connections: [],
          effect: '+5 任意屬性。',
          reason: `通往外圈基石天賦「${sec.keystone.name}」。`,
          allocated: false,
          sector: sec.id,
          tags: ['屬性', ...sec.keystone.tags],
        })
        addNode({
          id: sec.keystone.id,
          name: sec.keystone.name,
          en: sec.keystone.en,
          x: pKs.x,
          y: pKs.y,
          kind: 'keystone',
          glyph: sec.keystone.glyph,
          accent: 'fire',
          unlockLevel: 50,
          stepOrder: sIdx * 10 + 12,
          stageId: 'ps-3',
          connections: [],
          effect: sec.keystone.effect,
          reason: sec.keystone.reason,
          labelPos: sec.angleDeg === -90 ? 'top' : sec.angleDeg === 90 ? 'bottom' : pKs.x >= CX ? 'right' : 'left',
          weaponSet: 'shared',
          allocated: false,
          sector: sec.id,
          tags: sec.keystone.tags,
        })
        link(notable.id, ksPreId)
        link(ksPreId, sec.keystone.id)
      }
    })
  })

  // 2. 連接相鄰兩大星域的「內環主幹道」與「中環高速環線」
  for (let i = 0; i < SECTORS.length; i++) {
    const a = SECTORS[i]
    const b = SECTORS[(i + 1) % SECTORS.length]
    const startA = `sk-start-${a.id}`
    const startB = `sk-start-${b.id}`
    const hubA = `sk-${a.id}-hub`
    const hubB = `sk-${b.id}-hub`

    let angA = a.angleDeg
    let angB = b.angleDeg
    if (angB < angA) angB += 360

    // 內環 3 顆旅行點連接起點 A <-> 起點 B
    let prevInner = startA
    for (let step = 1; step <= 3; step++) {
      const ang = angA + ((angB - angA) * step) / 4
      const p = polar(ang, 225)
      const nid = `sk-ring-in-${i}-${step}`
      addNode({
        id: nid,
        name: '內環屬性旅行點',
        en: 'Inner Highway (+5 Attr)',
        x: p.x,
        y: p.y,
        kind: 'attr',
        attrType: 'hybrid',
        accent: 'gold',
        unlockLevel: 6,
        stepOrder: 100 + i * 3 + step,
        stageId: 'ps-1',
        connections: [],
        effect: '可選 +5 力量／敏捷／智慧，快速跨區借取相鄰職業天賦。',
        reason: '環狀天賦樹內圈高速過路點。',
        allocated: false,
        sector: a.id,
        tags: ['屬性', '旅行', 'attribute', '過路'],
      })
      link(prevInner, nid)
      prevInner = nid
    }
    link(prevInner, startB)

    // 中環 3 顆跨區高速道連接樞紐 A <-> 樞紐 B（中點兼提供防禦／生命跨區小點）
    let prevMid = hubA
    for (let step = 1; step <= 3; step++) {
      const ang = angA + ((angB - angA) * step) / 4
      const p = polar(ang, 465)
      const nid = `sk-ring-mid-${i}-${step}`
      const isMidBridge = step === 2
      addNode({
        id: nid,
        name: isMidBridge ? '跨區生命與抗性節點' : '中環屬性過路點',
        en: isMidBridge ? 'Life & Resistance Bridge' : 'Mid Highway (+5 Attr)',
        x: p.x,
        y: p.y,
        kind: isMidBridge ? 'small' : 'attr',
        attrType: 'hybrid',
        accent: isMidBridge ? 'gas' : 'gold',
        unlockLevel: 20,
        stepOrder: 140 + i * 3 + step,
        stageId: 'ps-2',
        connections: [],
        effect: isMidBridge ? '+8% 元素抗性與防禦回復，連接相鄰兩大星域。' : '+5 任意屬性（中環跨區路徑）。',
        reason: '中圈跨職業快速連通道路。',
        allocated: false,
        sector: a.id,
        tags: isMidBridge ? ['生命', 'life', '抗性', 'resistance', '防禦'] : ['屬性', 'attribute', '跨區'],
      })
      link(prevMid, nid)
      prevMid = nid
    }
    link(prevMid, hubB)

    // 外翼雙大點相鄰橋接（讓玩家可順著外圈滑向鄰區大點）
    const rightNotableOfA = a.notables[1].id
    const leftNotableOfB = b.notables[0].id
    const bridgePos = polar((angA + angB) / 2, 650)
    const outerBridgeId = `sk-ring-out-${i}`
    addNode({
      id: outerBridgeId,
      name: '外環跨區節點',
      en: 'Outer Bridge (+5 Attr)',
      x: bridgePos.x,
      y: bridgePos.y,
      kind: 'attr',
      attrType: 'hybrid',
      accent: 'gold',
      unlockLevel: 35,
      stepOrder: 180 + i,
      stageId: 'ps-2',
      connections: [],
      effect: '+5 任意屬性，串聯相鄰星域的外圈核心大點。',
      reason: '外圈捷徑，省去繞回中環的過路點數。',
      allocated: false,
      sector: a.id,
      tags: ['屬性', '外環', '跨區'],
    })
    link(rightNotableOfA, outerBridgeId)
    link(outerBridgeId, leftNotableOfB)
  }

  return {
    viewWidth: VIEW_W,
    viewHeight: VIEW_H,
    center: { x: CX, y: CY },
    nodes,
    edges: edgeList,
    zones,
  }
}

export const PASSIVE_TREE_SKELETON: SharedPassiveSkeleton = buildSharedSkeleton()

/** 取得特定職業在共用星盤上的起點 ID 與聚焦視角座標（使該職業起點自動置中於畫布中央） */
export function getClassSkeletonFocus(baseClass: BaseClassId, zoom = 1.35): {
  startNodeId: string
  focusX: number
  focusY: number
  initialPan: { x: number; y: number }
} {
  const startNodeId = CLASS_START_NODE_ID[baseClass] ?? 'sk-start-str_dex'
  const startNode = PASSIVE_TREE_SKELETON.nodes.find((n) => n.id === startNodeId) ?? PASSIVE_TREE_SKELETON.nodes[0]
  // 稍微往外偏移到該職業起點與中圈大點叢集之間，讓畫面一打開同時看到起點與前幾個大點
  const dx = startNode.x - CX
  const dy = startNode.y - CY
  const focusX = Math.round(CX + dx * 1.48)
  const focusY = Math.round(CY + dy * 1.48)
  return {
    startNodeId,
    focusX,
    focusY,
    initialPan: {
      x: Math.round(VIEW_W / 2 - focusX * zoom),
      y: Math.round(VIEW_H / 2 - focusY * zoom),
    },
  }
}

/** 判斷某個流派是否應使用全職業共用星盤骨架（非傭兵專屬高清底圖、且無自帶完整大樹時自動載入共用骨架） */
export function shouldUseSharedSkeleton(tree: { config: { defaultImage: string | null }; nodes: PassiveTreeNode[] }): boolean {
  if (tree.config.defaultImage) return false
  if (tree.nodes.some((n) => n.id.startsWith('sk-start-'))) return true
  return tree.nodes.length < 25
}

/**
 * 將共用星盤骨架與流派已存的自訂節點／配點狀態合併：
 * - 確保任何職業與新流派永遠有完整連通星盤，絕不空白
 * - 保留流派原本已標記 allocated / weaponSet / 自訂座標與額外新增的自訂節點
 */
export function buildMergedSkeletonNodes(
  baseClass: BaseClassId,
  existingNodes: PassiveTreeNode[],
): {
  nodes: PassiveTreeNode[]
  zones: PassiveTreeZone[]
  startNodeId: string
  viewWidth: number
  viewHeight: number
  initialZoom: number
  initialPan: { x: number; y: number }
} {
  const focus = getClassSkeletonFocus(baseClass, 1.35)
  const existingMap = new Map(existingNodes.map((n) => [n.id, n]))
  const skeletonIdSet = new Set(PASSIVE_TREE_SKELETON.nodes.map((n) => n.id))

  // 1. 以共用骨架為底，合併已儲存的配點／武器組／連線變更
  const merged: PassiveTreeNode[] = PASSIVE_TREE_SKELETON.nodes.map((skel) => {
    const saved = existingMap.get(skel.id)
    const isThisClassStart = skel.id === focus.startNodeId
    if (!saved) {
      return {
        ...skel,
        connections: [...skel.connections],
        allocated: isThisClassStart,
      }
    }
    return {
      ...skel,
      ...saved,
      connections: [...new Set([...skel.connections, ...saved.connections])],
      allocated: isThisClassStart ? true : saved.allocated,
    }
  })

  // 2. 合併使用者額外自訂新增的非骨架節點（過濾掉舊版空殼佔位 start 節點 n-start）
  const extraCustom = existingNodes.filter(
    (n) => !skeletonIdSet.has(n.id) && n.id !== 'n-start' && !n.id.startsWith('sh-n-'),
  )
  for (const extra of extraCustom) {
    merged.push({ ...extra, connections: [...extra.connections] })
  }

  // 確保所有雙向連線完整對稱
  const byId = new Map(merged.map((n) => [n.id, n]))
  for (const n of merged) {
    for (const tid of n.connections) {
      const target = byId.get(tid)
      if (target && !target.connections.includes(n.id)) {
        target.connections.push(n.id)
      }
    }
  }

  return {
    nodes: merged,
    zones: PASSIVE_TREE_SKELETON.zones,
    startNodeId: focus.startNodeId,
    viewWidth: PASSIVE_TREE_SKELETON.viewWidth,
    viewHeight: PASSIVE_TREE_SKELETON.viewHeight,
    initialZoom: 1.35,
    initialPan: focus.initialPan,
  }
}
