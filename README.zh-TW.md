# PoE2 Build Hub

[English](./README.md) | **繁體中文**

**專為《Path of Exile 2》1.0 正式版打造的純離線 Windows 桌面多職業拓荒速查面板與實戰工具箱。**

---

## 下載安裝

請直接前往 GitHub Releases 下載最新版 Windows 安裝檔（`PoE2-Build-Hub-Setup-*.exe`）：

> **[下載最新版 Windows 安裝檔（`PoE2-Build-Hub-Setup-*.exe`）](https://github.com/Allenyuu/poe2-build-hub/releases/latest)**

1. 下載並執行 `PoE2-Build-Hub-Setup-*.exe`（支援 Windows 10 / 11 64 位元）。
2. 將程式拖到副螢幕使用，或在遊戲設定為「無邊框視窗化」時開啟頂部 **視窗置頂 ＋ 透明度調整** 疊看攻略。
3. 日後可透過標題列右上角 **檢查更新** 自動從 GitHub Releases 升級新版，既有進度與筆記不會遺失。

> **安裝提醒**：早期開發版（`0.1.x`）在 SignPath 免費開源代碼簽章審核通過前尚未簽章；若安裝時遇到 Windows Defender SmartScreen 藍色警告視窗，請點擊「**其他資訊（More info）** ➔ **仍要執行（Run anyway）**」即可。

---

## 核心特色

- **多職業／多流派切換與 JSON 匯入**：內建 PoE2 1.0 實戰流派（傭兵十字弓毒氣手榴彈＋永凍爆破流與暗影示範檔），依流派自動隔離進度與筆記，並支援免重編譯匯入／匯出自訂流派 JSON。
- **互動主天賦＋昇華星盤＋雙武器組**：等級時間軸滑桿（Lv 1～85）即時連動發光路徑、**Weapon Set I／II 紅綠金三線濾鏡**、**0～8 點昇華天賦樹**，並支援上傳截圖與拖曳座標校準。
- **拓荒進度、永久支線、試煉與異界速查**：主線清單自動展開當前未完成階段，搭配第一章～第三章永久獎勵表、絲克瑪／混沌試煉紅黃綠燈避雷與魂核表、項鍊塗油、腰帶護符及異界機制／碑牌／預兆速查。
- **官方市集快搜與純手動工具箱**：內建繁中／英文商店與輿圖石避雷 Regex 一鍵複製、國際服／台服官方市集快搜，以及純手動 **武器 DPS 比對**（支援手動 `Ctrl+V` 純文字解析）、**精魂配額**與**抗性符文缺口配平器**。
- **副螢幕無邊框體驗與本機存檔自動更新**：專為 `380px～600px` 窄視窗最佳化，提供視窗置頂、透明度滑桿、副螢幕極簡模式、跨分頁筆記抽屜與 `? 救急` 診斷彈窗，所有紀錄全存於本機 `user-data.json` 並支援 GitHub Releases 自動更新。

---

## 畫面預覽

> **截圖版位已預留** — 將實際畫面截圖放入 [`docs/screenshots/`](./docs/screenshots/) 並取消下方註解即可直接顯示：
>
> - `docs/screenshots/overview.png` — 副螢幕總覽、昇華速覽與單行連招流程
> - `docs/screenshots/passive-tree.png` — 互動天賦樹（Weapon Set I / II 濾鏡）與 0～8 點昇華星盤
> - `docs/screenshots/tools.png` — 裝備／市集子分頁與純手動武器 DPS／精魂／抗性工具箱

<!-- 放入截圖至 docs/screenshots/ 後可取消以下註解
| 總覽與連招 | 互動天賦樹與昇華 | 裝備市集與實戰工具箱 |
| :---: | :---: | :---: |
| ![Overview](./docs/screenshots/overview.png) | ![Passive Tree](./docs/screenshots/passive-tree.png) | ![Tools](./docs/screenshots/tools.png) |
-->

---

<details>
<summary><strong>開發環境、本機打包與發版指令（開發者展開檢視）</strong></summary>

### 環境需求
- Node.js 22 LTS
- Windows 10 / 11（打包 Windows NSIS 安裝檔用）

### 本機開發與打包指令

```bash
# 安裝相依套件
npm ci

# TypeScript 型別檢查與前端建置
npm run build

# 啟動 Electron 桌面版開發預覽
npm run electron:dev

# 本機打包 Windows NSIS 安裝檔（輸出至 release/）
npm run electron:build
```

### 版本發布與自動更新流程（`v0.1.x`）

平時推送修改到 `main` 分支（`git push origin main`）**不會**觸發雲端打包；僅於推送 `v*` 語意化版本標籤（例如 `v0.1.0`、`v0.1.1`）時會自動觸發 [`.github/workflows/release.yml`](./.github/workflows/release.yml)：

```bash
# 1. 更新 package.json 中的 "version"（例如 0.1.0 -> 0.1.1）並補上 CHANGELOG.md
# 2. 提交變更並推送版本標籤：
git add package.json package-lock.json CHANGELOG.md
git commit -m "release: v0.1.1"
git tag v0.1.1
git push origin main v0.1.1
```

GitHub Actions 會自動完成前端建置、NSIS 安裝檔打包、條件式 SignPath 雲端代碼簽章、`scripts/update-latest-yml.cjs` 雜湊重算，並發布至 GitHub Releases。

</details>

---

## AI 使用透明聲明

本專案由 [@Allenyuu](https://github.com/Allenyuu) 規劃與維護，開發過程中有運用 AI 工具協助，特此透明說明：
- **程式開發輔助**：介面建置、架構重構與基礎程式碼撰寫有借助 AI 程式助手加速完成；所有功能設計、安全邊界與發布版本均由維護者親自確認與實機測試。
- **圖示與攻略初稿**：應用程式圖示透過 AI 繪圖工具輔助設計；初期流派攻略結合《PoE2》遊戲機制與 AI 協助發想整理，後續會依實際遊玩體驗持續修正微調，也歡迎玩家回報建議。
- **軟體本體不串接 AI**：AI 僅用於開發與素材製作階段。實際安裝執行的桌面程式**不包含任何 AI 連線或呼叫功能**；除了檢查公開的 GitHub Releases 更新與你主動點擊的外部連結外，所有運作與存檔皆於本機完成。

---

## 代碼簽章與隱私安全政策（Code Signing & Privacy Policy）

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

> 英文完整政策（SignPath 審核主文件）：[`README.md#code-signing-policy`](./README.md#code-signing-policy)

### 建置來源與透明度
- 所有官方 Windows 安裝檔（`PoE2-Build-Hub-Setup-*.exe`）均由本公開 GitHub 倉庫（`https://github.com/Allenyuu/poe2-build-hub`）透過 GitHub Actions（`.github/workflows/release.yml`）於 `v*` 標籤直接從未修改原始碼建置產出。

### 隱私與遊戲安全原則
- **純離線靜態攻略與手動計算機**：本軟體僅提供離線攻略速查與手動數據計算功能。
- **絕不干涉遊戲程序**：本軟體**絕不讀取遊戲記憶體**、**絕不掛鉤或注入任何遊戲進程（No Hooking）**，亦**絕不在背景攔截鍵盤或滑鼠按鍵**；DPS 計算機的裝備數值均由使用者自行輸入或手動按標準 `Ctrl+V` 貼上純文字。
- **無遙測、資料全存本機**：所有拓荒勾選進度、天賦校準座標、自訂流派與個人筆記僅儲存於使用者本機（`app.getPath('userData')/user-data.json`），絕不蒐集或回傳任何個人資料與使用紀錄。唯一連線行為僅限檢查／下載 GitHub Releases 公開新版，以及在系統預設瀏覽器開啟使用者主動點擊的外部連結。

### 維護者角色（Team Roles）
| 角色 | 成員 |
| :--- | :--- |
| **Committers（程式碼提交者）** | [@Allenyuu](https://github.com/Allenyuu) |
| **Reviewers（程式碼審查者）** | [@Allenyuu](https://github.com/Allenyuu) |
| **Approvers（簽章核准者）** | [@Allenyuu](https://github.com/Allenyuu) |

---

## 授權條款（License）

本專案採用 [MIT License](./LICENSE) 開源授權。
