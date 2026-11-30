// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { readFile, stat, writeFile } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { BrowserWindow, dialog, type IpcMainInvokeEvent } from 'electron'
import log from 'electron-log/main'
import { z } from 'zod'
import { IpcChannels, type Encoding, type OpenedFile, type SavedFile, type UnsavedChoice } from '@shared/ipc'
import { ENCODINGS } from '@shared/textEncoding'
import { LARGE_FILE_BYTES, LARGE_FILE_MAX } from '@shared/largeFile'
import { decodeText, encodeText } from './textCodec'
import { assertAuthorized, authorizeFile } from './access'
import { addRecent } from './recent'
import { dialogStartDir, rememberDialogDir } from './prefs'
import { stopWatching, watchFile } from '../watcher'
import { tm } from '../i18n'
import { handle } from './secure'


const encodingSchema = z.enum(ENCODINGS)
const pathSchema = z.string().min(1)
const saveSchema = z.object({ path: pathSchema, content: z.string(), encoding: encodingSchema })
const saveAsSchema = z.object({ suggestedName: z.string().max(1024), content: z.string(), encoding: encodingSchema, documentPath: z.string().max(4096).optional() })
/** Arquivo do documento ativo: só serve de ponto de partida do diálogo (Preferências → Diretório padrão). */
const documentPathSchema = z.string().max(4096).optional()

const filters = (): Electron.FileFilter[] => [
  { name: tm('dlg.filter.all'), extensions: ['*'] },
  { name: 'Markdown', extensions: ['md', 'markdown'] },
  { name: tm('lang.plaintext'), extensions: ['txt', 'log'] },
  { name: tm('dlg.filter.data'), extensions: ['json', 'csv', 'yaml', 'yml', 'toml', 'ini', 'xml', 'sql'] },
  { name: tm('menu.tools.apiClient'), extensions: ['apireq', 'apienv', 'apicol', 'apiresp'] }
]

const ownerWindow = (e: IpcMainInvokeEvent): BrowserWindow | undefined =>
  BrowserWindow.fromWebContents(e.sender) ?? undefined

async function readOne(path: string, forced?: Encoding): Promise<OpenedFile> {
  const info = await stat(path)
  if (info.isDirectory()) throw new Error(tm('err.isFolder', { name: basename(path) }))
  if (info.size > LARGE_FILE_MAX) {
    throw new Error(tm('err.tooBig', { name: basename(path) }))
  }
  if (info.size > LARGE_FILE_BYTES) {
    // Arquivo grande: o conteúdo não é lido aqui; o Renderer abre uma sessão (ipc/largeFile.ts) e recebe janelas.
    authorizeFile(path)
    addRecent(path)
    watchFile(path, info.mtimeMs)
    return { path, name: basename(path), size: info.size, content: '', encoding: 'UTF-8', eol: 'LF', large: { size: info.size, mtimeMs: info.mtimeMs } }
  }
  const decoded = decodeText(await readFile(path), forced)
  authorizeFile(path)
  addRecent(path)
  watchFile(path, info.mtimeMs)
  return { path, name: basename(path), size: info.size, ...decoded }
}

async function writeOne(path: string, content: string, encoding: Encoding): Promise<SavedFile> {
  const data = encodeText(content, encoding)
  await writeFile(path, data)
  // Registra a nova data de modificação para não confundir a própria gravação com uma alteração externa.
  watchFile(path, (await stat(path)).mtimeMs)
  addRecent(path)
  log.info(`Arquivo salvo: ${path}`)
  return { path, name: basename(path), size: data.length }
}

async function messageBox(e: IpcMainInvokeEvent, options: Electron.MessageBoxOptions): Promise<number> {
  const win = ownerWindow(e)
  const result = win ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options)
  return result.response
}

export function registerFileHandlers(): void {
  handle(IpcChannels.openFiles, async (e, rawDocumentPath: unknown): Promise<OpenedFile[]> => {
    const win = ownerWindow(e)
    const options: Electron.OpenDialogOptions = {
      title: tm('dlg.openFiles'),
      properties: ['openFile', 'multiSelections'],
      filters: filters(),
      defaultPath: await dialogStartDir(documentPathSchema.parse(rawDocumentPath ?? undefined))
    }
    const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options)
    if (result.canceled) return []
    if (result.filePaths[0]) rememberDialogDir(result.filePaths[0])
    return Promise.all(result.filePaths.map((path) => readOne(path)))
  })

  // Arquivos soltos na janela: o usuário escolheu cada um ao arrastar (como no diálogo de abrir).
  handle(IpcChannels.openDropped, async (_e, raw: unknown) => {
    const paths = z.array(pathSchema.max(4096)).max(100).parse(raw)
    const opened: OpenedFile[] = []
    const failed: string[] = []
    for (const p of paths) {
      try {
        opened.push(await readOne(resolve(p)))
      } catch (err) {
        log.warn(`Arquivo solto não aberto: ${resolve(p)}: ${String(err)}`)
        failed.push(basename(p))
      }
    }
    return { opened, failed }
  })

  handle(IpcChannels.readFile, async (_e, raw: unknown): Promise<OpenedFile> => {
    // Só o caminho (detecta a codificação) ou { path, encoding } ("Codificar em": relê na codificação pedida).
    const req = typeof raw === 'string' ? { path: pathSchema.parse(raw), encoding: undefined } : z.object({ path: pathSchema, encoding: encodingSchema }).parse(raw)
    return readOne(await assertAuthorized(req.path), req.encoding)
  })

  handle(IpcChannels.saveFile, async (_e, raw: unknown): Promise<SavedFile> => {
    const req = saveSchema.parse(raw)
    const target = await assertAuthorized(req.path).catch(() => {
      log.warn(`Gravação recusada em caminho não autorizado: ${resolve(req.path)}`)
      throw new Error(tm('err.saveNotAuthorized'))
    })
    return writeOne(target, req.content, req.encoding)
  })

  handle(IpcChannels.saveFileAs, async (e, raw: unknown): Promise<SavedFile | null> => {
    const req = saveAsSchema.parse(raw)
    const win = ownerWindow(e)
    const name = req.suggestedName || 'untitled.md'
    const startDir = await dialogStartDir(req.documentPath)
    const options: Electron.SaveDialogOptions = {
      title: tm('dlg.saveAs'),
      defaultPath: startDir ? join(startDir, basename(name)) : name,
      filters: filters()
    }
    const result = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options)
    if (result.canceled || !result.filePath) return null
    rememberDialogDir(result.filePath)
    authorizeFile(result.filePath)
    return writeOne(resolve(result.filePath), req.content, req.encoding)
  })

  handle(IpcChannels.unwatchFile, (_e, raw: unknown) => stopWatching(resolve(pathSchema.parse(raw))))

  handle(IpcChannels.confirmUnsaved, async (e, raw: unknown): Promise<UnsavedChoice> => {
    const names = z.array(z.string()).parse(raw)
    const single = names.length === 1
    const response = await messageBox(e, {
      type: 'warning',
      title: tm('dlg.unsaved.title'),
      message: single ? tm('dlg.unsaved.single', { name: names[0] }) : tm('dlg.unsaved.many', { n: names.length }),
      detail: (single ? '' : names.map((n) => `• ${n}`).join('\n') + '\n\n') + tm('dlg.unsaved.detail'),
      buttons: [single ? tm('common.save') : tm('menu.file.saveAll'), tm('dlg.unsaved.discard'), tm('common.cancel')],
      defaultId: 0,
      cancelId: 2,
      noLink: true
    })
    return (['save', 'discard', 'cancel'] as const)[response] ?? 'cancel'
  })

  handle(IpcChannels.confirmReload, async (e, raw: unknown): Promise<boolean> => {
    const name = z.string().parse(raw)
    const response = await messageBox(e, {
      type: 'question',
      title: tm('dlg.reload.title'),
      message: tm('dlg.reload.message', { name }),
      detail: tm('dlg.reload.detail'),
      buttons: [tm('dlg.reload.keep'), tm('dlg.reload.reload')],
      defaultId: 0,
      cancelId: 0,
      noLink: true
    })
    return response === 1
  })
}
