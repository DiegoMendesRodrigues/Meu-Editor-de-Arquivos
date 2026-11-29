// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Preferências do usuário em `userData/preferences.json` (conferidas com Zod ao ler e ao gravar).
 * O Main usa duas delas: a pasta inicial dos diálogos de abrir/salvar e o limite de arquivos recentes.
 * Também lista as fontes instaladas (Configurações de estilos), sem dar ao Renderer acesso ao sistema.
 */
import { execFile } from 'node:child_process'
import { readFile, stat, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { app, BrowserWindow, dialog } from 'electron'
import log from 'electron-log/main'
import { z } from 'zod'
import { IpcChannels } from '@shared/ipc'
import { DEFAULT_PREFS, fontFamilySchema, prefsSchema, type Prefs } from '@shared/prefs'
import { tm } from '../i18n'
import { setRecentLimit } from './recent'
import { handle } from './secure'

let prefs: Prefs = DEFAULT_PREFS
/** Última pasta usada num diálogo (modo "Lembrar o último diretório"). */
let lastDir = ''

const storePath = (): string => join(app.getPath('userData'), 'preferences.json')
const fileSchema = z.object({ prefs: z.unknown().optional(), lastDir: z.string().max(4096).optional() })

export async function loadPrefs(): Promise<void> {
  try {
    const raw = fileSchema.parse(JSON.parse(await readFile(storePath(), 'utf8')))
    const parsed = prefsSchema.safeParse(raw.prefs ?? {})
    prefs = parsed.success ? parsed.data : DEFAULT_PREFS
    lastDir = raw.lastDir ?? ''
  } catch {
    prefs = DEFAULT_PREFS
  }
  setRecentLimit(prefs.recentMax)
}

async function persist(): Promise<void> {
  try {
    await writeFile(storePath(), JSON.stringify({ prefs, lastDir }, null, 2), 'utf8')
  } catch (err) {
    log.warn(`Não foi possível gravar as preferências: ${String(err)}`)
  }
}

const isDir = (p: string): Promise<boolean> => stat(p).then((s) => s.isDirectory(), () => false)

/**
 * Pasta inicial de um diálogo de abrir ou salvar, conforme Preferências → Diretório padrão.
 * `documentPath` é o arquivo do documento ativo (modo "De acordo com o documento").
 */
export async function dialogStartDir(documentPath?: string): Promise<string | undefined> {
  const candidate =
    prefs.dialogDir === 'custom' ? prefs.customDir : prefs.dialogDir === 'remember' ? lastDir : documentPath ? dirname(documentPath) : ''
  return candidate && (await isDir(candidate)) ? candidate : undefined
}

/** Guarda a pasta do arquivo escolhido num diálogo (para "Lembrar o último diretório"). */
export function rememberDialogDir(filePath: string): void {
  const dir = dirname(filePath)
  if (dir === lastDir) return
  lastDir = dir
  void persist()
}

const run = (file: string, args: string[]): Promise<string> =>
  new Promise((resolve) => {
    execFile(file, args, { timeout: 8000, maxBuffer: 8 * 1024 * 1024, windowsHide: true }, (err, stdout) => resolve(err ? '' : stdout))
  })

/** Estilos que aparecem depois do nome da família no registro do Windows ("Arial Bold Italic"). */
const STYLE_WORDS = /\s+(Thin|Hairline|ExtraLight|Extra Light|UltraLight|Light|SemiLight|Semilight|Regular|Book|Normal|Medium|SemiBold|Semibold|Demibold|DemiBold|Bold|ExtraBold|Extra Bold|UltraBold|Black|Heavy|ExtraBlack|Italic|Oblique|Condensed|SemiCondensed|Narrow|Variable|Display|Text)\b.*$/i

let fontsCache: string[] | null = null

/** Famílias de fontes instaladas (Windows: registro; Linux: fc-list). */
export async function listFonts(): Promise<string[]> {
  if (fontsCache) return fontsCache
  const families = new Set<string>()
  const add = (name: string): void => {
    const parsed = fontFamilySchema.safeParse(name.trim())
    if (parsed.success) families.add(parsed.data)
  }
  if (process.platform === 'win32') {
    const key = 'SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Fonts'
    const out = (await run('reg', ['query', `HKLM\\${key}`])) + (await run('reg', ['query', `HKCU\\${key}`]))
    for (const line of out.split(/\r?\n/)) {
      const m = /^\s{2,}(.+?)\s+REG_SZ\s+/.exec(line)
      if (!m) continue
      // "Cambria & Cambria Math (TrueType)" → Cambria, Cambria Math.
      for (const part of m[1]!.replace(/\s*\((TrueType|OpenType|All res)\)\s*$/i, '').split(/\s*&\s*/)) add(part.replace(STYLE_WORDS, ''))
    }
  } else {
    const out = await run('fc-list', [':', 'family'])
    for (const line of out.split('\n')) if (line.trim()) add(line.split(',')[0]!.replace(/\\/g, ''))
  }
  fontsCache = [...families].sort((a, b) => a.localeCompare(b))
  return fontsCache
}

export function registerPrefsHandlers(): void {
  handle(IpcChannels.prefsGet, (): Prefs => prefs)
  handle(IpcChannels.prefsSet, async (_e, raw: unknown): Promise<Prefs> => {
    prefs = prefsSchema.parse(raw)
    setRecentLimit(prefs.recentMax)
    await persist()
    return prefs
  })
  handle(IpcChannels.prefsPickDir, async (e): Promise<string | null> => {
    const win = BrowserWindow.fromWebContents(e.sender)
    const options: Electron.OpenDialogOptions = { title: tm('prefs.dir.pick'), properties: ['openDirectory'], defaultPath: prefs.customDir || undefined }
    const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options)
    return result.canceled || result.filePaths.length === 0 ? null : result.filePaths[0]!
  })
  handle(IpcChannels.listFonts, () => listFonts())
}
