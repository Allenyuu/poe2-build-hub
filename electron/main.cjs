const { app, BrowserWindow, ipcMain, screen, shell } = require('electron')
const { autoUpdater } = require('electron-updater')
const fs = require('node:fs')
const path = require('node:path')

let mainWindow = null

const DESKTOP_DEFAULT = { width: 1280, height: 820 }
const OVERLAY_DEFAULT = { width: 480, height: 860 }
const THEME_BG = { dark: '#0D0F14', light: '#F4F1EA' }

const DEFAULT_WIN_STATE = {
  width: DESKTOP_DEFAULT.width,
  height: DESKTOP_DEFAULT.height,
  x: undefined,
  y: undefined,
  isMaximized: false,
  alwaysOnTop: false,
  opacity: 1,
  layoutMode: 'desktop',
  desktopBounds: { ...DESKTOP_DEFAULT },
  overlayBounds: { ...OVERLAY_DEFAULT },
  theme: 'dark',
}

let winState = { ...DEFAULT_WIN_STATE }
let saveWinTimer = null
let startupCheckScheduled = false

function getUserDataFile() {
  return path.join(app.getPath('userData'), 'user-data.json')
}

function getWindowStateFile() {
  return path.join(app.getPath('userData'), 'window-state.json')
}

function getCustomImagesDir() {
  return path.join(app.getPath('userData'), 'custom-images')
}

function isSafeHttpUrl(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url.trim())
}

function writeJsonAtomic(filePath, obj) {
  const dir = path.dirname(filePath)
  fs.mkdirSync(dir, { recursive: true })
  const tmp = `${filePath}.tmp`
  fs.writeFileSync(tmp, JSON.stringify(obj, null, 2), 'utf8')
  fs.renameSync(tmp, filePath)
}

function readJsonSafe(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null
    return JSON.parse(fs.readFileSync(filePath, 'utf8'))
  } catch {
    return null
  }
}

/** 清理 GitHub Release Notes 中可能包含的 HTML 標籤，安全轉為純文字清單 */
function cleanReleaseNotes(raw) {
  if (!raw) return ''
  let text = ''
  if (typeof raw === 'string') {
    text = raw
  } else if (Array.isArray(raw)) {
    text = raw
      .map((item) => {
        if (typeof item === 'string') return item
        if (item && typeof item === 'object') {
          const head = item.version ? `v${item.version}\n` : ''
          return `${head}${item.note || ''}`
        }
        return ''
      })
      .filter(Boolean)
      .join('\n\n')
  }
  return text
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6])>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

function clampToWorkArea(bounds) {
  const primary = screen.getPrimaryDisplay().workArea
  const displays = screen.getAllDisplays()
  const targetDisplay =
    typeof bounds.x === 'number' && typeof bounds.y === 'number'
      ? displays.find((d) => {
          const wa = d.workArea
          return bounds.x >= wa.x - 100 && bounds.x <= wa.x + wa.width && bounds.y >= wa.y - 50 && bounds.y <= wa.y + wa.height
        })
      : null
  const wa = targetDisplay ? targetDisplay.workArea : primary
  const w = Math.max(440, Math.min(wa.width, bounds.width))
  const h = Math.max(620, Math.min(wa.height, bounds.height))
  const x =
    typeof bounds.x === 'number'
      ? Math.max(wa.x, Math.min(wa.x + wa.width - w, bounds.x))
      : Math.round(wa.x + (wa.width - w) / 2)
  const y =
    typeof bounds.y === 'number'
      ? Math.max(wa.y, Math.min(wa.y + wa.height - h, bounds.y))
      : Math.round(wa.y + (wa.height - h) / 2)
  return { x, y, width: w, height: h }
}

/** 驗證記憶的視窗座標；舊版窄視窗紀錄（<650px 且未明確設為 overlay）自動展開為 1280×820 置中 */
function sanitizeWindowBounds(saved) {
  const raw = saved || {}
  const explicitMode = raw.layoutMode === 'overlay' ? 'overlay' : 'desktop'
  const isLegacyNarrow = raw.layoutMode === undefined && Number(raw.width) > 0 && Number(raw.width) < 650

  const state = {
    ...DEFAULT_WIN_STATE,
    ...raw,
    layoutMode: explicitMode,
    theme: raw.theme === 'light' ? 'light' : 'dark',
    desktopBounds: {
      width: Math.max(800, Math.min(2400, Number(raw.desktopBounds?.width) || DESKTOP_DEFAULT.width)),
      height: Math.max(620, Math.min(1800, Number(raw.desktopBounds?.height) || DESKTOP_DEFAULT.height)),
    },
    overlayBounds: {
      width: Math.max(440, Math.min(720, Number(raw.overlayBounds?.width) || OVERLAY_DEFAULT.width)),
      height: Math.max(620, Math.min(1600, Number(raw.overlayBounds?.height) || OVERLAY_DEFAULT.height)),
    },
  }

  if (isLegacyNarrow) {
    state.width = DESKTOP_DEFAULT.width
    state.height = DESKTOP_DEFAULT.height
    state.x = undefined
    state.y = undefined
    state.isMaximized = false
  } else {
    state.width = Math.max(440, Math.min(2400, Number(state.width) || DESKTOP_DEFAULT.width))
    state.height = Math.max(620, Math.min(1800, Number(state.height) || DESKTOP_DEFAULT.height))
  }

  state.opacity = Math.max(0.6, Math.min(1, Number(state.opacity) || 1))
  state.alwaysOnTop = Boolean(state.alwaysOnTop)
  state.isMaximized = Boolean(state.isMaximized)

  if (typeof state.x === 'number' && typeof state.y === 'number') {
    const displays = screen.getAllDisplays()
    const visible = displays.some((d) => {
      const wa = d.workArea
      const overlapX = Math.min(state.x + state.width, wa.x + wa.width) - Math.max(state.x, wa.x)
      const overlapY = Math.min(state.y + 80, wa.y + wa.height) - Math.max(state.y, wa.y)
      return overlapX >= 100 && overlapY >= 40
    })
    if (!visible) {
      state.x = undefined
      state.y = undefined
    }
  } else {
    state.x = undefined
    state.y = undefined
  }
  return state
}

function scheduleSaveWindowState() {
  if (saveWinTimer) clearTimeout(saveWinTimer)
  saveWinTimer = setTimeout(() => {
    saveWinTimer = null
    try {
      writeJsonAtomic(getWindowStateFile(), winState)
    } catch {
      /* ignore */
    }
  }, 300)
}

function captureWindowBounds() {
  if (!mainWindow || mainWindow.isDestroyed()) return
  const isMax = mainWindow.isMaximized()
  winState.isMaximized = isMax
  if (!isMax && !mainWindow.isMinimized()) {
    const b = mainWindow.getBounds()
    winState.x = b.x
    winState.y = b.y
    winState.width = b.width
    winState.height = b.height
    if (winState.layoutMode === 'overlay') {
      winState.overlayBounds = { width: b.width, height: b.height }
    } else if (b.width >= 760) {
      winState.desktopBounds = { width: b.width, height: b.height }
    }
  }
  scheduleSaveWindowState()
}

/* ---------------------------------------------------------------------------
 * Auto-Updater（autoDownload = false，由使用者在居中彈窗決定下載或略過）
 * ------------------------------------------------------------------------- */
let lastUpdateStatus = { phase: 'idle' }
let isManualCheck = false

function sendUpdaterStatus(payload) {
  lastUpdateStatus = payload
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('updater:status', payload)
  }
}

function setupAutoUpdater() {
  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => {
    sendUpdaterStatus({
      phase: 'checking',
      manual: isManualCheck,
      currentVersion: app.getVersion(),
      message: '正在檢查 GitHub Releases 最新版本…',
    })
  })
  autoUpdater.on('update-available', (info) => {
    const latestVersion = info?.version || ''
    sendUpdaterStatus({
      phase: 'available',
      manual: isManualCheck,
      currentVersion: app.getVersion(),
      latestVersion,
      version: latestVersion,
      releaseDate: info?.releaseDate || '',
      releaseNotes: cleanReleaseNotes(info?.releaseNotes),
    })
  })
  autoUpdater.on('update-not-available', () => {
    sendUpdaterStatus({
      phase: 'not-available',
      manual: isManualCheck,
      currentVersion: app.getVersion(),
      message: `目前已是最新版本（v${app.getVersion()}）。`,
    })
  })
  autoUpdater.on('download-progress', (p) => {
    sendUpdaterStatus({
      phase: 'downloading',
      manual: isManualCheck,
      currentVersion: app.getVersion(),
      latestVersion: lastUpdateStatus.latestVersion || lastUpdateStatus.version,
      version: lastUpdateStatus.version || lastUpdateStatus.latestVersion,
      percent: Math.round(p?.percent || 0),
      bytesPerSecond: Math.round(p?.bytesPerSecond || 0),
      transferred: Math.round(p?.transferred || 0),
      total: Math.round(p?.total || 0),
    })
  })
  autoUpdater.on('update-downloaded', (info) => {
    const ver = info?.version || lastUpdateStatus.latestVersion || lastUpdateStatus.version
    sendUpdaterStatus({
      phase: 'downloaded',
      manual: isManualCheck,
      currentVersion: app.getVersion(),
      latestVersion: ver,
      version: ver,
    })
  })
  autoUpdater.on('error', (err) => {
    const msg = err && err.message ? err.message.split('\n')[0].slice(0, 140) : '連線異常'
    sendUpdaterStatus({
      phase: 'error',
      manual: isManualCheck,
      currentVersion: app.getVersion(),
      message: msg,
    })
  })
}

function resolveAppIcon() {
  const candidates = [
    path.join(__dirname, '../build/icon.ico'),
    path.join(__dirname, '../dist/icon.png'),
    path.join(__dirname, '../public/icon.png'),
  ]
  return candidates.find((p) => fs.existsSync(p))
}

function createWindow() {
  winState = sanitizeWindowBounds(readJsonSafe(getWindowStateFile()))
  const appIcon = resolveAppIcon()

  mainWindow = new BrowserWindow({
    width: winState.width,
    height: winState.height,
    x: winState.x,
    y: winState.y,
    minWidth: 440,
    minHeight: 620,
    frame: false,
    backgroundColor: THEME_BG[winState.theme] || THEME_BG.dark,
    title: 'PoE2 Build Hub',
    icon: appIcon,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      additionalArguments: [
        `--poe2-app-version=${app.getVersion()}`,
        `--poe2-is-packaged=${app.isPackaged ? '1' : '0'}`,
      ],
    },
  })

  if (winState.isMaximized) mainWindow.maximize()
  if (winState.alwaysOnTop) mainWindow.setAlwaysOnTop(true, 'screen-saver')
  if (winState.opacity < 1) mainWindow.setOpacity(winState.opacity)

  mainWindow.on('move', captureWindowBounds)
  mainWindow.on('resize', captureWindowBounds)
  mainWindow.on('maximize', () => {
    captureWindowBounds()
    mainWindow?.webContents.send('window:maximize-change', true)
  })
  mainWindow.on('unmaximize', () => {
    captureWindowBounds()
    mainWindow?.webContents.send('window:maximize-change', false)
  })

  mainWindow.webContents.on('did-finish-load', () => {
    // 僅於正式打包環境、視窗載入完成後延遲 1500ms 靜默自動檢查一次更新
    if (app.isPackaged && !startupCheckScheduled) {
      startupCheckScheduled = true
      setTimeout(() => {
        isManualCheck = false
        autoUpdater.checkForUpdates().catch(() => {})
      }, 1500)
    }
  })

  // 所有外部 http(s) 連結一律交由系統預設瀏覽器開啟
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (isSafeHttpUrl(url)) void shell.openExternal(url)
    return { action: 'deny' }
  })
  mainWindow.webContents.on('will-navigate', (event, url) => {
    const devUrl = process.env.VITE_DEV_SERVER_URL
    const isInternalFile = url.startsWith('file://')
    const isInternalDev = devUrl && url.startsWith(devUrl)
    if (!isInternalFile && !isInternalDev && isSafeHttpUrl(url)) {
      event.preventDefault()
      void shell.openExternal(url)
    }
  })

  const devServerUrl = process.env.VITE_DEV_SERVER_URL
  if (devServerUrl) {
    void mainWindow.loadURL(devServerUrl)
  } else {
    void mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.on('closed', () => {
    mainWindow = null
  })
}

/* ---------------------------------------------------------------------------
 * IPC 通道（視窗雙模式、主題同步、本機存檔、自動更新）
 * ------------------------------------------------------------------------- */

ipcMain.handle('window:get-state', () => ({
  alwaysOnTop: winState.alwaysOnTop,
  opacity: winState.opacity,
  isMaximized: mainWindow ? mainWindow.isMaximized() : false,
  layoutMode: winState.layoutMode,
}))

ipcMain.handle('window:set-layout-mode', (_e, mode) => {
  const nextMode = mode === 'overlay' ? 'overlay' : 'desktop'
  if (!mainWindow || mainWindow.isDestroyed()) {
    winState.layoutMode = nextMode
    scheduleSaveWindowState()
    return nextMode
  }

  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize()
  }

  const cur = mainWindow.getBounds()
  if (winState.layoutMode === 'desktop' && cur.width >= 760) {
    winState.desktopBounds = { width: cur.width, height: cur.height }
  } else if (winState.layoutMode === 'overlay') {
    winState.overlayBounds = { width: cur.width, height: cur.height }
  }

  winState.layoutMode = nextMode
  const targetSize = nextMode === 'overlay' ? winState.overlayBounds : winState.desktopBounds
  const clamped = clampToWorkArea({
    x: nextMode === 'overlay' ? cur.x : undefined,
    y: nextMode === 'overlay' ? cur.y : undefined,
    width: targetSize.width,
    height: targetSize.height,
  })
  mainWindow.setBounds(clamped, true)
  winState.x = clamped.x
  winState.y = clamped.y
  winState.width = clamped.width
  winState.height = clamped.height
  scheduleSaveWindowState()
  mainWindow.webContents.send('window:layout-change', nextMode)
  return nextMode
})

ipcMain.handle('window:set-theme', (_e, theme) => {
  const resolved = theme === 'light' ? 'light' : 'dark'
  winState.theme = resolved
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setBackgroundColor(THEME_BG[resolved])
  }
  scheduleSaveWindowState()
  return resolved
})

ipcMain.handle('window:set-always-on-top', (_e, flag) => {
  winState.alwaysOnTop = Boolean(flag)
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setAlwaysOnTop(winState.alwaysOnTop, winState.alwaysOnTop ? 'screen-saver' : 'normal')
  }
  scheduleSaveWindowState()
  return winState.alwaysOnTop
})

ipcMain.handle('window:set-opacity', (_e, value) => {
  const num = Number(value)
  winState.opacity = Number.isFinite(num) ? Math.max(0.6, Math.min(1, num)) : 1
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.setOpacity(winState.opacity)
  }
  scheduleSaveWindowState()
  return winState.opacity
})

ipcMain.handle('window:minimize', () => {
  mainWindow?.minimize()
})

ipcMain.handle('window:toggle-maximize', () => {
  if (!mainWindow || mainWindow.isDestroyed()) return false
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize()
    return false
  }
  mainWindow.maximize()
  return true
})

ipcMain.handle('window:close', () => {
  mainWindow?.close()
})

ipcMain.handle('data:read', () => readJsonSafe(getUserDataFile()))

ipcMain.handle('data:write', (_e, payload) => {
  if (!payload || typeof payload !== 'object') return false
  writeJsonAtomic(getUserDataFile(), payload)
  return true
})

ipcMain.handle('data:open-folder', () => {
  const file = getUserDataFile()
  if (!fs.existsSync(file)) {
    writeJsonAtomic(file, { version: 2, migratedLegacy: true, global: {}, builds: {} })
  }
  shell.showItemInFolder(file)
  return true
})

/** 將使用者上傳／貼上的天賦底圖備份至 userData/custom-images/，防止原檔移動破圖 */
ipcMain.handle('data:save-custom-image', (_e, buildId, dataUrl) => {
  if (typeof buildId !== 'string' || typeof dataUrl !== 'string') return null
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp);base64,(.+)$/i)
  if (!match) return null
  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase()
  const safeId = buildId.replace(/[^a-z0-9-_]/gi, '_') || 'default'
  const dir = getCustomImagesDir()
  fs.mkdirSync(dir, { recursive: true })
  const filename = `${safeId}.${ext}`
  const target = path.join(dir, filename)
  fs.writeFileSync(target, Buffer.from(match[2], 'base64'))
  return `custom-image:${filename}`
})

ipcMain.handle('data:load-custom-image', (_e, ref) => {
  if (typeof ref !== 'string' || !ref.startsWith('custom-image:')) return null
  const filename = path.basename(ref.slice('custom-image:'.length))
  const fullPath = path.join(getCustomImagesDir(), filename)
  if (!fs.existsSync(fullPath)) return null
  const ext = path.extname(filename).toLowerCase().slice(1)
  const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg'
  const b64 = fs.readFileSync(fullPath).toString('base64')
  return `data:${mime};base64,${b64}`
})

ipcMain.handle('desktop:open-external', async (_e, url) => {
  if (!isSafeHttpUrl(url)) return false
  await shell.openExternal(url.trim())
  return true
})

ipcMain.handle('updater:check', async () => {
  if (!app.isPackaged) {
    return {
      phase: 'dev-disabled',
      manual: true,
      currentVersion: app.getVersion(),
      message: '開發預覽模式停用自動更新（可在 ⚙️ 系統選單點「預覽更新彈窗」模擬測試）。',
    }
  }
  if (lastUpdateStatus.phase === 'downloading' || lastUpdateStatus.phase === 'downloaded') {
    return { ...lastUpdateStatus, manual: true }
  }
  isManualCheck = true
  sendUpdaterStatus({
    phase: 'checking',
    manual: true,
    currentVersion: app.getVersion(),
    message: '正在檢查 GitHub Releases 最新版本…',
  })
  try {
    const result = await autoUpdater.checkForUpdates()
    if (lastUpdateStatus.phase !== 'checking') {
      return { ...lastUpdateStatus, manual: true }
    }
    const latestVer = result && result.updateInfo ? result.updateInfo.version : null
    if (latestVer && latestVer !== app.getVersion()) {
      const next = {
        phase: 'available',
        manual: true,
        currentVersion: app.getVersion(),
        latestVersion: latestVer,
        version: latestVer,
        releaseDate: result.updateInfo.releaseDate || '',
        releaseNotes: cleanReleaseNotes(result.updateInfo.releaseNotes),
      }
      sendUpdaterStatus(next)
      return next
    }
    const upToDate = {
      phase: 'not-available',
      manual: true,
      currentVersion: app.getVersion(),
      message: `目前已是最新版本（v${app.getVersion()}）。`,
    }
    sendUpdaterStatus(upToDate)
    return upToDate
  } catch (err) {
    const fail = {
      phase: 'error',
      manual: true,
      currentVersion: app.getVersion(),
      message: err && err.message ? err.message.split('\n')[0].slice(0, 140) : '檢查更新失敗',
    }
    sendUpdaterStatus(fail)
    return fail
  }
})

ipcMain.handle('updater:download', async () => {
  if (!app.isPackaged) return false
  try {
    await autoUpdater.downloadUpdate()
    return true
  } catch (err) {
    const msg = err && err.message ? err.message.split('\n')[0].slice(0, 140) : '下載更新失敗'
    sendUpdaterStatus({ phase: 'error', manual: true, currentVersion: app.getVersion(), message: msg })
    return false
  }
})

ipcMain.handle('updater:quit-and-install', () => {
  if (app.isPackaged) {
    autoUpdater.quitAndInstall(false, true)
  }
})

app.whenReady().then(() => {
  setupAutoUpdater()
  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
