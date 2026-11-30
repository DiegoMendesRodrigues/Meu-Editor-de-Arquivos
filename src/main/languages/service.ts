// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Pacotes de idioma (docs/pacotes-de-idioma.md): lista do site, download, validação, instalação em
 * userData/languages/<código>/ e carga na abertura. Toda a rede fica aqui, só para a pasta languages/ do site,
 * por HTTPS, sem redirecionamentos, com tempo limite e limite de tamanho; o ZIP é conferido pelo SHA-256 do
 * index.json e cada arquivo pelo do manifest.json, de novo a cada abertura.
 */
import { createHash, randomBytes } from 'node:crypto'
import { lstat, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { app } from 'electron'
import log from 'electron-log/main'
import { ptBR } from '@shared/i18n/pt-BR'
import { registerPack, unregisterPack, type MessageKey } from '@shared/i18n'
import { SITE_URL } from '@shared/support'
import {
  LANGUAGE_FILES_PATH,
  LANGUAGE_INDEX_PATH,
  PACK_CODE,
  PACK_LIMITS,
  cleanMessages,
  compareVersions,
  indexSchema,
  isAllowedPackFile,
  manifestSchema,
  packFileLimit,
  type AvailablePack,
  type LanguagePackErrorCode,
  type LoadedPack,
  type PackIndexEntry,
  type PackManifest
} from '@shared/languagePack'
import { renameWithRetry } from '../fsRetry'
import { tm } from '../i18n'
import { readZip, ZipError } from './zip'

export const TEST_URL_ENV = 'MEA_TEST_LANGUAGES_URL'
const LOOPBACK = new Set(['127.0.0.1', 'localhost', '[::1]'])

export class LanguagePackError extends Error {
  constructor(readonly code: LanguagePackErrorCode) {
    super(tm(`languages.error.${code}` as MessageKey))
  }
}

/** Origem do site; em desenvolvimento, MEA_TEST_LANGUAGES_URL (só loopback) troca pelo servidor de teste. */
export function siteOrigin(isPackaged = app.isPackaged, env: NodeJS.ProcessEnv = process.env): string {
  const override = env[TEST_URL_ENV]
  if (!isPackaged && override) {
    try {
      const url = new URL(override)
      if (LOOPBACK.has(url.hostname) && (url.protocol === 'http:' || url.protocol === 'https:')) return url.origin
    } catch {
      /* inválido: usa o site */
    }
  }
  return SITE_URL
}

export const packsDir = (): string => join(app.getPath('userData'), 'languages')
const packDir = (code: string): string => {
  if (!PACK_CODE.test(code)) throw new LanguagePackError('notFound')
  return join(packsDir(), code)
}

const sha256 = (data: Buffer): string => createHash('sha256').update(data).digest('hex')

export interface ValidPack {
  manifest: PackManifest
  messages: Record<string, string>
  coverage: number
}

/**
 * Confere um pacote completo (do ZIP ou da pasta instalada): manifest válido, hash de todos os arquivos,
 * nenhum arquivo fora do manifest, versão do app e textos limpos.
 */
export function validatePack(files: Map<string, Buffer>, appVersion: string): ValidPack {
  const rawManifest = files.get('manifest.json')
  if (!rawManifest) throw new LanguagePackError('badManifest')
  let manifest: PackManifest
  try {
    manifest = manifestSchema.parse(JSON.parse(rawManifest.toString('utf8')))
  } catch {
    throw new LanguagePackError('badManifest')
  }
  if (!('messages.json' in manifest.files)) throw new LanguagePackError('badManifest')
  for (const [name, data] of files) {
    if (name === 'manifest.json') continue
    if (manifest.files[name] !== sha256(data)) throw new LanguagePackError('checksum')
  }
  for (const name of Object.keys(manifest.files)) if (!files.has(name)) throw new LanguagePackError('checksum')
  if (compareVersions(manifest.appVersion, appVersion) > 0) throw new LanguagePackError('needsNewerApp')
  let raw: unknown
  try {
    raw = JSON.parse(files.get('messages.json')!.toString('utf8'))
  } catch {
    throw new LanguagePackError('badMessages')
  }
  const clean = cleanMessages(raw, ptBR)
  if (Object.keys(clean.messages).length === 0) throw new LanguagePackError('badMessages')
  if (clean.rejected.length) log.warn(`Pacote ${manifest.code}: ${clean.rejected.length} texto(s) descartado(s)`)
  return { manifest, messages: clean.messages, coverage: clean.coverage }
}

function toLoaded(pack: ValidPack): LoadedPack {
  const { manifest } = pack
  return {
    code: manifest.code,
    name: manifest.name,
    englishName: manifest.englishName,
    version: manifest.version,
    baseLocale: manifest.baseLocale,
    ...(manifest.monaco ? { monaco: manifest.monaco } : {}),
    coverage: pack.coverage,
    hasManual: 'manual/index.html' in manifest.files,
    messages: pack.messages
  }
}

/** Lê os arquivos do manifest de uma pasta instalada (só arquivos regulares, com os mesmos limites do ZIP). */
async function readInstalled(dir: string): Promise<Map<string, Buffer>> {
  const files = new Map<string, Buffer>()
  const read = async (name: string): Promise<void> => {
    const path = join(dir, ...name.split('/'))
    const info = await lstat(path)
    if (!info.isFile() || info.size > packFileLimit(name)) throw new LanguagePackError('checksum')
    files.set(name, await readFile(path))
  }
  await read('manifest.json')
  let names: string[]
  try {
    names = Object.keys((JSON.parse(files.get('manifest.json')!.toString('utf8')) as { files?: object }).files ?? {})
  } catch {
    throw new LanguagePackError('badManifest')
  }
  if (names.length > PACK_LIMITS.entries || !names.every(isAllowedPackFile)) throw new LanguagePackError('badManifest')
  for (const name of names) await read(name)
  return files
}

/** Pacotes instalados e válidos (registrados também nos textos do Main: diálogos nativos e erros). */
const loaded = new Map<string, LoadedPack>()

export async function loadInstalledPacks(): Promise<LoadedPack[]> {
  let entries: string[] = []
  try {
    entries = await readdir(packsDir())
  } catch {
    return []
  }
  for (const name of entries) {
    if (name.startsWith('.tmp-')) {
      // Instalação interrompida.
      await rm(join(packsDir(), name), { recursive: true, force: true }).catch(() => undefined)
      continue
    }
    if (!PACK_CODE.test(name) || loaded.has(name)) continue
    try {
      const pack = validatePack(await readInstalled(join(packsDir(), name)), app.getVersion())
      if (pack.manifest.code !== name) throw new LanguagePackError('badManifest')
      remember(toLoaded(pack))
    } catch (err) {
      log.warn(`Pacote de idioma "${name}" ignorado: ${(err as Error).message}`)
    }
  }
  return [...loaded.values()]
}

function remember(pack: LoadedPack): void {
  loaded.set(pack.code, pack)
  registerPack({ code: pack.code, name: pack.name, englishName: pack.englishName, baseLocale: pack.baseLocale, ...(pack.monaco ? { monaco: pack.monaco } : {}) }, pack.messages)
}

export const installedPacks = (): LoadedPack[] => [...loaded.values()]

/** Pasta do manual de um pacote instalado (para Ajuda → Manual do usuário), ou null. */
export function packManualDir(code: string): string | null {
  const pack = loaded.get(code)
  return pack?.hasManual ? join(packsDir(), code, 'manual') : null
}

/** GET com limite de bytes (para no meio se passar), sem redirecionamentos. */
async function fetchLimited(url: string, limit: number, timeoutMs: number): Promise<Buffer> {
  let response: Response
  try {
    response = await fetch(url, { redirect: 'error', signal: AbortSignal.timeout(timeoutMs), headers: { 'User-Agent': `MeuEditorDeArquivos/${app.getVersion()}` } })
  } catch {
    throw new LanguagePackError('offline')
  }
  if (response.status === 404) throw new LanguagePackError('notFound')
  if (!response.ok || !response.body) throw new LanguagePackError('offline')
  const declared = Number(response.headers.get('content-length') ?? '0')
  if (declared > limit) throw new LanguagePackError('tooLarge')
  const chunks: Buffer[] = []
  let size = 0
  try {
    for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
      size += chunk.byteLength
      if (size > limit) throw new LanguagePackError('tooLarge')
      chunks.push(Buffer.from(chunk))
    }
  } catch (err) {
    if (err instanceof LanguagePackError) throw err
    throw new LanguagePackError('offline')
  }
  return Buffer.concat(chunks)
}

async function fetchIndex(): Promise<PackIndexEntry[]> {
  const body = await fetchLimited(new URL(LANGUAGE_INDEX_PATH, siteOrigin()).href, PACK_LIMITS.indexBytes, 15_000)
  try {
    const index = indexSchema.parse(JSON.parse(body.toString('utf8')))
    // Um código só uma vez (a maior versão).
    const best = new Map<string, PackIndexEntry>()
    for (const entry of index.packs) {
      const prev = best.get(entry.code)
      if (!prev || compareVersions(entry.version, prev.version) > 0) best.set(entry.code, entry)
    }
    return [...best.values()]
  } catch {
    throw new LanguagePackError('badIndex')
  }
}

export async function availablePacks(): Promise<AvailablePack[]> {
  const version = app.getVersion()
  return (await fetchIndex())
    .map((entry) => ({ ...entry, installedVersion: loaded.get(entry.code)?.version ?? null, needsNewerApp: compareVersions(entry.appVersion, version) > 0 }))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/** Grava os arquivos numa pasta temporária ao lado e troca pela definitiva. */
async function writePack(code: string, files: Map<string, Buffer>): Promise<void> {
  await mkdir(packsDir(), { recursive: true })
  const tmp = join(packsDir(), `.tmp-${randomBytes(6).toString('hex')}`)
  try {
    for (const [name, data] of files) {
      const path = join(tmp, ...name.split('/'))
      await mkdir(dirname(path), { recursive: true })
      await writeFile(path, data, { flag: 'wx' })
    }
    const final = packDir(code)
    await rm(final, { recursive: true, force: true })
    await renameWithRetry(tmp, final)
  } catch (err) {
    await rm(tmp, { recursive: true, force: true }).catch(() => undefined)
    if (err instanceof LanguagePackError) throw err
    log.error('Falha ao gravar o pacote de idioma', err)
    throw new LanguagePackError('io')
  }
}

const installing = new Set<string>()

export async function installPack(code: string): Promise<LoadedPack> {
  if (!PACK_CODE.test(code)) throw new LanguagePackError('notFound')
  if (installing.has(code)) throw new LanguagePackError('io')
  installing.add(code)
  try {
    const entry = (await fetchIndex()).find((e) => e.code === code)
    if (!entry) throw new LanguagePackError('notFound')
    if (compareVersions(entry.appVersion, app.getVersion()) > 0) throw new LanguagePackError('needsNewerApp')
    const zip = await fetchLimited(new URL(LANGUAGE_FILES_PATH + entry.file, siteOrigin()).href, entry.size, 120_000)
    if (zip.length !== entry.size || sha256(zip) !== entry.sha256) throw new LanguagePackError('checksum')
    let files: Map<string, Buffer>
    try {
      files = readZip(zip, { entries: PACK_LIMITS.entries, totalBytes: PACK_LIMITS.totalBytes, allowed: isAllowedPackFile, fileLimit: packFileLimit })
    } catch (err) {
      if (err instanceof ZipError) {
        log.warn(`ZIP do pacote ${code} recusado: ${err.message}`)
        throw new LanguagePackError('badZip')
      }
      throw err
    }
    const pack = validatePack(files, app.getVersion())
    if (pack.manifest.code !== entry.code || pack.manifest.version !== entry.version) throw new LanguagePackError('badManifest')
    await writePack(code, files)
    const result = toLoaded(pack)
    remember(result)
    log.info(`Pacote de idioma ${code} ${entry.version} instalado`)
    return result
  } finally {
    installing.delete(code)
  }
}

export async function uninstallPack(code: string): Promise<void> {
  const dir = packDir(code)
  try {
    await rm(dir, { recursive: true, force: true })
  } catch (err) {
    log.error('Falha ao remover o pacote de idioma', err)
    throw new LanguagePackError('io')
  }
  loaded.delete(code)
  unregisterPack(code)
  log.info(`Pacote de idioma ${code} removido`)
}
