import { builtInBuilds, validateCustomBuild } from '../data/builds'
import { uid } from './browser'
import type { BuildGuide } from '../types/build'

const PREFIX_COMPRESSED = 'POE2BH:v1z:'
const PREFIX_RAW = 'POE2BH:v1r:'
const BUILT_IN_IDS = new Set(builtInBuilds.map((b) => b.id))

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize)
    binary += String.fromCharCode(...slice)
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/')
  const padLen = (4 - (normalized.length % 4)) % 4
  const padded = normalized + '='.repeat(padLen)
  const binary = atob(padded)
  const out = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    out[i] = binary.charCodeAt(i)
  }
  return out
}

async function compressDeflateRaw(bytes: Uint8Array): Promise<Uint8Array | null> {
  if (typeof CompressionStream === 'undefined') return null
  try {
    const copy = new Uint8Array(bytes.byteLength)
    copy.set(bytes)
    const stream = new Blob([copy]).stream().pipeThrough(new CompressionStream('deflate-raw'))
    const buf = await new Response(stream).arrayBuffer()
    return new Uint8Array(buf)
  } catch {
    return null
  }
}

async function decompressDeflateRaw(bytes: Uint8Array): Promise<Uint8Array> {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('此環境不支援解壓縮分享碼，請改用 JSON 檔案匯入。')
  }
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  const stream = new Blob([copy]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
  const buf = await new Response(stream).arrayBuffer()
  return new Uint8Array(buf)
}

/**
 * 將任意流派編碼為單行分享碼（POE2BH:v1z:... 或 POE2BH:v1r:...）。
 */
export async function encodeBuildShareCode(build: BuildGuide): Promise<string> {
  const json = JSON.stringify(build)
  const utf8 = new TextEncoder().encode(json)
  const compressed = await compressDeflateRaw(utf8)
  if (compressed && compressed.length < utf8.length) {
    return `${PREFIX_COMPRESSED}${bytesToBase64Url(compressed)}`
  }
  return `${PREFIX_RAW}${bytesToBase64Url(utf8)}`
}

export type DecodeShareCodeResult =
  | { ok: true; build: BuildGuide }
  | { ok: false; error: string }

/**
 * 解析單行流派分享碼（POE2BH:...），驗證結構並自動配發獨立自訂 ID（避免與內建或現有流派衝突）。
 */
export async function decodeBuildShareCode(
  rawInput: string,
  existingIds: Iterable<string> = [],
): Promise<DecodeShareCodeResult> {
  const cleaned = rawInput.replace(/\s+/g, '')
  if (!cleaned) {
    return { ok: false, error: '請先貼上 POE2BH:... 分享碼。' }
  }

  let isCompressed = false
  let payload = ''
  if (cleaned.startsWith(PREFIX_COMPRESSED)) {
    isCompressed = true
    payload = cleaned.slice(PREFIX_COMPRESSED.length)
  } else if (cleaned.startsWith(PREFIX_RAW)) {
    isCompressed = false
    payload = cleaned.slice(PREFIX_RAW.length)
  } else {
    return { ok: false, error: '分享碼格式不正確，須以 POE2BH: 開頭。' }
  }

  if (!payload) {
    return { ok: false, error: '分享碼內容為空，請確認是否完整複製。' }
  }

  try {
    const decodedBytes = base64UrlToBytes(payload)
    const jsonBytes = isCompressed ? await decompressDeflateRaw(decodedBytes) : decodedBytes
    const jsonText = new TextDecoder().decode(jsonBytes)
    const parsed: unknown = JSON.parse(jsonText)
    const validated = validateCustomBuild(parsed)
    if (!validated.ok) {
      return { ok: false, error: `分享碼流派資料不完整：${validated.error}` }
    }

    const usedIds = new Set<string>([...BUILT_IN_IDS, ...existingIds])
    const baseBuild = validated.build
    const needsFreshId = usedIds.has(baseBuild.id)
    const nextId = needsFreshId ? `share-${uid()}` : baseBuild.id
    const nextTitle = needsFreshId && !baseBuild.title.includes('（分享匯入）')
      ? `${baseBuild.title}（分享匯入）`
      : baseBuild.title
    const nextShort = needsFreshId
      ? `${baseBuild.shortTitle.slice(0, 12)}·匯入`
      : baseBuild.shortTitle

    return {
      ok: true,
      build: {
        ...baseBuild,
        id: nextId,
        title: nextTitle,
        shortTitle: nextShort,
        isCustom: true,
        isDemo: false,
      },
    }
  } catch (err) {
    const message = err instanceof Error && err.message ? err.message : ''
    if (message.includes('解壓縮')) {
      return { ok: false, error: message }
    }
    return { ok: false, error: '分享碼解析失敗，請確認字元沒有被截斷或混入多餘文字。' }
  }
}
