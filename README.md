# PoE2 Build Hub

**English** | [繁體中文](./README.zh-TW.md)

**An offline-first Windows desktop cheat sheet and side-screen companion for Path of Exile 2 (1.0).**  
*《Path of Exile 2》1.0 正式版純離線 Windows 桌面多職業拓荒速查面板與實戰工具箱*

---

## Download

Get the latest Windows installer (`PoE2-Build-Hub-Setup-*.exe`) directly from GitHub Releases:

> **[Download Latest Windows Installer (`PoE2-Build-Hub-Setup-*.exe`)](https://github.com/Allenyuu/poe2-build-hub/releases/latest)**

1. Download and run `PoE2-Build-Hub-Setup-*.exe` (Windows 10 / 11 x64).
2. Place the window on your second monitor — or enable **Always on Top + Opacity** with the game in *Windowed Fullscreen*.
3. Future updates are delivered automatically via **Check for Updates** in the titlebar.

---

## Core Features

- **Multi-Class & Custom Build Management**: Built-in PoE2 1.0 guides with instant class/build switching, per-build isolated progress, and zero-code custom build JSON import/export.
- **Interactive Passive Tree, Ascendancy & Weapon Sets**: Level scrubber (`Lv 1–85`) synced with main passive glow overlays, **Weapon Set I / II** filtering (Gold shared / Red Set I / Green Set II), **0–8 pt Ascendancy tree**, and drag-to-calibrate alignment.
- **Scannable Leveling, Trials & Endgame Cheat Sheets**: Auto-expanding campaign checklist, Act 1–3 permanent rewards table, Sekhemas / Chaos red-yellow-green hazard reference, Delirium anointing, Belt Charms, and Atlas/Tablets/Omens quick tables.
- **Official Trade Hub & Manual Calculators**: One-click bilingual Vendor & Waystone Regex builders, Official Trade Market quick links (Global / TW), plus manual **Weapon DPS** (explicit `Ctrl+V` paste parse), **Spirit Budget**, and **Resistance & Rune** calculators.
- **100% Offline Local Storage & Auto-Update**: Frameless side-screen Compact HUD (`380px–600px`), slide-over Notes Drawer, FAQ modal, local `user-data.json` persistence, and automatic GitHub Releases updates.

---

## Screenshots

> **Preview placeholders ready** — Drop screenshots into [`docs/screenshots/`](./docs/screenshots/) with the filenames below and uncomment the Markdown image tags to display them here:
>
> - `docs/screenshots/overview.png` — Side-screen Overview, Ascendancy quick card & single-row combo flow
> - `docs/screenshots/passive-tree.png` — Interactive Passive Tree with Weapon Set I / II filter & Ascendancy Tree
> - `docs/screenshots/tools.png` — Gear/Market sub-tabs & manual Weapon DPS / Spirit / Resistance calculators

<!-- Uncomment after adding images to docs/screenshots/
| Overview & Combos | Interactive Passive Tree | Gear & Manual Tools |
| :---: | :---: | :---: |
| ![Overview](./docs/screenshots/overview.png) | ![Passive Tree](./docs/screenshots/passive-tree.png) | ![Tools](./docs/screenshots/tools.png) |
-->

---

<details>
<summary><strong>Development, Build &amp; Release Instructions (For Developers)</strong></summary>

### Prerequisites
- Node.js 22 LTS
- Windows 10 / 11 (for packaging the Windows NSIS installer)

### Local Development & Build Commands

```bash
# Install dependencies
npm ci

# Type-check and build the React + Vite frontend
npm run build

# Launch the Electron desktop app in development mode
npm run electron:dev

# Package the Windows NSIS installer into release/
npm run electron:build
```

### Automated Releases & Auto-Update

Routine commits pushed to `main` (`git push origin main`) **do not** trigger packaging or releases.  
Only pushing a semantic version tag (`v*`, e.g., `v0.1.0`, `v0.1.1`) triggers [`.github/workflows/release.yml`](./.github/workflows/release.yml) on `windows-latest`:

```bash
# 1. Update "version" in package.json (e.g., 0.1.0 -> 0.1.1) and document changes in CHANGELOG.md
# 2. Commit and push a release tag:
git add package.json package-lock.json CHANGELOG.md
git commit -m "release: v0.1.1"
git tag v0.1.1
git push origin main v0.1.1
```

The GitHub Actions workflow automatically:
1. Runs `npm ci` and `npm run build`.
2. Builds the NSIS installer (`PoE2-Build-Hub-Setup-${version}.exe`), `.blockmap`, and `latest.yml`.
3. When SignPath secrets are configured, submits the installer for code signing via SignPath Foundation and recalculates the signed installer's SHA-512 hash and byte size in `latest.yml` (`scripts/update-latest-yml.cjs`) so `electron-updater` verification succeeds.
4. Publishes all release artifacts to GitHub Releases.

</details>

---

## AI Transparency & Disclosure

This project is designed and maintained by [@Allenyuu](https://github.com/Allenyuu) using AI-assisted workflows:
- **Development Assistance:** AI coding tools were used to accelerate UI scaffolding, refactoring, and boilerplate code. All architecture decisions, security boundaries, and release builds are reviewed and tested by the maintainer.
- **Artwork & Guide Drafts:** The application icon was created with AI image generation, and initial build guides combine *Path of Exile 2* mechanics with AI-assisted ideation and structuring (continuously refined through in-game playtesting).
- **Runtime Boundary:** AI is used strictly during development. The distributed desktop application itself makes **no calls to any AI APIs**; aside from checking public GitHub Releases for updates and opening links you explicitly click, it operates locally on your machine.

---

## Code Signing Policy

Free code signing provided by [SignPath.io](https://signpath.io/), certificate by [SignPath Foundation](https://signpath.org/).

### Scope & Build Provenance
- Official Windows installers (`PoE2-Build-Hub-Setup-*.exe`) are built strictly from unmodified commits in this public repository (`https://github.com/Allenyuu/poe2-build-hub`) using GitHub Actions (`.github/workflows/release.yml`) on tagged releases (`v*`).

### Privacy & Security Policy
- **Offline Static Guide & Manual Calculators**: PoE2 Build Hub is purely an offline build reference guide and manual calculator suite.
- **No Game Interaction**: This software **never** reads game memory, **never** injects into or hooks game processes, and **never** intercepts global keyboard or mouse input. Any item statistics used in the DPS calculator are entered manually or pasted explicitly by the user via standard `Ctrl+V` plain text.
- **Zero Telemetry & Local-Only Storage**: All user checklists, calibration coordinates, custom build JSONs, and notes are stored strictly locally on the user's machine (`app.getPath('userData')/user-data.json`). No personal data, analytics, or telemetry is ever collected or transmitted. External network access is limited strictly to checking/downloading public updates from GitHub Releases and opening user-clicked links in the system default browser.

### Team Roles
| Role | Member |
| :--- | :--- |
| **Committers** | [@Allenyuu](https://github.com/Allenyuu) |
| **Reviewers** | [@Allenyuu](https://github.com/Allenyuu) |
| **Approvers** | [@Allenyuu](https://github.com/Allenyuu) |

---

## License

This project is licensed under the [MIT License](./LICENSE).
