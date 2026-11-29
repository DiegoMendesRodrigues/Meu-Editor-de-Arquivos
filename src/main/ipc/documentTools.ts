// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * IPC das ferramentas de documento que precisam do Main:
 * - bytes de arquivo para o editor hexadecimal (só caminhos autorizados; leitura e gravação em blocos limitados;
 *   a gravação nunca muda o tamanho do arquivo e confere tamanho e data antes, com confirmação nativa se o
 *   arquivo mudou por fora);
 * - exportação (HTML, RTF, PDF e texto) para o caminho escolhido no diálogo nativo; o PDF sai de uma janela
 *   oculta e isolada, sem Node, JavaScript nem rede;
 * - análise da pasta aberta (índice de símbolos e problemas) numa thread com tempo limite.
 */
import { access, constants, open, stat, writeFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { BrowserWindow, dialog, type IpcMainInvokeEvent } from 'electron'
import log from 'electron-log/main'
import { z } from 'zod'
import { FORMAT_MAX_CHARS, IpcChannels } from '@shared/ipc'
import type { ToolProblem } from '@shared/documentTools/types'
import {
  BINARY_MAX_CHUNK,
  BINARY_MAX_FILE,
  EXPORT_MAX_CHARS,
  type BinaryFileInfo,
  type BinaryReadResult,
  type BinaryWriteResult,
  type ExportFileResult,
  type ProjectLintResult,
  type ProjectSymbolsResult
} from '@shared/documentTools/api'
import { assertAuthorized, isAuthorizedRoot } from './access'
import { dialogStartDir, rememberDialogDir } from './prefs'
import { withIsolatedPage } from './print'
import { tm } from '../i18n'
import { handle } from './secure'
import createProjectWorker from '../documentTools/projectWorker?nodeWorker'
import type { ProjectWork } from '../documentTools/projectWorker'

const pathSchema = z.string().min(1).max(4096)
const offsetSchema = z.number().int().min(0).max(BINARY_MAX_FILE)
const readSchema = z.object({ path: pathSchema, offset: offsetSchema, length: z.number().int().min(1).max(BINARY_MAX_CHUNK) })
const writeSchema = z.object({
  path: pathSchema,
  edits: z
    .array(z.object({ offset: offsetSchema, bytes: z.array(z.number().int().min(0).max(255)).min(1).max(BINARY_MAX_CHUNK) }))
    .min(1)
    .max(4096),
  expectedSize: z.number().int().min(0).max(BINARY_MAX_FILE),
  expectedMtimeMs: z.number().min(0)
})
const findSchema = z.object({ path: pathSchema, pattern: z.array(z.number().int().min(0).max(255)).min(1).max(1024), from: offsetSchema, backwards: z.boolean().optional() })
const exportSchema = z.object({
  format: z.enum(['html', 'rtf', 'pdf', 'txt']),
  suggestedName: z.string().max(255),
  content: z.string().max(EXPORT_MAX_CHARS),
  documentPath: z.string().max(4096).optional(),
  bom: z.boolean().optional()
})
export const lintSettingsSchema = z.object({
  syntax: z.boolean(),
  monaco: z.boolean(),
  trailingWhitespace: z.boolean(),
  mixedIndentation: z.boolean(),
  longLines: z.boolean(),
  maxLineLength: z.number().int().min(20).max(1000),
  todoComments: z.boolean(),
  finalNewline: z.boolean()
})

/** Bytes alterados por gravação (soma dos trechos). */
const MAX_WRITE_BYTES = 16 * 1024 * 1024
/** Tempo máximo da análise da pasta. */
const PROJECT_TIMEOUT_MS = 90_000

const ownerWindow = (e: IpcMainInvokeEvent): BrowserWindow | undefined => BrowserWindow.fromWebContents(e.sender) ?? undefined

async function fileInfo(path: string): Promise<BinaryFileInfo> {
  const info = await stat(path)
  if (!info.isFile()) throw new Error(tm('err.isFolder', { name: basename(path) }))
  if (info.size > BINARY_MAX_FILE) throw new Error(tm('hex.err.tooBig'))
  const readOnly = await access(path, constants.W_OK).then(
    () => false,
    () => true
  )
  return { path, name: basename(path), size: info.size, mtimeMs: info.mtimeMs, readOnly }
}

async function readBytes(raw: unknown): Promise<BinaryReadResult> {
  const req = readSchema.parse(raw)
  const path = await assertAuthorized(req.path)
  const fh = await open(path, 'r')
  try {
    const { size } = await fh.stat()
    const length = Math.max(0, Math.min(req.length, size - req.offset))
    const buf = Buffer.alloc(length)
    const { bytesRead } = length > 0 ? await fh.read(buf, 0, length, req.offset) : { bytesRead: 0 }
    return { offset: req.offset, bytes: new Uint8Array(buf.subarray(0, bytesRead)), totalSize: size }
  } finally {
    await fh.close()
  }
}

async function writeBytes(e: IpcMainInvokeEvent, raw: unknown): Promise<BinaryWriteResult> {
  const req = writeSchema.parse(raw)
  const path = await assertAuthorized(req.path)
  const total = req.edits.reduce((s, x) => s + x.bytes.length, 0)
  if (total > MAX_WRITE_BYTES) throw new Error(tm('hex.err.tooManyChanges'))
  const current = await fileInfo(path)
  if (current.readOnly) throw new Error(tm('hex.err.readOnly'))
  if (current.size !== req.expectedSize || Math.abs(current.mtimeMs - req.expectedMtimeMs) > 1) {
    const win = ownerWindow(e)
    const options: Electron.MessageBoxOptions = {
      type: 'warning',
      title: tm('hex.changed.title'),
      message: tm('hex.changed.message', { name: current.name }),
      detail: current.size !== req.expectedSize ? tm('hex.changed.sizeDetail', { before: req.expectedSize, now: current.size }) : tm('hex.changed.detail'),
      buttons: [tm('hex.changed.overwrite'), tm('common.cancel')],
      defaultId: 1,
      cancelId: 1,
      noLink: true
    }
    const { response } = win ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options)
    if (response !== 0) return { status: 'cancelled' }
  }
  // A gravação nunca aumenta nem corta o arquivo: cada trecho precisa caber no tamanho atual.
  for (const edit of req.edits) {
    if (edit.offset + edit.bytes.length > current.size) throw new Error(tm('hex.err.outOfRange'))
  }
  const fh = await open(path, 'r+')
  try {
    for (const edit of req.edits) await fh.write(Buffer.from(edit.bytes), 0, edit.bytes.length, edit.offset)
  } finally {
    await fh.close()
  }
  log.info(`Bytes gravados (${total}) em ${path}`)
  return { status: 'saved', info: await fileInfo(path) }
}

/** Procura a sequência em blocos de 1 MB, com sobreposição (acha também a que cruza dois blocos). */
async function findBytes(raw: unknown): Promise<number> {
  const req = findSchema.parse(raw)
  const path = await assertAuthorized(req.path)
  const pattern = Buffer.from(req.pattern)
  const CHUNK = 1024 * 1024
  const fh = await open(path, 'r')
  try {
    const { size } = await fh.stat()
    const buf = Buffer.alloc(CHUNK + pattern.length)
    if (!req.backwards) {
      for (let pos = req.from; pos < size; pos += CHUNK) {
        const { bytesRead } = await fh.read(buf, 0, Math.min(buf.length, size - pos), pos)
        const idx = buf.subarray(0, bytesRead).indexOf(pattern)
        if (idx >= 0) return pos + idx
      }
      return -1
    }
    // Para trás: o fim de cada bloco é o início do anterior mais o tamanho da sequência.
    let end = Math.min(size, req.from + pattern.length)
    while (end > 0) {
      const start = Math.max(0, end - CHUNK - pattern.length)
      const { bytesRead } = await fh.read(buf, 0, end - start, start)
      const idx = buf.subarray(0, bytesRead).lastIndexOf(pattern)
      if (idx >= 0 && start + idx <= req.from) return start + idx
      if (start === 0) break
      end = start + pattern.length - 1
    }
    return -1
  } finally {
    await fh.close()
  }
}

const EXTENSIONS = { html: 'html', rtf: 'rtf', pdf: 'pdf', txt: 'txt' } as const
const FILTER_NAMES = { html: 'HTML', rtf: 'RTF', pdf: 'PDF', txt: 'Texto' } as const

/** Nome sugerido sem pasta, sem caracteres proibidos e com a extensão do formato. */
export function exportName(suggested: string, format: keyof typeof EXTENSIONS): string {
  const base = basename(suggested.replace(/\\/g, '/'))
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_')
    .replace(/\.[^.]*$/, '')
    .trim()
  return `${(base || 'documento').slice(0, 200)}.${EXTENSIONS[format]}`
}

async function exportFile(e: IpcMainInvokeEvent, raw: unknown): Promise<ExportFileResult> {
  const req = exportSchema.parse(raw)
  const win = ownerWindow(e)
  const name = exportName(req.suggestedName, req.format)
  const startDir = await dialogStartDir(req.documentPath)
  const options: Electron.SaveDialogOptions = {
    title: tm('export.dialogTitle'),
    defaultPath: startDir ? join(startDir, name) : name,
    filters: [{ name: req.format === 'txt' ? tm('lang.plaintext') : FILTER_NAMES[req.format], extensions: [EXTENSIONS[req.format]] }]
  }
  const result = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options)
  if (result.canceled || !result.filePath) return { status: 'cancelled' }
  const target = resolve(result.filePath)
  rememberDialogDir(target)
  if (req.format === 'pdf') {
    const pdf = await withIsolatedPage(win ?? null, req.content, (page) => page.webContents.printToPDF({ printBackground: true, preferCSSPageSize: true }))
    await writeFile(target, pdf)
  } else {
    const body = Buffer.from(req.content, 'utf8')
    await writeFile(target, req.format === 'txt' && req.bom ? Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), body]) : body)
  }
  log.info(`Documento exportado (${req.format}): ${target}`)
  return { status: 'saved', path: target }
}

/** Análise da pasta numa thread própria, encerrada ao terminar ou ao passar do tempo limite. */
function runProject<T>(work: ProjectWork): Promise<T> {
  return new Promise((done, fail) => {
    const worker = createProjectWorker({})
    const finish = (): void => {
      clearTimeout(timer)
      void worker.terminate()
    }
    const timer = setTimeout(() => {
      finish()
      fail(new Error(tm('project.err.timeout')))
    }, PROJECT_TIMEOUT_MS)
    worker.once('message', (msg: { ok: true; result: T } | { ok: false; message: string }) => {
      finish()
      if (msg.ok) done(msg.result)
      else fail(new Error(msg.message))
    })
    worker.once('error', (err: Error) => {
      finish()
      fail(err)
    })
    worker.postMessage(work)
  })
}

/** Só a pasta aberta pelo usuário (exatamente uma das pastas autorizadas). */
async function projectRoot(raw: unknown): Promise<string> {
  const folder = await assertAuthorized(pathSchema.parse(raw))
  if (!isAuthorizedRoot(folder)) throw new Error(tm('err.notAuthorized'))
  if (!(await stat(folder)).isDirectory()) throw new Error(tm('err.notFolder'))
  return folder
}

export function registerDocumentToolsHandlers(): void {
  handle(IpcChannels.binaryInfo, async (_e, raw: unknown) => fileInfo(await assertAuthorized(pathSchema.parse(raw))))
  handle(IpcChannels.binaryRead, (_e, raw: unknown) => readBytes(raw))
  handle(IpcChannels.binaryWrite, (e, raw: unknown) => writeBytes(e, raw))
  handle(IpcChannels.binaryFind, (_e, raw: unknown) => findBytes(raw))
  handle(IpcChannels.exportFile, (e, raw: unknown) => exportFile(e, raw))
  handle(IpcChannels.projectSymbols, async (_e, raw: unknown) => runProject<ProjectSymbolsResult>({ kind: 'symbols', root: await projectRoot(raw) }))
  handle(IpcChannels.jsonSchema, (_e, rawText: unknown, rawSchema: unknown) =>
    runProject<ToolProblem[]>({ kind: 'jsonSchema', text: z.string().max(FORMAT_MAX_CHARS).parse(rawText), schema: z.string().max(FORMAT_MAX_CHARS).parse(rawSchema) })
  )
  handle(IpcChannels.projectLint, async (_e, rawFolder: unknown, rawSettings: unknown) =>
    runProject<ProjectLintResult>({ kind: 'lint', root: await projectRoot(rawFolder), settings: lintSettingsSchema.parse(rawSettings) })
  )
}
