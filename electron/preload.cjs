const { contextBridge, ipcRenderer } = require('electron')

function readArg(prefix, fallback) {
  const found = process.argv.find((a) => a.startsWith(prefix))
  return found ? found.slice(prefix.length) : fallback
}

const appVersion = readArg('--poe2-app-version=', '0.1.4')
const isPackaged = readArg('--poe2-is-packaged=', '0') === '1'

contextBridge.exposeInMainWorld('poe2Desktop', {
  isElectron: true,
  appVersion,
  isPackaged,
  getWindowState: () => ipcRenderer.invoke('window:get-state'),
  setLayoutMode: (mode) => ipcRenderer.invoke('window:set-layout-mode', mode === 'overlay' ? 'overlay' : 'desktop'),
  setTheme: (theme) => ipcRenderer.invoke('window:set-theme', theme === 'light' ? 'light' : 'dark'),
  setAlwaysOnTop: (flag) => ipcRenderer.invoke('window:set-always-on-top', Boolean(flag)),
  setOpacity: (opacity) => ipcRenderer.invoke('window:set-opacity', Number(opacity)),
  minimizeWindow: () => ipcRenderer.invoke('window:minimize'),
  toggleMaximizeWindow: () => ipcRenderer.invoke('window:toggle-maximize'),
  closeWindow: () => ipcRenderer.invoke('window:close'),
  readUserData: () => ipcRenderer.invoke('data:read'),
  writeUserData: (data) => ipcRenderer.invoke('data:write', data),
  openDataFolder: () => ipcRenderer.invoke('data:open-folder'),
  saveCustomImage: (buildId, dataUrl) => ipcRenderer.invoke('data:save-custom-image', String(buildId), String(dataUrl)),
  loadCustomImage: (ref) => ipcRenderer.invoke('data:load-custom-image', String(ref)),
  openExternal: (url) => ipcRenderer.invoke('desktop:open-external', String(url)),
  checkForUpdates: () => ipcRenderer.invoke('updater:check'),
  downloadUpdate: () => ipcRenderer.invoke('updater:download'),
  quitAndInstall: () => ipcRenderer.invoke('updater:quit-and-install'),
  onUpdateStatus: (cb) => {
    const listener = (_event, payload) => cb(payload)
    ipcRenderer.on('updater:status', listener)
    return () => ipcRenderer.removeListener('updater:status', listener)
  },
  onMaximizeChange: (cb) => {
    const listener = (_event, maximized) => cb(Boolean(maximized))
    ipcRenderer.on('window:maximize-change', listener)
    return () => ipcRenderer.removeListener('window:maximize-change', listener)
  },
  onLayoutChange: (cb) => {
    const listener = (_event, mode) => cb(mode === 'overlay' ? 'overlay' : 'desktop')
    ipcRenderer.on('window:layout-change', listener)
    return () => ipcRenderer.removeListener('window:layout-change', listener)
  },
})
