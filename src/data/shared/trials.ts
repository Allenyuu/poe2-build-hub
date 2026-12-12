import type { TrialThreshold } from '../../types/build'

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
