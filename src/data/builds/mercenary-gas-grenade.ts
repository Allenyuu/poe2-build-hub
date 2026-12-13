import type { BuildGuide } from '../../types/build'

/**
 * 預設流派：傭兵（女巫獵人／智勇軍師）十字弓毒氣擲彈＋永凍爆破流
 * 無損整合完整 1.0 攻略與官方 76 節點真實座標資料。
 */
export const mercenaryGasGrenadeBuild: BuildGuide = {
  "id": "mercenary-gas-grenade",
  "title": "傭兵：十字弓毒氣擲彈＋永凍爆破流",
  "shortTitle": "傭兵・毒氣永凍流",
  "subtitle": "十字弓毒氣擲彈＋永凍爆破流｜女巫獵人／智勇軍師",
  "version": "1.0",
  "baseClass": "mercenary",
  "ascendancies": [
    "女巫獵人",
    "智勇軍師"
  ],
  "tags": [
    "低造價",
    "拓荒",
    "擲彈",
    "永凍控場",
    "十字弓"
  ],
  "playstyle": "永凍弩箭凍場 ➔ 分裂彈藥碎冰 ➔ 毒氣擲彈＋爆炸箭矢引爆",
  "theme": {
    "gold": "#c8a86b",
    "ice": "#38bdf8",
    "gas": "#4ade80",
    "fire": "#fb923c"
  },
  "overview": {
    "hero": {
      "title": "傭兵十字弓 毒氣擲彈＋永凍爆破流",
      "en": "Mercenary Crossbow · Gas Grenade + Permafrost Detonation",
      "summary": "永凍弩箭凍場、分裂彈藥碎冰、毒氣擲彈鋪毒雲、爆炸箭矢一鍵引爆——低造價從第一章一路銜接到異界。",
      "tags": [
        {
          "label": "女巫獵人／智勇軍師",
          "accent": "gold"
        },
        {
          "label": "永凍控場",
          "accent": "ice"
        },
        {
          "label": "毒氣擲彈",
          "accent": "gas"
        },
        {
          "label": "爆炸引爆",
          "accent": "fire"
        },
        {
          "label": "低造價",
          "accent": "gold"
        }
      ]
    },
    "identityCards": [
      {
        "id": "ov-class",
        "title": "創角職業",
        "en": "Starting Class",
        "icon": "crosshair",
        "accent": "gold",
        "points": [
          "**傭兵（Mercenary）**，位於力量與敏捷交界處。",
          "進第一個營地（**Clearfell Encampment**）即可取得十字弓。"
        ]
      },
      {
        "id": "ov-identity",
        "title": "流派特色",
        "en": "Build Identity",
        "icon": "sparkles",
        "accent": "gas",
        "points": [
          "**低造價**、不依賴高價暗金裝。",
          "從第一章到異界刷圖**銜接順暢**。"
        ]
      },
      {
        "id": "ov-mechanics",
        "title": "1.0 核心機制優勢",
        "en": "1.0 Core Mechanics",
        "icon": "zap",
        "accent": "ice",
        "points": [
          "十字弓切換彈藥會在**背景自動裝填**。",
          "手榴彈改為**獨立冷卻充能**，鋪場與引爆節奏明快。"
        ]
      }
    ],
    "ascendancyRoutes": [
      {
        "id": "asc-witchhunter",
        "route": "路線 A",
        "name": "女巫獵人",
        "en": "Witchhunter",
        "tagline": "炸圖爽感首選（預設推薦）",
        "recommended": true,
        "accent": "fire",
        "icon": "flame",
        "nodes": [
          {
            "trial": "第 1 次試煉",
            "name": "冷血執行者",
            "en": "Pitiless Killer",
            "desc": "對滿血敵人直接削血（約 10%～30%），配合高單發傷擲彈可迅速壓低小怪血線。"
          },
          {
            "trial": "第 2 次試煉",
            "name": "熱誠異端審訊",
            "en": "Zealous Inquisition",
            "desc": "**核心爽點**，怪物死亡時有機率引發爆炸（依怪物最大生命造成物理範圍傷），刷圖形成連鎖屍爆。",
            "highlight": true
          },
          {
            "trial": "第 3 次試煉",
            "name": "審判者、陪審團與劊子手",
            "en": "Judge, Jury, and Executioner",
            "desc": "強化斬殺線與對頭目單體輸出。"
          },
          {
            "trial": "第 4 次試煉",
            "name": "巫術護盾",
            "en": "Sorcery Ward",
            "desc": "提供額外吸收元素傷害的護盾，大幅減輕異界元素傷害壓力，同時騰出裝備詞綴空間補混沌抗性。"
          }
        ]
      },
      {
        "id": "asc-tactician",
        "route": "路線 B",
        "name": "智勇軍師",
        "en": "Tactician",
        "tagline": "砲塔控場＋穩定打王",
        "recommended": false,
        "accent": "ice",
        "icon": "target",
        "nodes": [
          {
            "trial": "第 1 次試煉",
            "name": "火力抑制",
            "en": "Suppressing Fire",
            "desc": "投射物傷害可累積定身／釘身值，強化硬控場。"
          },
          {
            "trial": "第 2 次試煉",
            "name": "砲兵就位！",
            "en": "Cannons, Ready!",
            "desc": "強化砲塔數量與攻速，打王時自動補傷與協助觸發。",
            "highlight": true
          },
          {
            "trial": "第 3 次試煉",
            "name": "看看我怎麼辦事的",
            "en": "Watch How I Do It",
            "desc": "將十字弓傷害化為存在感增傷光環，同步強化自身與砲塔輸出。"
          },
          {
            "trial": "第 4 次試煉",
            "name": "為齒輪拋光",
            "en": "Polish That Gear",
            "desc": "強化防具護甲與閃避倍率，穩固終局異界防禦。"
          }
        ]
      }
    ],
    "quickKeywords": [
      "腐蝕",
      "跑速",
      "電抗",
      "試煉",
      "紫晶"
    ]
  },
  "combos": [
    {
      "id": "combo-clear",
      "scenario": "mapping",
      "title": "清圖循環",
      "en": "Mapping Loop",
      "accent": "ice",
      "icon": "map",
      "summary": "見怪先射「永凍弩箭」凍場 ➔ 立刻接「分裂彈藥」碎冰清群 ➔ 遇精英怪順手補「毒氣擲彈」＋「爆炸箭矢」收尾。",
      "steps": [
        {
          "action": "凍場起手",
          "skills": [
            {
              "name": "永凍弩箭",
              "accent": "ice"
            }
          ]
        },
        {
          "action": "碎冰清群",
          "skills": [
            {
              "name": "分裂彈藥",
              "accent": "gold"
            }
          ]
        },
        {
          "action": "精英補毒雲",
          "skills": [
            {
              "name": "毒氣擲彈",
              "accent": "gas"
            }
          ]
        },
        {
          "action": "遠距引爆",
          "skills": [
            {
              "name": "爆炸箭矢",
              "accent": "fire"
            }
          ]
        }
      ]
    },
    {
      "id": "combo-boss",
      "scenario": "bossing",
      "title": "打王爆發",
      "en": "Bossing Burst",
      "accent": "fire",
      "icon": "skull",
      "summary": "拉開距離預鋪「毒氣擲彈（連腐蝕破甲）」 ➔ 抓王硬直接「爆炸箭矢／爆炸擲彈」引爆 ➔ 空檔穿插「永凍弩箭」控場等冷卻。",
      "steps": [
        {
          "action": "拉距預鋪破甲",
          "skills": [
            {
              "name": "毒氣擲彈",
              "accent": "gas"
            }
          ]
        },
        {
          "action": "抓硬直引爆",
          "skills": [
            {
              "name": "爆炸箭矢",
              "accent": "fire"
            },
            {
              "name": "爆炸擲彈",
              "accent": "fire"
            }
          ]
        },
        {
          "action": "穿插控場等冷卻",
          "skills": [
            {
              "name": "永凍弩箭",
              "accent": "ice"
            }
          ]
        }
      ]
    },
    {
      "id": "combo-defensive",
      "scenario": "defensive",
      "title": "危機保命",
      "en": "Defensive Escape",
      "accent": "gas",
      "icon": "shield",
      "summary": "翻滾拉開距離 ➔ 反手對腳下打「永凍弩箭」凍住追兵 ➔ 後退同時丟「毒氣擲彈」斷後控場。",
      "steps": [
        {
          "action": "拉開距離",
          "skills": [
            {
              "name": "翻滾閃避",
              "accent": "gold"
            }
          ]
        },
        {
          "action": "反手腳下瞬凍",
          "skills": [
            {
              "name": "永凍弩箭",
              "accent": "ice"
            }
          ]
        },
        {
          "action": "後退斷後補傷",
          "skills": [
            {
              "name": "毒氣擲彈",
              "accent": "gas"
            }
          ]
        }
      ]
    }
  ],
  "playstyleGuide": {
    "keybindHints": [
      {
        "key": "滑鼠左鍵 / 側鍵",
        "skill": "永凍弩箭（Permafrost Bolts）",
        "reason": "高頻起手凍怪與反手控場，隨手點射最順手",
        "weaponSet": "set1"
      },
      {
        "key": "滑鼠右鍵",
        "skill": "分裂彈藥（Fragmentation Rounds）",
        "reason": "見敵人結冰瞬間立刻右鍵碎冰清群，形成左右鍵節奏",
        "weaponSet": "set1"
      },
      {
        "key": "Q",
        "skill": "毒氣擲彈（Gas Grenade）",
        "reason": "預判丟在精英與頭目腳下，與 E 鍵相鄰方便快速連按",
        "weaponSet": "set2"
      },
      {
        "key": "E",
        "skill": "爆炸箭矢／爆炸擲彈（Explosive Shot）",
        "reason": "Q 鋪完毒雲立刻按 E 遠距主動引爆，一氣呵成",
        "weaponSet": "set2"
      },
      {
        "key": "R（選配）",
        "skill": "閃光擲彈（Flash Grenade）",
        "reason": "試煉或危急時致盲暈眩保命",
        "weaponSet": "shared"
      }
    ],
    "weaponSwapTips": [
      "在遊戲內開啟技能面板（G）➔ 點開每顆技能右側詳細設定 ➔ 手動勾選「永凍弩箭、分裂彈藥」僅使用武器組 I（Set I），「毒氣擲彈、爆炸箭矢」僅使用武器組 II（Set II）。",
      "完成綁定後無需手動切武器，按下對應按鍵即自動無縫切換天賦組，並避免與 Set I 冰彈來回卡裝填動畫。"
    ]
  },
  "levelingStages": [
    {
      "id": "lv-01",
      "order": 1,
      "range": "Lv 1～5",
      "title": "第一章前段：營地～泥濘",
      "accent": "gold",
      "items": [
        {
          "id": "lv-01-1",
          "text": "創角選傭兵，進營地領十字弓。"
        },
        {
          "id": "lv-01-2",
          "text": "依序兌換：**分裂彈藥** ➔ **爆炸擲彈** ➔ **永凍弩箭**。"
        },
        {
          "id": "lv-01-3",
          "text": "輔助：分裂彈藥連「雙管」；爆炸擲彈連「多重射擊」。"
        },
        {
          "id": "lv-01-4",
          "text": "商店掃 `+10%～15% 跑速鞋` 與高物傷十字弓。"
        }
      ]
    },
    {
      "id": "lv-02",
      "order": 2,
      "range": "Lv 6～13",
      "title": "第一章中後段：墓園～章節王",
      "accent": "ice",
      "items": [
        {
          "id": "lv-02-1",
          "text": "補「高速彈藥（High Velocity Rounds）」前期打王用。"
        },
        {
          "id": "lv-02-2",
          "text": "拿首顆精魂寶石立刻開 **灰燼之捷**。",
          "tag": "core"
        },
        {
          "id": "lv-02-3",
          "text": "清第一章永久天賦點與冰抗支線王。"
        },
        {
          "id": "lv-02-4",
          "text": "永凍弩箭連「冰凍」；分裂彈藥連「野性殘暴／元素武裝」。"
        },
        {
          "id": "lv-02-5",
          "text": "**Geonor 王前**：冰抗 30%+，換最新血瓶。",
          "tag": "boss"
        }
      ]
    },
    {
      "id": "lv-03",
      "order": 3,
      "range": "Lv 14～21",
      "title": "第二章全段：商隊～無畏號",
      "accent": "gas",
      "items": [
        {
          "id": "lv-03-1",
          "text": "14 級（5 階技能石）第一時間換出 **毒氣擲彈**。",
          "tag": "core"
        },
        {
          "id": "lv-03-2",
          "text": "毒氣擲彈連「多重射擊」＋ **腐蝕破甲**。",
          "tag": "core"
        },
        {
          "id": "lv-03-3",
          "text": "選配「閃光擲彈」控場保命。"
        },
        {
          "id": "lv-03-4",
          "text": "**Jamanra 王前**：買電抗裝與 **黃玉護符**。",
          "tag": "boss"
        },
        {
          "id": "lv-03-5",
          "text": "過 1 昇試煉：選女巫獵人（冷血執行者）／智勇軍師。",
          "tag": "trial"
        }
      ]
    },
    {
      "id": "lv-04",
      "order": 4,
      "range": "Lv 22～30",
      "title": "第三章前段：叢林～神廟",
      "accent": "fire",
      "items": [
        {
          "id": "lv-04-1",
          "text": "22 級（7 階技能石）換出 **爆炸箭矢** 遠距引爆毒雲。",
          "tag": "core"
        },
        {
          "id": "lv-04-2",
          "text": "爆炸箭矢連「火焰同調」；永凍弩箭補「疾速攻擊」。"
        },
        {
          "id": "lv-04-3",
          "text": "精魂夠時補開 **風魔舞者（Wind Dancer）**。"
        }
      ]
    },
    {
      "id": "lv-05",
      "order": 5,
      "range": "Lv 31～45",
      "title": "第三章後段～中段劇情",
      "accent": "gold",
      "items": [
        {
          "id": "lv-05-1",
          "text": "每 4～6 級換高物傷弓並插物理鐵符文。"
        },
        {
          "id": "lv-05-2",
          "text": "清完第三章永久精魂、抗性與屬性支線。"
        },
        {
          "id": "lv-05-3",
          "text": "過 2 昇試煉：點「熱誠異端審訊」屍爆質變。",
          "tag": "trial"
        }
      ]
    },
    {
      "id": "lv-06",
      "order": 6,
      "range": "Lv 46～65",
      "title": "後期劇情～進異界前",
      "accent": "ice",
      "items": [
        {
          "id": "lv-06-1",
          "text": "防具轉「護甲＋閃避」基底，三抗拉向 75%。"
        },
        {
          "id": "lv-06-2",
          "text": "優先幫「毒氣擲彈」與「永凍弩箭」開 4 連。"
        },
        {
          "id": "lv-06-3",
          "text": "過 3 昇試煉，備一對紫晶戒指補混抗。",
          "tag": "trial"
        }
      ]
    },
    {
      "id": "lv-07",
      "order": 7,
      "range": "Lv 70+",
      "title": "異界成型與低造價畢業",
      "accent": "gas",
      "items": [
        {
          "id": "lv-07-1",
          "text": "過 4 昇試煉：點「巫術護盾」強化元素防禦。",
          "tag": "trial"
        },
        {
          "id": "lv-07-2",
          "text": "珠寶槽插擲彈傷／範圍／裝填／生命珠寶。"
        },
        {
          "id": "lv-07-3",
          "text": "混抗拉至 40%～75%，項鍊補 `+1～2 投射等級`。"
        }
      ]
    }
  ],
  "actRewardOverrides": {
    "pr-a1-crowbell": "必打！前期搶先點出殘酷無情（Remorseless）與疾速裝填大點。",
    "pr-a1-king-mist": "最高優先！取得後立刻開啟「灰燼之捷（Herald of Ash）」加速清圖。",
    "pr-a2-kabala": "必打！加速點出正下方「擲彈兵」與「集束炸彈」。",
    "pr-a2-ancient-vows": "前期 30 級前若缺魔可先選「藥水魔力回復」；進異界後隨時可回祭壇免費切換為「護符充能」。",
    "pr-a3-silverfist": "必打！注意走位躲翻滾重砸，建議先用永凍弩箭控場再丟毒氣擲彈。",
    "pr-a3-venom-crypts": "傭兵推薦優先選「元素異常門檻」（防異界被冰凍感電）或「魔力回復率」（手感更順）。",
    "pr-a3-ignagduk": "必打！拿到後精魂足夠同時開「灰燼之捷＋風魔舞者（Wind Dancer）」。"
  },
  "trialNotes": {
    "trial-1": {
      "life": "約 450～600+",
      "resist": "火／電抗 30%+；遺物優先裝「榮譽抗性（Honour Resistance）」與最大榮譽。",
      "tips": "十字弓武器等級務必跟上；開房間先用「永凍弩箭」凍住怪群再丟擲彈，減少被蹭掉榮譽值。"
    },
    "trial-2": {
      "life": "約 900～1,200+",
      "resist": "火／冰／電三抗 50%+，防具補上護甲與閃避。",
      "tips": "選負面詞綴時，盡量避開「敵人大幅加速、隨機傳送、場地持續扣血／石化」等容易打亂丟雷節奏的選項。"
    },
    "trial-3": {
      "life": "約 1,600～2,000+",
      "resist": "三元素抗性接近或達 75%，混沌抗性盡量脫離大幅負值（目標 0%～20%+）。",
      "tips": "確認毒氣擲彈已連「腐蝕」破甲且傷害能迅速壓制精英怪，鞋子跑速建議達 20%～25%+。"
    },
    "trial-4": {
      "life": "約 2,400～3,000+（女巫獵人搭配巫術護盾會更穩）",
      "resist": "三元素抗性滿 75%、混沌抗性 40%～75%；若打絲克瑪路線，遺物建議把榮譽抗性撐近上限。",
      "tips": "優先確保單體秒王傷害足夠，縮短尾王機制時間是最省心的保命方式。"
    }
  },
  "skills": {
    "main": [
      {
        "id": "gem-permafrost",
        "category": "控場起手",
        "name": "永凍弩箭",
        "en": "Permafrost Bolts",
        "alias": "社群常稱：永凍彈",
        "unlock": "1 階 · Lv 1+",
        "tag": "ice",
        "icon": "snowflake",
        "supports": [
          {
            "options": [
              {
                "name": "多重射擊",
                "en": "Multishot",
                "alias": "舊稱：散射 / Scattershot",
                "tag": "phys"
              }
            ]
          },
          {
            "options": [
              {
                "name": "冰凍",
                "en": "Freeze",
                "alias": "舊稱：冰川 / Glaciation",
                "tag": "ice"
              }
            ]
          },
          {
            "options": [
              {
                "name": "疾速攻擊",
                "en": "Rapid Attacks",
                "alias": "舊稱：武術節奏 / Martial Tempo",
                "tag": "utility"
              }
            ]
          }
        ],
        "usage": "進場第一發大範圍扇形凍怪，提供安全輸出與走位空間。",
        "usageGuide": {
          "timing": "遇見怪群起手第一發，或被高速近戰貼臉時反手對腳下控場。",
          "tips": [
            "保持中距離扇形掃射覆蓋整排小怪，看到怪物結冰立刻切分裂彈藥，不要硬打空整條彈匣。",
            "打頭目時可利用毒氣冷卻空檔補幾發累積冰凍值，創造安全輸出窗口。"
          ],
          "progression": "過渡優先補額外投射物（多重射擊）與冰凍累積（冰凍），後期開孔再補疾速攻擊與裝填速度。",
          "qualityPriority": "medium",
          "qualityNote": "提升冰凍累積與手感，次於核心爆發手榴彈品質。"
        },
        "weaponSet": "set1",
        "weaponSetNote": "自動切換至 Set I（紅線：高裝填＋冰凍累積組）"
      },
      {
        "id": "gem-fragmentation",
        "category": "群怪清場",
        "name": "分裂彈藥",
        "en": "Fragmentation Rounds",
        "alias": "社群常稱：破片彈",
        "unlock": "1 階 · Lv 1+",
        "tag": "phys",
        "icon": "crosshair",
        "supports": [
          {
            "options": [
              {
                "name": "元素武裝",
                "en": "Elemental Armament",
                "alias": "舊稱：原始武裝 / Primal Armament",
                "tag": "fire"
              },
              {
                "name": "野性殘暴",
                "en": "Brutality",
                "alias": "舊稱：殘暴",
                "tag": "phys"
              }
            ]
          },
          {
            "options": [
              {
                "name": "範圍擴大",
                "en": "Magnified Area",
                "alias": "舊稱：Magnified Effect",
                "tag": "utility"
              }
            ]
          },
          {
            "options": [
              {
                "name": "雙管",
                "en": "Double Barrel",
                "tag": "phys"
              }
            ]
          }
        ],
        "usage": "擊碎被永凍弩箭凍結的目標造成高額物理範圍爆發（帶元素點傷選**元素武裝**，純物理選**野性殘暴**）。",
        "usageGuide": {
          "timing": "敵人被永凍弩箭凍結的瞬間立刻接射，觸發碎冰大範圍爆破。",
          "tips": [
            "純打未凍結目標效率偏低，務必養成「先凍再破」的節奏。",
            "遇到殘血分散小怪或單體硬怪時，直接改丟毒氣擲彈收尾更省時。"
          ],
          "progression": "優先串物理／元素增傷（元素武裝或野性殘暴）與範圍擴大、雙管強化碎冰清場半徑。",
          "qualityPriority": "medium",
          "qualityNote": "補強清圖碎冰傷害，前期有餘裕再投資品質。"
        },
        "weaponSet": "set1",
        "weaponSetNote": "自動切換至 Set I（紅線：高裝填＋弩矢飛行速度組）"
      },
      {
        "id": "gem-gas-grenade",
        "category": "核心秒王",
        "name": "毒氣擲彈",
        "en": "Gas Grenade",
        "alias": "社群常稱：毒氣手榴彈",
        "unlock": "5 階 · Lv 14+",
        "tag": "gas",
        "icon": "bomb",
        "supports": [
          {
            "options": [
              {
                "name": "多重射擊",
                "en": "Multishot",
                "alias": "舊稱：散射 / Scattershot",
                "tag": "phys"
              }
            ]
          },
          {
            "options": [
              {
                "name": "腐蝕",
                "en": "Corrosion",
                "tag": "gas"
              }
            ]
          },
          {
            "options": [
              {
                "name": "致命毒藥",
                "en": "Deadly Poison",
                "tag": "gas"
              },
              {
                "name": "範圍擴大",
                "en": "Magnified Area",
                "alias": "舊稱：Magnified Effect",
                "tag": "utility"
              }
            ]
          },
          {
            "options": [
              {
                "name": "冷卻時間恢復",
                "en": "Cooldown Recovery",
                "alias": "舊稱：獨創 / Ingenuity",
                "tag": "utility"
              }
            ]
          }
        ],
        "usage": "1.0 獨立充能主力技能，一次傾瀉多顆毒雲疊加並靠**腐蝕**扒光王的護甲。",
        "usageGuide": {
          "timing": "遭遇稀有怪、頭目或高密度怪群時，提前預判怪物行進路徑丟出鋪場。",
          "tips": [
            "切忌等怪貼臉才丟（手榴彈有拋物線與落地延遲），丟完立刻側移拉開走位。",
            "待毒雲稍微擴散並疊上腐蝕破甲後，立刻接爆炸箭矢／爆炸擲彈一次引爆整片毒雲。"
          ],
          "progression": "拓荒優先串多重射擊、腐蝕與冷卻時間恢復（或範圍擴大）；4～5 連成型後補致命毒藥放大爆發倍率。",
          "qualityPriority": "high",
          "qualityNote": "全流派核心單體與秒王傷害來源，優先把寶石品質拉滿。"
        },
        "weaponSet": "set2",
        "weaponSetNote": "自動切換至 Set II（綠線：手榴彈冷卻＋額外投射＋範圍組）"
      },
      {
        "id": "gem-explosive-shot",
        "category": "毒雲引爆",
        "name": "爆炸箭矢",
        "en": "Explosive Shot",
        "alias": "社群常稱：爆炸矢",
        "unlock": "7 階 · Lv 22+",
        "tag": "fire",
        "icon": "flame",
        "supports": [
          {
            "options": [
              {
                "name": "火焰同調",
                "en": "Fire Attunement",
                "alias": "舊稱：火焰灌注 / Fire Infusion",
                "tag": "fire"
              }
            ]
          },
          {
            "options": [
              {
                "name": "集中範圍",
                "en": "Concentrated Area",
                "alias": "舊稱：集中效應 / Concentrated Effect",
                "tag": "fire"
              }
            ]
          }
        ],
        "usage": "遠距離瞬間點燃並引爆地面毒氣雲，打出毀滅級二次範圍爆炸（Lv 22 前先用爆炸擲彈）。",
        "usageGuide": {
          "timing": "地面毒氣雲鋪開後立刻施放主動引爆，抓頭目出招硬直打出滿額二次核爆。",
          "tips": [
            "務必在遊戲內技能面板將此技與毒氣擲彈共同綁定 Weapon Set II，避免與 Set I 永凍弩箭來回切換卡裝填動畫。",
            "22 級解鎖前先用爆炸擲彈（Explosive Grenade）代替點火引爆。"
          ],
          "progression": "前期連火焰同調即可順暢引爆，後期補集中範圍大幅強化對頭目單體引爆傷害。",
          "qualityPriority": "high",
          "qualityNote": "直接放大引爆範圍與火焰倍率，與毒氣擲彈並列最高優先投資。"
        },
        "note": "前期（Lv 22 之前）先用 **爆炸擲彈（Explosive Grenade）** 代替引爆。",
        "weaponSet": "set2",
        "weaponSetNote": "自動切換至 Set II（綠線：手榴彈與範圍引爆爆發組）"
      }
    ],
    "spirit": [
      {
        "id": "gem-herald-of-ash",
        "name": "灰燼之捷",
        "en": "Herald of Ash",
        "tag": "fire",
        "timing": "第一章取得首顆精魂寶石就開",
        "desc": "溢傷點燃大幅加速清圖。",
        "usageGuide": {
          "timing": "常駐開啟免手動施放（需保留 30 精魂）。",
          "tips": [
            "更換胸甲／項鍊或進入新章節時，記得檢查右上角精魂圖示是否亮起，避免精魂不足導致光環自動關閉。",
            "精魂有餘裕時可順手插上清晰（+10 精魂）緩解回魔壓力。"
          ],
          "qualityPriority": "low",
          "qualityNote": "前期先投資主力輸出技能品質即可。"
        }
      },
      {
        "id": "gem-wind-dancer",
        "name": "風魔舞者",
        "en": "Wind Dancer",
        "alias": "社群常稱：疾風之舞",
        "tag": "utility",
        "timing": "第三章後精魂足夠時開啟",
        "desc": "提升閃避並在被近戰貼臉時擊退保命。",
        "usageGuide": {
          "timing": "常駐開啟免手動施放（需保留 30 精魂），第三章拿完沼澤女巫永久精魂後與灰燼之捷雙開。",
          "tips": [
            "換裝或進新章節後留意精魂上限與敏捷需求，確認雙光環同時啟用。",
            "進異界精魂足夠時可串食人（擊殺回血）提升刷圖續航。"
          ],
          "qualityPriority": "low",
          "qualityNote": "功能保命向增益，後期資源充裕再補。"
        }
      }
    ],
    "backup": [
      {
        "id": "gem-high-velocity",
        "name": "高速彈藥",
        "en": "High Velocity Rounds",
        "alias": "社群常稱：高速彈",
        "tag": "phys",
        "timing": "3 階 · 第一章",
        "desc": "第一章打王補單體用。"
      },
      {
        "id": "gem-flash-grenade",
        "name": "閃光擲彈",
        "en": "Flash Grenade",
        "alias": "社群常稱：閃光手榴彈",
        "tag": "utility",
        "timing": "3 階 · 第二章",
        "desc": "第二章過渡控場／致盲保命選配。"
      },
      {
        "id": "gem-explosive-grenade",
        "name": "爆炸擲彈",
        "en": "Explosive Grenade",
        "alias": "社群常稱：爆炸手榴彈",
        "tag": "fire",
        "timing": "1 階 · Lv 1–21",
        "desc": "Lv 22 換爆炸箭矢前的過渡清怪與引爆毒雲主力。"
      }
    ],
    "legend": [
      {
        "tag": "ice",
        "label": "冰凍控場",
        "desc": "永凍弩箭／冰凍累積"
      },
      {
        "tag": "gas",
        "label": "毒氣混沌",
        "desc": "毒雲／中毒／腐蝕破甲"
      },
      {
        "tag": "fire",
        "label": "火焰引爆",
        "desc": "引爆／元素附加傷"
      },
      {
        "tag": "phys",
        "label": "物理投射",
        "desc": "十字弓物理／彈道"
      },
      {
        "tag": "utility",
        "label": "功能通用",
        "desc": "範圍／冷卻／機制"
      }
    ],
    "progression": [
      {
        "id": "sk-p1",
        "range": "Lv 1～13",
        "short": "Lv 1–13",
        "title": "第一章：永凍弩箭＋分裂彈藥起手，補灰燼之捷",
        "minLevel": 1,
        "maxLevel": 13,
        "accent": "gold",
        "summary": "進營地依序換分裂彈藥 ➔ 爆炸擲彈 ➔ 永凍弩箭；拿到迷霧之王精魂立刻開灰燼之捷。",
        "slots": [
          {
            "slotKey": "左鍵",
            "name": "永凍弩箭",
            "en": "Permafrost Bolts",
            "alias": "常稱：永凍彈",
            "tag": "ice",
            "weaponSet": "set1",
            "gemTier": "1階 Lv.1",
            "supports": [
              { "name": "冰凍", "en": "Freeze", "alias": "舊稱：冰川 / Glaciation", "tag": "ice" }
            ],
            "changeNote": "起手凍怪控場"
          },
          {
            "slotKey": "右鍵",
            "name": "分裂彈藥",
            "en": "Fragmentation Rounds",
            "alias": "常稱：破片彈",
            "tag": "phys",
            "weaponSet": "set1",
            "gemTier": "1階 Lv.1",
            "supports": [
              { "name": "雙管", "en": "Double Barrel", "tag": "phys" },
              { "name": "野性殘暴", "en": "Brutality", "alias": "舊稱：殘暴", "tag": "phys" }
            ],
            "changeNote": "碎冰群爆主力（帶元素點傷改連元素武裝 Elemental Armament）"
          },
          {
            "slotKey": "Q",
            "name": "爆炸擲彈",
            "en": "Explosive Grenade",
            "alias": "常稱：爆炸手榴彈",
            "tag": "fire",
            "weaponSet": "set2",
            "gemTier": "1階 Lv.1",
            "supports": [
              { "name": "多重射擊", "en": "Multishot", "alias": "舊稱：散射 / Scattershot", "tag": "phys" }
            ],
            "changeNote": "14 級前過渡清怪與打王補傷"
          },
          {
            "slotKey": "E",
            "name": "高速彈藥",
            "en": "High Velocity Rounds",
            "alias": "常稱：高速彈",
            "tag": "phys",
            "weaponSet": "shared",
            "gemTier": "3階 Lv.6+",
            "supports": [],
            "changeNote": "第一章打王單體補刀選配"
          },
          {
            "slotKey": "光環",
            "name": "灰燼之捷",
            "en": "Herald of Ash",
            "tag": "fire",
            "weaponSet": "shared",
            "gemTier": "精魂 30",
            "supports": [],
            "changeNote": "★ 擊殺迷霧之王取得首顆精魂寶石立刻開啟"
          }
        ]
      },
      {
        "id": "sk-p2",
        "range": "Lv 14～21",
        "short": "Lv 14–21",
        "title": "第二章：14 級換出毒氣擲彈＋腐蝕破甲",
        "minLevel": 14,
        "maxLevel": 21,
        "accent": "gas",
        "summary": "14 級（5 階技能石）核心質變！立刻換出毒氣擲彈，把多重射擊移給它並連上腐蝕破甲。",
        "slots": [
          {
            "slotKey": "左鍵",
            "name": "永凍弩箭",
            "en": "Permafrost Bolts",
            "alias": "常稱：永凍彈",
            "tag": "ice",
            "weaponSet": "set1",
            "gemTier": "持續升級",
            "supports": [
              { "name": "冰凍", "en": "Freeze", "alias": "舊稱：冰川 / Glaciation", "tag": "ice" },
              { "name": "疾速攻擊", "en": "Rapid Attacks", "alias": "舊稱：武術節奏 / Martial Tempo", "tag": "utility" }
            ]
          },
          {
            "slotKey": "右鍵",
            "name": "分裂彈藥",
            "en": "Fragmentation Rounds",
            "alias": "常稱：破片彈",
            "tag": "phys",
            "weaponSet": "set1",
            "gemTier": "持續升級",
            "supports": [
              { "name": "雙管", "en": "Double Barrel", "tag": "phys" },
              { "name": "元素武裝", "en": "Elemental Armament", "alias": "舊稱：原始武裝 / Primal Armament", "tag": "fire" }
            ]
          },
          {
            "slotKey": "Q",
            "name": "毒氣擲彈",
            "en": "Gas Grenade",
            "alias": "常稱：毒氣手榴彈",
            "tag": "gas",
            "weaponSet": "set2",
            "gemTier": "5階 Lv.14",
            "supports": [
              { "name": "多重射擊", "en": "Multishot", "alias": "舊稱：散射 / Scattershot", "tag": "phys" },
              { "name": "腐蝕", "en": "Corrosion", "tag": "gas" }
            ],
            "changeNote": "★ 14 級質變核心：把多重射擊從爆炸擲彈移過來並連腐蝕破甲"
          },
          {
            "slotKey": "E",
            "name": "爆炸擲彈",
            "en": "Explosive Grenade",
            "alias": "常稱：爆炸手榴彈",
            "tag": "fire",
            "weaponSet": "set2",
            "gemTier": "暫代引爆",
            "supports": [
              { "name": "火焰同調", "en": "Fire Attunement", "alias": "舊稱：火焰灌注 / Fire Infusion", "tag": "fire" }
            ],
            "changeNote": "Lv 22 換爆炸箭矢前，先用來引爆地面毒雲"
          },
          {
            "slotKey": "R",
            "name": "閃光擲彈",
            "en": "Flash Grenade",
            "alias": "常稱：閃光手榴彈",
            "tag": "utility",
            "weaponSet": "shared",
            "gemTier": "3階 選配",
            "supports": [],
            "changeNote": "致盲與暈眩保命（第二章試煉好用）"
          },
          {
            "slotKey": "光環",
            "name": "灰燼之捷",
            "en": "Herald of Ash",
            "tag": "fire",
            "weaponSet": "shared",
            "gemTier": "精魂 30",
            "supports": [
              { "name": "清晰", "en": "Clarity", "tag": "utility" }
            ],
            "changeNote": "精魂足夠可插清晰輔助（+10 精魂）緩解魔耗"
          }
        ]
      },
      {
        "id": "sk-p3",
        "range": "Lv 22～45",
        "short": "Lv 22–45",
        "title": "第三章～中期：爆炸箭矢即時引爆＋雙光環",
        "minLevel": 22,
        "maxLevel": 45,
        "accent": "fire",
        "summary": "22 級（7 階技能石）換出爆炸箭矢實現遠距瞬爆，第三章拿完女巫精魂補開風魔舞者。",
        "slots": [
          {
            "slotKey": "左鍵",
            "name": "永凍弩箭",
            "en": "Permafrost Bolts",
            "alias": "常稱：永凍彈",
            "tag": "ice",
            "weaponSet": "set1",
            "gemTier": "3 連",
            "supports": [
              { "name": "冰凍", "en": "Freeze", "alias": "舊稱：冰川 / Glaciation", "tag": "ice" },
              { "name": "疾速攻擊", "en": "Rapid Attacks", "alias": "舊稱：武術節奏 / Martial Tempo", "tag": "utility" }
            ]
          },
          {
            "slotKey": "右鍵",
            "name": "分裂彈藥",
            "en": "Fragmentation Rounds",
            "alias": "常稱：破片彈",
            "tag": "phys",
            "weaponSet": "set1",
            "gemTier": "3～4 連",
            "supports": [
              { "name": "元素武裝", "en": "Elemental Armament", "alias": "舊稱：原始武裝 / Primal Armament", "tag": "fire" },
              { "name": "範圍擴大", "en": "Magnified Area", "alias": "舊稱：Magnified Effect", "tag": "utility" },
              { "name": "雙管", "en": "Double Barrel", "tag": "phys" }
            ]
          },
          {
            "slotKey": "Q",
            "name": "毒氣擲彈",
            "en": "Gas Grenade",
            "alias": "常稱：毒氣手榴彈",
            "tag": "gas",
            "weaponSet": "set2",
            "gemTier": "3～4 連",
            "supports": [
              { "name": "多重射擊", "en": "Multishot", "alias": "舊稱：散射 / Scattershot", "tag": "phys" },
              { "name": "腐蝕", "en": "Corrosion", "tag": "gas" },
              { "name": "致命毒藥", "en": "Deadly Poison", "tag": "gas" }
            ],
            "changeNote": "開 3 孔後補致命毒藥或範圍擴大（Magnified Area）"
          },
          {
            "slotKey": "E",
            "name": "爆炸箭矢",
            "en": "Explosive Shot",
            "alias": "常稱：爆炸矢",
            "tag": "fire",
            "weaponSet": "set2",
            "gemTier": "7階 Lv.22",
            "supports": [
              { "name": "火焰同調", "en": "Fire Attunement", "alias": "舊稱：火焰灌注 / Fire Infusion", "tag": "fire" },
              { "name": "集中範圍", "en": "Concentrated Area", "alias": "舊稱：集中效應 / Concentrated Effect", "tag": "fire" }
            ],
            "changeNote": "★ 核心換裝：取代爆炸擲彈，遠距離瞬間引爆毒雲"
          },
          {
            "slotKey": "光環 1",
            "name": "灰燼之捷",
            "en": "Herald of Ash",
            "tag": "fire",
            "weaponSet": "shared",
            "gemTier": "精魂 30",
            "supports": [
              { "name": "清晰", "en": "Clarity", "tag": "utility" }
            ]
          },
          {
            "slotKey": "光環 2",
            "name": "風魔舞者",
            "en": "Wind Dancer",
            "alias": "常稱：疾風之舞",
            "tag": "utility",
            "weaponSet": "shared",
            "gemTier": "精魂 30",
            "supports": [],
            "changeNote": "★ 擊殺第三章沼澤女巫拿 +30 精魂後補開"
          }
        ]
      },
      {
        "id": "sk-p4",
        "range": "Lv 46～70+",
        "short": "Lv 46–70+",
        "title": "後期～異界成型：4～5 連滿配終局連線",
        "minLevel": 46,
        "maxLevel": 85,
        "accent": "ice",
        "summary": "優先用珠寶商工匠石幫「毒氣擲彈」與「永凍弩箭」開到 4～5 連，完整銜接雙武器組。",
        "slots": [
          {
            "slotKey": "左鍵",
            "name": "永凍弩箭",
            "en": "Permafrost Bolts",
            "alias": "常稱：永凍彈",
            "tag": "ice",
            "weaponSet": "set1",
            "gemTier": "4 連",
            "supports": [
              { "name": "多重射擊", "en": "Multishot", "alias": "舊稱：散射 / Scattershot", "tag": "phys" },
              { "name": "冰凍", "en": "Freeze", "alias": "舊稱：冰川 / Glaciation", "tag": "ice" },
              { "name": "疾速攻擊", "en": "Rapid Attacks", "alias": "舊稱：武術節奏 / Martial Tempo", "tag": "utility" }
            ],
            "changeNote": "大範圍扇形進場瞬凍控場（開 4 連優先度 #2）"
          },
          {
            "slotKey": "右鍵",
            "name": "分裂彈藥",
            "en": "Fragmentation Rounds",
            "alias": "常稱：破片彈",
            "tag": "phys",
            "weaponSet": "set1",
            "gemTier": "4 連",
            "supports": [
              { "name": "元素武裝", "en": "Elemental Armament", "alias": "舊稱：原始武裝 / Primal Armament", "tag": "fire" },
              { "name": "範圍擴大", "en": "Magnified Area", "alias": "舊稱：Magnified Effect", "tag": "utility" },
              { "name": "雙管", "en": "Double Barrel", "tag": "phys" }
            ],
            "changeNote": "純物理弓可把元素武裝換成野性殘暴（Brutality）"
          },
          {
            "slotKey": "Q",
            "name": "毒氣擲彈",
            "en": "Gas Grenade",
            "alias": "常稱：毒氣手榴彈",
            "tag": "gas",
            "weaponSet": "set2",
            "gemTier": "5 連優先 #1",
            "supports": [
              { "name": "多重射擊", "en": "Multishot", "alias": "舊稱：散射 / Scattershot", "tag": "phys" },
              { "name": "腐蝕", "en": "Corrosion", "tag": "gas" },
              { "name": "致命毒藥", "en": "Deadly Poison", "tag": "gas" },
              { "name": "冷卻時間恢復", "en": "Cooldown Recovery", "alias": "舊稱：獨創 / Ingenuity", "tag": "utility" }
            ],
            "changeNote": "★ 最高優先開 4～5 孔！冷卻時間恢復大幅提升爆發節奏"
          },
          {
            "slotKey": "E",
            "name": "爆炸箭矢",
            "en": "Explosive Shot",
            "alias": "常稱：爆炸矢",
            "tag": "fire",
            "weaponSet": "set2",
            "gemTier": "3～4 連",
            "supports": [
              { "name": "火焰同調", "en": "Fire Attunement", "alias": "舊稱：火焰灌注 / Fire Infusion", "tag": "fire" },
              { "name": "集中範圍", "en": "Concentrated Area", "alias": "舊稱：集中效應 / Concentrated Effect", "tag": "fire" }
            ],
            "changeNote": "點燃整片毒氣雲打出二次範圍核爆"
          },
          {
            "slotKey": "光環 1",
            "name": "灰燼之捷",
            "en": "Herald of Ash",
            "tag": "fire",
            "weaponSet": "shared",
            "gemTier": "精魂 30+",
            "supports": [
              { "name": "清晰", "en": "Clarity", "tag": "utility" }
            ]
          },
          {
            "slotKey": "光環 2",
            "name": "風魔舞者",
            "en": "Wind Dancer",
            "alias": "常稱：疾風之舞",
            "tag": "utility",
            "weaponSet": "shared",
            "gemTier": "精魂 30+",
            "supports": [
              { "name": "食人", "en": "Cannibalism", "tag": "gas" }
            ],
            "changeNote": "依裝備精魂上限決定是否補食人（擊殺回血）或活力（Vitality）"
          }
        ]
      }
    ]
  },
  "passiveTree": {
    "tip": "天賦大點譯名可能隨 1.0 在地化微調，建議直接於遊戲天賦樹右上角搜尋關鍵字如 `手榴彈`、`裝填`、`範圍`、`冰凍` 對照點選。",
    "startNote": "傭兵起點位於天賦樹**右下角力量／敏捷交界**。",
    "config": {
      "defaultImage": "./images/mercenary-tree.png",
      "viewWidth": 1200,
      "viewHeight": 1050,
      "initialZoom": 1.15,
      "initialPan": {
        "x": -75,
        "y": -10
      }
    },
    "zones": [
      {
        "id": "z-start",
        "label": "傭兵起點（力／敏）",
        "sub": "Mercenary Start",
        "x": 509,
        "y": 24,
        "accent": "gold"
      },
      {
        "id": "z-proj",
        "label": "投射物與十字弓區",
        "sub": "Projectile & Crossbow",
        "x": 755,
        "y": 150,
        "accent": "gold"
      },
      {
        "id": "z-grenade",
        "label": "手榴彈核心群",
        "sub": "Grenadier & Cluster Bombs",
        "x": 385,
        "y": 555,
        "accent": "gas"
      },
      {
        "id": "z-dex",
        "label": "右側敏捷異常與裝填",
        "sub": "Reload & Freeze Buildup",
        "x": 855,
        "y": 615,
        "accent": "ice"
      },
      {
        "id": "z-endgame",
        "label": "異界外圈爆破與範圍",
        "sub": "Authority & Repeating Explosives",
        "x": 525,
        "y": 1018,
        "accent": "fire"
      }
    ],
    "nodes": [
      {
        "id": "n-50986",
        "name": "傭兵起點",
        "en": "Mercenary Start",
        "x": 509.3,
        "y": 60.9,
        "kind": "start",
        "accent": "gold",
        "unlockLevel": 1,
        "stepOrder": 0,
        "stageId": "tree-1",
        "connections": [
          "n-59915"
        ],
        "effect": "力量與敏捷交界起點，出門往右側投射物分支推進（不走左側近戰線）。",
        "reason": "所有十字弓彈藥與手榴彈皆受益於右側投射物與裝填節點。",
        "labelPos": "top"
      },
      {
        "id": "n-59915",
        "name": "投射物傷害",
        "en": "Projectile Damage",
        "x": 521.5,
        "y": 80.8,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 2,
        "stepOrder": 1,
        "stageId": "tree-1",
        "connections": [
          "n-50986",
          "n-97"
        ],
        "effect": "10% increased Projectile Damage",
        "reason": "第 1 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-97",
        "name": "攻擊速度",
        "en": "Attack Speed",
        "x": 509.3,
        "y": 132.2,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 3,
        "stepOrder": 2,
        "stageId": "tree-1",
        "connections": [
          "n-59915",
          "n-14254"
        ],
        "effect": "3% increased Attack Speed",
        "reason": "第 2 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-14254",
        "name": "攻擊速度",
        "en": "Attack Speed",
        "x": 522.2,
        "y": 139.7,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 3,
        "stepOrder": 3,
        "stageId": "tree-1",
        "connections": [
          "n-97",
          "n-13081"
        ],
        "effect": "3% increased Attack Speed",
        "reason": "第 3 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-13081",
        "name": "投射物傷害",
        "en": "Projectile Damage",
        "x": 550.1,
        "y": 157.8,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 4,
        "stepOrder": 4,
        "stageId": "tree-1",
        "connections": [
          "n-14254",
          "n-44605"
        ],
        "effect": "10% increased Projectile Damage",
        "reason": "第 4 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-44605",
        "name": "殘酷無情",
        "en": "Remorseless",
        "x": 548.3,
        "y": 178.4,
        "kind": "notable",
        "glyph": "crossbow",
        "accent": "gold",
        "unlockLevel": 5,
        "stepOrder": 5,
        "stageId": "tree-1",
        "connections": [
          "n-13081",
          "n-59881"
        ],
        "effect": "+15% 投射物傷害、對 2 公尺內敵人 +30% 擊暈累積、+5 力量與敏捷。",
        "reason": "第 1 個必拿核心大點，第一章起手清怪與壓制敵人最直接的增傷來源。",
        "labelPos": "right"
      },
      {
        "id": "n-59881",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 608,
        "y": 200.9,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gold",
        "unlockLevel": 6,
        "stepOrder": 6,
        "stageId": "tree-1",
        "connections": [
          "n-44605",
          "n-28556",
          "n-54417"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 6 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-28556",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 646.9,
        "y": 195.3,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gold",
        "unlockLevel": 6,
        "stepOrder": 7,
        "stageId": "tree-1",
        "connections": [
          "n-59881",
          "n-16489"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 7 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-16489",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 685.1,
        "y": 231,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gold",
        "unlockLevel": 7,
        "stepOrder": 8,
        "stageId": "tree-1",
        "connections": [
          "n-28556",
          "n-10909"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 8 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-10909",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 673.2,
        "y": 180.1,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gold",
        "unlockLevel": 8,
        "stepOrder": 9,
        "stageId": "tree-1",
        "connections": [
          "n-16489",
          "n-33053"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 9 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-33053",
        "name": "投射物傷害",
        "en": "Projectile Damage",
        "x": 713.9,
        "y": 179.1,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 9,
        "stepOrder": 10,
        "stageId": "tree-1",
        "connections": [
          "n-10909",
          "n-17726"
        ],
        "effect": "10% increased Projectile Damage",
        "reason": "第 10 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-17726",
        "name": "暈眩累積",
        "en": "Stun Buildup",
        "x": 714.3,
        "y": 194.1,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 9,
        "stepOrder": 11,
        "stageId": "tree-1",
        "connections": [
          "n-33053",
          "n-11826"
        ],
        "effect": "15% increased Stun Buildup",
        "reason": "第 11 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-11826",
        "name": "重磅彈藥",
        "en": "Heavy Ammunition",
        "x": 712,
        "y": 211.3,
        "kind": "notable",
        "glyph": "crossbow",
        "accent": "gold",
        "unlockLevel": 10,
        "stepOrder": 12,
        "stageId": "tree-1",
        "connections": [
          "n-17726"
        ],
        "effect": "+40% 投射物傷害、+40% 投射物擊暈累積（-5% 攻擊速度）。",
        "reason": "前期大幅拉高分裂彈藥與永凍弩箭單發傷害，清圖與打王明顯有感。",
        "labelPos": "right"
      },
      {
        "id": "n-54417",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 582.9,
        "y": 294.5,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gold",
        "unlockLevel": 11,
        "stepOrder": 13,
        "stageId": "tree-1",
        "connections": [
          "n-59881",
          "n-49657"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 13 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-49657",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 528.9,
        "y": 348.4,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gold",
        "unlockLevel": 11,
        "stepOrder": 14,
        "stageId": "tree-1",
        "connections": [
          "n-54417",
          "n-63526"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 14 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-63526",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 509.1,
        "y": 404,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gold",
        "unlockLevel": 12,
        "stepOrder": 15,
        "stageId": "tree-1",
        "connections": [
          "n-49657",
          "n-60191",
          "n-48635"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 15 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-60191",
        "name": "弩箭速度",
        "en": "Bolt Speed",
        "x": 519.8,
        "y": 432.7,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 12,
        "stepOrder": 16,
        "stageId": "tree-1",
        "connections": [
          "n-63526",
          "n-14602"
        ],
        "effect": "8% increased Bolt Speed",
        "reason": "第 16 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set1"
      },
      {
        "id": "n-14602",
        "name": "專精射擊",
        "en": "Specialised Shots",
        "x": 539.6,
        "y": 443.2,
        "kind": "notable",
        "glyph": "crossbow",
        "accent": "ice",
        "unlockLevel": 13,
        "stepOrder": 17,
        "stageId": "tree-1",
        "connections": [
          "n-60191"
        ],
        "effect": "+20% 十字弓傷害、+15% 弩矢飛行速度。",
        "reason": "南下主幹必經大點，同時強化十字弓基傷與永凍弩箭／爆炸箭矢命中率。",
        "labelPos": "right",
        "weaponSet": "set1"
      },
      {
        "id": "n-48635",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 509,
        "y": 482.3,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gold",
        "unlockLevel": 13,
        "stepOrder": 18,
        "stageId": "tree-1",
        "connections": [
          "n-63526",
          "n-21755"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 18 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-21755",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 509.1,
        "y": 564.4,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gold",
        "unlockLevel": 14,
        "stepOrder": 19,
        "stageId": "tree-1",
        "connections": [
          "n-48635",
          "n-52274",
          "n-56608",
          "n-11410"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 19 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-52274",
        "name": "擲彈傷害",
        "en": "Grenade Damage",
        "x": 482.8,
        "y": 544.3,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 14,
        "stepOrder": 20,
        "stageId": "tree-1",
        "connections": [
          "n-21755",
          "n-3109"
        ],
        "effect": "12% increased Grenade Damage",
        "reason": "第 20 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set2"
      },
      {
        "id": "n-3109",
        "name": "擲彈範圍",
        "en": "Grenade Area",
        "x": 491.7,
        "y": 522.8,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 14,
        "stepOrder": 21,
        "stageId": "tree-1",
        "connections": [
          "n-52274",
          "n-29514"
        ],
        "effect": "10% increased Grenade Area of Effect",
        "reason": "第 21 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set2"
      },
      {
        "id": "n-29514",
        "name": "集束炸彈",
        "en": "Cluster Bombs",
        "x": 482.8,
        "y": 501.3,
        "kind": "notable",
        "glyph": "grenade",
        "accent": "gas",
        "unlockLevel": 14,
        "stepOrder": 22,
        "stageId": "tree-1",
        "connections": [
          "n-3109",
          "n-24299"
        ],
        "effect": "擲彈額外發射 +1 投射物（引爆時間 +50%，後續可用易爆擲彈抵消）。",
        "reason": "14 級換出毒氣擲彈後立即起飛，單次投擲鋪出更多重疊毒雲。",
        "labelPos": "bottom",
        "weaponSet": "set2"
      },
      {
        "id": "n-24299",
        "name": "擲彈專精",
        "en": "Grenade Mastery",
        "x": 462.4,
        "y": 523.5,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 15,
        "stepOrder": 23,
        "stageId": "tree-1",
        "connections": [
          "n-29514",
          "n-58714"
        ],
        "effect": "可選 +5 力量／敏捷／智慧（依裝備與寶石需求切換）。",
        "reason": "第 23 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set2"
      },
      {
        "id": "n-58714",
        "name": "擲彈兵",
        "en": "Grenadier",
        "x": 422.9,
        "y": 500.6,
        "kind": "notable",
        "glyph": "grenade",
        "accent": "gas",
        "unlockLevel": 15,
        "stepOrder": 24,
        "stageId": "tree-1",
        "connections": [
          "n-24299"
        ],
        "effect": "擲彈技能獲得 +1 冷卻充能上限。",
        "reason": "1.0 擲彈獨立充能流核心大點，往王腳下一次傾瀉多顆毒氣擲彈。",
        "labelPos": "left",
        "weaponSet": "set2"
      },
      {
        "id": "n-56608",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 509.1,
        "y": 675.4,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gas",
        "unlockLevel": 21,
        "stepOrder": 25,
        "stageId": "tree-2",
        "connections": [
          "n-21755",
          "n-56978",
          "n-54282",
          "n-15182"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 25 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-56978",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 607.3,
        "y": 675.4,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gas",
        "unlockLevel": 22,
        "stepOrder": 26,
        "stageId": "tree-2",
        "connections": [
          "n-56608",
          "n-21274"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 26 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-21274",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 675,
        "y": 675.4,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gas",
        "unlockLevel": 23,
        "stepOrder": 27,
        "stageId": "tree-2",
        "connections": [
          "n-56978",
          "n-3995",
          "n-36495",
          "n-39298",
          "n-1019"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 27 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-3995",
        "name": "戰弩裝填速度",
        "en": "Crossbow Reload Speed",
        "x": 647.1,
        "y": 664.3,
        "kind": "small",
        "accent": "gas",
        "unlockLevel": 23,
        "stepOrder": 28,
        "stageId": "tree-2",
        "connections": [
          "n-21274",
          "n-12311"
        ],
        "effect": "15% increased Crossbow Reload speed",
        "reason": "第 28 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set1"
      },
      {
        "id": "n-12311",
        "name": "戰弩裝填速度",
        "en": "Crossbow Reload Speed",
        "x": 633.3,
        "y": 653.7,
        "kind": "small",
        "accent": "gas",
        "unlockLevel": 24,
        "stepOrder": 29,
        "stageId": "tree-2",
        "connections": [
          "n-3995",
          "n-64119"
        ],
        "effect": "15% increased Crossbow Reload speed",
        "reason": "第 29 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set1"
      },
      {
        "id": "n-64119",
        "name": "疾速裝填",
        "en": "Rapid Reload",
        "x": 633.3,
        "y": 631,
        "kind": "notable",
        "glyph": "reload",
        "accent": "gold",
        "unlockLevel": 25,
        "stepOrder": 30,
        "stageId": "tree-2",
        "connections": [
          "n-12311"
        ],
        "effect": "+40% 十字弓裝填速度。",
        "reason": "顯著縮短十字弓換彈時間，讓永凍弩箭 ➔ 分裂彈藥 ➔ 爆炸箭矢連招流暢無卡頓。",
        "labelPos": "left",
        "weaponSet": "set1"
      },
      {
        "id": "n-36495",
        "name": "擲彈專精",
        "en": "Grenade Mastery",
        "x": 657.1,
        "y": 641.3,
        "kind": "small",
        "accent": "gas",
        "unlockLevel": 28,
        "stepOrder": 31,
        "stageId": "tree-2",
        "connections": [
          "n-21274",
          "n-17882"
        ],
        "effect": "可選 +5 力量／敏捷／智慧（依裝備與寶石需求切換）。",
        "reason": "第 31 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set2"
      },
      {
        "id": "n-17882",
        "name": "易爆擲彈",
        "en": "Volatile Grenades",
        "x": 653,
        "y": 619.6,
        "kind": "notable",
        "glyph": "flame",
        "accent": "fire",
        "unlockLevel": 30,
        "stepOrder": 32,
        "stageId": "tree-2",
        "connections": [
          "n-36495"
        ],
        "effect": "擲彈引爆時間縮短 25%。",
        "reason": "完美抵消集束炸彈的引爆延遲，沒用爆炸箭矢引爆時擲彈也能更快炸開。",
        "labelPos": "right",
        "weaponSet": "set2"
      },
      {
        "id": "n-39298",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 718,
        "y": 648.6,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "ice",
        "unlockLevel": 32,
        "stepOrder": 33,
        "stageId": "tree-3",
        "connections": [
          "n-21274",
          "n-38814"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 33 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-38814",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 758.5,
        "y": 623.3,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "ice",
        "unlockLevel": 34,
        "stepOrder": 34,
        "stageId": "tree-3",
        "connections": [
          "n-39298",
          "n-17118"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 34 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-17118",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 804.1,
        "y": 597,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "ice",
        "unlockLevel": 36,
        "stepOrder": 35,
        "stageId": "tree-3",
        "connections": [
          "n-38814",
          "n-62510"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 35 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-62510",
        "name": "元素攻擊傷害",
        "en": "Elemental Attack Damage",
        "x": 829.5,
        "y": 657.8,
        "kind": "small",
        "accent": "ice",
        "unlockLevel": 38,
        "stepOrder": 36,
        "stageId": "tree-3",
        "connections": [
          "n-17118",
          "n-56818"
        ],
        "effect": "12% increased Elemental Damage with Attacks",
        "reason": "第 36 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set1"
      },
      {
        "id": "n-56818",
        "name": "元素攻擊傷害",
        "en": "Elemental Attack Damage",
        "x": 810.6,
        "y": 700.6,
        "kind": "small",
        "accent": "ice",
        "unlockLevel": 40,
        "stepOrder": 37,
        "stageId": "tree-3",
        "connections": [
          "n-62510",
          "n-43423"
        ],
        "effect": "12% increased Elemental Damage with Attacks",
        "reason": "第 37 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set1"
      },
      {
        "id": "n-43423",
        "name": "勇氣化生",
        "en": "Emboldened Avatar",
        "x": 837.1,
        "y": 686.2,
        "kind": "notable",
        "glyph": "snowflake",
        "accent": "ice",
        "unlockLevel": 42,
        "stepOrder": 38,
        "stageId": "tree-3",
        "connections": [
          "n-56818"
        ],
        "effect": "+25% 冰凍累積、+50% 易燃幅度、+25% 感電與電刑累積。",
        "reason": "強化永凍弩箭對高血量精英怪的凍結穩定度，同時增幅爆炸箭矢點燃效益。",
        "labelPos": "right",
        "weaponSet": "set1"
      },
      {
        "id": "n-1019",
        "name": "護甲與閃避",
        "en": "Armour and Evasion",
        "x": 675,
        "y": 699.9,
        "kind": "small",
        "accent": "ice",
        "unlockLevel": 44,
        "stepOrder": 39,
        "stageId": "tree-3",
        "connections": [
          "n-21274",
          "n-45037"
        ],
        "effect": "12% increased Armour and Evasion Rating",
        "reason": "第 39 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-45037",
        "name": "護甲與閃避",
        "en": "Armour and Evasion",
        "x": 653.1,
        "y": 705.8,
        "kind": "small",
        "accent": "ice",
        "unlockLevel": 45,
        "stepOrder": 40,
        "stageId": "tree-3",
        "connections": [
          "n-1019",
          "n-9736"
        ],
        "effect": "12% increased Armour and Evasion Rating",
        "reason": "第 40 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-9736",
        "name": "絕緣步伐",
        "en": "Insulated Treads",
        "x": 652.8,
        "y": 738.3,
        "kind": "notable",
        "glyph": "shield",
        "accent": "ice",
        "unlockLevel": 47,
        "stepOrder": 41,
        "stageId": "tree-3",
        "connections": [
          "n-45037",
          "n-61318"
        ],
        "effect": "強化防禦與元素／異常抗性容錯（往容錯裝備路徑順路取得）。",
        "reason": "進入後期劇情前補強防禦底盤。",
        "labelPos": "left"
      },
      {
        "id": "n-61318",
        "name": "護甲與閃避",
        "en": "Armour and Evasion",
        "x": 667.1,
        "y": 729.2,
        "kind": "small",
        "accent": "ice",
        "unlockLevel": 48,
        "stepOrder": 42,
        "stageId": "tree-3",
        "connections": [
          "n-9736",
          "n-2843"
        ],
        "effect": "12% increased Armour and Evasion Rating",
        "reason": "第 42 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-2843",
        "name": "容錯裝備",
        "en": "Tolerant Equipment",
        "x": 675,
        "y": 759.6,
        "kind": "notable",
        "glyph": "shield",
        "accent": "ice",
        "unlockLevel": 50,
        "stepOrder": 43,
        "stageId": "tree-3",
        "connections": [
          "n-61318",
          "n-36044"
        ],
        "effect": "+15% 護甲與閃避值；依頭盔護甲／閃避高低獲得免疫流血或免疫中毒。",
        "reason": "契合本流派護甲＋閃避複合防具，同時省下一個免疫異常護符欄位。",
        "labelPos": "right"
      },
      {
        "id": "n-11410",
        "name": "雙手武器範圍效果",
        "en": "Two Handed Area of Effect",
        "x": 585.9,
        "y": 527.8,
        "kind": "small",
        "accent": "fire",
        "unlockLevel": 51,
        "stepOrder": 44,
        "stageId": "tree-4",
        "connections": [
          "n-21755",
          "n-61487"
        ],
        "effect": "6% increased Area of Effect while wielding a Two Handed Melee Weapon",
        "reason": "第 44 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-61487",
        "name": "雙手武器範圍效果",
        "en": "Two Handed Area of Effect",
        "x": 613.5,
        "y": 511.8,
        "kind": "small",
        "accent": "fire",
        "unlockLevel": 52,
        "stepOrder": 45,
        "stageId": "tree-4",
        "connections": [
          "n-11410",
          "n-36596"
        ],
        "effect": "6% increased Area of Effect while wielding a Two Handed Melee Weapon",
        "reason": "第 45 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-36596",
        "name": "近戰暈眩累積",
        "en": "Melee Stun Buildup",
        "x": 640.6,
        "y": 470,
        "kind": "small",
        "accent": "fire",
        "unlockLevel": 53,
        "stepOrder": 46,
        "stageId": "tree-4",
        "connections": [
          "n-61487",
          "n-45013"
        ],
        "effect": "15% increased Stun Buildup with Melee Damage",
        "reason": "第 46 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-45013",
        "name": "乘勝追擊",
        "en": "Press the Advantage",
        "x": 671.6,
        "y": 478.3,
        "kind": "notable",
        "glyph": "crossbow",
        "accent": "gold",
        "unlockLevel": 54,
        "stepOrder": 47,
        "stageId": "tree-4",
        "connections": [
          "n-36596",
          "n-42961"
        ],
        "effect": "強化十字弓與連擊節奏（前往珠寶插槽 #1 順路取得）。",
        "reason": "僅 1 點之隔即可開啟珠寶插槽 #1，兼顧輸出與開槽效率。",
        "labelPos": "right"
      },
      {
        "id": "n-42961",
        "name": "珠寶插槽 #1",
        "en": "Jewel Socket #1",
        "x": 652.1,
        "y": 489.6,
        "kind": "jewel",
        "accent": "ice",
        "unlockLevel": 55,
        "stepOrder": 48,
        "stageId": "tree-4",
        "connections": [
          "n-45013"
        ],
        "effect": "開啟第 1 個珠寶插槽（優先詞綴：手榴彈傷害、範圍傷害、裝填速度、最大生命）。",
        "reason": "平價黃珠寶性價比極高，進異界前後必開。",
        "labelPos": "left"
      },
      {
        "id": "n-54282",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 509.1,
        "y": 782.7,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "fire",
        "unlockLevel": 56,
        "stepOrder": 49,
        "stageId": "tree-4",
        "connections": [
          "n-56608",
          "n-52125"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 49 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-52125",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 509.1,
        "y": 846,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "fire",
        "unlockLevel": 56,
        "stepOrder": 50,
        "stageId": "tree-4",
        "connections": [
          "n-54282",
          "n-21721",
          "n-2847"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 50 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-21721",
        "name": "流血傷害",
        "en": "Bleeding Damage",
        "x": 493.3,
        "y": 844,
        "kind": "small",
        "accent": "fire",
        "unlockLevel": 57,
        "stepOrder": 51,
        "stageId": "tree-4",
        "connections": [
          "n-52125",
          "n-55066"
        ],
        "effect": "12% increased Attack Damage against Bleeding Enemies",
        "reason": "第 51 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-55066",
        "name": "對流血敵人攻擊傷害",
        "en": "Attack Damage against Bleeding Enemies",
        "x": 459.2,
        "y": 837.6,
        "kind": "small",
        "accent": "fire",
        "unlockLevel": 58,
        "stepOrder": 52,
        "stageId": "tree-4",
        "connections": [
          "n-21721",
          "n-19129"
        ],
        "effect": "12% increased Attack Damage against Bleeding Enemies",
        "reason": "第 52 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-19129",
        "name": "流血持續時間",
        "en": "Bleeding Duration",
        "x": 457.1,
        "y": 822.1,
        "kind": "small",
        "accent": "fire",
        "unlockLevel": 59,
        "stepOrder": 53,
        "stageId": "tree-4",
        "connections": [
          "n-55066",
          "n-9290"
        ],
        "effect": "5% increased Bleeding Duration",
        "reason": "第 53 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-9290",
        "name": "凝血",
        "en": "Coagulation",
        "x": 424.5,
        "y": 821.8,
        "kind": "notable",
        "glyph": "shield",
        "accent": "fire",
        "unlockLevel": 59,
        "stepOrder": 54,
        "stageId": "tree-4",
        "connections": [
          "n-19129",
          "n-59740"
        ],
        "effect": "強化生存與防禦恢復能力（前往權威與珠寶槽 #2 順路取得）。",
        "reason": "補強進異界初期的坦度與容錯。",
        "labelPos": "right"
      },
      {
        "id": "n-59740",
        "name": "珠寶插槽 #2",
        "en": "Jewel Socket #2",
        "x": 418.1,
        "y": 784.1,
        "kind": "jewel",
        "accent": "ice",
        "unlockLevel": 60,
        "stepOrder": 55,
        "stageId": "tree-4",
        "connections": [
          "n-9290"
        ],
        "effect": "開啟第 2 個珠寶插槽，依裝備缺口補手榴彈傷、範圍、裝填或抗性。",
        "reason": "位於西南防禦／手榴彈交界，開槽成本極低。",
        "labelPos": "top"
      },
      {
        "id": "n-15182",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 410.6,
        "y": 675.4,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "fire",
        "unlockLevel": 61,
        "stepOrder": 56,
        "stageId": "tree-4",
        "connections": [
          "n-56608",
          "n-54818"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 56 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-54818",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 319.1,
        "y": 675.4,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "fire",
        "unlockLevel": 62,
        "stepOrder": 57,
        "stageId": "tree-4",
        "connections": [
          "n-15182",
          "n-59480"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 57 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-59480",
        "name": "範圍傷害",
        "en": "Area Damage",
        "x": 347.3,
        "y": 771.8,
        "kind": "small",
        "accent": "fire",
        "unlockLevel": 63,
        "stepOrder": 58,
        "stageId": "tree-4",
        "connections": [
          "n-54818",
          "n-3999"
        ],
        "effect": "10% increased Attack Area Damage",
        "reason": "第 58 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set2"
      },
      {
        "id": "n-3999",
        "name": "範圍傷害",
        "en": "Area Damage",
        "x": 401.6,
        "y": 803.1,
        "kind": "small",
        "accent": "fire",
        "unlockLevel": 63,
        "stepOrder": 59,
        "stageId": "tree-4",
        "connections": [
          "n-59480",
          "n-4577"
        ],
        "effect": "10% increased Attack Area Damage",
        "reason": "第 59 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set2"
      },
      {
        "id": "n-4577",
        "name": "攻擊範圍",
        "en": "Attack Area",
        "x": 378.5,
        "y": 826,
        "kind": "small",
        "accent": "fire",
        "unlockLevel": 64,
        "stepOrder": 60,
        "stageId": "tree-4",
        "connections": [
          "n-3999",
          "n-20397"
        ],
        "effect": "6% increased Area of Effect for Attacks",
        "reason": "第 60 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set2"
      },
      {
        "id": "n-20397",
        "name": "權威",
        "en": "Authority",
        "x": 364.7,
        "y": 836.6,
        "kind": "notable",
        "glyph": "aoe",
        "accent": "fire",
        "unlockLevel": 65,
        "stepOrder": 61,
        "stageId": "tree-4",
        "connections": [
          "n-4577"
        ],
        "effect": "+15% 攻擊範圍效果（AoE）、+10% 冷卻時間恢復率。",
        "reason": "同時放大毒氣雲重疊範圍、擲彈冷卻與女巫獵人「熱誠異端審訊」屍爆半徑！",
        "labelPos": "left",
        "ascNote": "女巫獵人核心",
        "weaponSet": "set2"
      },
      {
        "id": "n-36044",
        "name": "珠寶插槽 #3",
        "en": "Jewel Socket #3",
        "x": 675,
        "y": 782.8,
        "kind": "jewel",
        "accent": "gold",
        "unlockLevel": 70,
        "stepOrder": 62,
        "stageId": "tree-5",
        "connections": [
          "n-2843"
        ],
        "effect": "開啟第 3 個珠寶插槽，異界成型期依預算放入高階詞綴珠寶。",
        "reason": "就在容錯裝備正下方僅 1 點距離，投資報酬率極高。",
        "labelPos": "bottom"
      },
      {
        "id": "n-2847",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 509.1,
        "y": 911.7,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gold",
        "unlockLevel": 71,
        "stepOrder": 63,
        "stageId": "tree-5",
        "connections": [
          "n-52125",
          "n-55802"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 63 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-55802",
        "name": "屬性旅行節點",
        "en": "Attribute",
        "x": 615.3,
        "y": 911.7,
        "kind": "attr",
        "attrType": "hybrid",
        "accent": "gold",
        "unlockLevel": 72,
        "stepOrder": 64,
        "stageId": "tree-5",
        "connections": [
          "n-2847",
          "n-3717",
          "n-3282"
        ],
        "effect": "+5 to any Attribute",
        "reason": "第 64 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-3717",
        "name": "戰弩傷害",
        "en": "Crossbow Damage",
        "x": 615.3,
        "y": 940.6,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 72,
        "stepOrder": 65,
        "stageId": "tree-5",
        "connections": [
          "n-55802",
          "n-35653"
        ],
        "effect": "12% increased Damage with Crossbows",
        "reason": "第 65 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set2"
      },
      {
        "id": "n-35653",
        "name": "擲彈傷害",
        "en": "Grenade Damage",
        "x": 601.1,
        "y": 961.7,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 73,
        "stepOrder": 66,
        "stageId": "tree-5",
        "connections": [
          "n-3717",
          "n-65468"
        ],
        "effect": "12% increased Grenade Damage",
        "reason": "第 66 點過路節點，推進主幹路線前往下一個核心大點。",
        "weaponSet": "set2"
      },
      {
        "id": "n-65468",
        "name": "連續爆炸",
        "en": "Repeating Explosives",
        "x": 633.3,
        "y": 961.9,
        "kind": "notable",
        "glyph": "flame",
        "accent": "fire",
        "unlockLevel": 74,
        "stepOrder": 67,
        "stageId": "tree-5",
        "connections": [
          "n-35653",
          "n-61432"
        ],
        "effect": "擲彈有 15% 機率再次觸發引爆。",
        "reason": "異界終局最強擲彈增傷大點之一，毒氣與爆炸雙重觸發瞬間融化頭目。",
        "labelPos": "left",
        "weaponSet": "set2"
      },
      {
        "id": "n-61432",
        "name": "戰弩專精",
        "en": "Crossbow Mastery",
        "x": 705.9,
        "y": 973.9,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 76,
        "stepOrder": 68,
        "stageId": "tree-5",
        "connections": [
          "n-65468",
          "n-33887"
        ],
        "effect": "可選 +5 力量／敏捷／智慧（依裝備與寶石需求切換）。",
        "reason": "第 68 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-33887",
        "name": "全面齊射",
        "en": "Full Salvo",
        "x": 703.4,
        "y": 929.5,
        "kind": "notable",
        "glyph": "crossbow",
        "accent": "gold",
        "unlockLevel": 78,
        "stepOrder": 69,
        "stageId": "tree-5",
        "connections": [
          "n-61432"
        ],
        "effect": "過去 10 秒內每射擊一種彈藥，十字弓傷害 +25%。",
        "reason": "本流派常駐輪替永凍弩箭、分裂彈藥、爆炸箭矢 3 種彈藥，直接吃滿 +75% 增傷。",
        "labelPos": "right"
      },
      {
        "id": "n-3282",
        "name": "弩砲定身累積",
        "en": "Ballista Immobilisation Buildup",
        "x": 648.7,
        "y": 899.1,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 79,
        "stepOrder": 70,
        "stageId": "tree-5",
        "connections": [
          "n-55802",
          "n-52860"
        ],
        "effect": "20% increased Ballista Immobilisation buildup",
        "reason": "第 70 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-52860",
        "name": "弩砲傷害",
        "en": "Ballista Damage",
        "x": 673.7,
        "y": 899.1,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 79,
        "stepOrder": 71,
        "stageId": "tree-5",
        "connections": [
          "n-3282",
          "n-40975"
        ],
        "effect": "15% increased Ballista damage",
        "reason": "第 71 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-40975",
        "name": "弩砲傷害",
        "en": "Ballista Damage",
        "x": 673.7,
        "y": 876.4,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 80,
        "stepOrder": 72,
        "stageId": "tree-5",
        "connections": [
          "n-52860",
          "n-24368"
        ],
        "effect": "15% increased Ballista damage",
        "reason": "第 72 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-24368",
        "name": "弩砲傷害",
        "en": "Ballista Damage",
        "x": 673.7,
        "y": 853.7,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 81,
        "stepOrder": 73,
        "stageId": "tree-5",
        "connections": [
          "n-40975",
          "n-40597"
        ],
        "effect": "15% increased Ballista damage",
        "reason": "第 73 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-40597",
        "name": "弩砲攻擊速度",
        "en": "Ballista Attack Speed",
        "x": 705.1,
        "y": 845,
        "kind": "small",
        "accent": "gold",
        "unlockLevel": 81,
        "stepOrder": 74,
        "stageId": "tree-5",
        "connections": [
          "n-24368",
          "n-58817"
        ],
        "effect": "Attacks used by Ballistas have 4% increased Attack Speed",
        "reason": "第 74 點過路節點，推進主幹路線前往下一個核心大點。"
      },
      {
        "id": "n-58817",
        "name": "砲火打擊",
        "en": "Artillery Strike",
        "x": 703,
        "y": 868.5,
        "kind": "notable",
        "glyph": "turret",
        "accent": "ice",
        "unlockLevel": 82,
        "stepOrder": 75,
        "stageId": "tree-5",
        "connections": [
          "n-40597"
        ],
        "effect": "+1 弩砲砲塔上限；場上有砲塔時 +15% 範圍效果。",
        "reason": "若選擇「智勇軍師」昇華路線，異界成型期可順路點出強化砲塔與範圍。",
        "labelPos": "right",
        "ascNote": "智勇軍師選配"
      }
    ],
    "stages": [
      {
        "id": "tree-1",
        "phase": "階段 1",
        "range": "Lv 1～15",
        "title": "出門直取投射物與裝填大點",
        "points": "約 16～18 點，含第一章 2 點支線",
        "accent": "gold",
        "steps": [
          {
            "label": "第 1～4 點",
            "text": "出門走右側（不走左側近戰線），點投射物傷害與攻速，直取第一個大點「**殘酷無情（Remorseless／投射物傷害與擊暈累積）**」。"
          },
          {
            "label": "第 5～9 點",
            "text": "往右下方連過 3 個屬性點，點出重磅彈藥（**Heavy Ammunition**）與專精射擊（**Specialised Shots**），大幅提升前期基傷與手感。"
          },
          {
            "label": "第 10～14 點",
            "text": "回主幹道往正下方外圈推進，沿途拿範圍效果（AoE）或投射物速度。"
          },
          {
            "label": "第 15～18 點",
            "text": "抵達正下方外圈「**集束炸彈（Cluster Bombs）**」與「**擲彈兵（Grenadier）**」擲彈群，搶先拿額外投射物與冷卻充能上限。"
          }
        ]
      },
      {
        "id": "tree-2",
        "phase": "階段 2",
        "range": "Lv 16～30",
        "title": "第二章～第三章初：手榴彈核心成型",
        "accent": "gas",
        "steps": [
          {
            "text": "鎖定正下方與偏右下方所有帶有 `Grenade` 關鍵字的天賦群。"
          },
          {
            "label": "優先點滿",
            "text": "**疾速裝填（Rapid Reload）**、**擲彈冷卻時間恢復率（Cooldown Recovery Rate）**、**額外擲彈投射物（集束炸彈 Cluster Bombs）**、**縮短引爆時間（易爆擲彈 Volatile Grenades）**，以及**擲彈範圍效果**（讓多顆毒雲重疊，單體王可同時吃多段傷害）。"
          }
        ]
      },
      {
        "id": "tree-3",
        "phase": "階段 3",
        "range": "Lv 31～50",
        "title": "第三章後段～中後期：基傷與控場雙修",
        "accent": "ice",
        "steps": [
          {
            "label": "右下外圈與中圈",
            "text": "補齊十字弓武器物理傷害、攻擊速度與裝填速度大點，拉高全技能基礎倍率。"
          },
          {
            "label": "右側純敏捷區",
            "text": "點出**勇氣化生（Emboldened Avatar／冰凍與異常累積）**相關節點，確保後期高血量精英怪仍能被永凍弩箭穩定凍結。"
          },
          {
            "label": "順路",
            "text": "吃掉沿途的 **絕緣步伐（Insulated Treads）與容錯裝備（Tolerant Equipment）** 等護甲閃避防禦大點。"
          }
        ]
      },
      {
        "id": "tree-4",
        "phase": "階段 4",
        "range": "Lv 51～65",
        "title": "進異界前：防禦達標與異常增益",
        "accent": "fire",
        "steps": [
          {
            "text": "補齊沿途的**元素抗性過路點／防禦大點**，降低進異界初期裝備湊抗性的成本。"
          },
          {
            "text": "視手感補出**毒素／異常狀態增傷**或破甲效益相關節點。"
          },
          {
            "text": "開啟路徑上最近的 **1～2 個珠寶插槽（Jewel Sockets）**。"
          }
        ]
      },
      {
        "id": "tree-5",
        "phase": "階段 5",
        "range": "Lv 66～70+",
        "title": "異界成型優化",
        "accent": "gold",
        "steps": [
          {
            "label": "女巫獵人",
            "text": "優先補右下與下方**權威（Authority）**、**連續爆炸（Repeating Explosives）**與**全面齊射（Full Salvo）**，放大「熱誠異端審訊」屍爆連鎖半徑，並視預算再開第 3 個珠寶槽。"
          },
          {
            "label": "智勇軍師",
            "text": "視玩法補**砲火打擊（Artillery Strike）**或釘身／定身強化節點。"
          }
        ]
      }
    ],
    "quickLevels": [
      {
        "level": 15,
        "label": "Lv 15（疾速裝填）",
        "short": "Lv 15 裝填",
        "stageId": "tree-1"
      },
      {
        "level": 30,
        "label": "Lv 30（擲彈核心）",
        "short": "Lv 30 擲彈",
        "stageId": "tree-2"
      },
      {
        "level": 50,
        "label": "Lv 50（基傷與冰凍）",
        "short": "Lv 50 冰凍",
        "stageId": "tree-3"
      },
      {
        "level": 65,
        "label": "Lv 65（防禦與珠寶）",
        "short": "Lv 65 珠寶",
        "stageId": "tree-4"
      },
      {
        "level": 80,
        "label": "Lv 80+（異界成型）",
        "short": "Lv 80+ 成型",
        "stageId": "tree-5"
      }
    ],
    "stageJumpLevels": {
      "tree-1": 15,
      "tree-2": 30,
      "tree-3": 50,
      "tree-4": 65,
      "tree-5": 80
    },
    "defaultSelectedNodeId": "n-58714",
    "attributes": [
      {
        "id": "attr-str",
        "name": "力量",
        "en": "Strength",
        "share": 45,
        "shareLabel": "前期約 45%",
        "target": "15 級目標約 25～30；後續配合高階十字弓與擲彈寶石需求逐步提升",
        "desc": "滿足力量裝備／擲彈需求，且每 2 點力量提供 +1 最大生命。",
        "color": "#ef4444"
      },
      {
        "id": "attr-dex",
        "name": "敏捷",
        "en": "Dexterity",
        "share": 45,
        "shareLabel": "前期約 45%",
        "target": "15 級目標約 25～30；後續配合永凍弩箭／分裂彈藥等級需求提升",
        "desc": "滿足射擊技能需求並提供命中值（Accuracy）。",
        "color": "#4ade80"
      },
      {
        "id": "attr-int",
        "name": "智慧",
        "en": "Intelligence",
        "share": 10,
        "shareLabel": "約 10%",
        "target": "15 級目標約 10～15，夠用就好",
        "desc": "僅在輔助寶石亮紅字時臨時補 1～2 點。",
        "color": "#60a5fa"
      }
    ],
    "attributeAnchors": [
      {
        "level": 1,
        "str": 10,
        "dex": 10,
        "int": 7
      },
      {
        "level": 15,
        "str": 28,
        "dex": 28,
        "int": 12
      },
      {
        "level": 30,
        "str": 52,
        "dex": 52,
        "int": 18
      },
      {
        "level": 50,
        "str": 80,
        "dex": 80,
        "int": 22
      },
      {
        "level": 60,
        "str": 95,
        "dex": 95,
        "int": 25
      },
      {
        "level": 70,
        "str": 112,
        "dex": 112,
        "int": 30
      },
      {
        "level": 85,
        "str": 132,
        "dex": 132,
        "int": 34
      }
    ],
    "pointAnchors": [
      [
        1,
        0
      ],
      [
        5,
        5
      ],
      [
        15,
        17
      ],
      [
        30,
        34
      ],
      [
        50,
        56
      ],
      [
        65,
        73
      ],
      [
        70,
        80
      ],
      [
        80,
        90
      ],
      [
        85,
        95
      ]
    ],
    "attributeCheatSheet": "**防卡裝小抄**：第一章救出兜帽人（The Hooded One）後，可隨時花少量金幣洗掉單一 `+5 屬性點` 互換力／敏／智，不用擔心卡裝。",
    "defaultTreeLinks": [
      {
        "id": "link-maxroll",
        "title": "Maxroll · PoE2 天賦樹規劃器",
        "url": "https://maxroll.gg/poe2/passive-tree",
        "note": "把自己規劃好的天賦樹分享網址貼上來取代此連結"
      },
      {
        "id": "link-mobalytics",
        "title": "Mobalytics · PoE2 Builds",
        "url": "https://mobalytics.gg/poe-2/builds"
      },
      {
        "id": "link-poe2db",
        "title": "PoE2DB 繁中資料庫（寶石／詞綴查詢）",
        "url": "https://poe2db.tw/tw/"
      }
    ],
    "weaponSetInfo": {
      "set1": {
        "label": "Set I（控場與快速清圖組）",
        "short": "Set I 控場清圖",
        "focus": "偏重十字弓裝填速度、弩矢飛行速度與冰凍累積，確保永凍弩箭進場一發瞬凍整群並銜接分裂彈藥清場。",
        "skills": [
          "永凍弩箭（Permafrost Bolts）",
          "分裂彈藥（Fragmentation Rounds）"
        ]
      },
      "set2": {
        "label": "Set II（擲彈爆發與秒王組）",
        "short": "Set II 擲彈秒王",
        "focus": "偏重擲彈冷卻充能上限、額外擲彈、引爆縮短、範圍效果（AoE）與連續爆炸，傾瀉毒氣雲並以爆炸箭矢瞬間引爆。",
        "skills": [
          "毒氣擲彈（Gas Grenade）",
          "爆炸箭矢（Explosive Shot）／爆炸擲彈"
        ]
      },
      "maxPointsHint": "武器專精點數透過劇情與異界《專精之書（Book of Specialisation）》取得（最多 24 點）；請注意武器組點數不可用於點珠寶插槽或基石天賦（Keystone），兩組可各自共用同一把十字弓或副手放專精特化弓。"
    },
    "ascendancyTrees": [
      {
        "id": "asc-tree-witchhunter",
        "name": "女巫獵人",
        "en": "Witchhunter",
        "tagline": "炸圖爽感首選：冷血執行者削血 ➔ 熱誠異端審訊屍爆 ➔ 審判斬殺 ➔ 巫術護盾",
        "recommended": true,
        "accent": "fire",
        "defaultImage": null,
        "viewWidth": 900,
        "viewHeight": 640,
        "nodes": [
          {
            "id": "wh-start",
            "name": "女巫獵人起點",
            "en": "Witchhunter Start",
            "x": 450,
            "y": 545,
            "kind": "start",
            "trialUnlock": 0,
            "pointOrder": 0,
            "connections": [
              "wh-s1",
              "wh-s2",
              "wh-s4"
            ],
            "effect": "傭兵昇華起點（女巫獵人分支）。完成 1～4 次試煉依序獲得 2 / 4 / 6 / 8 點昇華點數。",
            "reason": "刷圖與打王兼具的預設推薦昇華，4 昇巫術護盾更大幅降低異界裝備配抗壓力。",
            "labelPos": "bottom"
          },
          {
            "id": "wh-s1",
            "name": "女巫獵人專精小點 I",
            "en": "Weapon Damage & Speed",
            "x": 315,
            "y": 445,
            "kind": "small",
            "trialUnlock": 1,
            "pointOrder": 1,
            "connections": [
              "wh-start",
              "wh-n1"
            ],
            "effect": "過路小點：提升攻擊傷害與對頭目／稀有怪輸出節奏。",
            "reason": "第 1 次絲克瑪試煉（2 點）第 1 點必經小點。"
          },
          {
            "id": "wh-n1",
            "name": "冷血執行者",
            "en": "Pitiless Killer",
            "x": 205,
            "y": 355,
            "kind": "notable",
            "glyph": "crossbow",
            "trialUnlock": 1,
            "pointOrder": 2,
            "connections": [
              "wh-s1",
              "wh-s3"
            ],
            "effect": "獲得毀滅打擊（Decimating Strike）：對滿血敵人先手直接削去約 10%～30% 最大生命。",
            "reason": "第 1 次試煉首點！配合高單發傷擲彈與分裂彈藥，進場瞬間就把小怪與精英壓進斬殺線。",
            "labelPos": "left"
          },
          {
            "id": "wh-s2",
            "name": "審訊專精小點 II",
            "en": "Damage & Area",
            "x": 450,
            "y": 395,
            "kind": "small",
            "trialUnlock": 2,
            "pointOrder": 3,
            "connections": [
              "wh-start",
              "wh-n2"
            ],
            "effect": "過路小點：強化攻擊與範圍爆發基傷。",
            "reason": "第 2 次混沌試煉（累計 4 點）直奔熱誠異端審訊屍爆的過路小點。"
          },
          {
            "id": "wh-n2",
            "name": "熱誠異端審訊",
            "en": "Zealous Inquisition",
            "x": 450,
            "y": 230,
            "kind": "notable",
            "glyph": "flame",
            "trialUnlock": 2,
            "pointOrder": 4,
            "connections": [
              "wh-s2"
            ],
            "effect": "核心爽點：怪物死亡時有機率引發屍體爆炸，依怪物最大生命造成高額物理範圍傷害（對不死與惡魔機率加倍）。",
            "reason": "第 2 次試煉最大質變！搭配永凍碎冰與毒氣擲彈形成整屏連鎖屍爆，裂隙與祭祀刷圖極致流暢。",
            "labelPos": "top"
          },
          {
            "id": "wh-s3",
            "name": "審判專精小點 III",
            "en": "Culling & Boss Damage",
            "x": 235,
            "y": 225,
            "kind": "small",
            "trialUnlock": 3,
            "pointOrder": 5,
            "connections": [
              "wh-n1",
              "wh-n3"
            ],
            "effect": "過路小點：提高斬殺線效益與對高血量目標輸出。",
            "reason": "第 3 次試煉（累計 6 點）從冷血執行者向上延伸拿取審判者、陪審團與劊子手。"
          },
          {
            "id": "wh-n3",
            "name": "審判者、陪審團與劊子手",
            "en": "Judge, Jury, and Executioner",
            "x": 300,
            "y": 115,
            "kind": "notable",
            "glyph": "skull",
            "trialUnlock": 3,
            "pointOrder": 6,
            "connections": [
              "wh-s3"
            ],
            "effect": "強化斬殺線（Culling Strike）與對獨特頭目的單體收尾爆發傷害。",
            "reason": "第 3 次試煉首選！把前面削血＋後面斬殺串成完整體系，顯著縮短異界與試煉尾王戰時間。",
            "labelPos": "top"
          },
          {
            "id": "wh-s4",
            "name": "護盾防禦小點 IV",
            "en": "Armour & Evasion",
            "x": 610,
            "y": 420,
            "kind": "small",
            "trialUnlock": 4,
            "pointOrder": 7,
            "connections": [
              "wh-start",
              "wh-n4"
            ],
            "effect": "過路小點：提高護甲與閃避轉換效率。",
            "reason": "第 4 次終局試煉（累計 8 點）通往巫術護盾的過路點。"
          },
          {
            "id": "wh-n4",
            "name": "巫術護盾",
            "en": "Sorcery Ward",
            "x": 695,
            "y": 260,
            "kind": "notable",
            "glyph": "shield",
            "trialUnlock": 4,
            "pointOrder": 8,
            "connections": [
              "wh-s4"
            ],
            "effect": "依護甲與閃避值提供額外「吸收元素傷害的護盾條」，大幅減輕異界火／冰／電元素爆發壓力（由執著儀式節點賦予）。",
            "reason": "第 4 次終局試煉防禦神技！點出後元素容錯大增，裝備更能騰出空間拉滿生命與混沌抗性。",
            "labelPos": "right"
          }
        ]
      },
      {
        "id": "asc-tree-tactician",
        "name": "智勇軍師",
        "en": "Tactician",
        "tagline": "砲塔控場＋穩定打王：火力抑制釘身 ➔ 砲兵就位！ ➔ 看看我怎麼辦事的 ➔ 為齒輪拋光",
        "recommended": false,
        "accent": "ice",
        "defaultImage": null,
        "viewWidth": 900,
        "viewHeight": 640,
        "nodes": [
          {
            "id": "tc-start",
            "name": "智勇軍師起點",
            "en": "Tactician Start",
            "x": 450,
            "y": 545,
            "kind": "start",
            "trialUnlock": 0,
            "pointOrder": 0,
            "connections": [
              "tc-s1",
              "tc-s2",
              "tc-s3",
              "tc-s4"
            ],
            "effect": "傭兵昇華起點（智勇軍師分支）。主打硬控釘身（Pin）、砲塔輔助與團隊／自身光環。",
            "reason": "偏好安全控場與站樁安逸打王的玩家首選路線。",
            "labelPos": "bottom"
          },
          {
            "id": "tc-s1",
            "name": "壓制過路小點 I",
            "en": "Pin Buildup & Projectile",
            "x": 270,
            "y": 445,
            "kind": "small",
            "trialUnlock": 1,
            "pointOrder": 1,
            "connections": [
              "tc-start",
              "tc-n1"
            ],
            "effect": "提高投射物傷害與定身／釘身累積速度。",
            "reason": "第 1 次試煉（2 點）通往火力抑制的過路小點。"
          },
          {
            "id": "tc-n1",
            "name": "火力抑制",
            "en": "Suppressing Fire",
            "x": 185,
            "y": 295,
            "kind": "notable",
            "glyph": "crossbow",
            "trialUnlock": 1,
            "pointOrder": 2,
            "connections": [
              "tc-s1"
            ],
            "effect": "所有投射物傷害皆可累積釘身／定身值（Pin），將怪物原地釘死無法衝臉與施法。",
            "reason": "第 1 次試煉核心控場！配合永凍弩箭形成「凍結＋釘身」雙重硬控，試煉無傷神技。",
            "labelPos": "left"
          },
          {
            "id": "tc-s2",
            "name": "砲塔過路小點 II",
            "en": "Totem & Ballista Speed",
            "x": 385,
            "y": 385,
            "kind": "small",
            "trialUnlock": 2,
            "pointOrder": 3,
            "connections": [
              "tc-start",
              "tc-n2"
            ],
            "effect": "提高弩砲砲塔部署速度與攻擊速度。",
            "reason": "第 2 次試煉（累計 4 點）強化砲塔體系過路小點。"
          },
          {
            "id": "tc-n2",
            "name": "砲兵就位！",
            "en": "Cannons, Ready!",
            "x": 360,
            "y": 210,
            "kind": "notable",
            "glyph": "turret",
            "trialUnlock": 2,
            "pointOrder": 4,
            "connections": [
              "tc-s2"
            ],
            "effect": "強化砲塔數量上限、攻速與協同射擊觸發，打王走位期間砲塔持續自動補傷與釘身。",
            "reason": "第 2 次試煉質變節點，大幅提升單體打王與試煉防禦戰的穩定度。",
            "labelPos": "top"
          },
          {
            "id": "tc-s3",
            "name": "戰術光環小點 III",
            "en": "Presence & Aura Effect",
            "x": 525,
            "y": 385,
            "kind": "small",
            "trialUnlock": 3,
            "pointOrder": 5,
            "connections": [
              "tc-start",
              "tc-n3"
            ],
            "effect": "擴大光環／精魂技能影響範圍與增傷效益。",
            "reason": "第 3 次試煉（累計 6 點）通往自身攻擊增傷光環。"
          },
          {
            "id": "tc-n3",
            "name": "看看我怎麼辦事的",
            "en": "Watch How I Do It",
            "x": 565,
            "y": 210,
            "kind": "notable",
            "glyph": "flame",
            "trialUnlock": 3,
            "pointOrder": 6,
            "connections": [
              "tc-s3"
            ],
            "effect": "將手中高物理十字弓傷害依比例轉化為光環增傷，同時拉高自身、砲塔與友軍攻擊輸出。",
            "reason": "第 3 次試煉核心增傷，武器越強收益越高。",
            "labelPos": "top"
          },
          {
            "id": "tc-s4",
            "name": "防禦陣線小點 IV",
            "en": "Armour & Evasion Defence",
            "x": 635,
            "y": 445,
            "kind": "small",
            "trialUnlock": 4,
            "pointOrder": 7,
            "connections": [
              "tc-start",
              "tc-n4"
            ],
            "effect": "提高護甲、閃避與防禦裝備基礎數值。",
            "reason": "第 4 次終局試煉（累計 8 點）補強異界防禦面。"
          },
          {
            "id": "tc-n4",
            "name": "為齒輪拋光",
            "en": "Polish That Gear",
            "x": 725,
            "y": 295,
            "kind": "notable",
            "glyph": "shield",
            "trialUnlock": 4,
            "pointOrder": 8,
            "connections": [
              "tc-s4"
            ],
            "effect": "大幅強化裝備護甲與閃避防禦轉換，並提高異界高階圖承傷容錯。",
            "reason": "第 4 次試煉補齊終局生存底盤，穩刷 T15 輿圖與終局頭目。",
            "labelPos": "right"
          }
        ]
      }
    ]
  },
  "vendorRegex": {
    "items": [
      {
        "id": "vs-boots",
        "title": "跑速鞋快篩",
        "zh": "移動速度",
        "en": "movement speed",
        "note": "升級必掃",
        "icon": "footprints"
      },
      {
        "id": "vs-crossbow",
        "title": "物理十字弓快篩",
        "zh": "物理傷害",
        "en": "physical damage",
        "note": "每 4～6 級換弓",
        "icon": "crosshair"
      },
      {
        "id": "vs-salvage",
        "title": "拆解通貨白裝快篩",
        "zh": "插槽|品質",
        "en": "socket|quality",
        "note": "買來拆解拿工匠石與磨刀石",
        "icon": "hammer"
      },
      {
        "id": "vs-defense",
        "title": "生命與抗性防具快篩",
        "zh": "最大生命|抗性",
        "en": "maximum life|resistance",
        "note": "王前與進異界前補抗",
        "icon": "heart"
      }
    ],
    "note": "若遊戲內搜尋欄語法或繁中翻譯微調，可直接點擊鉛筆圖示修改字串並儲存在本機。",
    "checklist": [
      {
        "id": "vc-weapon",
        "text": "**武器商**：檢查同級帶「附加物理傷」或「#% 物理傷增加」的十字弓（每 4～6 級必換）。"
      },
      {
        "id": "vc-salvage",
        "text": "**白裝拆解品**：看到帶插槽或品質的白裝，視金幣量買下拆解拿工匠石／磨刀石。"
      },
      {
        "id": "vc-boots",
        "text": "**鞋子**：出現 `+10%～15% 移動速度` 直接購入。"
      },
      {
        "id": "vc-gloves-rings",
        "text": "**手套／戒指**：尋找 `附加火焰／冰冷／物理點傷`（多段手榴彈與散射收益極高）。"
      },
      {
        "id": "vc-flask",
        "text": "**藥水**：每進一個新章節立刻買最新階級血瓶與魔瓶。"
      }
    ]
  },
  "craftingGuide": {
    "title": "基礎通貨自製過渡高傷十字弓 SOP",
    "en": "Budget Crossbow Crafting · 4 Steps",
    "steps": [
      {
        "id": "craft-1",
        "step": 1,
        "title": "挑基底",
        "body": "商店或地上撿取當前等級最高的**白色十字弓**（優先重型高物理傷或自帶額外投射物基底，如 **Bombard / Dyad Crossbow** 系列）。",
        "accent": "gold"
      },
      {
        "id": "craft-2",
        "step": 2,
        "title": "品質與打洞",
        "body": "用**磨刀石（Blacksmith's Whetstone）**拉高武器品質，用**工匠石（Artificer's Orb）**開洞並鑲嵌**物理傷害符文（Iron Rune）**增加百分比物理傷。",
        "accent": "ice"
      },
      {
        "id": "craft-3",
        "step": 3,
        "title": "點藍裝",
        "body": "依序點**蛻變石（Orb of Transmutation）**＋**增幅石（Orb of Augmentation）**；只要骰出高階「附加物理點傷」或「#% 物理傷害增加」其一即可保留使用。",
        "accent": "gas"
      },
      {
        "id": "craft-4",
        "step": 4,
        "title": "升黃裝",
        "body": "若兩條詞綴都不錯，補一顆**富豪石（Regal Orb）**升為黃裝，再視手邊通貨狀況補 1～2 顆**崇高石（Exalted Orb）**（或利用物理精髓 Essence 鎖定物理詞綴），一把通常可撐 10～15 級左右。",
        "accent": "fire"
      }
    ]
  },
  "gearAffixes": [
    {
      "id": "affix-weapon",
      "slot": "武器（十字弓）",
      "icon": "crosshair",
      "t1": [
        "附加 # 至 # 物理傷害",
        "#% 物理傷害增加"
      ],
      "t2": [
        "+1～3 投射物技能等級",
        "攻擊速度",
        "裝填速度"
      ]
    },
    {
      "id": "affix-helm-chest",
      "slot": "頭盔／胸甲",
      "icon": "shield",
      "base": "護甲＋閃避複合基底",
      "t1": [
        "最大生命",
        "2～3 條元素抗性（市集上純血抗黃裝通常只需少量崇高石）"
      ],
      "t2": []
    },
    {
      "id": "affix-gloves",
      "slot": "手套",
      "icon": "swords",
      "t1": [
        "附加物理／火焰點傷",
        "最大生命",
        "元素抗性"
      ],
      "t2": [
        "攻擊速度"
      ]
    },
    {
      "id": "affix-boots",
      "slot": "鞋子",
      "icon": "footprints",
      "t1": [
        "25%～30% 移動速度",
        "最大生命",
        "元素抗性"
      ],
      "t2": []
    },
    {
      "id": "affix-amulet",
      "slot": "項鍊",
      "icon": "gem",
      "t1": [
        "+1～2 投射物技能等級",
        "生命",
        "精魂"
      ],
      "t2": []
    },
    {
      "id": "affix-ring",
      "slot": "戒指",
      "icon": "ring",
      "base": "優先選紫晶基底（Amethyst Ring）",
      "t1": [
        "附加點傷",
        "元素抗性"
      ],
      "t2": [
        "前期可帶 `擊殺獲得魔力`"
      ]
    }
  ],
  "uniques": {
    "note": "本流派全黃裝即可順刷異界，以下僅為市集便宜時可考慮的過渡爽裝（價格隨開服時間浮動）。",
    "items": [
      {
        "id": "uniq-boots",
        "text": "高跑速＋全抗／免疫冰凍類過渡鞋（例如經典過渡鞋款 **Wanderlust** 類定位）"
      },
      {
        "id": "uniq-gloves-rings",
        "text": "附帶高額物理／元素點傷或攻速的低等手套與戒指"
      },
      {
        "id": "uniq-belt-amulet",
        "text": "帶全元素抗性與生命恢復的低等腰帶／項鍊，減少劇情期換裝湊抗性的麻煩"
      }
    ]
  },
  "endgameDefense": {
    "title": "異界低造價補滿混沌抗性與防禦策略",
    "en": "Endgame Chaos Resistance & Defense",
    "cards": [
      {
        "id": "chaos-amethyst",
        "title": "紫晶戒指打底",
        "body": "兩顆戒指盡量選**紫晶戒指（Amethyst Ring）**，光基底就能提供可觀的混沌抗性。",
        "accent": "gas",
        "icon": "ring"
      },
      {
        "id": "chaos-affix",
        "title": "詞綴分配技巧",
        "body": "頭盔、胸甲、鞋子專心撐滿火／冰／電三抗；腰帶、手套與戒指多留 2～3 條詞綴專門補混沌抗性（目標異界中後期達 40%～75%）。",
        "accent": "gold",
        "icon": "gauge"
      },
      {
        "id": "chaos-charms",
        "title": "護符（Charms）動態切換",
        "body": "隨身準備解凍、止血與紫晶護符，依地圖與頭目詞綴切換。",
        "accent": "ice",
        "icon": "sparkles"
      },
      {
        "id": "chaos-ascendancy",
        "title": "昇華聯動",
        "body": "女巫獵人 4 昇點出「**巫術護盾**」後元素容錯大幅拉高，更能安心把資源挪去撐生命與混沌抗性。",
        "accent": "fire",
        "icon": "shield"
      }
    ]
  },
  "tradePresets": [
    {
      "id": "trade-crossbow",
      "title": "高物理傷十字弓",
      "subtitle": "每 4～6 級或進異界優先換弓，直接決定全流派總輸出",
      "icon": "crosshair",
      "accent": "fire",
      "budgetTip": "市集點 Physical DPS 欄位降冪排序，優先找 Bombard / Dyad 基底。",
      "filters": [
        {
          "zh": "附加 # 至 # 物理傷害",
          "en": "Adds # to # Physical Damage"
        },
        {
          "zh": "增加 #% 物理傷害",
          "en": "#% increased Physical Damage"
        },
        {
          "zh": "所有投射物技能等級 +#",
          "en": "+# to Level of all Projectile Skills"
        },
        {
          "zh": "增加 #% 裝填速度",
          "en": "#% increased Reload Speed"
        }
      ]
    },
    {
      "id": "trade-boots",
      "title": "25%+ 跑速血抗鞋",
      "subtitle": "走位躲王與刷圖手感核心，護甲＋閃避基底佳",
      "icon": "footprints",
      "accent": "ice",
      "budgetTip": "設定 25% 跑速＋最大生命 60+＋總元素抗性 60%+ 通常只需少量崇高石。",
      "filters": [
        {
          "zh": "增加 #% 移動速度",
          "en": "#% increased Movement Speed"
        },
        {
          "zh": "+# 最大生命",
          "en": "+# to maximum Life"
        },
        {
          "zh": "+#% 全部元素抗性（偽詞綴）",
          "en": "+#% total Elemental Resistance"
        }
      ]
    },
    {
      "id": "trade-amethyst-ring",
      "title": "紫晶混沌抗血戒",
      "subtitle": "異界低造價撐高混沌抗性的最省錢部位",
      "icon": "ring",
      "accent": "gas",
      "budgetTip": "基底固定選 Amethyst Ring（紫晶戒指），再搜混沌抗＋附加物理／火焰點傷。",
      "filters": [
        {
          "zh": "紫晶戒指",
          "en": "Amethyst Ring"
        },
        {
          "zh": "+#% 混沌抗性",
          "en": "+#% to Chaos Resistance"
        },
        {
          "zh": "附加 # 至 # 物理傷害至攻擊",
          "en": "Adds # to # Physical Damage to Attacks"
        },
        {
          "zh": "擊殺時獲得 # 魔力",
          "en": "Gain # Mana per Enemy Killed"
        }
      ]
    },
    {
      "id": "trade-amulet",
      "title": "+1～2 投射物等級精魂項鍊",
      "subtitle": "放大毒氣擲彈與永凍弩箭等級，順補精魂開更多光環",
      "icon": "gem",
      "accent": "gold",
      "budgetTip": "若精魂足夠，先找 +2 投射物等級＋最大生命，再逐步升級帶精魂款。",
      "filters": [
        {
          "zh": "所有投射物技能等級 +#",
          "en": "+# to Level of all Projectile Skills"
        },
        {
          "zh": "+# 精魂",
          "en": "+# to Spirit"
        },
        {
          "zh": "+# 最大生命",
          "en": "+# to maximum Life"
        },
        {
          "zh": "+#% 混沌抗性",
          "en": "+#% to Chaos Resistance"
        }
      ]
    },
    {
      "id": "trade-gloves",
      "title": "物理／火焰點傷手套",
      "subtitle": "多段散射與手榴彈疊傷吃點傷倍率極高",
      "icon": "swords",
      "accent": "fire",
      "budgetTip": "優先找雙點傷或高物理點傷＋血量＋單抗，T2 攻速有就賺到。",
      "filters": [
        {
          "zh": "附加 # 至 # 物理傷害至攻擊",
          "en": "Adds # to # Physical Damage to Attacks"
        },
        {
          "zh": "附加 # 至 # 火焰傷害至攻擊",
          "en": "Adds # to # Fire Damage to Attacks"
        },
        {
          "zh": "+# 最大生命",
          "en": "+# to maximum Life"
        },
        {
          "zh": "增加 #% 攻擊速度",
          "en": "#% increased Attack Speed"
        }
      ]
    },
    {
      "id": "trade-jewel",
      "title": "擲彈／範圍傷平價珠寶",
      "subtitle": "天賦 2～3 個珠寶槽的最高 CP 值增傷來源",
      "icon": "sparkles",
      "accent": "gas",
      "budgetTip": "市集用 Count = 2 群組篩選以下任兩條詞綴，往往能撿到便宜寶藏珠寶。",
      "filters": [
        {
          "zh": "增加 #% 擲彈傷害",
          "en": "#% increased Grenade Damage"
        },
        {
          "zh": "增加 #% 範圍傷害",
          "en": "#% increased Area Damage"
        },
        {
          "zh": "增加 #% 範圍效果",
          "en": "#% increased Area of Effect"
        },
        {
          "zh": "增加 #% 十字弓裝填速度",
          "en": "#% increased Crossbow Reload Speed"
        }
      ]
    }
  ],
  "recommendedAvoidMapMods": [
    "ws-cdr",
    "ws-ailment",
    "ws-res",
    "ws-def",
    "ws-recovery"
  ],
  "anointRecipes": [
    {
      "id": "anoint-rapid-reload",
      "tier": "budget",
      "notableName": "疾速裝填／連續爆炸（省點過渡）",
      "notableEn": "Rapid Reload / Repeating Explosives",
      "emotions": [
        "ire",
        "guilt",
        "greed"
      ],
      "effect": "+40% 十字弓裝填速度或擲彈再次觸發，直接省下 3～5 點天賦樹過路點。",
      "reason": "低造價開荒進異界首選！用最便宜的前 3 階液態情感（憤怒／內疚／貪婪）就能立刻改善換彈與丟雷手感。"
    },
    {
      "id": "anoint-grenadier-budget",
      "tier": "budget",
      "notableName": "權威／擲彈冷卻與範圍大點",
      "notableEn": "Authority / Grenade Cooldown Notable",
      "emotions": [
        "guilt",
        "paranoia",
        "envy"
      ],
      "effect": "強化攻擊範圍效果（AoE）與冷卻時間恢復率，同時放大毒氣雲重疊範圍與女巫獵人屍爆半徑。",
      "reason": "若尚未點到最外圈擲彈群，中期塗在過渡項鍊上性價比極高。"
    },
    {
      "id": "anoint-storms-rebuke",
      "tier": "endgame",
      "notableName": "風暴之責（1.0 塗油專屬）",
      "notableEn": "Storm's Rebuke",
      "emotions": [
        "despair",
        "fear",
        "suffering"
      ],
      "effect": "對破甲目標同時大幅增幅冰冷與閃電元素傷害，並強化異常狀態累積倍率。",
      "reason": "與本流派「腐蝕毒氣破甲 ➔ 永凍弩箭冰凍爆發」完美聯動！屬於天賦樹點不到的塗油專屬畢業級選項。",
      "isAnointOnly": true
    },
    {
      "id": "anoint-paragon",
      "tier": "endgame",
      "notableName": "模範（1.0 塗油專屬）",
      "notableEn": "Paragon",
      "emotions": [
        "fear",
        "suffering",
        "isolation"
      ],
      "effect": "提供所有技能寶石額外品質加成，全面拉高永凍弩箭、分裂彈藥、毒氣擲彈與爆炸箭矢傷害與機制。",
      "reason": "萬金油終局頂配塗油，所有主力與輔助技能同步受惠。",
      "isAnointOnly": true
    },
    {
      "id": "anoint-magnum-opus",
      "tier": "endgame",
      "notableName": "巨著（1.0 塗油專屬）",
      "notableEn": "Magnum Opus",
      "emotions": [
        "disgust",
        "suffering",
        "isolation"
      ],
      "effect": "腰帶每留空 1 個護符（Charm）插槽，已裝備的護符效果獲得 +100% 增效。",
      "reason": "搭配 3 格護符腰帶＋核心功能護符（或搭配防異常特化玩法）可將單一護符覆蓋率與抗性加成拉滿。",
      "isAnointOnly": true
    }
  ],
  "charmsAndFlasks": {
    "beltSlotTip": "腰帶優先尋找「自帶 2～3 個護符插槽（Charm Slots）」＋最大生命＋元素／混沌抗性；進異界後 2 格起跳、3 格畢業。",
    "charms": [
      {
        "id": "charm-thawing",
        "name": "解凍護符（防冰凍必備）",
        "en": "Thawing Charm",
        "role": "core",
        "accent": "ice",
        "trigger": "即將被冰凍時自動觸發並短暫免疫冰凍",
        "desc": "全遊戲最優先常駐的第 1 格護符！被冰凍在原地等於直接暴斃，從第一章尾王 Geonor 到異界 T15 全程建議常駐。"
      },
      {
        "id": "charm-staunching",
        "name": "止血護符（防流血常駐）",
        "en": "Staunching Charm",
        "role": "core",
        "accent": "fire",
        "trigger": "受到流血異常時自動解除並短暫免疫",
        "desc": "十字弓流派頻繁翻滾走位，高層地圖吃移動流血掉血極快，建議常駐第 2 格（若天賦已靠容錯裝備免疫流血則可換抗性護符）。"
      },
      {
        "id": "charm-topaz",
        "name": "黃玉護符（抗閃電動態替換）",
        "en": "Topaz Charm",
        "role": "swap",
        "accent": "gold",
        "trigger": "受到閃電擊中時自動提供大量額外電抗",
        "desc": "第二章尾王 Jamanra 與高電傷異界頭目必換！大幅降低感電暴斃風險。"
      },
      {
        "id": "charm-amethyst",
        "name": "紫晶護符（抗混沌動態替換）",
        "en": "Amethyst Charm",
        "role": "swap",
        "accent": "gas",
        "trigger": "受到混沌傷害時自動提供額外混沌抗性",
        "desc": "進異界初期混沌抗尚未滿 75%、或打祭祀／深淵高混傷圖時極度好用。"
      }
    ],
    "flasks": [
      {
        "id": "flask-life",
        "kind": "life",
        "name": "終極生命藥水（每進新章節必換最高階）",
        "priorityAffixes": [
          "部分或全部立即回復（Instant Recovery / Low Life Instant）",
          "增加回復量（#% increased Amount Recovered）",
          "每秒自動獲得充能（Gain # Charges per Second）"
        ],
        "tip": "PoE2 沒有多瓶藥水連按，單瓶血瓶「立即回復」與「低血瞬回」是救命最關鍵詞綴。"
      },
      {
        "id": "flask-mana",
        "kind": "mana",
        "name": "終極魔力藥水",
        "priorityAffixes": [
          "增加充能回復速度／減少每次消耗充能",
          "增加魔力回復量（#% increased Amount Recovered）",
          "每秒自動獲得充能（打長線頭目戰極實用）"
        ],
        "tip": "前期 30 級前魔耗吃緊時可搭配戒指「擊殺回魔」與清晰輔助，打王前務必更新至最高階魔瓶。"
      }
    ]
  },
  "atlasStrategy": {
    "summary": "傭兵「永凍碎冰＋毒氣引爆＋女巫獵人熱誠異端審訊屍爆」天生專治高密度怪群，越密集炸得越快！異界輿圖優先放大怪物群密度與高價值裂片／預兆產出。",
    "mechanics": [
      {
        "id": "atlas-breach",
        "name": "裂隙",
        "en": "Breach",
        "rating": "S",
        "accent": "fire",
        "reason": "怪海極度密集，女巫獵人「熱誠異端審訊」屍爆一炸就是一整圈，永凍弩箭控住邊緣完全不怕被貼臉。",
        "keyTip": "搭配增加怪物群大小與額外裂隙碑牌，優先點出裂隙手與裂片掉落加倍節點。"
      },
      {
        "id": "atlas-delirium",
        "name": "譫妄",
        "en": "Delirium",
        "rating": "S",
        "accent": "ice",
        "reason": "邊走邊丟毒氣擲彈＋爆炸箭矢清圖節奏極順，自產大量「液態情感（Liquid Emotions）」自用塗油或賣錢兩相宜。",
        "keyTip": "把換界石用低階液態情感塗上一層薄霧，白嫖全圖怪物密度與額外獎勵進度。"
      },
      {
        "id": "atlas-ritual",
        "name": "祭祀",
        "en": "Ritual",
        "rating": "A",
        "accent": "gas",
        "reason": "圓形封閉場地極適合往正中央鋪滿毒氣雲並靠永凍弩箭控全場，是「進階做裝預兆（Omens）」與防掉經驗預兆的核心產地。",
        "keyTip": "祭祀怪混沌傷偏高，建議混沌抗達 40%+ 並備好紫晶護符再大量農祭祀。"
      },
      {
        "id": "atlas-abyss",
        "name": "深淵／高密菁英機制",
        "en": "Abyss / High-Density Elites",
        "rating": "A",
        "accent": "gold",
        "reason": "線性湧出的大批稀有與魔法怪群吃滿多重射擊毒氣擲彈與腐蝕破甲，收割速度極快且出高階做裝材料與預兆。",
        "keyTip": "裂縫開啟前先在洞口腳下預鋪 2 顆毒氣擲彈，怪一鑽出直接一發爆炸箭矢瞬間蒸發。"
      }
    ],
    "tabletPriorities": [
      "T1 核心：區域內「物品數量增加（Quantity）」＋「稀有怪物數量增加（Rare Monsters）」。",
      "T1 爽度：區域內「怪物群大小增加（Pack Size）」，直接放大屍爆連鎖與經驗收益。",
      "拓荒期（T1～T14 缺圖）：補放「換界石掉落機率（Waystone Drop Chance）」先行者碑牌穩住永續刷圖。",
      "專農機制：把多座哨塔（Towers）交集區塞滿「裂隙／譫妄／祭祀」對應先行者碑牌疊加收益。"
    ],
    "omenTips": [
      "Lv 88+ 衝等常駐背包放 1 顆「改善之兆（Omen of Amelioration）」，死亡少掉 75% 經驗。",
      "做終局高物理十字弓時，先用前綴鎖定或「左／右偏崇高預兆」精準補前綴物理或後綴攻速／投射物等級。",
      "已做出 4～5 條好詞但卡 1 條廢詞的裝備，用「削切之兆（Omen of Whittling）」＋混沌石安全洗掉最低階廢詞。"
    ]
  },
  "faq": [
    {
      "id": "faq-low-damage",
      "q": "打王突然刮痧？",
      "checks": [
        "檢查十字弓是否超過 6 級沒換。",
        "確認毒氣擲彈是否連上「腐蝕（Corrosion）」破甲。",
        "檢查是否已插上物理鐵符文。"
      ]
    },
    {
      "id": "faq-surrounded",
      "q": "一直被小怪包圍暴斃？",
      "checks": [
        "不要見怪直接丟有延遲的擲彈，先射一發「永凍弩箭」凍住整排再接分裂彈藥或丟雷。"
      ]
    },
    {
      "id": "faq-mana",
      "q": "30 級前魔力見底？",
      "checks": [
        "戒指或項鍊找一條「擊殺獲得 # 魔力（Mana on Kill）」或魔力回復速度。",
        "確認魔力藥水已升級至當前章節階級。"
      ]
    }
  ],
  "notesPlaceholder": "自由記錄開荒心得、裝備市價或待辦事項…\n例：\n- 第二章 Jamanra 前電抗 42%，Topaz Charm 已帶\n- 市集純血三抗鞋約 1 崇高石",
  "dpsCalcConfig": {
    "defaultWeaponType": "crossbow",
    "primaryMetric": "pDPS",
    "tip": "十字弓毒氣擲彈＋分裂碎冰流優先看重物理 pDPS（影響碎冰爆發與技能基礎倍率）；若總 DPS 略升但 pDPS 明顯下降，建議慎換。",
    "sampleCurrent": {
      "label": "目前裝備的十字弓",
      "physMin": 42,
      "physMax": 98,
      "elemMin": 12,
      "elemMax": 28,
      "aps": 1.55,
      "extraQuality": 0,
      "weaponType": "crossbow",
      "critChance": 5
    },
    "sampleCandidate": {
      "label": "新撿到／市集看到的十字弓",
      "physMin": 56,
      "physMax": 124,
      "elemMin": 8,
      "elemMax": 22,
      "aps": 1.6,
      "extraQuality": 0,
      "weaponType": "crossbow",
      "critChance": 6.2
    }
  },
  "defaultSpiritItems": [
    {
      "id": "sp-herald-ash",
      "name": "灰燼之捷",
      "en": "Herald of Ash",
      "cost": 30,
      "enabled": true,
      "category": "aura",
      "note": "第一章首顆精魂寶石必開，溢傷點燃清圖。"
    },
    {
      "id": "sp-wind-dancer",
      "name": "風魔舞者",
      "en": "Wind Dancer",
      "cost": 30,
      "enabled": true,
      "category": "aura",
      "note": "第三章後開啟（常稱疾風之舞），提升閃避與貼臉擊退。"
    },
    {
      "id": "sp-clarity",
      "name": "清晰輔助",
      "en": "Clarity",
      "cost": 10,
      "enabled": true,
      "category": "support",
      "note": "插在常駐精魂技能上，緩解魔力消耗。"
    },
    {
      "id": "sp-vitality",
      "name": "活力輔助",
      "en": "Vitality",
      "cost": 20,
      "enabled": false,
      "category": "support",
      "note": "每秒生命回復，拓荒與試煉穩血選配。"
    },
    {
      "id": "sp-cannibalism",
      "name": "食人輔助",
      "en": "Cannibalism",
      "cost": 15,
      "enabled": false,
      "category": "support",
      "note": "擊殺回復生命，刷圖續航極佳。"
    },
    {
      "id": "sp-precision",
      "name": "精準輔助",
      "en": "Precision",
      "cost": 10,
      "enabled": false,
      "category": "support",
      "note": "補足命中值（Accuracy）。"
    }
  ],
  "defaultResistState": {
    "fire": 51,
    "cold": 63,
    "lightning": 44,
    "chaos": 15,
    "elemTarget": 75,
    "chaosTarget": 75,
    "elemRuneValue": 12,
    "chaosRuneValue": 7
  }
}
