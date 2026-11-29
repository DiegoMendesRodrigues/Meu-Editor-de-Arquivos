// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * IPC da Transferência de Arquivos. Toda entrada é validada com Zod; caminhos locais precisam estar autorizados
 * (escolhidos num diálogo nativo ou dentro de uma pasta aberta). As decisões de segurança ficam em janelas nativas
 * do Main, que o Renderer não consegue responder sozinho: FTP sem criptografia, chave SSH desconhecida,
 * certificado inválido, substituir, excluir e publicar. A lógica de protocolo fica em `src/main/transfer/`.
 */
import { readFile, stat } from 'node:fs/promises'
import { basename } from 'node:path'
import { BrowserWindow, dialog, type IpcMainInvokeEvent } from 'electron'
import log from 'electron-log/main'
import { utils as sshUtils } from 'ssh2'
import { z, ZodError } from 'zod'
import {
  connectionIdSchema,
  createDirectoryInputSchema,
  credentialsInputSchema,
  deleteInputSchema,
  downloadInputSchema,
  localPathSchema,
  profileInputSchema,
  readRemoteTextSchema,
  remoteItemsSchema,
  remotePathSchema,
  renameInputSchema,
  settingsSchema,
  taskIdSchema,
  TRANSFER_LIMITS,
  uploadInputSchema,
  type TransferResult
} from '@shared/transfer'
import { TransferChannels } from '@shared/transferChannels'
import type { MessageKey } from '@shared/i18n'
import { tm } from '../i18n'
import { assertAuthorized, authorizeFile, authorizeRoot } from './access'
import { handle } from './secure'
import { classifyError, sanitize, TransferError } from '../transfer/errors'
import { setTransferEventTarget, transferCredentials, transferManager as manager, transferSettings } from '../transfer'

async function respond<T>(task: () => Promise<T>): Promise<TransferResult<T>> {
  try {
    return { ok: true, data: await task() }
  } catch (err) {
    if (err instanceof ZodError) return { ok: false, code: 'invalidInput' }
    if (err instanceof Error && err.message === tm('err.notAuthorized')) return { ok: false, code: 'localPathNotAuthorized' }
    const e = classifyError(err)
    if (e.code === 'failed') log.warn(`Transferência: falha inesperada: ${sanitize(err instanceof Error ? err.message : String(err))}`)
    return { ok: false, code: e.code, ...(e.detail ? { detail: sanitize(e.detail) } : {}) }
  }
}

const windowOf = (e: IpcMainInvokeEvent): BrowserWindow | null => BrowserWindow.fromWebContents(e.sender)

/** Confirmação nativa (Cancelar é o padrão). */
async function confirm(e: IpcMainInvokeEvent, message: MessageKey, detail: string, action: MessageKey, params?: Record<string, string | number>): Promise<boolean> {
  const win = windowOf(e)
  const options: Electron.MessageBoxOptions = {
    type: 'warning',
    title: tm('transfer.confirm.title'),
    message: tm(message, params),
    detail,
    buttons: [tm('common.cancel'), tm(action)],
    defaultId: 0,
    cancelId: 0,
    noLink: true
  }
  const answer = win ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options)
  return answer.response === 1
}

/** Aviso nativo sem opção de continuar (chave SSH alterada). */
async function warn(e: IpcMainInvokeEvent, message: MessageKey, detail: string): Promise<void> {
  const win = windowOf(e)
  const options: Electron.MessageBoxOptions = { type: 'error', title: tm('transfer.confirm.title'), message: tm(message), detail, buttons: [tm('common.close')], noLink: true }
  if (win) await dialog.showMessageBox(win, options)
  else await dialog.showMessageBox(options)
}

const listShown = (items: string[]): string => items.slice(0, 10).join('\n') + (items.length > 10 ? `\n… (+${items.length - 10})` : '')

/** FTP sem criptografia: avisado uma vez por perfil a cada execução do app. */
const plainFtpAccepted = new Set<string>()

/**
 * Conecta (ou testa) tratando as decisões do usuário: FTP sem criptografia, chave SSH desconhecida (aceitar
 * explicitamente), chave SSH alterada (bloqueia) e certificado FTPS inválido (aceitar aquele certificado).
 */
async function withPrompts<T>(e: IpcMainInvokeEvent, id: string, attempt: () => Promise<T>): Promise<T> {
  const profile = await manager.publicProfile(id)
  const server = `${profile.host}:${profile.port}`
  if (profile.protocol === 'ftp' && !plainFtpAccepted.has(id)) {
    if (!(await confirm(e, 'transfer.confirm.plainFtp', `${profile.name} (${server})\n\n${tm('transfer.confirm.plainFtpDetail')}`, 'transfer.confirm.plainFtpAction'))) {
      throw new TransferError('cancelled')
    }
    plainFtpAccepted.add(id)
  }
  for (let round = 0; round < 3; round++) {
    try {
      return await attempt()
    } catch (err) {
      const error = classifyError(err, profile.protocol)
      if (error.code === 'sshHostKeyUnknown' && error.detail) {
        const ok = await confirm(e, 'transfer.confirm.hostKeyUnknown', `${server}\n\n${tm('transfer.confirm.fingerprint')}: ${error.detail}\n\n${tm('transfer.confirm.hostKeyUnknownDetail')}`, 'transfer.confirm.trustAction')
        if (!ok) throw new TransferError('cancelled')
        await manager.trustHostKey(id, error.detail)
        continue
      }
      if (error.code === 'sshHostKeyChanged') {
        const current = await manager.publicProfile(id)
        await warn(
          e,
          'transfer.confirm.hostKeyChanged',
          `${server}\n\n${tm('transfer.confirm.expected')}: ${current.sshHostKeyFingerprint ?? '-'}\n${tm('transfer.confirm.received')}: ${error.detail ?? '-'}\n\n${tm('transfer.confirm.hostKeyChangedDetail')}`
        )
        throw error
      }
      if (error.code === 'tlsCertificateInvalid' && profile.protocol === 'ftps') {
        let cert
        try {
          cert = await manager.probe(id)
        } catch {
          throw error
        }
        const current = await manager.publicProfile(id)
        const detail = [
          server,
          '',
          `${tm('transfer.confirm.certSubject')}: ${cert.subject || '-'}`,
          `${tm('transfer.confirm.certIssuer')}: ${cert.issuer || '-'}`,
          `${tm('transfer.confirm.certValidTo')}: ${cert.validTo || '-'}`,
          `${tm('transfer.confirm.certReason')}: ${cert.reason || error.detail || '-'}`,
          `${tm('transfer.confirm.fingerprint')}: ${cert.fingerprint256}`
        ].join('\n')
        if (current.tlsPinnedFingerprint && current.tlsPinnedFingerprint.toUpperCase() !== cert.fingerprint256.toUpperCase()) {
          await warn(e, 'transfer.confirm.certChanged', `${detail}\n${tm('transfer.confirm.expected')}: ${current.tlsPinnedFingerprint}\n\n${tm('transfer.confirm.hostKeyChangedDetail')}`)
          throw new TransferError('tlsCertificateChanged', cert.fingerprint256)
        }
        if (!cert.reason) throw error
        const ok = await confirm(e, 'transfer.confirm.certInvalid', `${detail}\n\n${tm('transfer.confirm.certInvalidDetail')}`, 'transfer.confirm.trustCertAction')
        if (!ok) throw new TransferError('cancelled')
        await manager.pinCertificate(id, cert)
        continue
      }
      throw error
    }
  }
  return attempt()
}

/** Garante a sessão de navegação aberta (com as mesmas confirmações de "Conectar"). */
async function ensureSession(e: IpcMainInvokeEvent, id: string): Promise<void> {
  if (!manager.isConnected(id)) await withPrompts(e, id, () => manager.connect(id))
}

async function authorizedLocal(raw: string): Promise<string> {
  try {
    return await assertAuthorized(raw)
  } catch {
    throw new TransferError('localPathNotAuthorized')
  }
}

async function enqueueUpload(e: IpcMainInvokeEvent, connectionId: string, localPaths: string[], remoteDirectory: string): Promise<string[] | null> {
  const plan = await manager.planUpload(connectionId, localPaths, remoteDirectory)
  if (plan.files.length === 0) return []
  if (plan.conflicts.length > 0 && !(await confirm(e, 'transfer.confirm.overwriteRemote', listShown(plan.conflicts), 'transfer.confirm.overwriteAction', { n: plan.conflicts.length }))) {
    return null
  }
  return manager.enqueueUpload(plan)
}

async function enqueueDownload(e: IpcMainInvokeEvent, connectionId: string, remote: { path: string; type: 'file' | 'directory' }[], localDirectory: string): Promise<string[] | null> {
  const plan = await manager.planDownload(connectionId, remote, localDirectory)
  if (plan.files.length === 0) return []
  if (plan.conflicts.length > 0 && !(await confirm(e, 'transfer.confirm.overwriteLocal', listShown(plan.conflicts), 'transfer.confirm.overwriteAction', { n: plan.conflicts.length }))) {
    return null
  }
  return manager.enqueueDownload(plan)
}

async function pickFolder(e: IpcMainInvokeEvent, title: MessageKey): Promise<string | null> {
  const win = windowOf(e)
  const options: Electron.OpenDialogOptions = { title: tm(title), properties: ['openDirectory', 'createDirectory'] }
  const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options)
  return result.canceled || !result.filePaths[0] ? null : result.filePaths[0]
}

/** Chave privada aceita pelo ssh2 (criptografada com frase secreta também vale). */
export function looksLikePrivateKey(text: string): boolean {
  const parsed = sshUtils.parseKey(text)
  if (!(parsed instanceof Error)) return true
  return /passphrase|encrypted/i.test(parsed.message)
}

/** handle() + registro da janela que recebe os eventos do módulo. */
function on(channel: string, listener: (e: IpcMainInvokeEvent, ...args: unknown[]) => unknown): void {
  handle(channel, (e, ...args) => {
    setTransferEventTarget(e.sender)
    return listener(e, ...args)
  })
}

export function registerTransferHandlers(): void {
  const C = TransferChannels
  on(C.info, async () => ({ secretsPersistent: await transferCredentials.isPersistent(), settings: transferSettings.get() }))
  on(C.getSettings, () => transferSettings.get())
  on(C.setSettings, (_e, raw) => respond(() => transferSettings.set(settingsSchema.parse(raw))))

  on(C.listConnections, () => respond(() => manager.listConnections()))
  on(C.saveConnection, (_e, raw) => respond(() => manager.saveConnection(profileInputSchema.parse(raw))))
  on(C.deleteConnection, (e, raw) =>
    respond(async () => {
      const id = connectionIdSchema.parse(raw)
      const profile = await manager.publicProfile(id)
      if (!(await confirm(e, 'transfer.confirm.deleteConnection', `${profile.name} (${profile.username}@${profile.host}:${profile.port})`, 'transfer.confirm.deleteAction'))) return false
      await manager.deleteConnection(id)
      return true
    })
  )
  on(C.setCredentials, (_e, raw) =>
    respond(async () => {
      const input = credentialsInputSchema.parse(raw)
      await manager.publicProfile(input.connectionId)
      const info = await transferCredentials.set(
        input.connectionId,
        { ...(input.password ? { password: input.password } : {}), ...(input.passphrase ? { passphrase: input.passphrase } : {}) },
        input.remember
      )
      return info
    })
  )
  on(C.pickPrivateKey, (e, rawId, rawRemember) =>
    respond(async () => {
      const id = connectionIdSchema.parse(rawId)
      const remember = z.boolean().parse(rawRemember)
      const profile = await manager.publicProfile(id)
      if (profile.protocol !== 'sftp') throw new TransferError('unsupportedOperation')
      const win = windowOf(e)
      const options: Electron.OpenDialogOptions = { title: tm('transfer.dialog.pickKey'), properties: ['openFile', 'showHiddenFiles'] }
      const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options)
      if (result.canceled || !result.filePaths[0]) return null
      const path = result.filePaths[0]
      if ((await stat(path)).size > TRANSFER_LIMITS.privateKeyBytes) throw new TransferError('tooLarge')
      const text = await readFile(path, 'utf8')
      if (!looksLikePrivateKey(text)) throw new TransferError('invalidInput', 'key')
      // O conteúdo vai direto para o cofre: o Renderer só fica sabendo que existe uma chave guardada.
      return transferCredentials.set(id, { privateKey: text }, remember)
    })
  )
  on(C.clearCredentials, (_e, raw) => respond(() => transferCredentials.clear(connectionIdSchema.parse(raw))))
  on(C.forgetServerIdentity, (e, raw) =>
    respond(async () => {
      const id = connectionIdSchema.parse(raw)
      const profile = await manager.publicProfile(id)
      const current = profile.sshHostKeyFingerprint ?? profile.tlsPinnedFingerprint
      if (!current) return profile
      if (!(await confirm(e, 'transfer.confirm.forgetIdentity', `${profile.host}:${profile.port}\n${current}`, 'transfer.confirm.forgetAction'))) return null
      await manager.forgetServerIdentity(id)
      return manager.publicProfile(id)
    })
  )
  on(C.testConnection, (e, raw) =>
    respond(async () => {
      const id = connectionIdSchema.parse(raw)
      await withPrompts(e, id, () => manager.testConnection(id))
    })
  )
  on(C.connect, (e, raw) =>
    respond(async () => {
      const id = connectionIdSchema.parse(raw)
      return withPrompts(e, id, () => manager.connect(id))
    })
  )
  on(C.disconnect, (_e, raw) => respond(() => manager.disconnect(connectionIdSchema.parse(raw))))
  on(C.connectionStatuses, () => respond(async () => manager.statuses()))

  on(C.listDirectory, (_e, rawId, rawPath) => respond(() => manager.listDirectory(connectionIdSchema.parse(rawId), remotePathSchema.parse(rawPath))))
  on(C.createDirectory, (_e, raw) =>
    respond(async () => {
      const input = createDirectoryInputSchema.parse(raw)
      await manager.createDirectory(input.connectionId, input.path)
    })
  )
  on(C.renameEntry, (_e, raw) =>
    respond(async () => {
      const input = renameInputSchema.parse(raw)
      await manager.renameEntry(input.connectionId, input.sourcePath, input.destinationPath)
    })
  )
  on(C.deleteEntry, (e, raw) =>
    respond(async () => {
      const input = deleteInputSchema.parse(raw)
      const profile = await manager.publicProfile(input.connectionId)
      const key: MessageKey = input.type === 'directory' ? 'transfer.confirm.deleteFolder' : 'transfer.confirm.deleteFile'
      if (!(await confirm(e, key, `${profile.name}: ${input.path}`, 'transfer.confirm.deleteAction'))) return false
      await manager.deleteEntry(input.connectionId, input.path, input.type)
      return true
    })
  )

  on(C.upload, (e, raw) =>
    respond(async () => {
      const input = uploadInputSchema.parse(raw)
      const locals: string[] = []
      for (const p of input.localPaths) locals.push(await authorizedLocal(p))
      return enqueueUpload(e, input.connectionId, locals, input.remoteDirectory)
    })
  )
  on(C.pickAndUpload, (e, rawId, rawDir) =>
    respond(async () => {
      const id = connectionIdSchema.parse(rawId)
      const remoteDirectory = remotePathSchema.parse(rawDir)
      const win = windowOf(e)
      const options: Electron.OpenDialogOptions = { title: tm('transfer.dialog.pickUpload'), properties: ['openFile', 'multiSelections'] }
      const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options)
      if (result.canceled || result.filePaths.length === 0) return null
      if (result.filePaths.length > TRANSFER_LIMITS.tasksPerBatch) throw new TransferError('tooManyFiles')
      for (const p of result.filePaths) authorizeFile(p)
      return enqueueUpload(e, id, result.filePaths, remoteDirectory)
    })
  )
  on(C.download, (e, raw) =>
    respond(async () => {
      const input = downloadInputSchema.parse(raw)
      const dir = await authorizedLocal(input.localDirectory)
      return enqueueDownload(e, input.connectionId, input.remote, dir)
    })
  )
  on(C.pickAndDownload, (e, rawId, rawRemote) =>
    respond(async () => {
      const id = connectionIdSchema.parse(rawId)
      const remote = remoteItemsSchema.parse(rawRemote)
      const dir = await pickFolder(e, 'transfer.dialog.pickDownload')
      if (!dir) return null
      authorizeRoot(dir)
      return enqueueDownload(e, id, remote, dir)
    })
  )
  on(C.pickLocalFolder, (e) =>
    respond(async () => {
      const dir = await pickFolder(e, 'transfer.dialog.pickLocal')
      if (!dir) return null
      authorizeRoot(dir)
      return { path: dir, name: basename(dir) || dir }
    })
  )

  on(C.listTasks, () => respond(async () => manager.listTasks()))
  on(C.cancelTask, (_e, raw) => respond(async () => manager.cancelTask(taskIdSchema.parse(raw))))
  on(C.clearFinishedTasks, () => respond(async () => manager.clearFinishedTasks()))

  on(C.openRemote, (e, rawId, rawPath) =>
    respond(async () => {
      const id = connectionIdSchema.parse(rawId)
      const path = remotePathSchema.parse(rawPath)
      await ensureSession(e, id)
      const copy = await manager.openRemote(id, path)
      // A cópia de trabalho abre pelo fluxo normal de documentos.
      authorizeFile(copy.localPath)
      return copy
    })
  )
  on(C.workCopyInfo, (_e, raw) => respond(() => manager.workCopy(localPathSchema.parse(raw))))
  on(C.publish, (e, rawPath, rawForce) =>
    respond(async () => {
      const localPath = localPathSchema.parse(rawPath)
      const force = z.boolean().parse(rawForce)
      const copy = await manager.workCopy(localPath)
      if (!copy) throw new TransferError('notWorkCopy')
      await ensureSession(e, copy.connectionId)
      const check = await manager.checkPublish(localPath)
      const target = `${copy.connectionName}: ${copy.remotePath}`
      if (check.comparison === 'changed') {
        if (!force) throw new TransferError('remoteChanged')
        if (!(await confirm(e, 'transfer.confirm.publishChanged', `${target}\n\n${tm('transfer.confirm.publishChangedDetail')}`, 'transfer.confirm.publishAction'))) {
          return { published: false }
        }
      } else if (check.comparison === 'unknown') {
        if (!(await confirm(e, 'transfer.confirm.publishLimited', `${target}\n\n${tm('transfer.confirm.publishLimitedDetail')}`, 'transfer.confirm.publishAction'))) {
          return { published: false, limitedCheck: true }
        }
      } else if (!(await confirm(e, 'transfer.confirm.publish', target, 'transfer.confirm.publishAction'))) {
        return { published: false }
      }
      const result = await manager.publishNow(localPath)
      return { published: true, taskId: result.taskId, ...(check.comparison === 'unknown' ? { limitedCheck: true } : {}) }
    })
  )
  on(C.refreshWorkCopy, (e, raw) =>
    respond(async () => {
      const localPath = localPathSchema.parse(raw)
      const copy = await manager.workCopy(localPath)
      if (!copy) throw new TransferError('notWorkCopy')
      await ensureSession(e, copy.connectionId)
      // Alterações salvas e ainda não publicadas seriam perdidas: só com confirmação.
      const since = copy.publishedAt ?? copy.downloadedAt
      const modified = await stat(localPath)
        .then((s) => s.mtimeMs > since + 1000)
        .catch(() => false)
      if (modified && !(await confirm(e, 'transfer.confirm.discardLocal', `${copy.connectionName}: ${copy.remotePath}`, 'transfer.confirm.discardLocalAction'))) return null
      return manager.refreshWorkCopy(localPath)
    })
  )
  on(C.readRemoteText, (e, raw) =>
    respond(async () => {
      const target = readRemoteTextSchema.parse(raw)
      if ('localPath' in target) {
        const copy = await manager.workCopy(target.localPath)
        if (!copy) throw new TransferError('notWorkCopy')
        await ensureSession(e, copy.connectionId)
        return manager.readRemoteText(copy.connectionId, copy.remotePath)
      }
      await ensureSession(e, target.connectionId)
      return manager.readRemoteText(target.connectionId, target.remotePath)
    })
  )
}
