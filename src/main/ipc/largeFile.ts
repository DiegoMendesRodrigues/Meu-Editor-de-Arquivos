// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * IPC dos arquivos grandes (acima de `LARGE_FILE_BYTES`, até `LARGE_FILE_MAX`): uma sessão por documento, dona
 * da janela que a abriu (fecha com ela ou ao recarregar). O caminho passa por `assertAuthorized`; os arquivos de
 * trabalho ficam em `userData/large-work/` (apagados ao fechar e ao iniciar o app). Operações no arquivo inteiro
 * rodam em `largeFile/worker.ts`, com tempo limite e cancelamento. Gravar confere se o original mudou por fora
 * (confirmação nativa) e grava num temporário na mesma pasta, renomeado por cima no fim.
 */
import { rm } from 'node:fs/promises'
import { basename, join, resolve } from 'node:path'
import { app, BrowserWindow, dialog, type IpcMainInvokeEvent, type WebContents } from 'electron'
import log from 'electron-log/main'
import { z } from 'zod'
import { LARGE_OP_TIMEOUT_MS, WINDOW_MAX_BYTES, type LargeOpResult, type LargeSaveResult, type LargeStatus } from '@shared/largeFile'
import { LargeFileChannels } from '@shared/largeFileChannels'
import { assertAuthorized, authorizeFile } from './access'
import { addRecent } from './recent'
import { dialogStartDir, rememberDialogDir } from './prefs'
import { watchFile } from '../watcher'
import { tm } from '../i18n'
import { handle } from './secure'
import { LargeError, LargeSession, type JobRunner } from '../largeFile/session'
import type { WorkerMessage } from '../largeFile/worker'
import createLargeWorker from '../largeFile/worker?nodeWorker'

const MAX_SESSIONS = 32

const idSchema = z.string().regex(/^[0-9a-f]{24}$/)
const opIdSchema = z.string().min(1).max(64)
const pathSchema = z.string().min(1).max(4096)
const lineSchema = z.number().int().min(0).max(Number.MAX_SAFE_INTEGER)
const querySchema = z.object({ query: z.string().min(1).max(10_000), regex: z.boolean(), matchCase: z.boolean(), wholeWord: z.boolean() })
const eolSchema = z.enum(['LF', 'CRLF', 'CR'])
const encodingSchema = z.enum(['UTF-8', 'UTF-8 BOM'])

interface Owned {
  session: LargeSession
  owner: WebContents
}

const sessions = new Map<string, Owned>()
const workRoot = (): string => join(app.getPath('userData'), 'large-work')

/** Cada trabalho numa thread nova, encerrada ao terminar, no tempo limite ou ao cancelar. */
const runInWorker: JobRunner = (job, onProgress) => {
  const worker = createLargeWorker({})
  let cancel = (): void => undefined
  const done = new Promise<Extract<WorkerMessage, { type: 'done' }>>((ok, fail) => {
    let finished = false
    const finish = (): boolean => {
      if (finished) return false
      finished = true
      clearTimeout(timer)
      void worker.terminate()
      return true
    }
    // A indexação não tem tempo limite (só acaba com o arquivo); as demais operações têm.
    const timer = job.kind === 'index' ? undefined : setTimeout(() => finish() && fail(new LargeError('timeout')), LARGE_OP_TIMEOUT_MS)
    cancel = () => void (finish() && fail(new LargeError('cancelled')))
    worker.on('message', (msg: WorkerMessage) => {
      if (msg.type === 'progress') onProgress(msg)
      else if (msg.type === 'done') finish() && ok(msg)
      else {
        if (msg.code === 'io') log.warn(`Arquivo grande: ${msg.message}`)
        if (finish()) fail(new LargeError(msg.code))
      }
    })
    worker.once('error', (err) => {
      log.warn(`Thread de arquivo grande: ${String(err)}`)
      if (finish()) fail(new LargeError('io'))
    })
  })
  worker.postMessage(job)
  return { done, cancel: () => cancel() }
}

const watchedOwners = new WeakSet<WebContents>()

/** A janela fechou ou recarregou: as sessões dela são fechadas. */
function watchOwner(owner: WebContents): void {
  if (watchedOwners.has(owner)) return
  watchedOwners.add(owner)
  const closeOwned = (): void => {
    for (const [id, o] of sessions) {
      if (o.owner !== owner) continue
      sessions.delete(id)
      void o.session.close()
    }
  }
  owner.once('destroyed', closeOwned)
  owner.on('did-start-navigation', (details) => {
    if (details.isMainFrame && !details.isSameDocument) closeOwned()
  })
}

function own(e: IpcMainInvokeEvent, raw: unknown): LargeSession {
  const o = sessions.get(idSchema.parse(raw))
  if (!o || o.owner !== e.sender) throw new Error(tm('large.err.closed'))
  return o.session
}

/** Erros conhecidos viram texto traduzido; os demais vão para o log e voltam como erro de leitura/gravação. */
function translate(err: unknown): Error {
  if (err instanceof LargeError) return new Error(tm(`large.err.${err.code}` as Parameters<typeof tm>[0]))
  log.warn(`Arquivo grande: ${String(err)}`)
  return new Error(tm('large.err.io'))
}

async function guarded<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run()
  } catch (err) {
    throw translate(err)
  }
}

/** Operação no arquivo inteiro: cancelar e tempo limite não são erros. */
async function operation<T>(run: () => Promise<T>): Promise<LargeOpResult<T>> {
  try {
    return { status: 'done', value: await run() }
  } catch (err) {
    if (err instanceof LargeError && err.code === 'cancelled') return { status: 'cancelled' }
    if (err instanceof LargeError && err.code === 'timeout') return { status: 'timeout' }
    throw translate(err)
  }
}

const ownerWindow = (e: IpcMainInvokeEvent): BrowserWindow | undefined => BrowserWindow.fromWebContents(e.sender) ?? undefined

async function confirmOverwriteChanged(e: IpcMainInvokeEvent, name: string): Promise<boolean> {
  const win = ownerWindow(e)
  const options: Electron.MessageBoxOptions = {
    type: 'warning',
    title: tm('large.changed.title'),
    message: tm('large.changed.message', { name }),
    detail: tm('large.changed.detail'),
    buttons: [tm('large.changed.overwrite'), tm('common.cancel')],
    defaultId: 1,
    cancelId: 1,
    noLink: true
  }
  const { response } = win ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options)
  return response === 0
}

async function finishSave(session: LargeSession, opId: string, target: string): Promise<LargeSaveResult> {
  const info = await session.saveTo(opId, target)
  watchFile(target, info.mtimeMs)
  addRecent(target)
  log.info(`Arquivo grande salvo: ${target}`)
  return { status: 'saved', path: target, name: basename(target), size: info.size }
}

export function registerLargeFileHandlers(): void {
  // Sobras de uma execução anterior que terminou sem fechar as sessões.
  void rm(workRoot(), { recursive: true, force: true }).catch(() => undefined)

  handle(LargeFileChannels.open, (e, raw: unknown) =>
    guarded(async (): Promise<LargeStatus> => {
      const path = await assertAuthorized(pathSchema.parse(raw))
      if (sessions.size >= MAX_SESSIONS) throw new LargeError('tooMany')
      const session = new LargeSession(path, workRoot(), runInWorker)
      await session.open()
      sessions.set(session.id, { session, owner: e.sender })
      watchOwner(e.sender)
      return session.status()
    })
  )
  handle(LargeFileChannels.status, (e, raw: unknown) => own(e, raw).status())
  handle(LargeFileChannels.readWindow, (e, raw: unknown) =>
    guarded(async () => {
      const req = z.object({ id: idSchema, line: lineSchema }).parse(raw)
      return own(e, req.id).readWindow(req.line)
    })
  )
  handle(LargeFileChannels.commitWindow, (e, raw: unknown) =>
    guarded(async () => {
      const req = z.object({ id: idSchema, fromLine: lineSchema, toLine: lineSchema, version: z.number().int().min(0), text: z.string().max(WINDOW_MAX_BYTES) }).parse(raw)
      const s = own(e, req.id)
      await s.commitWindow(req.fromLine, req.toLine, req.version, req.text)
      return s.status()
    })
  )
  handle(LargeFileChannels.find, async (e, raw: unknown) => {
    const req = z.object({ id: idSchema, opId: opIdSchema, query: querySchema, line: lineSchema, column: lineSchema, backwards: z.boolean() }).parse(raw)
    const s = own(e, req.id)
    return operation(() => s.find(req.opId, req.query, req.line, req.column, req.backwards))
  })
  handle(LargeFileChannels.findAll, async (e, raw: unknown) => {
    const req = z.object({ id: idSchema, opId: opIdSchema, query: querySchema }).parse(raw)
    const s = own(e, req.id)
    return operation(() => s.findAll(req.opId, req.query))
  })
  handle(LargeFileChannels.replaceAll, async (e, raw: unknown) => {
    const req = z.object({ id: idSchema, opId: opIdSchema, query: querySchema, replacement: z.string().max(1024 * 1024) }).parse(raw)
    const s = own(e, req.id)
    return operation(() => s.replaceAll(req.opId, req.query, req.replacement))
  })
  handle(LargeFileChannels.convertEol, async (e, raw: unknown) => {
    const req = z.object({ id: idSchema, opId: opIdSchema, eol: eolSchema }).parse(raw)
    const s = own(e, req.id)
    return operation(async () => {
      await s.convertEol(req.opId, req.eol)
      return null
    })
  })
  handle(LargeFileChannels.setEncoding, (e, raw: unknown) =>
    guarded(async () => {
      const req = z.object({ id: idSchema, encoding: encodingSchema }).parse(raw)
      const s = own(e, req.id)
      s.setEncoding(req.encoding)
      return s.status()
    })
  )
  handle(LargeFileChannels.hash, async (e, raw: unknown) => {
    const req = z.object({ id: idSchema, opId: opIdSchema, algorithm: z.enum(['md5', 'sha1', 'sha256', 'sha512']) }).parse(raw)
    const s = own(e, req.id)
    return operation(() => s.hash(req.opId, req.algorithm))
  })
  handle(LargeFileChannels.cancel, (e, raw: unknown) => {
    const opId = opIdSchema.parse(raw)
    for (const o of sessions.values()) if (o.owner === e.sender) o.session.cancel(opId)
  })
  handle(LargeFileChannels.undo, (e, raw: unknown) =>
    guarded(async () => {
      const s = own(e, raw)
      s.undo()
      return s.status()
    })
  )
  handle(LargeFileChannels.redo, (e, raw: unknown) =>
    guarded(async () => {
      const s = own(e, raw)
      s.redo()
      return s.status()
    })
  )
  handle(LargeFileChannels.save, (e, raw: unknown) =>
    guarded(async (): Promise<LargeSaveResult> => {
      const req = z.object({ id: idSchema, opId: opIdSchema }).parse(raw)
      const s = own(e, req.id)
      const target = await assertAuthorized(s.path)
      if (s.readOnly) throw new LargeError('readOnly')
      if ((await s.changedOnDisk()) && !(await confirmOverwriteChanged(e, basename(target)))) return { status: 'cancelled' }
      return finishSave(s, req.opId, target)
    })
  )
  handle(LargeFileChannels.saveAs, (e, raw: unknown) =>
    guarded(async (): Promise<LargeSaveResult> => {
      const req = z.object({ id: idSchema, opId: opIdSchema }).parse(raw)
      const s = own(e, req.id)
      const win = ownerWindow(e)
      const startDir = await dialogStartDir(s.path)
      const options: Electron.SaveDialogOptions = { title: tm('dlg.saveAs'), defaultPath: startDir ? join(startDir, basename(s.path)) : basename(s.path) }
      const result = win ? await dialog.showSaveDialog(win, options) : await dialog.showSaveDialog(options)
      if (result.canceled || !result.filePath) return { status: 'cancelled' }
      const target = resolve(result.filePath)
      rememberDialogDir(target)
      authorizeFile(target)
      return finishSave(s, req.opId, target)
    })
  )
  handle(LargeFileChannels.reload, (e, raw: unknown) =>
    guarded(async () => {
      const s = own(e, raw)
      await s.reload()
      return s.status()
    })
  )
  handle(LargeFileChannels.close, async (e, raw: unknown) => {
    const id = idSchema.parse(raw)
    const o = sessions.get(id)
    if (!o || o.owner !== e.sender) return
    sessions.delete(id)
    await o.session.close()
  })
}

/** Ao sair do app: para as threads e apaga os arquivos de trabalho. */
export async function closeAllLargeSessions(): Promise<void> {
  const all = [...sessions.values()]
  sessions.clear()
  await Promise.all(all.map((o) => o.session.close()))
}
