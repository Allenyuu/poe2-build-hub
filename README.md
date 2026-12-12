# PoE2 Build Hub — Windows 獨立桌面版多職業拓荒平台

《Path of Exile 2》1.0 正式版多職業、多流派互動攻略與實戰工具箱（純 Electron Windows 桌面應用程式，支援 GitHub Releases 自動更新）。

---

## 核心特色

- **純桌面無邊框暗黑體驗**：自訂 PoE 暗黑標題列，整合視窗置頂（Always on Top）、60%～100% 透明度滑桿、副螢幕極簡模式（Compact HUD）、多螢幕視窗位置記憶，針對 `380px～600px` 副螢幕窄視窗最佳化。
- **本機 JSON 檔案持久化**：進度、天賦校準、自訂底圖與筆記自動寫入 `app.getPath('userData')/user-data.json`（首次啟動自動無損遷移舊 `localStorage` 資料至 `mercenary-gas-grenade`），並提供一鍵開啟存檔資料夾與完整 JSON 備份還原。
- **多職業資料分層架構**：
  - `src/types/build.ts`：通用 `BuildGuide` 型別（支援昇華天賦樹、雙武器組天賦、項鍊塗油、護符藥水、異界輿圖策略）
  - `src/data/shared/`：全職業共用永久獎勵表、四次試煉門檻與深度避雷表（聖物／苦難／魂核）、精煉情緒色票、碑牌／預兆速查、輿圖石避雷詞綴庫
  - `src/data/builds/`：各流派獨立檔案（`mercenary-gas-grenade.ts`、`shadow-infiltrator-traps.ts`、`template.ts`）與註冊表 `index.ts`
- **6 大實戰分頁**：
  1. **流派總覽與昇華**：雙昇華切換卡、實戰連招視覺化流程圖
  2. **拓荒路線與試煉**：Lv 1～70+ 勾選清單、第一章～第三章永久獎勵支線表、四次試煉門檻 ＋ 絲克瑪／混沌試煉紅黃綠燈深度避雷與魂核表
  3. **技能與輔助寶石**：插槽連線卡片 ＋ 雙武器組自動切換徽章（`Weapon Set I`／`Weapon Set II`／`共用`）
  4. **互動天賦樹與昇華星盤**：真實底圖＋SVG 發光路徑、等級滑桿（Lv 1～85）、**雙武器組天賦切換（紅／綠／金線與專精點數計數器）**、**0～8 點昇華天賦樹（試煉進度連動）**、座標校準拖曳模式與自由圖釘標記
  5. **裝備、塗油、護符與異界市集**：商店雙語過濾字串、自製過渡武器 SOP、**項鍊塗油配方（精煉情緒）**、**腰帶護符與藥水配置**、**異界輿圖機制／碑牌／預兆策略**、輿圖石避雷 Regex 產生器、官方市集快搜工作台、FAQ 與個人筆記
  6. **通用實戰工具箱**：多武器 DPS 快速比對計算機（手動輸入或手動 `Ctrl+V` 純文字解析）、精魂配額計算機、元素／混沌抗性與符文缺口配平器

---

## 功能截圖

> 截圖預留區（歡迎補上實際桌面版畫面，放置於 `docs/screenshots/`）：
>
> - `docs/screenshots/passive-tree-weapon-sets.png` — 主天賦樹雙武器組（紅／綠／金線）與等級時間軸滑桿
> - `docs/screenshots/ascendancy-tree.png` — 昇華天賦樹（0～8 點試煉進度連動星盤）
> - `docs/screenshots/trials-and-gear.png` — 試煉紅黃綠燈避雷表、項鍊塗油與官方市集工作台
> - `docs/screenshots/compact-hud.png` — 副螢幕極簡模式（Compact HUD）

---

## 本機開發與打包

```powershell
# 啟動 Electron 桌面版開發預覽
npm run electron:dev

# 僅檢查 TypeScript 型別與建置前端
npm run build

# 本機打包 Windows NSIS 安裝檔（輸出至 release/）
npm run electron:build
```

### 透過 GitHub Releases 發布新版（含自動更新）

1. 更新 `package.json` 中的 `"version"`（例如 `"1.0.1"`）。
2. 提交變更並推送對應 `v*` 格式的 Git Tag：

```powershell
git add .
git commit -m "release: v1.0.1"
git tag v1.0.1
git push origin main v1.0.1
```

GitHub Actions（`.github/workflows/release.yml`）會自動建置 NSIS 安裝檔，若已設定 SignPath Secrets 會自動送交雲端代碼簽章並執行 `scripts/update-latest-yml.cjs` 重算 `latest.yml` 的 SHA512 雜湊，最後發布至 GitHub Releases 供已安裝用戶自動更新。

---

## Code Signing Policy

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

### Scope & Build Provenance
- Official Windows installers (`PoE2-Build-Hub-Setup-*.exe`) are built exclusively from this public GitHub repository (`Allenyuu/poe2-build-hub`) via GitHub Actions (`.github/workflows/release.yml`) triggered only on tagged releases (`v*`).
- Only release binaries built directly from unmodified commits on GitHub Actions are submitted for code signing.

### Privacy & Security Policy
- **100% Offline Local Storage**: All user progress, passive tree calibration coordinates, custom images, trade bookmark URLs, and personal notes are stored strictly locally in the user's own Windows application data directory (`app.getPath('userData')/user-data.json`).
- **No Telemetry or Data Collection**: This application does **not** collect, track, or transmit any personal data, usage analytics, or telemetry to any server. Network requests are only performed when checking/downloading public releases from GitHub Releases (`electron-updater`) or when the user explicitly clicks an external link (opened in the user's system default browser).
- **Game Safety Compliance**: This application strictly does **not** read game memory, does **not** inject into or hook any game process, and does **not** intercept global keyboard or mouse events. Any item stats parsed in the DPS calculator are entered manually or pasted explicitly by the user via standard `Ctrl+V` plain text.

### Team Roles
| Role | GitHub Handle(s) | Responsibilities |
| :--- | :--- | :--- |
| **Author / Maintainer** | `@Allenyuu` *(可依需要補充其他協作者)* | Writes source code, maintains build guides, and prepares release tags. |
| **Reviewer** | `@Allenyuu` *(申請 SignPath 時請確認實際審查人員 GitHub ID)* | Reviews commits, dependencies, and GitHub Actions workflow changes before tagging. |
| **Approver** | `@Allenyuu` *(申請 SignPath 時請填入 SignPath 核准者 GitHub ID)* | Approves release signing requests in SignPath Foundation for published tags. |

---

## License

This project is licensed under the [MIT License](./LICENSE).
