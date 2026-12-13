import type {
  RelicAffixTier,
  SekhemaBoon,
  SoulCoreItem,
  TrialHazardItem,
  TrialThreshold,
} from '../../types/build'

export const trialDisclaimer = '以下數值為一般安全參考範圍，實際可依走位熟練度與 1.0 平衡調整。'

/** 全職業通用的四次昇華試煉基準門檻（各流派透過 BuildGuide.trialNotes 附加或覆寫流派專屬重點） */
export const sharedTrials: TrialThreshold[] = [
  {
    id: 'trial-1',
    order: 1,
    name: '絲克瑪試煉',
    en: 'Trial of the Sekhemas',
    level: '建議約 Lv 20～24',
    life: '約 450～600+',
    resist: '火／電抗 30%+；遺物優先裝「榮譽抗性（Honour Resistance）」與最大榮譽。',
    tips: '武器等級務必跟上；開房先控場再輸出，減少被小怪蹭掉榮譽值。',
    accent: 'gold',
  },
  {
    id: 'trial-2',
    order: 2,
    name: '混沌試煉',
    en: 'Trial of Chaos',
    level: '建議約 Lv 35～42',
    life: '約 900～1,200+',
    resist: '火／冰／電三抗 50%+，防具補上核心防禦基底。',
    tips: '選負面詞綴時，盡量避開「敵人大幅加速、隨機傳送、場地持續扣血／石化」等高風險選項。',
    accent: 'gas',
  },
  {
    id: 'trial-3',
    order: 3,
    name: '進階試煉',
    en: 'Advanced Trial',
    level: '建議約 Lv 60～68，進異界前後',
    life: '約 1,600～2,000+',
    resist: '三元素抗性接近或達 75%，混沌抗性盡量脫離大幅負值（目標 0%～20%+）。',
    tips: '確認主力輸出已達 4 連並具備穩定破甲／降抗手段，鞋子跑速建議達 20%～25%+。',
    accent: 'ice',
  },
  {
    id: 'trial-4',
    order: 4,
    name: '終局試煉',
    en: 'Endgame Trial',
    level: '建議約 Lv 78～85+，異界成型後',
    life: '約 2,400～3,000+',
    resist: '三元素抗性滿 75%、混沌抗性 40%～75%；若打絲克瑪路線，遺物建議把榮譽抗性撐近上限。',
    tips: '優先確保單體秒王傷害足夠，縮短尾王機制時間是最省心的保命方式。',
    accent: 'fire',
  },
]

/* ============================================================================
 *  絲克瑪試煉（Trial of the Sekhemas）深度避雷指南
 * ========================================================================== */

export const sekhemaRelicAffixes: RelicAffixTier[] = [
  {
    tier: 'T1',
    title: '榮譽抗性（最優先撐滿 75%）',
    en: 'Honour Resistance',
    desc: '通關第 3、4 次絲克瑪的絕對核心詞綴！湊到 70%～75% 上限後，被陷阱或王擦傷時榮譽條只會掉極少一截，體感難度直接腰斬。',
  },
  {
    tier: 'T1',
    title: '最大榮譽值提升',
    en: '#% increased Maximum Honour',
    desc: '直接拉高榮譽血池上限，同時放大所有「回復 #% 最大榮譽」噴泉與聖壇的收益。',
  },
  {
    tier: 'T1',
    title: '頭目承受更多傷害',
    en: 'Bosses take #% increased Damage',
    desc: '縮短每層尾王（尤其是第 4 層時空王 Zarokh）的戰鬥時間，機制越少出錯率越低。',
  },
  {
    tier: 'T2',
    title: '移動速度提升',
    en: '#% increased Movement Speed',
    desc: '躲避地板機關、衝刺沙漏房（Hourglass）與追上第四層計時撿沙漏機制極有幫助。',
  },
  {
    tier: 'T2',
    title: '額外聖水取得／商人折扣',
    en: 'Sacred Water & Merchant Discount',
    desc: '讓你在商人房幾乎把所有強力恩惠（Boons）買空，靠恩惠滾雪球輕鬆輾壓後段層數。',
  },
  {
    tier: 'T2',
    title: '商人額外選項／預覽額外房間',
    en: 'Additional Merchant Choices / Room Reveal',
    desc: '避免走進盲房被迫吃到紅燈致命苦難，特別適合高層刷終局 4 昇試煉。',
  },
]

export const sekhemaBoons: SekhemaBoon[] = [
  {
    id: 'boon-hare-foot',
    name: '野兔之足',
    en: 'Hare Foot',
    effect: '+40% 移動速度。',
    priority: 'S',
    },
  {
    id: 'boon-silver-tongue',
    name: '巧舌如簧',
    en: 'Silver Tongue',
    effect: '商人售價大幅降低（約 50%），前期買到等於整場恩惠自由。',
    priority: 'S',
  },
  {
    id: 'boon-all-seeing',
    name: '全視之眼／預知水晶',
    en: 'All-Seeing Eye / Scrying Crystal',
    effect: '提前顯示整張試煉地圖的所有房間與苦難內容，徹底避開紅燈陷阱房。',
    priority: 'S',
  },
  {
    id: 'boon-damage-more',
    name: '熾熱怒火／無情打擊',
    en: 'Fierce Finale / Increased Damage Boons',
    effect: '大幅提升造成傷害（+40%～50%），直接把尾王階段打進斬殺線。',
    priority: 'A',
  },
  {
    id: 'boon-honour-restore',
    name: '聖水祈福／完成房間回榮譽',
    en: 'Sacred Honours / Restore Honour on Room Clear',
    effect: '每清完一間房自動回復部分榮譽，大幅提高長線四層續戰容錯。',
    priority: 'A',
  },
]

export const sekhemaAfflictions: TrialHazardItem[] = [
  {
    id: 'aff-no-honour-restore',
    light: 'red',
    name: '無法回復榮譽值',
    en: 'You cannot restore Honour',
    reason: '一旦選到就無法靠噴泉、商人或恩惠回榮譽，4 層長線幾乎等同直接宣告失敗。',
    action: '絕對避開，寧可繞路多打一場精英房也不要碰。',
  },
  {
    id: 'aff-move-speed-down',
    light: 'red',
    name: '玩家移動速度大幅降低',
    en: 'Reduced Movement Speed',
    reason: '嚴重影響走位躲機關、風箏怪群與第 4 層尾王限時撿沙漏機制，極易暴斃。',
    action: '紅燈必避！高跑速是絲克瑪最強防禦。',
  },
  {
    id: 'aff-blind-rooms',
    light: 'red',
    name: '隱藏前方房間類型／苦難內容',
    en: 'Rooms / Afflictions are unknown',
    reason: '盲選房間非常容易在被迫二選一時連續踩中「無法回榮譽」或「全防禦歸零」。',
    action: '除非已快抵達尾王房，否則絕不主動選取。',
  },
  {
    id: 'aff-no-defence',
    light: 'red',
    name: '移除護甲／閃避／能量護盾（依流派）',
    en: 'You have no Armour / Evasion / ES',
    reason: '直接抽掉核心減傷層，榮譽條會被普通遠程怪兩發射空。',
    action: '紅燈避雷；若剛好抽到本流派沒撐的防禦（如傭兵的 ES）則降為綠燈。',
  },
  {
    id: 'aff-monster-speed-dmg',
    light: 'yellow',
    name: '怪物攻速／移速或傷害大幅提升',
    en: 'Monsters deal more Damage / Faster',
    reason: '容易在進門或狹小走廊被先手貼臉蹭血。',
    action: '黃燈慎選；若已有高冰凍控場＋滿榮譽抗性可勉強承受。',
  },
  {
    id: 'aff-less-water',
    light: 'yellow',
    name: '聖水取得減少／商人漲價',
    en: 'Reduced Sacred Water / Higher Prices',
    reason: '降低滾雪球買恩惠的上限，但不會直接導致翻車。',
    action: '中後段若恩惠已經齊全，可作為犧牲項吃下。',
  },
  {
    id: 'aff-trap-faster',
    light: 'green',
    name: '陷阱加速／非本流派防禦減益',
    en: 'Traps are faster / Off-stat penalty',
    reason: '只要不急著硬衝機關、或負面只扣到本流派沒用的防禦（例：傭兵扣能量護盾），幾乎無感。',
    action: '綠燈可放心拿來換取好路線或聖水獎勵。',
  },
  {
    id: 'aff-smoke-gold',
    light: 'green',
    name: '寶箱鑰匙減益／少許生命上限扣減',
    en: 'Minor Chest / Non-lethal Penalties',
    reason: '對通關與昇華祭壇本身沒有致命影響。',
    action: '綠燈安全過渡選項。',
  },
]

/* ============================================================================
 *  混沌試煉（Trial of Chaos）深度避雷指南 ＋ 常用靈魂核心速查
 * ========================================================================== */

export const chaosHazards: TrialHazardItem[] = [
  {
    id: 'ch-petrify',
    light: 'red',
    name: '石化雕像／強制石化凝視',
    en: 'Petrification Statues',
    reason: '丟手榴彈與裝填十字弓有短暫站樁動作，被石化瞬間就會吃滿圍毆直接秒殺。',
    action: '紅燈優先避開！特別是護送雕像與狹小場地關卡。',
  },
  {
    id: 'ch-blood-globules',
    light: 'red',
    name: '追蹤血球／持續扣血腐化領域',
    en: 'Volatile Fiends / Stalking Ruin / Blood Globules',
    reason: '高傷害追蹤爆炸球與全場地面持續扣血會大幅壓縮走位空間，打亂丟雷與裝填節奏。',
    action: '紅燈盡量不選；尤其不要與「減跑速」或「場地縮小」疊加。',
  },
  {
    id: 'ch-lightning-runes',
    light: 'red',
    name: '滿地雷電符文／高頻火球砲塔（高階）',
    en: 'Stormcaller Runes / Impending Doom (Tier 2+)',
    reason: '升到 2～3 階後範圍極大且傷害極高，站著搬靈魂核心或開拉桿時極容易暴斃。',
    action: '1 階勉強可躲，但強烈建議不要往上疊階。',
  },
  {
    id: 'ch-def-pen',
    light: 'red',
    name: '大幅降低玩家抗性／護甲閃避或冷卻',
    en: 'Reduced Player Resistances / Defences / CDR',
    reason: '直接破壞生存底線與手榴彈充能循環，面對 10 關尾王容錯歸零。',
    action: '紅燈必避！',
  },
  {
    id: 'ch-monster-haste',
    light: 'yellow',
    name: '怪物加速／額外投射物／偶發傳送',
    en: 'Monster Speed / Extra Projectiles / Shroud',
    reason: '會增加被突臉風險，但傭兵可先手射「永凍弩箭」直接凍住壓制。',
    action: '黃燈視裝備與控場熟練度斟酌選擇。',
  },
  {
    id: 'ch-pyramid-beams',
    light: 'yellow',
    name: '旋轉雷射／刀鋒陷阱（低階）',
    en: 'Vaal Omnitect Beams / Sawblades (Tier 1)',
    reason: '軌跡固定可靠翻滾躲避，但在護送關或狹小平台仍須專心看地板。',
    action: '黃燈：1 階可接受，避免點到 3 階滿場掃射。',
  },
  {
    id: 'ch-monster-phys-resist',
    light: 'green',
    name: '怪物獲得護甲／護盾或單一非主力抗性',
    en: 'Monsters gain Armour / ES / Off-element Res',
    reason: '毒氣擲彈連「腐蝕（Corrosion）」會直接扒光怪物護甲，幾乎不受怪物護甲詞綴影響。',
    action: '綠燈！本流派優先拿來當作免費過關詞綴。',
  },
  {
    id: 'ch-turret-t1',
    light: 'green',
    name: '單發遲緩圖騰／場地外圍邊緣減益',
    en: 'Slow Arena Hazards (Tier 1)',
    reason: '有明顯紅圈與長前搖，邊移動邊丟手榴彈即可無傷避開。',
    action: '綠燈安全選項。',
  },
]

export const sharedSoulCores: SoulCoreItem[] = [
  {
    id: 'sc-citaqualotl',
    name: '西塔夸洛特靈魂核心',
    en: 'Soul Core of Citaqualotl',
    weaponEffect: '武器：+30% 攻擊元素傷害',
    armourEffect: '防具：+5% 全部元素抗性',
    tip: '拓荒與進異界補抗神器！防具雙孔直接補 +10% 全抗，CP 值極高。',
    accent: 'ice',
  },
  {
    id: 'sc-tacati',
    name: '塔卡提靈魂核心',
    en: 'Soul Core of Tacati',
    weaponEffect: '武器：+15% 擊中中毒機率',
    armourEffect: '防具：+7% 混沌抗性',
    tip: '異界補混沌抗性必備！防具塞 2～3 顆就能輕鬆把混沌抗拉上安全線。',
    accent: 'gas',
  },
  {
    id: 'sc-jiquani',
    name: '吉夸尼靈魂核心',
    en: 'Soul Core of Jiquani',
    weaponEffect: '武器：擊殺回復 2% 最大生命',
    armourEffect: '防具：+2% 最大生命',
    tip: '刷圖續航或終局堆最大生命（胸甲／頭盔）都非常實用。',
    accent: 'fire',
  },
  {
    id: 'sc-azcapa',
    name: '阿茲卡帕靈魂核心',
    en: 'Soul Core of Azcapa',
    weaponEffect: '武器：+15 精魂（Spirit）',
    armourEffect: '防具：+10% 物品稀有度（IIR）',
    tip: '高價熱門靈魂核心！防具堆稀有度打寶，或武器缺精魂開多光環時可補洞。',
    accent: 'gold',
  },
  {
    id: 'sc-zalatl',
    name: '札拉特靈魂核心',
    en: 'Soul Core of Zalatl',
    weaponEffect: '武器：擊殺回復 2% 最大魔力',
    armourEffect: '防具：+2% 最大魔力',
    tip: '若刷圖魔力吃緊，在武器補一顆就能大幅緩解缺魔問題。',
    accent: 'ice',
  },
  {
    id: 'sc-puhuarte',
    name: '普華特靈魂核心／物理過渡對照',
    en: 'Iron Rune vs Soul Core of Topotante / Puhuarte',
    weaponEffect: '十字弓物理流：高物理十字弓通常仍優先插「鐵符文 Iron Rune（+20% 物理傷害）」；元素流才改插元素增傷／穿透靈魂核心。',
    armourEffect: '防具：火抗上限 +1%（普華特）或冰／電抗上限對應靈魂核心。',
    tip: '小提醒：物理十字弓插雙鐵符文效益往往高於一般靈魂核心，先用本工具箱 DPS 計算機比對！',
    accent: 'gold',
  },
]
