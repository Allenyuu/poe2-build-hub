# Changelog

All notable changes to **PoE2 Build Hub** will be documented in this file.
This project follows [Semantic Versioning](https://semver.org/) (`0.x.y` during early development).

## [Unreleased]

### Added
- （日後累積新功能或新流派時寫於此區，待發版時整併進新版本號）

### Changed
- （紀錄介面調整、攻略數值微調與文案修正）

---

## [0.1.4] - 2026-12-13

### Fixed
- **修復天賦樹相鄰節點擠壓重疊問題**：依照 `mercenary-tree.png` 實際底圖圓圈比例精調小點（`r=4`）、大點（`r=9`）、珠寶槽與發光連線寬度，讓緊密節點（如 `重型彈藥 Heavy Ammunition`、`快速裝填 Rapid Reload`、`易爆手榴彈 Volatile Grenades` 與珠寶插槽周邊）均保留清晰間距與可視連線；並將全部標籤獨立置於最上層，避免節點遮擋文字。
- **修正珠寶插槽 #3 與韌性裝備標籤重疊**：重新分配相鄰大點／珠寶標籤方向。

### Added
- **天賦樹與昇華星盤中英雙語模式＋一鍵複製**：新增 `中英` / `繁中` / `EN` 切換，星盤標籤與小點懸浮提示同步顯示中英文；補齊全部 35 顆過路小點的繁中譯名，點擊節點詳情卡的中英文名稱即可一鍵複製貼進遊戲天賦搜尋欄。

---

## [0.1.3] - 2026-12-13

### Added
- **技能與輔助寶石中英雙語＋一鍵複製**：寶石分頁支援 `中英雙語` / `繁中` / `EN` 切換，點選任一技能或輔助名稱即可一鍵複製（雙語模式可分別點中文或英文複製），直接貼入遊戲未切割寶石搜尋欄。
- **依等級推薦放置（鍵位與連數配置）**：新增 `Lv 1–13` / `Lv 14–21` / `Lv 22–45` / `Lv 46–70+` 推薦鍵位（左鍵／右鍵／Q／E／R／光環）與對應輔助串連，並可一鍵同步天賦頁等級滑桿。
- **第一章～第三章推薦任務流程（Act 1–3）**：於「拓荒」分頁新增 `任務流程` 子分頁，整理 28 步含中英區域名稱、永久獎勵、昇華試煉與章節王順序的互動勾選表。
- **PoE2 官方更名對照表**：內建可展開的「更名對照」速查區，並補齊全站同義詞搜尋。

### Changed
- **核對並更新 PoE2DB 官方繁中與英文譯名**：更新主動技能（永凍弩箭、分裂彈藥、爆炸擲彈、毒氣擲彈、爆炸箭矢、高速彈藥、閃光擲彈、風魔舞者）與改名輔助寶石（多重射擊 `Multishot`、冰凍 `Freeze`、疾速攻擊 `Rapid Attacks`、元素武裝 `Elemental Armament`、野性殘暴 `Brutality`、範圍擴大 `Magnified Area`、冷卻時間恢復 `Cooldown Recovery`、火焰同調 `Fire Attunement`、集中範圍 `Concentrated Area`），保留舊稱對照避免混淆。

---

## [0.1.2] - 2026-12-13

### Fixed
- **手動檢查更新卡住轉圈修復**：修正 `updater:check` 在 `autoUpdater.checkForUpdates()` 結束後仍回傳 `checking` 覆蓋已收到之最新狀態的問題，手動點擊「檢查更新」現在會正確顯示「目前已是最新版本」或新版下載進度。

---

## [0.1.1] - 2026-12-13

### Added
- **專屬 Windows 應用程式圖示**：完成古銅星盤徽章去背與 6 層多解析度 `build/icon.ico`（16～256px）及 `public/icon.png`，同步套用於 Windows 工作列、NSIS 安裝／解除安裝程式與自訂標題列。
- **繁體中文說明文件**：新增 `README.zh-TW.md` 與頂部中／英雙語切換列。
- **Release 政策連結**：`.github/workflows/release.yml` 自動於 GitHub Releases 說明附帶安裝方式與 SignPath Code Signing Policy 連結。

---

## [0.1.0] - 2026-12-13

### Added
- **純 Windows Electron 桌面應用程式**：無邊框暗黑自訂標題列（置頂、60%～100% 透明度、極簡 HUD、多螢幕位置記憶）、跨分頁「筆記」抽屜與「? 救急」FAQ 彈窗。
- **本機 JSON 檔案持久化**：資料獨立儲存於 `app.getPath('userData')/user-data.json`，支援舊版 `localStorage` 自動無損遷移與完整備份還原。
- **多職業、多流派資料架構**：內建「傭兵（獵巫人／戰術家）十字弓毒氣手榴彈＋永凍爆破流（PoE2 1.0）」與暗影示範流派，支援匯入／匯出自訂流派 JSON。
- **互動天賦樹與昇華星盤**：等級滑桿（Lv 1～85）、雙武器組天賦濾鏡（Set I 紅線／Set II 綠線／共用金線）、0～8 點昇華天賦樹、座標校準拖曳模式與自由圖釘。
- **完整 PoE2 1.0 實戰速查與工具箱**：主線進度／永久支線／四次試煉與紅黃綠燈避雷表、技能與雙武器組徽章、商店 Regex、項鍊塗油／護符藥水／4 步做弓、官方市集快搜、輿圖石避雷 Regex 與碑牌／預兆表，以及手動武器 DPS／精魂配額／抗性符文計算機。
- **GitHub Releases 自動更新與 SignPath 條件式簽章 CI**：僅於推送 `v*` 標籤時建置發布，內建 `scripts/update-latest-yml.cjs` 確保簽章後 `latest.yml` SHA512 校驗一致。
