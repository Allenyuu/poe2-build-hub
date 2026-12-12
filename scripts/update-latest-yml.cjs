#!/usr/bin/env node
'use strict'

/**
 * 重新計算已簽章 Windows NSIS 安裝檔（.exe）的 Base64 SHA512 與檔案位元組大小，
 * 並同步更新 electron-builder 產出的 release/latest.yml，
 * 確保 electron-updater 在自動更新時雜湊校驗 100% 通過。
 *
 * 使用方式：
 *   node scripts/update-latest-yml.cjs
 *   node scripts/update-latest-yml.cjs <releaseDir> [exePath]
 */

const crypto = require('node:crypto')
const fs = require('node:fs')
const path = require('node:path')

function computeSha512Base64(filePath) {
  const hash = crypto.createHash('sha512')
  const data = fs.readFileSync(filePath)
  hash.update(data)
  return {
    sha512: hash.digest('base64'),
    size: data.length,
  }
}

function updateLatestYml(latestYmlPath, exeFileName, sha512, size) {
  if (!fs.existsSync(latestYmlPath)) {
    throw new Error(`找不到 latest.yml：${latestYmlPath}`)
  }

  const raw = fs.readFileSync(latestYmlPath, 'utf8')
  const lineEnding = raw.includes('\r\n') ? '\r\n' : '\n'
  const lines = raw.split(/\r?\n/)

  let inFilesSection = false
  let inTargetFileEntry = false
  let updatedEntrySha = false
  let updatedEntrySize = false
  let updatedTopSha = false

  const nextLines = lines.map((line) => {
    // 離開 files: 區塊（頂層非縮排鍵值）
    if (/^[A-Za-z0-9_-]+:/.test(line)) {
      inFilesSection = /^files:\s*$/.test(line)
      inTargetFileEntry = false

      if (/^sha512:\s*/.test(line)) {
        updatedTopSha = true
        return `sha512: ${sha512}`
      }
      return line
    }

    if (inFilesSection) {
      const urlMatch = line.match(/^\s*-\s*url:\s*(.+?)\s*$/)
      if (urlMatch) {
        const cleanUrl = urlMatch[1].replace(/^['"]|['"]$/g, '')
        inTargetFileEntry = cleanUrl === exeFileName || path.basename(cleanUrl) === exeFileName
        return line
      }

      if (inTargetFileEntry) {
        if (/^\s+sha512:\s*/.test(line)) {
          const indent = line.match(/^(\s+)/)[1]
          updatedEntrySha = true
          return `${indent}sha512: ${sha512}`
        }
        if (/^\s+size:\s*/.test(line)) {
          const indent = line.match(/^(\s+)/)[1]
          updatedEntrySize = true
          return `${indent}size: ${size}`
        }
      }
    }

    return line
  })

  if (!updatedTopSha && !updatedEntrySha) {
    throw new Error(`無法在 ${latestYmlPath} 找到對應 ${exeFileName} 的 sha512 欄位。`)
  }

  fs.writeFileSync(latestYmlPath, nextLines.join(lineEnding), 'utf8')
  return { updatedEntrySha, updatedEntrySize, updatedTopSha }
}

function main() {
  const releaseDir = path.resolve(process.argv[2] || path.join(process.cwd(), 'release'))
  const latestYmlPath = path.join(releaseDir, 'latest.yml')

  let exePath = process.argv[3] ? path.resolve(process.argv[3]) : null
  if (!exePath) {
    if (!fs.existsSync(releaseDir)) {
      throw new Error(`找不到輸出目錄：${releaseDir}`)
    }
    const candidates = fs
      .readdirSync(releaseDir)
      .filter((f) => f.toLowerCase().endsWith('.exe'))
      .map((f) => path.join(releaseDir, f))
    if (candidates.length === 0) {
      throw new Error(`在 ${releaseDir} 中找不到任何 .exe 安裝檔。`)
    }
    exePath = candidates[0]
  }

  if (!fs.existsSync(exePath)) {
    throw new Error(`找不到指定的 .exe 檔案：${exePath}`)
  }

  const exeFileName = path.basename(exePath)
  const { sha512, size } = computeSha512Base64(exePath)
  const result = updateLatestYml(latestYmlPath, exeFileName, sha512, size)

  console.log(`[update-latest-yml] 已更新 ${latestYmlPath}`)
  console.log(`  target : ${exeFileName}`)
  console.log(`  size   : ${size} bytes`)
  console.log(`  sha512 : ${sha512}`)
  console.log(`  fields : entrySha=${result.updatedEntrySha}, entrySize=${result.updatedEntrySize}, topSha=${result.updatedTopSha}`)
}

if (require.main === module) {
  try {
    main()
  } catch (err) {
    console.error(`[update-latest-yml] 錯誤：${err.message}`)
    process.exit(1)
  }
}

module.exports = { computeSha512Base64, updateLatestYml }
