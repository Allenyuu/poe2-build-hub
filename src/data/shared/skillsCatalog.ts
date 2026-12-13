import type { GemTag } from '../../types/build'

export type CatalogGemAttr = 'str' | 'dex' | 'int' | 'hybrid'
export type CatalogGemCategory = 'crossbow' | 'bow' | 'melee' | 'spell' | 'spirit' | 'support'

export interface CatalogGem {
  id: string
  name: string
  en: string
  alias?: string
  attr: CatalogGemAttr
  category: CatalogGemCategory
  tag: GemTag
  tier?: string
}

export const CATALOG_ATTR_META: Record<CatalogGemAttr, { label: string; color: string; bg: string }> = {
  str: { label: '力', color: '#ef4444', bg: 'rgba(239,68,68,0.16)' },
  dex: { label: '敏', color: '#4ade80', bg: 'rgba(74,222,128,0.16)' },
  int: { label: '智', color: '#60a5fa', bg: 'rgba(96,165,250,0.16)' },
  hybrid: { label: '混', color: '#eab308', bg: 'rgba(234,179,8,0.16)' },
}

export const CATALOG_CATEGORY_LABELS: Record<CatalogGemCategory, string> = {
  crossbow: '十字弓',
  bow: '弓箭',
  melee: '近戰',
  spell: '法術',
  spirit: '精魂光環',
  support: '輔助寶石',
}

/**
 * Path of Exile 2 常見主動技能、精魂光環與輔助寶石共用選單資料庫
 * （譯名對照 PoE2DB 現行繁中／英文，並保留舊稱方便搜尋）
 */
export const SKILLS_CATALOG: CatalogGem[] = [
  // ===== 十字弓／戰弩技能（Mercenary） =====
  { id: 'cat-permafrost', name: '永凍弩箭', en: 'Permafrost Bolts', alias: '永凍彈', attr: 'hybrid', category: 'crossbow', tag: 'ice', tier: '1階' },
  { id: 'cat-fragmentation', name: '分裂彈藥', en: 'Fragmentation Rounds', alias: '破片彈', attr: 'hybrid', category: 'crossbow', tag: 'phys', tier: '1階' },
  { id: 'cat-explosive-grenade', name: '爆炸擲彈', en: 'Explosive Grenade', alias: '爆炸手榴彈', attr: 'str', category: 'crossbow', tag: 'fire', tier: '1階' },
  { id: 'cat-flash-grenade', name: '閃光擲彈', en: 'Flash Grenade', alias: '閃光手榴彈', attr: 'hybrid', category: 'crossbow', tag: 'utility', tier: '3階' },
  { id: 'cat-high-velocity', name: '高速彈藥', en: 'High Velocity Rounds', alias: '高速彈', attr: 'dex', category: 'crossbow', tag: 'phys', tier: '3階' },
  { id: 'cat-gas-grenade', name: '毒氣擲彈', en: 'Gas Grenade', alias: '毒氣手榴彈', attr: 'dex', category: 'crossbow', tag: 'gas', tier: '5階' },
  { id: 'cat-explosive-shot', name: '爆炸箭矢', en: 'Explosive Shot', alias: '爆炸矢', attr: 'str', category: 'crossbow', tag: 'fire', tier: '7階' },
  { id: 'cat-galvanic-shards', name: '電能彈藥', en: 'Galvanic Shards', alias: '電光碎片', attr: 'dex', category: 'crossbow', tag: 'ice', tier: '5階' },
  { id: 'cat-shockburst-rounds', name: '電能震擊彈', en: 'Shockburst Rounds', alias: '電擊爆發彈藥', attr: 'dex', category: 'crossbow', tag: 'ice', tier: '9階' },
  { id: 'cat-rapid-shot', name: '疾射', en: 'Rapid Shot', alias: '疾射彈藥', attr: 'str', category: 'crossbow', tag: 'fire', tier: '5階' },
  { id: 'cat-oil-grenade', name: '燃油擲彈', en: 'Oil Grenade', attr: 'str', category: 'crossbow', tag: 'fire', tier: '7階' },
  { id: 'cat-cluster-grenade', name: '集束擲彈', en: 'Cluster Grenade', attr: 'str', category: 'crossbow', tag: 'fire', tier: '13階' },
  { id: 'cat-ripwire-ballista', name: '鐵絲網砲塔', en: 'Ripwire Ballista', alias: '裂線弩砲', attr: 'hybrid', category: 'crossbow', tag: 'phys', tier: '5階' },
  { id: 'cat-artillery-ballista', name: '火砲砲塔', en: 'Artillery Ballista', alias: '火砲弩砲', attr: 'str', category: 'crossbow', tag: 'fire', tier: '11階' },

  // ===== 弓箭技能（Ranger） =====
  { id: 'cat-lightning-arrow', name: '閃電箭矢', en: 'Lightning Arrow', attr: 'dex', category: 'bow', tag: 'ice', tier: '1階' },
  { id: 'cat-lightning-rod', name: '避雷針', en: 'Lightning Rod', attr: 'dex', category: 'bow', tag: 'ice', tier: '1階' },
  { id: 'cat-gas-arrow', name: '毒氣箭矢', en: 'Gas Arrow', attr: 'dex', category: 'bow', tag: 'gas', tier: '5階' },
  { id: 'cat-poisonburst-arrow', name: '劇毒爆發箭矢', en: 'Poisonburst Arrow', attr: 'dex', category: 'bow', tag: 'gas', tier: '1階' },
  { id: 'cat-ice-shot', name: '冰霜射擊', en: 'Ice Shot', attr: 'dex', category: 'bow', tag: 'ice', tier: '5階' },
  { id: 'cat-magnetic-salvo', name: '磁力齊射', en: 'Magnetic Salvo', attr: 'dex', category: 'bow', tag: 'ice', tier: '11階' },
  { id: 'cat-voltaic-mark', name: '電流印記', en: 'Voltaic Mark', attr: 'dex', category: 'bow', tag: 'utility', tier: '3階' },

  // ===== 近戰與長杖／長矛技能（Warrior / Monk / Huntress） =====
  { id: 'cat-rolling-slam', name: '翻騰重擊', en: 'Rolling Slam', attr: 'str', category: 'melee', tag: 'phys', tier: '1階' },
  { id: 'cat-boneshatter', name: '碎骨', en: 'Boneshatter', attr: 'str', category: 'melee', tag: 'phys', tier: '1階' },
  { id: 'cat-perfect-strike', name: '完美打擊', en: 'Perfect Strike', attr: 'str', category: 'melee', tag: 'fire', tier: '3階' },
  { id: 'cat-stampede', name: '狂奔重踏', en: 'Stampede', attr: 'str', category: 'melee', tag: 'phys', tier: '9階' },
  { id: 'cat-hammer-of-gods', name: '眾神之錘', en: 'Hammer of the Gods', attr: 'str', category: 'melee', tag: 'phys', tier: '13階' },
  { id: 'cat-ice-strike', name: '寒冰打擊', en: 'Ice Strike', attr: 'hybrid', category: 'melee', tag: 'ice', tier: '5階' },
  { id: 'cat-tempest-flurry', name: '風暴亂舞', en: 'Tempest Flurry', attr: 'hybrid', category: 'melee', tag: 'ice', tier: '5階' },
  { id: 'cat-tempest-bell', name: '風暴之鐘', en: 'Tempest Bell', attr: 'hybrid', category: 'melee', tag: 'utility', tier: '3階' },
  { id: 'cat-lightning-spear', name: '閃電長矛', en: 'Lightning Spear', attr: 'dex', category: 'melee', tag: 'ice', tier: '1階' },

  // ===== 法術與召喚技能（Sorceress / Witch / Shadow） =====
  { id: 'cat-spark', name: '電球', en: 'Spark', attr: 'int', category: 'spell', tag: 'ice', tier: '1階' },
  { id: 'cat-flame-wall', name: '烈焰之牆', en: 'Flame Wall', attr: 'int', category: 'spell', tag: 'fire', tier: '1階' },
  { id: 'cat-arc', name: '電弧', en: 'Arc', attr: 'int', category: 'spell', tag: 'ice', tier: '5階' },
  { id: 'cat-comet', name: '彗星', en: 'Comet', attr: 'int', category: 'spell', tag: 'ice', tier: '11階' },
  { id: 'cat-essence-drain', name: '靈魂吸取', en: 'Essence Drain', attr: 'int', category: 'spell', tag: 'gas', tier: '1階' },
  { id: 'cat-contagion', name: '瘟疫', en: 'Contagion', attr: 'int', category: 'spell', tag: 'gas', tier: '1階' },
  { id: 'cat-skeletal-arsonist', name: '骷髏縱火者', en: 'Skeletal Arsonist', attr: 'int', category: 'spell', tag: 'fire', tier: '3階' },
  { id: 'cat-flammability', name: '易燃', en: 'Flammability', attr: 'int', category: 'spell', tag: 'fire', tier: '5階' },
  { id: 'cat-conductivity', name: '導電', en: 'Conductivity', attr: 'int', category: 'spell', tag: 'ice', tier: '5階' },
  { id: 'cat-hypothermia', name: '凍傷', en: 'Hypothermia', attr: 'int', category: 'spell', tag: 'ice', tier: '5階' },
  { id: 'cat-assassins-mark', name: '刺客印記', en: "Assassin's Mark", attr: 'dex', category: 'spell', tag: 'fire', tier: '5階' },

  // ===== 精魂光環與常駐增益（Spirit） =====
  { id: 'cat-herald-ash', name: '灰燼之捷', en: 'Herald of Ash', attr: 'str', category: 'spirit', tag: 'fire', tier: '精魂30' },
  { id: 'cat-herald-ice', name: '冰霜之捷', en: 'Herald of Ice', alias: '寒冰之捷', attr: 'dex', category: 'spirit', tag: 'ice', tier: '精魂30' },
  { id: 'cat-herald-thunder', name: '閃電之捷', en: 'Herald of Thunder', alias: '雷霆之捷', attr: 'dex', category: 'spirit', tag: 'ice', tier: '精魂30' },
  { id: 'cat-wind-dancer', name: '風魔舞者', en: 'Wind Dancer', alias: '疾風之舞', attr: 'dex', category: 'spirit', tag: 'utility', tier: '精魂30' },
  { id: 'cat-ghost-dance', name: '靈體之舞', en: 'Ghost Dance', alias: '鬼舞', attr: 'hybrid', category: 'spirit', tag: 'utility', tier: '精魂30' },
  { id: 'cat-grim-feast', name: '冷酷之宴', en: 'Grim Feast', alias: '冷酷饗宴', attr: 'int', category: 'spirit', tag: 'utility', tier: '精魂30' },
  { id: 'cat-combat-frenzy', name: '戰鬥狂怒', en: 'Combat Frenzy', attr: 'dex', category: 'spirit', tag: 'gas', tier: '精魂30' },
  { id: 'cat-overwhelming-presence', name: '壓倒性的存在', en: 'Overwhelming Presence', alias: '壓倒性存在', attr: 'str', category: 'spirit', tag: 'phys', tier: '精魂30' },
  { id: 'cat-archmage', name: '大法師', en: 'Archmage', attr: 'int', category: 'spirit', tag: 'ice', tier: '精魂100' },
  { id: 'cat-blink', name: '閃現', en: 'Blink', attr: 'int', category: 'spirit', tag: 'utility', tier: '精魂60' },

  // ===== 輔助寶石（Supports） =====
  { id: 'sup-multishot', name: '多重射擊', en: 'Multishot', alias: '散射 / Scattershot', attr: 'dex', category: 'support', tag: 'phys' },
  { id: 'sup-freeze', name: '冰凍', en: 'Freeze', alias: '冰川 / Glaciation', attr: 'int', category: 'support', tag: 'ice' },
  { id: 'sup-rapid-attacks', name: '疾速攻擊', en: 'Rapid Attacks', alias: '武術節奏 / Martial Tempo', attr: 'dex', category: 'support', tag: 'utility' },
  { id: 'sup-double-barrel', name: '雙管', en: 'Double Barrel', attr: 'str', category: 'support', tag: 'phys' },
  { id: 'sup-elemental-armament', name: '元素武裝', en: 'Elemental Armament', alias: '原始武裝 / Primal Armament', attr: 'str', category: 'support', tag: 'fire' },
  { id: 'sup-brutality', name: '野性殘暴', en: 'Brutality', alias: '殘暴', attr: 'str', category: 'support', tag: 'phys' },
  { id: 'sup-magnified-area', name: '範圍擴大', en: 'Magnified Area', alias: 'Magnified Effect', attr: 'int', category: 'support', tag: 'utility' },
  { id: 'sup-concentrated-area', name: '集中範圍', en: 'Concentrated Area', alias: '集中效應 / Concentrated Effect', attr: 'int', category: 'support', tag: 'fire' },
  { id: 'sup-corrosion', name: '腐蝕', en: 'Corrosion', attr: 'dex', category: 'support', tag: 'gas' },
  { id: 'sup-deadly-poison', name: '致命毒藥', en: 'Deadly Poison', attr: 'dex', category: 'support', tag: 'gas' },
  { id: 'sup-cooldown-recovery', name: '冷卻時間恢復', en: 'Cooldown Recovery', alias: '獨創 / Ingenuity', attr: 'int', category: 'support', tag: 'utility' },
  { id: 'sup-fire-attunement', name: '火焰同調', en: 'Fire Attunement', alias: '火焰灌注 / Fire Infusion', attr: 'str', category: 'support', tag: 'fire' },
  { id: 'sup-cold-attunement', name: '冰冷同調', en: 'Cold Attunement', alias: '冰冷灌注 / Cold Infusion', attr: 'dex', category: 'support', tag: 'ice' },
  { id: 'sup-lightning-attunement', name: '閃電同調', en: 'Lightning Attunement', alias: '閃電灌注 / Lightning Infusion', attr: 'int', category: 'support', tag: 'ice' },
  { id: 'sup-clarity', name: '清晰', en: 'Clarity', attr: 'int', category: 'support', tag: 'utility' },
  { id: 'sup-vitality', name: '活力', en: 'Vitality', attr: 'str', category: 'support', tag: 'utility' },
  { id: 'sup-cannibalism', name: '食人', en: 'Cannibalism', attr: 'str', category: 'support', tag: 'gas' },
  { id: 'sup-precision', name: '精準', en: 'Precision', attr: 'dex', category: 'support', tag: 'utility' },
  { id: 'sup-pierce', name: '穿透', en: 'Pierce', attr: 'dex', category: 'support', tag: 'phys' },
  { id: 'sup-chain', name: '連鎖', en: 'Chain', attr: 'dex', category: 'support', tag: 'ice' },
  { id: 'sup-fork', name: '分裂', en: 'Fork', attr: 'dex', category: 'support', tag: 'phys' },
  { id: 'sup-acceleration', name: '加速', en: 'Acceleration', attr: 'dex', category: 'support', tag: 'utility' },
  { id: 'sup-heft', name: '沉重', en: 'Heft', attr: 'str', category: 'support', tag: 'phys' },
  { id: 'sup-armor-explosion', name: '護甲爆破', en: 'Armour Explosion', attr: 'str', category: 'support', tag: 'fire' },
  { id: 'sup-ambush', name: '伏擊', en: 'Ambush', attr: 'dex', category: 'support', tag: 'fire' },
  { id: 'sup-inevitable-crit', name: '必中暴擊', en: 'Inevitable Critical', attr: 'int', category: 'support', tag: 'fire' },
  { id: 'sup-supercritical', name: '超臨界', en: 'Supercritical', attr: 'int', category: 'support', tag: 'fire' },
  { id: 'sup-inspiration', name: '啟發', en: 'Inspiration', attr: 'int', category: 'support', tag: 'utility' },
  { id: 'sup-arcane-tempo', name: '秘術節奏', en: 'Arcane Tempo', attr: 'int', category: 'support', tag: 'utility' },
  { id: 'sup-considered-casting', name: '慎思施法', en: 'Considered Casting', attr: 'int', category: 'support', tag: 'ice' },
  { id: 'sup-elemental-focus', name: '元素集中', en: 'Elemental Focus', attr: 'int', category: 'support', tag: 'ice' },
  { id: 'sup-persistence', name: '持續時間延長', en: 'Persistence', attr: 'str', category: 'support', tag: 'utility' },
  { id: 'sup-payload', name: '額外酬載', en: 'Payload', attr: 'str', category: 'support', tag: 'fire' },
  { id: 'sup-overpower', name: '壓倒', en: 'Overpower', attr: 'str', category: 'support', tag: 'phys' },
  { id: 'sup-execute', name: '處決', en: 'Execute', attr: 'str', category: 'support', tag: 'fire' },
]
