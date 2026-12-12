const { app, BrowserWindow, ipcMain, screen, shell } = require('electron')
const { autoUpdater } = require('electron-updater')
const fs = require('node:fs')
const path = require('node:path')

let mainWindow = null

const DEFAULT_WIN_STATE = {
  width: 520,
  height: 880,
  x: undefined,
  y: undefined,
  isMaximized: false,
  alwaysOnTop: false,
  opacity: 1,
}

let winState = { ...DEFAULT_WIN_STATE }
let saveWinTimer = null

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

/** 驗證記憶的視窗座標是否仍在目前連接的任一螢幕可見範圍內（拔除外接螢幕時自動回主螢幕） */
function sanitizeWindowBounds(saved) {
  const state = { ...DEFAULT_WIN_STATE, ...(saved || {}) }
  state.width = Math.max(380, Math.min(2400, Number(state.width) || DEFAULT_WIN_STATE.width))
  state.height = Math.max(520, Math.min(1800, Number(state.height) || DEFAULT_WIN_STATE.height))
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
  }
  scheduleSaveWindowState()
}

let lastUpdateStatus = { phase: 'idle' }

function sendUpdaterStatus(payload) {
  lastUpdateStatus = payload
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('updater:status', payload)
  }
}

function setupAutoUpdater() {
  autoUpdater.autoDownload = true
  autoUpdater.autoInstallOnAppQuit = true

  autoUpdater.on('checking-for-update', () => {
    sendUpdaterStatus({ phase: 'checking', message: '正在檢查 GitHub Releases 最新版本…' })
  })
  autoUpdater.on('update-available', (info) => {
    sendUpdaterStatus({ phase: 'available', version: info?.version })
  })
  autoUpdater.on('update-not-available', () => {
    sendUpdaterStatus({ phase: 'not-available', message: `目前已是最新版本（v${app.getVersion()}）。` })
  })
  autoUpdater.on('download-progress', (p) => {
    sendUpdaterStatus({
      phase: 'downloading',
      percent: Math.round(p?.percent || 0),
    })
  })
  autoUpdater.on('update-downloaded', (info) => {
    sendUpdaterStatus({ phase: 'downloaded', version: info?.version })
  })
  autoUpdater.on('error', (err) => {
    const msg = err && err.message ? err.message.split('\n')[0].slice(0, 120) : '連線異常'
    sendUpdaterStatus({ phase: 'error', message: msg })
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
    minWidth: 380,
    minHeight: 520,
    frame: false,
    backgroundColor: '#0d0f12',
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
 * IPC 通道（視窗控制、本機 user-data.json 存檔、自訂底圖存檔、自動更新）
 * ------------------------------------------------------------------------- */

ipcMain.handle('window:get-state', () => ({
  alwaysOnTop: winState.alwaysOnTop,
  opacity: winState.opacity,
  isMaximized: mainWindow ? mainWindow.isMaximized() : false,
}))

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
      message: '開發預覽模式停用自動更新（打包為正式安裝版後會自動檢查 GitHub Releases）。',
    }
  }
  if (lastUpdateStatus.phase === 'downloading' || lastUpdateStatus.phase === 'downloaded') {
    return lastUpdateStatus
  }
  sendUpdaterStatus({ phase: 'checking', message: '正在檢查 GitHub Releases 最新版本…' })
  try {
    const result = await autoUpdater.checkForUpdates()
    // checkForUpdates() 執行期間事件（not-available / available / downloading / downloaded / error）
    // 通常已經觸發並更新 lastUpdateStatus，直接回傳最終狀態避免把 UI 蓋回「檢查中」
    if (lastUpdateStatus.phase !== 'checking') {
      return lastUpdateStatus
    }
    const latestVer = result && result.updateInfo ? result.updateInfo.version : null
    if (latestVer && latestVer !== app.getVersion()) {
      const next = { phase: 'available', version: latestVer }
      sendUpdaterStatus(next)
      return next
    }
    const upToDate = { phase: 'not-available', message: `目前已是最新版本（v${app.getVersion()}）。` }
    sendUpdaterStatus(upToDate)
    return upToDate
  } catch (err) {
    const fail = {
      phase: 'error',
      message: err && err.message ? err.message.split('\n')[0].slice(0, 120) : '檢查更新失敗',
    }
    sendUpdaterStatus(fail)
    return fail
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

  // 僅於正式打包環境啟動後自動檢查一次更新
  if (app.isPackaged) {
    setTimeout(() => {
      autoUpdater.checkForUpdates().catch(() => {})
    }, 2500)
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
