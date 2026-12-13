import type { Accent, AscendancyTreeBranch, AscendancyTreeNode, BaseClassId } from '../../types/build'

export interface AscendancyBranchPreset {
  id: string
  name: string
  en: string
  tagline: string
  accent: Accent
  buildTree: () => AscendancyTreeBranch
}

/** 建立標準 8 點可編輯昇華星盤骨架（1 起點 + 4 條試煉分支 × 小點/大點） */
function makeStandard8PtTree(opts: {
  id: string
  name: string
  en: string
  tagline: string
  accent: Accent
  recommended?: boolean
  notables: [
    { name: string; en: string; effect: string; reason: string; glyph?: AscendancyTreeNode['glyph'] },
    { name: string; en: string; effect: string; reason: string; glyph?: AscendancyTreeNode['glyph'] },
    { name: string; en: string; effect: string; reason: string; glyph?: AscendancyTreeNode['glyph'] },
    { name: string; en: string; effect: string; reason: string; glyph?: AscendancyTreeNode['glyph'] },
  ]
}): AscendancyTreeBranch {
  const prefix = opts.id
  return {
    id: opts.id,
    name: opts.name,
    en: opts.en,
    tagline: opts.tagline,
    recommended: opts.recommended,
    accent: opts.accent,
    defaultImage: null,
    viewWidth: 900,
    viewHeight: 640,
    nodes: [
      {
        id: `${prefix}-start`,
        name: `${opts.name}起點`,
        en: `${opts.en} Start`,
        x: 450,
        y: 545,
        kind: 'start',
        trialUnlock: 0,
        pointOrder: 0,
        connections: [`${prefix}-s1`, `${prefix}-s2`, `${prefix}-s3`, `${prefix}-s4`],
        effect: `${opts.name} 昇華起點，透過 4 次試煉累計取得 8 點昇華天賦。`,
        reason: '可在編輯模式點擊各節點自訂名稱、效果與星盤位置。',
        labelPos: 'bottom',
      },
      {
        id: `${prefix}-s1`,
        name: '昇華小點 I',
        en: 'Minor Node I',
        x: 270,
        y: 445,
        kind: 'small',
        trialUnlock: 1,
        pointOrder: 1,
        connections: [`${prefix}-start`, `${prefix}-n1`],
        effect: '核心傷害或功能過路小點。',
        reason: '第 1 次試煉（2 點）前置。',
      },
      {
        id: `${prefix}-n1`,
        name: opts.notables[0].name,
        en: opts.notables[0].en,
        x: 185,
        y: 295,
        kind: 'notable',
        trialUnlock: 1,
        pointOrder: 2,
        connections: [`${prefix}-s1`],
        effect: opts.notables[0].effect,
        reason: opts.notables[0].reason,
        glyph: opts.notables[0].glyph ?? 'crossbow',
        labelPos: 'left',
      },
      {
        id: `${prefix}-s2`,
        name: '昇華小點 II',
        en: 'Minor Node II',
        x: 385,
        y: 385,
        kind: 'small',
        trialUnlock: 2,
        pointOrder: 3,
        connections: [`${prefix}-start`, `${prefix}-n2`],
        effect: '核心機制過路小點。',
        reason: '第 2 次試煉（4 點）前置。',
      },
      {
        id: `${prefix}-n2`,
        name: opts.notables[1].name,
        en: opts.notables[1].en,
        x: 360,
        y: 210,
        kind: 'notable',
        trialUnlock: 2,
        pointOrder: 4,
        connections: [`${prefix}-s2`],
        effect: opts.notables[1].effect,
        reason: opts.notables[1].reason,
        glyph: opts.notables[1].glyph ?? 'flame',
        labelPos: 'top',
      },
      {
        id: `${prefix}-s3`,
        name: '昇華小點 III',
        en: 'Minor Node III',
        x: 525,
        y: 385,
        kind: 'small',
        trialUnlock: 3,
        pointOrder: 5,
        connections: [`${prefix}-start`, `${prefix}-n3`],
        effect: '後期爆發或機制過路小點。',
        reason: '第 3 次試煉（6 點）前置。',
      },
      {
        id: `${prefix}-n3`,
        name: opts.notables[2].name,
        en: opts.notables[2].en,
        x: 565,
        y: 210,
        kind: 'notable',
        trialUnlock: 3,
        pointOrder: 6,
        connections: [`${prefix}-s3`],
        effect: opts.notables[2].effect,
        reason: opts.notables[2].reason,
        glyph: opts.notables[2].glyph ?? 'skull',
        labelPos: 'top',
      },
      {
        id: `${prefix}-s4`,
        name: '昇華小點 IV',
        en: 'Minor Node IV',
        x: 635,
        y: 445,
        kind: 'small',
        trialUnlock: 4,
        pointOrder: 7,
        connections: [`${prefix}-start`, `${prefix}-n4`],
        effect: '終局生存過路小點。',
        reason: '第 4 次試煉（8 點）前置。',
      },
      {
        id: `${prefix}-n4`,
        name: opts.notables[3].name,
        en: opts.notables[3].en,
        x: 725,
        y: 295,
        kind: 'notable',
        trialUnlock: 4,
        pointOrder: 8,
        connections: [`${prefix}-s4`],
        effect: opts.notables[3].effect,
        reason: opts.notables[3].reason,
        glyph: opts.notables[3].glyph ?? 'shield',
        labelPos: 'right',
      },
    ],
  }
}

export const ASCENDANCIES_BY_CLASS: Record<BaseClassId, AscendancyBranchPreset[]> = {
  mercenary: [
    {
      id: 'asc-tree-witchhunter',
      name: '女巫獵人',
      en: 'Witchhunter',
      tagline: '炸圖屍爆＋元素護盾首選',
      accent: 'fire',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'wh',
          name: '女巫獵人',
          en: 'Witchhunter',
          tagline: '炸圖屍爆＋元素護盾首選',
          accent: 'fire',
          recommended: true,
          notables: [
            { name: '冷血執行者', en: 'Pitiless Killer', effect: '對滿血敵人直接削血 10%～30%。', reason: '1 昇快速壓低群怪血線。', glyph: 'crossbow' },
            { name: '熱誠異端審訊', en: 'Zealous Inquisition', effect: '怪物死亡有機率引發最大生命比例爆炸。', reason: '2 昇核心刷圖連鎖屍爆。', glyph: 'flame' },
            { name: '審判者、陪審團與劊子手', en: 'Judge, Jury, and Executioner', effect: '強化斬殺門檻與頭目單體傷害。', reason: '3 昇壓低高階頭目斬殺線。', glyph: 'skull' },
            { name: '巫術護盾', en: 'Sorcery Ward', effect: '額外吸收元素傷害的防護護盾。', reason: '4 昇穩固異界元素防禦。', glyph: 'shield' },
          ],
        }),
    },
    {
      id: 'asc-tree-tactician',
      name: '智勇軍師',
      en: 'Tactician',
      tagline: '定身壓制＋砲塔支援穩定打王',
      accent: 'ice',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'tc',
          name: '智勇軍師',
          en: 'Tactician',
          tagline: '定身壓制＋砲塔支援穩定打王',
          accent: 'ice',
          notables: [
            { name: '火力抑制', en: 'Suppressing Fire', effect: '投射物可累積定身／釘身值硬控場。', reason: '1 昇大幅強化安全輸出環境。', glyph: 'crossbow' },
            { name: '砲兵就位！', en: 'Cannons, Ready!', effect: '強化砲塔數量與攻速自動補傷。', reason: '2 昇打王自動補刀。', glyph: 'turret' },
            { name: '看看我怎麼辦事的', en: 'Watch How I Do It', effect: '周圍存在感提供額外攻擊增傷。', reason: '3 昇放大整體爆發輸出。', glyph: 'flame' },
            { name: '為齒輪拋光', en: 'Polish That Gear', effect: '防具護甲與閃避倍率加成。', reason: '4 昇補齊終局實體防禦。', glyph: 'shield' },
          ],
        }),
    },
    {
      id: 'asc-tree-gemling',
      name: '古靈軍團',
      en: 'Gemling Legionnaire',
      tagline: '高寶石等級＋全屬性多技能槽',
      accent: 'gold',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'gl',
          name: '古靈軍團',
          en: 'Gemling Legionnaire',
          tagline: '高寶石等級＋全屬性多技能槽',
          accent: 'gold',
          notables: [
            { name: '結晶潛能', en: 'Crystalline Potential', effect: '所有技能獲得額外品質加成。', reason: '1 昇直接放大核心技能倍率。', glyph: 'flame' },
            { name: '植入寶石', en: 'Implanted Gems', effect: '全技能等級提升。', reason: '2 昇全面拉高技能基礎傷。', glyph: 'crossbow' },
            { name: '雙倍屬性', en: 'Enhanced Effectiveness', effect: '屬性給予的固有收益翻倍。', reason: '3 昇大幅提升血量與魔力。', glyph: 'shield' },
            { name: '適應能力', en: 'Adaptive Capability', effect: '以最高單一屬性滿足所有寶石需求。', reason: '4 昇徹底解除配裝卡屬性問題。', glyph: 'skull' },
          ],
        }),
    },
  ],
  ranger: [
    {
      id: 'asc-deadeye',
      name: '銳眼',
      en: 'Deadeye',
      tagline: '順風極速＋額外投射物清圖',
      accent: 'gas',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'de',
          name: '銳眼',
          en: 'Deadeye',
          tagline: '順風極速＋額外投射物清圖',
          accent: 'gas',
          recommended: true,
          notables: [
            { name: '順風', en: 'Gathering Winds', effect: '疊層提供大量攻速、移速與閃避。', reason: '1 昇手感質變核心。', glyph: 'crossbow' },
            { name: '無盡彈藥', en: 'Endless Munitions', effect: '投射物技能發射額外投射物。', reason: '2 昇大幅擴大清圖覆蓋。', glyph: 'flame' },
            { name: '狙擊點射', en: 'Point Blank / Far Shot', effect: '依距離大幅放大投射物擊中傷。', reason: '3 昇拉高單體爆發。', glyph: 'skull' },
            { name: '風行守護', en: 'Wind Ward', effect: '依順風層數獲得減傷。', reason: '4 昇補齊異界生存。', glyph: 'shield' },
          ],
        }),
    },
    {
      id: 'asc-pathfinder',
      name: '追獵者',
      en: 'Pathfinder',
      tagline: '藥水永續＋雙倍中毒疊層',
      accent: 'gas',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'pf',
          name: '追獵者',
          en: 'Pathfinder',
          tagline: '藥水永續＋雙倍中毒疊層',
          accent: 'gas',
          notables: [
            { name: '蔓延劇毒', en: 'Contagious Contamination', effect: '死亡時將最強中毒擴散至周圍敵人。', reason: '1 昇流暢清群怪。', glyph: 'flame' },
            { name: '壓倒性毒性', en: 'Overwhelming Toxicity', effect: '中毒層數上限加倍。', reason: '2 昇單體持續傷翻倍。', glyph: 'skull' },
            { name: '無盡生命', en: 'Enduring Elixirs', effect: '生命藥水效果不因滿血中止。', reason: '3 昇強力持續回血。', glyph: 'shield' },
            { name: '疾步奔襲', en: 'Running Assault', effect: '攻擊時移動懲罰大幅降低。', reason: '4 昇走射閃招更流暢。', glyph: 'crossbow' },
          ],
        }),
    },
  ],
  warrior: [
    {
      id: 'asc-titan',
      name: '泰坦',
      en: 'Titan',
      tagline: '重暈餘震＋小天賦效果強化',
      accent: 'fire',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'ti',
          name: '泰坦',
          en: 'Titan',
          tagline: '重暈餘震＋小天賦效果強化',
          accent: 'fire',
          recommended: true,
          notables: [
            { name: '碎地重擊', en: 'Crushing Impacts', effect: '所有擊中皆為粉碎打擊，極速暈王。', reason: '1 昇打王控場核心。', glyph: 'skull' },
            { name: '震撼餘波', en: 'Earthbreaker', effect: '猛擊技能機率觸發二次餘震。', reason: '2 昇雙倍範圍清怪。', glyph: 'flame' },
            { name: '巨神血脈', en: 'Hulking Form', effect: '所有小型天賦效果提高 50%。', reason: '3 昇全方面數值膨脹。', glyph: 'shield' },
            { name: '驚人力量', en: 'Surprising Strength', effect: '對重暈目標造成更多傷害。', reason: '4 昇終結技秒王。', glyph: 'crossbow' },
          ],
        }),
    },
    {
      id: 'asc-warbringer',
      name: '戰爭使者',
      en: 'Warbringer',
      tagline: '破甲戰吼＋圖騰與格擋坦度',
      accent: 'gold',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'wb',
          name: '戰爭使者',
          en: 'Warbringer',
          tagline: '破甲戰吼＋圖騰與格擋坦度',
          accent: 'gold',
          notables: [
            { name: '鐵砧之重', en: 'Anvil\'s Weight', effect: '擊中粉碎敵人護甲。', reason: '1 昇破甲增傷。', glyph: 'skull' },
            { name: '裂甲深化', en: 'Imploding Impacts', effect: '護甲可粉碎至負值。', reason: '2 昇放大物理傷害。', glyph: 'flame' },
            { name: '海龜護符', en: 'Turtle Charm', effect: '允許格擋所有類型擊中。', reason: '3 昇極致坦度。', glyph: 'shield' },
            { name: '先祖戰魂', en: 'Answered Call', effect: '圖騰召喚先祖靈體協助作戰。', reason: '4 昇強化自動輸出。', glyph: 'turret' },
          ],
        }),
    },
  ],
  sorceress: [
    {
      id: 'asc-stormweaver',
      name: '風暴織者',
      en: 'Stormweaver',
      tagline: '元素風暴＋雙重感電與魔力回復',
      accent: 'ice',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'sw',
          name: '風暴織者',
          en: 'Stormweaver',
          tagline: '元素風暴＋雙重感電與魔力回復',
          accent: 'ice',
          recommended: true,
          notables: [
            { name: '堅定意志', en: 'Constant Gale', effect: '常駐秘術波動大幅提升施法與回魔。', reason: '1 昇解決魔力瓶頸。', glyph: 'snowflake' },
            { name: '元素風暴', en: 'Tempest Caller', effect: '暴擊觸發元素風暴持續清場。', reason: '2 昇自動大範圍輸出。', glyph: 'flame' },
            { name: '雙重感電', en: 'Strike Twice', effect: '可對同一目標施加兩層感電。', reason: '3 昇打王增傷核心。', glyph: 'skull' },
            { name: '意志之力', en: 'Force of Will', effect: '依最大魔力進一步強化秘術波動。', reason: '4 昇大法師終局成型。', glyph: 'shield' },
          ],
        }),
    },
    {
      id: 'asc-chronomancer',
      name: '時空術士',
      en: 'Chronomancer',
      tagline: '冷卻重置＋時光凍結控場',
      accent: 'gold',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'cm',
          name: '時空術士',
          en: 'Chronomancer',
          tagline: '冷卻重置＋時光凍結控場',
          accent: 'gold',
          notables: [
            { name: '即時重置', en: 'Now and Again', effect: '技能有機率不觸發冷卻。', reason: '1 昇強化爆發頻率。', glyph: 'flame' },
            { name: '時光快照', en: 'Time Snap', effect: '主動重置所有技能冷卻時間。', reason: '2 昇雙倍爆發窗口。', glyph: 'skull' },
            { name: '時光停滯', en: 'Time Freeze', effect: '凍結周圍時間讓頭目定格。', reason: '3 昇最強硬控保命。', glyph: 'snowflake' },
            { name: '流沙領域', en: 'Quicksand Hourglass', effect: '週期獲得極速施法與大範圍。', reason: '4 昇穩定循環輸出。', glyph: 'shield' },
          ],
        }),
    },
  ],
  witch: [
    {
      id: 'asc-infernalist',
      name: '煉獄師',
      en: 'Infernalist',
      tagline: '地獄犬減傷＋惡魔形態／召喚',
      accent: 'fire',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'inf',
          name: '煉獄師',
          en: 'Infernalist',
          tagline: '地獄犬減傷＋惡魔形態／召喚',
          accent: 'fire',
          recommended: true,
          notables: [
            { name: '忠誠地獄犬', en: 'Loyal Hellhound', effect: '召喚地獄犬點燃敵人並代扛 20% 傷害。', reason: '1 昇攻防一體核心。', glyph: 'flame' },
            { name: '變異血肉', en: 'Altered Flesh', effect: '部分物理與冰雷傷轉為火焰／混沌承受。', reason: '2 昇減傷機制核心。', glyph: 'shield' },
            { name: '貝達特之手', en: 'Beidat\'s Will', effect: '保留生命換取高額額外精魂。', reason: '3 昇大幅增加召喚物與光環上限。', glyph: 'skull' },
            { name: '惡魔形態', en: 'Demonic Possession', effect: '變身惡魔大幅提升法術傷害與施法速度。', reason: '4 昇爆發天花板。', glyph: 'flame' },
          ],
        }),
    },
    {
      id: 'asc-bloodmage',
      name: '血法師',
      en: 'Blood Mage',
      tagline: '高暴擊＋法術吸血超量生命',
      accent: 'fire',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'bm',
          name: '血法師',
          en: 'Blood Mage',
          tagline: '高暴擊＋法術吸血超量生命',
          accent: 'fire',
          notables: [
            { name: '鮮血奇蹟', en: 'Sanguimancy', effect: '擊殺／暴擊掉落生命殘留超量回血。', reason: '1 昇核心續航機制。', glyph: 'shield' },
            { name: '活力虹吸', en: 'Vitality Siphon', effect: '法術傷害獲得生命偷取。', reason: '2 昇站樁回血核心。', glyph: 'flame' },
            { name: '日蝕暴擊', en: 'Sunder the Flesh', effect: '所有法術基礎暴擊率設為 15%。', reason: '3 昇暴擊率質變。', glyph: 'skull' },
            { name: '血脈強化', en: 'Gore Spike', effect: '依最大生命大幅增加暴擊傷害。', reason: '4 昇終局傷害倍增。', glyph: 'crossbow' },
          ],
        }),
    },
  ],
  monk: [
    {
      id: 'asc-invoker',
      name: '祈者',
      en: 'Invoker',
      tagline: '元素暴擊穿透＋高精魂閃避護盾',
      accent: 'ice',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'inv',
          name: '祈者',
          en: 'Invoker',
          tagline: '元素暴擊穿透＋高精魂閃避護盾',
          accent: 'ice',
          recommended: true,
          notables: [
            { name: '引領風暴', en: 'Lead me through Grace...', effect: '依胸甲閃避與護盾獲得大量額外精魂。', reason: '1 昇精魂自由核心。', glyph: 'snowflake' },
            { name: '暴擊無視抗性', en: 'Sunder my Enemies...', effect: '暴擊無視敵人元素抗性。', reason: '2 昇打王傷害大爆發。', glyph: 'skull' },
            { name: '守護之靈', en: '...and Protect me from Harm', effect: '閃避同時提供物理減傷。', reason: '3 昇大幅強化近戰坦度。', glyph: 'shield' },
            { name: '元素化身', en: 'I am the Blizzard / Thunder', effect: '暴擊附加額外冰冷／閃電與地面效果。', reason: '4 昇清圖爆發兼具。', glyph: 'flame' },
          ],
        }),
    },
    {
      id: 'asc-chayula',
      name: '札尤拉信徒',
      en: 'Acolyte of Chayula',
      tagline: '混沌附加傷＋魔力護盾偷取',
      accent: 'gas',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'ch',
          name: '札尤拉信徒',
          en: 'Acolyte of Chayula',
          tagline: '混沌附加傷＋魔力護盾偷取',
          accent: 'gas',
          notables: [
            { name: '清醒夢境', en: 'Lucid Dreaming', effect: '大幅強化夏烏拉之焰增益效果。', reason: '1 昇疊層增傷核心。', glyph: 'flame' },
            { name: '即時偷取', en: 'Sap of Nightmares', effect: '魔力偷取即時生效並回復護盾。', reason: '2 昇極強生存續航。', glyph: 'shield' },
            { name: '混沌現實', en: 'Reality Rending', effect: '擊中有機率獲得高額額外混沌傷害。', reason: '3 昇混傷爆發核心。', glyph: 'skull' },
            { name: '暗影擁抱', en: 'Embrace the Darkness', effect: '以黑暗值取代精魂並吸收傷害。', reason: '4 昇特色防禦架構。', glyph: 'crossbow' },
          ],
        }),
    },
  ],
  shadow: [
    {
      id: 'asc-assassin',
      name: '刺客',
      en: 'Assassin',
      tagline: '高暴擊爆發＋單體打王特化',
      accent: 'fire',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'as',
          name: '刺客',
          en: 'Assassin',
          tagline: '高暴擊爆發＋單體打王特化',
          accent: 'fire',
          recommended: true,
          notables: [
            { name: '致命專注', en: 'Deadly Infusion', effect: '提高基礎暴擊率與滿血暴擊傷害。', reason: '1 昇穩定暴擊手感。', glyph: 'crossbow' },
            { name: '機會主義者', en: 'Opportunistic', effect: '單體頭目大量增傷並降低承受暴擊。', reason: '2 昇打王核心節點。', glyph: 'skull' },
            { name: '暗影伏擊', en: 'Ambush and Assassinate', effect: '強化斬殺線與對滿血目標必暴。', reason: '3 昇壓低頭目戰時間。', glyph: 'flame' },
            { name: '迷霧步法', en: 'Mistwalker', effect: '暴擊獲得靈巧加速與閃避防禦。', reason: '4 昇兼顧跑速與生存。', glyph: 'shield' },
          ],
        }),
    },
    {
      id: 'asc-trickster',
      name: '詐欺師',
      en: 'Trickster',
      tagline: '閃避護盾坦度＋高速清圖',
      accent: 'ice',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'tr',
          name: '詐欺師',
          en: 'Trickster',
          tagline: '閃避護盾坦度＋高速清圖',
          accent: 'ice',
          notables: [
            { name: '逃脫藝術', en: 'Escape Artist', effect: '胸甲閃避轉額外護盾、頭盔護盾轉閃避。', reason: '1 昇大幅拉高有效血量。', glyph: 'shield' },
            { name: '博學多聞', en: 'Polymath', effect: '依已點專精數獲得更多傷害與擊殺回復。', reason: '2 昇刷圖續航兼增傷。', glyph: 'flame' },
            { name: '步步搶先', en: 'One Step Ahead', effect: '行動速度下限鎖定且敵人減速。', reason: '3 昇免疫冰緩與時間減速。', glyph: 'snowflake' },
            { name: '破咒結界', en: 'Spellbreaker', effect: '法術壓制與不間斷能量護盾充能。', reason: '4 昇終局穩如泰山。', glyph: 'shield' },
          ],
        }),
    },
  ],
  huntress: [
    {
      id: 'asc-amazon',
      name: '亞馬遜',
      en: 'Amazon',
      tagline: '命中轉暴擊＋元素注入長矛',
      accent: 'gas',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'am',
          name: '亞馬遜',
          en: 'Amazon',
          tagline: '命中轉暴擊＋元素注入長矛',
          accent: 'gas',
          recommended: true,
          notables: [
            { name: '精準打擊', en: 'Critical Strike', effect: '溢出命中率轉化為額外基礎暴擊率。', reason: '1 昇極易達成高暴率。', glyph: 'crossbow' },
            { name: '元素灌注', en: 'Elemental Infusion', effect: '消耗充能球賦予長矛高額元素範圍爆破。', reason: '2 昇清圖爆發核心。', glyph: 'flame' },
            { name: '弱點洞察', en: 'Predatory Instinct', effect: '顯示稀有／頭目弱點並大幅增傷。', reason: '3 昇打王秒殺節點。', glyph: 'skull' },
            { name: '神秘吸血', en: 'Mystic Harvest', effect: '元素傷害可進行生命偷取。', reason: '4 昇元素流穩定續航。', glyph: 'shield' },
          ],
        }),
    },
    {
      id: 'asc-ritualist',
      name: '儀式師',
      en: 'Ritualist',
      tagline: '第三枚戒指槽＋強效飾品倍率',
      accent: 'gold',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'rt',
          name: '儀式師',
          en: 'Ritualist',
          tagline: '第三枚戒指槽＋強效飾品倍率',
          accent: 'gold',
          notables: [
            { name: '無名指環', en: 'Unfurled Finger', effect: '解鎖額外第 3 個戒指裝備槽。', reason: '1 昇抗性與點傷大躍進。', glyph: 'flame' },
            { name: '飾品共鳴', en: 'Mystic Attunement', effect: '戒指與項鍊詞綴效果提升 25%。', reason: '2 昇放大裝備上限。', glyph: 'skull' },
            { name: '儀式獻祭', en: 'Ritual Sacrifice', effect: '奪取稀有怪物詞綴增益。', reason: '3 昇刷圖滾雪球神器。', glyph: 'crossbow' },
            { name: '鮮血沸騰', en: 'Blood Boil', effect: '對周圍敵人施加腐化之血與爆破。', reason: '4 昇補齊近身清場。', glyph: 'shield' },
          ],
        }),
    },
  ],
  duelist: [
    {
      id: 'asc-champion',
      name: '冠軍',
      en: 'Champion',
      tagline: '護體減傷＋旗幟團隊光環',
      accent: 'gold',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'chp',
          name: '冠軍',
          en: 'Champion',
          tagline: '護體減傷＋旗幟團隊光環',
          accent: 'gold',
          recommended: true,
          notables: [
            { name: '堅定護體', en: 'Fortitude', effect: '常駐護體提供高額擊中減傷。', reason: '1 昇最穩物理防禦。', glyph: 'shield' },
            { name: '無敵英雄', en: 'Unstoppable Hero', effect: '護體時增加攻速與護甲閃避。', reason: '2 昇攻守同步提升。', glyph: 'crossbow' },
            { name: '穿刺大師', en: 'Master of Metal', effect: '大幅強化穿刺傷害與額外點傷。', reason: '3 昇物理流核心增傷。', glyph: 'skull' },
            { name: '必勝戰旗', en: 'Inspirational', effect: '強化戰旗與光環效果。', reason: '4 昇放大終局爆發。', glyph: 'flame' },
          ],
        }),
    },
    {
      id: 'asc-gladiator',
      name: '衛士',
      en: 'Gladiator',
      tagline: '幸運格擋＋流血屍爆',
      accent: 'fire',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'gla',
          name: '衛士',
          en: 'Gladiator',
          tagline: '幸運格擋＋流血屍爆',
          accent: 'fire',
          notables: [
            { name: '流血爆破', en: 'Gratuitous Violence', effect: '流血敵人死亡引發物理範圍爆炸。', reason: '1 昇刷圖爽感核心。', glyph: 'flame' },
            { name: '深層傷口', en: 'Jagged Technique', effect: '加劇流血傷害並自動觸發加重。', reason: '2 昇單體流血翻倍。', glyph: 'skull' },
            { name: '幸運格擋', en: 'More Than Skill', effect: '格擋率判定為幸運。', reason: '3 昇高格擋硬扛。', glyph: 'shield' },
            { name: '反擊大師', en: 'Measured Retaliation', effect: '強化反擊技能傷害與冷卻。', reason: '4 昇反打爆發。', glyph: 'crossbow' },
          ],
        }),
    },
  ],
  druid: [
    {
      id: 'asc-shaman',
      name: '薩滿',
      en: 'Shaman',
      tagline: '自然元素法術＋怒氣法傷',
      accent: 'gold',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'shm',
          name: '薩滿',
          en: 'Shaman',
          tagline: '自然元素法術＋怒氣法傷',
          accent: 'gold',
          recommended: true,
          notables: [
            { name: '大地共鳴', en: 'Earthen Resonance', effect: '強化自然法術與範圍傷害。', reason: '1 昇開荒順暢起手。', glyph: 'flame' },
            { name: '原始狂怒', en: 'Primal Fury', effect: '怒氣同時加成元素法術傷害。', reason: '2 昇核心倍率來源。', glyph: 'skull' },
            { name: '自然庇護', en: 'Nature\'s Ward', effect: '提升元素抗性上限與生命回復。', reason: '3 昇穩固中後期生存。', glyph: 'shield' },
            { name: '風暴呼喚', en: 'Tempest Call', effect: '週期降下自然雷火打擊敵人。', reason: '4 昇自動補傷清場。', glyph: 'snowflake' },
          ],
        }),
    },
    {
      id: 'asc-oracle',
      name: '先知',
      en: 'Oracle',
      tagline: '變身形態＋預見暴擊減傷',
      accent: 'ice',
      buildTree: () =>
        makeStandard8PtTree({
          id: 'orc',
          name: '先知',
          en: 'Oracle',
          tagline: '變身形態＋預見暴擊減傷',
          accent: 'ice',
          notables: [
            { name: '預見閃避', en: 'Foresight', effect: '週期閃避致命擊中並回復資源。', reason: '1 昇高容錯保命。', glyph: 'shield' },
            { name: '野性切換', en: 'Shapeshift Mastery', effect: '人型與野獸形態切換獲得高額增益。', reason: '2 昇連招增傷核心。', glyph: 'flame' },
            { name: '命運暴擊', en: 'Fated Strike', effect: '暴擊判定幸運並強化異常效果。', reason: '3 昇大幅提升爆發穩定度。', glyph: 'skull' },
            { name: '星界連結', en: 'Astral Bond', effect: '額外護盾與減傷光環。', reason: '4 昇終局生存保證。', glyph: 'snowflake' },
          ],
        }),
    },
  ],
}

/** 常見腰帶護符預設清單（供配裝頁編輯模式快速點選） */
export const COMMON_CHARM_PRESETS = [
  { id: 'preset-thawing', name: '解凍護符', en: 'Thawing Charm', role: 'core' as const, accent: 'ice' as const, trigger: '受到冰凍時自動觸發', desc: '解除並短暫免疫冰凍，異界最推薦常駐保命護符。' },
  { id: 'preset-staunching', name: '止血護符', en: 'Staunching Charm', role: 'core' as const, accent: 'fire' as const, trigger: '受到流血時自動觸發', desc: '解除高額流血避免跑動暴斃。' },
  { id: 'preset-topaz', name: '黃玉護符', en: 'Topaz Charm', role: 'swap' as const, accent: 'gold' as const, trigger: '受到閃電擊中時觸發', desc: '第二章尾王與高電傷地圖必備替換護符。' },
  { id: 'preset-ruby', name: '紅玉護符', en: 'Ruby Charm', role: 'swap' as const, accent: 'fire' as const, trigger: '受到火焰擊中時觸發', desc: '高火傷頭目與燃燒地板地圖替換用。' },
  { id: 'preset-sapphire', name: '藍玉護符', en: 'Sapphire Charm', role: 'swap' as const, accent: 'ice' as const, trigger: '受到冰冷擊中時觸發', desc: '第一章尾王與冰傷圖防減速防暴斃。' },
  { id: 'preset-amethyst', name: '紫晶護符', en: 'Amethyst Charm', role: 'swap' as const, accent: 'gas' as const, trigger: '受到混沌傷害時觸發', desc: '混沌試煉與高混傷詞綴圖必備。' },
  { id: 'preset-stone', name: '岩石護符', en: 'Stone Charm', role: 'core' as const, accent: 'gold' as const, trigger: '受到眩暈時自動觸發', desc: '避免被怪群連暈打斷輸出與走位。' },
  { id: 'preset-golden', name: '黃金護符', en: 'Golden Charm', role: 'swap' as const, accent: 'gold' as const, trigger: '擊殺稀有／傳奇敵人觸發', desc: '速刷安全圖時增加物品稀有度。' },
]

/** 常見部位詞綴快速標籤（供配裝頁編輯模式一鍵加入） */
export const COMMON_AFFIX_SUGGESTIONS: string[] = [
  '最大生命',
  '25%～30% 移動速度',
  '2～3 條元素抗性',
  '混沌抗性',
  '附加 # 至 # 物理傷害',
  '#% 物理傷害增加',
  '+1～3 投射物技能等級',
  '+1～2 全部法術技能等級',
  '攻擊速度',
  '施法速度',
  '裝填速度',
  '暴擊率／暴擊傷害',
  '最大能量護盾',
  '精魂上限',
  '擊殺獲得魔力',
  '力量／敏捷／智慧屬性',
]
