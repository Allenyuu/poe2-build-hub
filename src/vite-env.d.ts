/// <reference types="vite/client" />

export interface UserDataStore {
  version: number
  migratedLegacy?: boolean
  global: Record<string, unknown>
  builds: Record<string, Record<string, unknown>>
}

export type UpdatePhase =
  | 'idle'
  | 'checking'
  | 'available'
  | 'not-available'
  | 'downloading'
  | 'downloaded'
  | 'error'
  | 'dev-disabled'

export interface UpdateStatus {
  phase: UpdatePhase
  version?: string
  percent?: number
  message?: string
}

export interface DesktopWindowState {
  alwaysOnTop: boolean
  opacity: number
  isMaximized: boolean
}

export interface Poe2DesktopBridge {
  isElectron: true
  appVersion: string
  isPackaged: boolean
  getWindowState: () => Promise<DesktopWindowState>
  setAlwaysOnTop: (flag: boolean) => Promise<boolean>
  setOpacity: (opacity: number) => Promise<number>
  minimizeWindow: () => Promise<void>
  toggleMaximizeWindow: () => Promise<boolean>
  closeWindow: () => Promise<void>
  readUserData: () => Promise<UserDataStore | null>
  writeUserData: (data: UserDataStore) => Promise<boolean>
  openDataFolder: () => Promise<boolean>
  saveCustomImage: (buildId: string, dataUrl: string) => Promise<string | null>
  loadCustomImage: (filePath: string) => Promise<string | null>
  openExternal: (url: string) => Promise<boolean>
  checkForUpdates: () => Promise<UpdateStatus>
  quitAndInstall: () => Promise<void>
  onUpdateStatus: (cb: (status: UpdateStatus) => void) => () => void
  onMaximizeChange: (cb: (maximized: boolean) => void) => () => void
}

declare global {
  const __APP_VERSION__: string
  interface Window {
    poe2Desktop?: Poe2DesktopBridge
  }
}

export {}
