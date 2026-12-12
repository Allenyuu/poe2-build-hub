# Changelog

All notable changes to **PoE2 Build Hub** will be documented in this file.
This project follows [Semantic Versioning](https://semver.org/) (`0.x.y` during early development).

## [Unreleased]

### Added
- （日後累積新功能或新流派時寫於此區，待發版時整併進新版本號）

### Changed
- （紀錄介面調整、攻略數值微調與文案修正）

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
