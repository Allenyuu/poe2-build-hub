import { sharedActRewards } from '../data/shared/actRewards'
import { sharedOmens, sharedTabletAffixes } from '../data/shared/endgame'
import { sharedWaystoneMods } from '../data/shared/mapMods'
import { sharedQuestFlow } from '../data/shared/questFlow'
import {
  chaosHazards,
  sekhemaAfflictions,
  sekhemaBoons,
  sekhemaRelicAffixes,
  sharedSoulCores,
  sharedTrials,
} from '../data/shared/trials'
import type { BuildGuide, TabId } from '../types/build'
import { collectText } from './text'

export interface SearchEntry {
  id: string
  tab: TabId
  title: string
  text: string
}

/** 依當前選取的 BuildGuide 動態建立全站搜尋索引 */
export function buildSearchIndex(b: BuildGuide): SearchEntry[] {
  return [
    // 分頁 1
    ...b.overview.identityCards.map((c) => ({ id: c.id, tab: 'overview' as const, title: c.title, text: collectText(c) })),
    ...b.overview.ascendancyRoutes.map((r) => ({
      id: r.id,
      tab: 'overview' as const,
      title: `昇華${r.route}：${r.name}（${r.en}）`,
      text: collectText(r),
    })),
    ...b.combos.map((f) => ({ id: f.id, tab: 'overview' as const, title: `連招：${f.title}`, text: collectText(f) })),
    ...(b.playstyleGuide
      ? [
          {
            id: 'playstyle-keybinds',
            tab: 'overview' as const,
            title: '按鍵配置與雙武器切換建議',
            text: `按鍵 武器切換 Weapon Set ${collectText(b.playstyleGuide)}`,
          },
        ]
      : []),

    // 分頁 2
    ...b.levelingStages.map((s) => ({
      id: s.id,
      tab: 'leveling' as const,
      title: `${s.range}｜${s.title}`,
      text: collectText(s),
    })),
    {
      id: 'quest-flow',
      tab: 'leveling',
      title: '第一章～第三章推薦任務與跑圖流程（Act 1–3）',
      text: `任務流程 跑圖順序 主線 ${collectText(sharedQuestFlow)}`,
    },
    {
      id: 'permanent-rewards',
      tab: 'leveling',
      title: '必打永久獎勵支線速查表（第一章～第三章）',
      text: `永久獎勵支線 ${collectText(sharedActRewards)} ${collectText(b.actRewardOverrides ?? {})}`,
    },
    ...sharedTrials.map((t) => {
      const ov = b.trialNotes[t.id] ?? {}
      return {
        id: t.id,
        tab: 'leveling' as const,
        title: `第 ${t.order} 次試煉：${t.name}`,
        text: `第 ${t.order} 次試煉 ${collectText({ ...t, ...ov })}`,
      }
    }),
    {
      id: 'trial-deep-guide',
      tab: 'leveling',
      title: '試煉實戰避雷指南（絲克瑪聖物苦難／混沌詞綴靈魂核心）',
      text: `絲克瑪 聖物 榮譽抗性 恩惠 苦難 混沌試煉 靈魂核心 魂核 Soul Core ${collectText(sekhemaRelicAffixes)} ${collectText(sekhemaBoons)} ${collectText(sekhemaAfflictions)} ${collectText(chaosHazards)} ${collectText(sharedSoulCores)}`,
    },

    // 分頁 3
    ...(b.skills.progression ?? []).map((st) => ({
      id: st.id,
      tab: 'skills' as const,
      title: `等級技能配置：${st.range} ${st.title}`,
      text: `技能配置 等級推薦 ${collectText(st)}`,
    })),
    ...b.skills.main.map((g) => ({
      id: g.id,
      tab: 'skills' as const,
      title: `【${g.category}】${g.name}（${g.en}）`,
      text: collectText(g),
    })),
    ...b.skills.spirit.map((g) => ({
      id: g.id,
      tab: 'skills' as const,
      title: `精魂光環：${g.name}（${g.en}）`,
      text: `精魂光環 Spirit ${collectText(g)}`,
    })),
    ...b.skills.backup.map((g) => ({
      id: g.id,
      tab: 'skills' as const,
      title: `過渡備用：${g.name}（${g.en}）`,
      text: `過渡與功能備用 ${collectText(g)}`,
    })),

    // 分頁 4
    {
      id: 'interactive-tree',
      tab: 'passive',
      title: '互動等級天賦樹、昇華天賦樹（8 點）與雙武器組切換',
      text: `互動天賦樹 昇華天賦樹 Weapon Set 武器組 等級滑桿 星盤 座標校準 ${collectText(b.passiveTree.nodes)} ${collectText(b.passiveTree.ascendancyTrees ?? [])} ${collectText(b.passiveTree.weaponSetInfo ?? {})}`,
    },
    { id: 'tree-tip', tab: 'passive', title: '天賦樹搜尋小提示', text: collectText(b.passiveTree.tip) },
    ...b.passiveTree.stages.map((s) => ({
      id: s.id,
      tab: 'passive' as const,
      title: `天賦${s.phase}｜${s.range}`,
      text: collectText(s),
    })),
    {
      id: 'attributes',
      tab: 'passive',
      title: '屬性點配比與防卡裝小抄',
      text: `屬性 ${collectText(b.passiveTree.attributes)} ${collectText(b.passiveTree.attributeCheatSheet)}`,
    },
    { id: 'tree-links', tab: 'passive', title: '外部天賦模擬器連結', text: '外部天賦模擬器連結 Maxroll PoE2DB Mobalytics 書籤' },

    // 分頁 5
    ...b.vendorRegex.items.map((v) => ({
      id: v.id,
      tab: 'gear' as const,
      title: `商店字串：${v.title}`,
      text: `${collectText(v)} ${b.vendorRegex.note}`,
    })),
    {
      id: 'vendor-checklist',
      tab: 'gear',
      title: '每次升級 10 秒掃商店',
      text: `10 秒掃商店 ${collectText(b.vendorRegex.checklist)}`,
    },
    ...b.craftingGuide.steps.map((c) => ({
      id: c.id,
      tab: 'gear' as const,
      title: `${b.craftingGuide.title} Step ${c.step}：${c.title}`,
      text: collectText(c),
    })),
    ...b.gearAffixes.map((a) => ({ id: a.id, tab: 'gear' as const, title: `詞綴指南：${a.slot}`, text: collectText(a) })),
    ...(b.anointRecipes && b.anointRecipes.length > 0
      ? [
          {
            id: 'anoint-recipes',
            tab: 'gear' as const,
            title: '項鍊塗油配方（Liquid Emotions）',
            text: `項鍊塗油 液態情感 精煉情緒 Anoint Delirium Liquid Distilled ${collectText(b.anointRecipes)}`,
          },
        ]
      : []),
    ...(b.charmsAndFlasks
      ? [
          {
            id: 'charms-flasks',
            tab: 'gear' as const,
            title: '腰帶護符（Charms）與藥水配置',
            text: `護符 Charm 腰帶 藥水 血瓶 魔瓶 ${collectText(b.charmsAndFlasks)}`,
          },
        ]
      : []),
    {
      id: 'atlas-endgame-strategy',
      tab: 'gear',
      title: '異界輿圖機制、先行者碑牌（Tablets）與預兆（Omens）策略',
      text: `異界輿圖 裂隙 裂痕 譫妄 祭祀 祭壇 深淵 先行者碑牌 前驅者碑牌 碑牌 Tablets 預兆 Omens ${collectText(b.atlasStrategy ?? {})} ${collectText(sharedTabletAffixes)} ${collectText(sharedOmens)}`,
    },
    {
      id: 'waystone-regex',
      tab: 'gear',
      title: '異界換界石避雷詞綴 ＋ Regex 產生器',
      text: `換界石 輿圖石 Waystone 避雷 Regex ${collectText(sharedWaystoneMods)}`,
    },
    ...b.tradePresets.map((p) => ({
      id: p.id,
      tab: 'gear' as const,
      title: `官方市集快搜：${p.title}`,
      text: `官方市集 Trade ${collectText(p)}`,
    })),
    ...b.faq.map((f) => ({ id: f.id, tab: 'gear' as const, title: `急救 FAQ：${f.q}`, text: collectText(f) })),

    // 分頁 6
    {
      id: 'tool-dps',
      tab: 'tools',
      title: '通用武器 DPS 快速比對計算機',
      text: '通用武器 DPS pDPS eDPS 物理傷害 元素傷害 攻速 暴擊率 十字弓 匕首 弓 錘 裝備解析',
    },
    {
      id: 'tool-spirit',
      tab: 'tools',
      title: '精魂（Spirit）配額計算機',
      text: `精魂 Spirit 配額計算機 ${collectText(b.defaultSpiritItems)}`,
    },
    {
      id: 'tool-resist',
      tab: 'tools',
      title: '元素抗性與符文（Rune）缺口配平器',
      text: '元素抗性 符文 Rune 火抗 冰抗 電抗 混沌抗性 紫晶 缺口配平',
    },
  ]
}
