const { spawn } = require('node:child_process')
const http = require('node:http')
const path = require('node:path')

const PORT = Number(process.env.PORT || 5173)
const DEV_URL = `http://127.0.0.1:${PORT}`
const ROOT = path.resolve(__dirname, '..')
const IS_WIN = process.platform === 'win32'

function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now()
  return new Promise((resolve, reject) => {
    const attempt = () => {
      const req = http.get(url, (res) => {
        res.resume()
        resolve()
      })
      req.on('error', () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Timed out waiting for ${url}`))
          return
        }
        setTimeout(attempt, 350)
      })
    }
    attempt()
  })
}

async function main() {
  const viteBin = path.join(ROOT, 'node_modules', '.bin', IS_WIN ? 'vite.cmd' : 'vite')
  const electronBin = path.join(ROOT, 'node_modules', '.bin', IS_WIN ? 'electron.cmd' : 'electron')

  console.log(`[electron:dev] Starting Vite dev server at ${DEV_URL} ...`)
  const vite = spawn(viteBin, ['--host', '127.0.0.1', '--port', String(PORT), '--strictPort'], {
    cwd: ROOT,
    stdio: 'inherit',
    shell: IS_WIN,
  })

  vite.on('exit', (code) => {
    if (code && code !== 0) process.exit(code)
  })

  try {
    await waitForServer(DEV_URL)
  } catch (err) {
    console.error(err.message)
    vite.kill()
    process.exit(1)
  }

  console.log('[electron:dev] Launching Electron desktop window ...')
  const electron = spawn(electronBin, ['.'], {
    cwd: ROOT,
    stdio: 'inherit',
    shell: IS_WIN,
    env: { ...process.env, VITE_DEV_SERVER_URL: DEV_URL },
  })

  electron.on('close', (code) => {
    vite.kill()
    process.exit(code ?? 0)
  })
}

main()
