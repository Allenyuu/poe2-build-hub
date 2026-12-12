# PoE2 Build Hub — Windows 獨立桌面版多職業拓荒平台

《Path of Exile 2》1.0 正式版多職業、多流派互動攻略與實戰工具箱（純 Electron Windows 桌面應用程式，支援 GitHub Releases 自動更新）。

## 核心特色
- **純桌面無邊框暗黑體驗**：自訂 PoE 暗黑標題列，整合視窗置頂（Always on Top）、60%～100% 透明度滑桿、副螢幕極簡模式（Compact HUD）、多螢幕視窗位置記憶。
- **本機 JSON 檔案持久化**：進度、天賦校準、自訂底圖與筆記自動寫入 `app.getPath('userData')/user-data.json`（首次啟動自動無損遷移舊 `localStorage` 資料至 `mercenary-gas-grenade`）。
- **多職業資料分層**：
  - `src/types/build.ts`：通用 `BuildGuide` 型別
  - `src/data/shared/`：全職業共用永久獎勵表、試煉門檻、輿圖石避雷詞綴庫、職業色票
  - `src/data/builds/`：各流派獨立檔案（`mercenary-gas-grenade.ts`、`shadow-infiltrator-traps.ts`、`template.ts`）與註冊表 `index.ts`
- **6 大分頁**：流派總覽與昇華、拓荒清單＋永久獎勵＋試煉、技能寶石、雙層發光天賦樹（支援換底圖＋座標校準）、裝備商店＋輿圖石避雷 Regex＋官方市集快搜、通用實戰工具箱（多武器 DPS 計算機＋精魂配額＋抗性符文配平）。
- **安全原則**：不讀取遊戲記憶體、不掛鉤遊戲進程、不攔截鍵盤。

## 本機開發與測試

```powershell
# 啟動 Electron 桌面版開發預覽
npm run electron:dev

# 打包 Windows NSIS 安裝檔（輸出至 release/）
npm run electron:build
```

## 發布新版到 GitHub Releases（觸發自動更新）
1. 先將 `package.json` 中 `build.publish[0]` 的 `owner` 與 `repo` 改為你的實際 GitHub 帳號與專案名稱。
2. 升級版本號並推送 Git Tag（例如 `v1.0.1`）：
```powershell
npm version patch
git push origin main --follow-tags
```
GitHub Actions（`.github/workflows/release.yml`）會自動建置並上傳 Windows 安裝檔與 `latest.yml`，舊版桌面程式下次開啟就會收到更新提示。
