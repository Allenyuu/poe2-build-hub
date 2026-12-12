# PoE2 Build Hub

An open-source, offline-first Windows desktop companion and scannable cheat sheet for **Path of Exile 2 (1.0)** built with Electron, React, TypeScript, and Tailwind CSS.

Designed specifically for side-screen (`380px–600px`) and borderless-windowed gameplay, PoE2 Build Hub provides fast build checklists, interactive passive & ascendancy trees, vendor/waystone regex builders, trade links, and manual DPS/Spirit/Resistance calculators — with **zero game memory reading, zero process hooking, and zero telemetry**.

---

## Features

- **Side-Screen & Compact HUD Desktop Experience**: Custom frameless dark titlebar with Always-on-Top toggle, 60%–100% window opacity slider, Compact HUD mode, multi-monitor window state memory, slide-over Notes Drawer, and quick Troubleshooting FAQ modal.
- **Multi-Class Data-Driven Architecture**: Switch between built-in builds (`src/data/builds/`) or import/export custom build JSON guides without recompiling. Progress, notes, calibration coordinates, and bookmarks are isolated per build and persisted locally in `app.getPath('userData')/user-data.json`.
- **Interactive Passive Tree & Ascendancy Tree**:
  - Level scrubber (`Lv 1–85`) synced with main passive tree glow overlays, **Weapon Set I / II** filtering (Gold shared / Red Set I / Green Set II), and **0–8 pt Ascendancy passive tree** progression.
  - Drag-to-calibrate node alignment mode, custom screenshot background support, and external planner bookmarks.
- **Scannable 6-Tab Cheat Sheet**:
  1. **Overview**: Positioning tags, Ascendancy quick cards, single-row combo flows.
  2. **Leveling & Trials**: Campaign checklist (auto-expands current incomplete stage), Act 1–3 permanent rewards table, and 4-trial thresholds + Sekhemas / Chaos red-yellow-green hazard reference.
  3. **Skills & Gems**: Support gem pills and Weapon Set I/II swap badges.
  4. **Passive Tree**: Compact 2-row controls, single-bar attribute ratio, collapsible calibration & bookmarks.
  5. **Gear, Market & Atlas**: Bilingual vendor regex one-click copy, affix grid, collapsible Delirium anointing / Belt Charms / crafting SOP, official trade hub, Waystone avoidance regex builder, and Atlas/Tablets/Omens tables.
  6. **Manual Tools**: Universal weapon DPS comparator (manual input or explicit user `Ctrl+V` plain-text parse), Spirit budget calculator, and Resistance & Rune deficit balancer.

---

## Development & Build Instructions

### Prerequisites
- Node.js 22 LTS
- Windows 10 / 11 (for building the Windows NSIS installer)

### Commands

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
Only pushing a semantic version tag (`v*`, e.g., `v0.1.0`, `v0.1.1`) triggers `.github/workflows/release.yml` on `windows-latest`:

```bash
# 1. Update "version" in package.json (e.g., 0.1.0 -> 0.1.1) and document changes in CHANGELOG.md
# 2. Commit and push a release tag:
git add package.json package-lock.json CHANGELOG.md
git commit -m "release: v0.1.1"
git tag v0.1.1
git push origin main v0.1.1
```

The workflow automatically:
1. Runs `npm ci` and `npm run build`.
2. Builds the NSIS installer (`PoE2-Build-Hub-Setup-${version}.exe`), `.blockmap`, and `latest.yml`.
3. When SignPath secrets are configured, submits the installer for code signing via SignPath Foundation and recalculates the signed installer's SHA-512 hash and byte size in `latest.yml` (`scripts/update-latest-yml.cjs`) so `electron-updater` verification succeeds.
4. Publishes all release artifacts to GitHub Releases.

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
