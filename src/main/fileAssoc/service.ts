// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Associação das extensões com o aplicativo no sistema operacional (Preferências → "Associar com as seguintes
 * extensões"). Só comandos fixos por `execFile` (sem shell), com argumentos montados aqui a partir da lista
 * fechada de `@shared/fileAssociations`:
 * - Windows: `reg.exe import` de um .reg gerado numa pasta temporária nova; estado lido por `reg.exe query`.
 *   O Windows 10/11 não deixa um aplicativo virar o padrão sozinho (UserChoice tem hash): o aplicativo entra
 *   em "Abrir com" e o usuário escolhe em Configurações → Aplicativos padrão. Pacote da Microsoft Store
 *   (`process.windowsStore`): o registro do pacote é virtualizado e as associações viriam do manifesto, então
 *   nada é gravado (modo `store`).
 * - Linux: .desktop em ~/.local/share/applications, tipos próprios em ~/.local/share/mime/packages,
 *   `update-mime-database`, `xdg-mime default` e limpeza do ~/.config/mimeapps.list ao desmarcar.
 * Teste: `MEA_TEST_FILE_ASSOC_DIR` (só fora do pacote) grava o que seria aplicado nessa pasta, sem tocar no sistema.
 */
import { execFile } from 'node:child_process'
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import { isAbsolute, join } from 'node:path'
import { app, shell } from 'electron'
import log from 'electron-log/main'
import {
  ASSOC_EXTENSIONS,
  LINUX_DESKTOP_ID,
  LINUX_MIME_PACKAGE,
  buildDesktopFile,
  buildMimePackage,
  buildRegFile,
  isAssocExtension,
  mimeTypesFor,
  parseSupportedTypes,
  stripMimeapps,
  winExeName,
  type AssocMode,
  type FileAssocStatus
} from '@shared/fileAssociations'
import { tm } from '../i18n'

const APP_NAME = 'Meu Editor de Arquivos'
const TEST_DIR_ENV = 'MEA_TEST_FILE_ASSOC_DIR'

/** Pasta do modo de teste (só fora do pacote e com caminho absoluto); null fora dele. */
export function testDir(isPackaged = app.isPackaged, env: NodeJS.ProcessEnv = process.env): string | null {
  const dir = env[TEST_DIR_ENV]
  return !isPackaged && dir && isAbsolute(dir) ? dir : null
}

function mode(): AssocMode {
  if (process.platform === 'win32') return process.windowsStore ? 'store' : 'registry'
  if (process.platform === 'linux') return 'xdg'
  return 'unsupported'
}

/** Executável que o sistema chama: o portátil e o AppImage informam o arquivo real; em desenvolvimento, o Electron + a pasta. */
function target(): { exe: string; args: string[]; name: string } {
  const exe = process.env['PORTABLE_EXECUTABLE_FILE'] || process.env['APPIMAGE'] || process.execPath
  return { exe, args: app.isPackaged ? [] : [app.getAppPath()], name: APP_NAME }
}

function run(file: string, args: string[], timeout = 20_000): Promise<string> {
  return new Promise((resolve, reject) => {
    execFile(file, args, { shell: false, windowsHide: true, timeout, maxBuffer: 1024 * 1024 }, (err, stdout) => (err ? reject(err) : resolve(String(stdout))))
  })
}

const regExe = (): string => join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32', 'reg.exe')

/* --------------------------------------------------------------- estado */

const linuxStateFile = (): string => join(app.getPath('userData'), 'file-associations.json')

async function readSaved(file: string): Promise<string[]> {
  try {
    const raw = JSON.parse(await readFile(file, 'utf8')) as unknown
    return Array.isArray(raw) ? ASSOC_EXTENSIONS.filter((ext) => raw.includes(ext)) : []
  } catch {
    return []
  }
}

export async function status(): Promise<FileAssocStatus> {
  const m = mode()
  const test = testDir()
  if (test) return { mode: m, associated: await readSaved(join(test, 'state.json')) }
  if (m === 'registry') {
    const key = `HKCU\\Software\\Classes\\Applications\\${winExeName(target().exe)}\\SupportedTypes`
    try {
      return { mode: m, associated: parseSupportedTypes(await run(regExe(), ['query', key])) }
    } catch {
      return { mode: m, associated: [] } // chave inexistente: nada associado
    }
  }
  if (m === 'xdg') return { mode: m, associated: await readSaved(linuxStateFile()) }
  return { mode: m, associated: [] }
}

/* --------------------------------------------------------------- aplicar */

async function applyWindows(selected: string[], test: string | null): Promise<void> {
  // O reg.exe lê .reg em UTF-16 LE com BOM (aceita qualquer caractere do caminho).
  const content = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(buildRegFile(target(), selected), 'utf16le')])
  if (test) return void (await writeFile(join(test, 'associations.reg'), content))
  const dir = await mkdtemp(join(tmpdir(), 'mea-assoc-'))
  try {
    const file = join(dir, 'associations.reg')
    await writeFile(file, content)
    await run(regExe(), ['import', file])
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
  // Avisa o Explorer (equivalente ao SHChangeNotify(SHCNE_ASSOCCHANGED), sem módulo nativo); falha é ignorada.
  await run(join(process.env['SystemRoot'] ?? 'C:\\Windows', 'System32', 'ie4uinit.exe'), ['-show']).catch(() => undefined)
}

async function applyLinux(selected: string[], previous: string[], test: string | null): Promise<void> {
  const home = test ?? homedir()
  const appsDir = join(home, '.local', 'share', 'applications')
  const mimeDir = join(home, '.local', 'share', 'mime')
  const packageFile = join(mimeDir, 'packages', LINUX_MIME_PACKAGE)
  const desktopFile = join(appsDir, LINUX_DESKTOP_ID)
  const mimeappsFile = join(home, '.config', 'mimeapps.list')

  const pkg = buildMimePackage(selected)
  if (pkg) {
    await mkdir(join(mimeDir, 'packages'), { recursive: true })
    await writeFile(packageFile, pkg, { mode: 0o644 })
  } else await rm(packageFile, { force: true })

  if (selected.length) {
    await mkdir(appsDir, { recursive: true })
    await writeFile(desktopFile, buildDesktopFile(target(), selected), { mode: 0o644 })
  } else await rm(desktopFile, { force: true })

  // Tipos que deixaram de ser do aplicativo: sai do mimeapps.list (o xdg-mime não tem "remover").
  const keep = new Set(mimeTypesFor(selected))
  const removed = mimeTypesFor(previous).filter((m) => !keep.has(m))
  if (removed.length) {
    try {
      const text = await readFile(mimeappsFile, 'utf8')
      const next = stripMimeapps(text, LINUX_DESKTOP_ID, removed)
      if (next !== text) await writeFile(mimeappsFile, next)
    } catch {
      /* sem mimeapps.list: nada a limpar */
    }
  }
  if (test) return

  await run('update-mime-database', [mimeDir]).catch((err: unknown) => log.warn(`update-mime-database: ${String(err)}`))
  await run('update-desktop-database', [appsDir]).catch(() => undefined)
  const mimes = mimeTypesFor(selected)
  if (mimes.length) await run('xdg-mime', ['default', LINUX_DESKTOP_ID, ...mimes])
}

export async function apply(selected: string[]): Promise<FileAssocStatus> {
  const list = ASSOC_EXTENSIONS.filter((ext) => selected.includes(ext) && isAssocExtension(ext))
  const m = mode()
  if (m === 'store') throw new Error(tm('fileAssoc.err.store'))
  if (m === 'unsupported') throw new Error(tm('fileAssoc.err.unsupported'))
  const test = testDir()
  const stateFile = test ? join(test, 'state.json') : linuxStateFile()
  try {
    if (test) await mkdir(test, { recursive: true })
    if (m === 'registry') await applyWindows(list, test)
    else await applyLinux(list, await readSaved(stateFile), test)
    if (test || m === 'xdg') await writeFile(stateFile, JSON.stringify(list))
  } catch (err) {
    log.warn(`Associação de extensões não aplicada: ${String(err)}`)
    throw new Error(tm('fileAssoc.err.failed'))
  }
  log.info(`Associação de extensões: ${list.length} extensões associadas`)
  return status()
}

/** Windows: Configurações → Aplicativos padrão (endereço fixo do próprio sistema). */
export async function openDefaultApps(): Promise<void> {
  if (process.platform !== 'win32' || testDir()) return
  await shell.openExternal('ms-settings:defaultapps')
}
