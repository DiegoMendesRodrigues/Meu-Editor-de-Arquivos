// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * IPC do console SSH/Telnet. Toda entrada é validada com Zod e só a janela que abriu uma sessão pode usá-la.
 * Decisões de segurança ficam em janelas nativas do Main, que o Renderer não responde sozinho: confiar na chave
 * de um servidor desconhecido, chave trocada (bloqueia), ligar o Telnet, primeiro registro local e esquecer um
 * servidor. Segredos entram pelo Renderer só quando o usuário os digita e nunca voltam para ele.
 */
import { stat } from 'node:fs/promises'
import { BrowserWindow, dialog, shell, type IpcMainInvokeEvent, type WebContents } from 'electron'
import log from 'electron-log/main'
import { z, ZodError } from 'zod'
import {
  REMOTE_LIMITS,
  remoteHostPortSchema,
  remoteIdSchema,
  remoteOpenInputSchema,
  remoteProfileInputSchema,
  remoteReconnectInputSchema,
  remoteSecretsInputSchema,
  remoteSessionIdSchema,
  remoteSettingsSchema,
  remoteSizeSchema,
  type RemoteProfile,
  type RemoteResult
} from '@shared/remote'
import { RemoteChannels, RemoteEventChannels } from '@shared/remoteChannels'
import { TRANSFER_LIMITS, type TransferProfileInput } from '@shared/transfer'
import type { MessageKey } from '@shared/i18n'
import { tm } from '../i18n'
import { remoteKnownHosts, remoteLogsDir, remoteProfiles, remoteSecrets, remoteSettings } from '../remote'
import { RemoteError } from '../remote/proxy'
import { readPrivateKey, RemoteSessions, type SessionOwner } from '../remote/sessions'
import { hostPortOf, type StoredRemoteProfile } from '../remote/store'
import { setTransferEventTarget, transferCredentials, transferManager } from '../transfer'
import { handle } from './secure'

async function respond<T>(task: () => Promise<T>): Promise<RemoteResult<T>> {
  try {
    return { ok: true, data: await task() }
  } catch (err) {
    if (err instanceof ZodError) return { ok: false, code: 'invalidInput' }
    if (err instanceof RemoteError) return { ok: false, code: err.code, ...(err.detail && /^SHA256:/.test(err.detail) ? { detail: err.detail } : {}) }
    log.warn(`Console remoto: falha inesperada: ${err instanceof Error ? err.name : 'erro'}`)
    return { ok: false, code: 'failed' }
  }
}

const windowOf = (owner: WebContents | SessionOwner): BrowserWindow | null => BrowserWindow.fromWebContents(owner as WebContents)

async function messageBox(owner: WebContents | SessionOwner, options: Electron.MessageBoxOptions): Promise<number> {
  const win = windowOf(owner)
  const answer = win ? await dialog.showMessageBox(win, options) : await dialog.showMessageBox(options)
  return answer.response
}

/** Confirmação nativa (Cancelar é o padrão). */
async function confirm(owner: WebContents | SessionOwner, message: MessageKey, detail: string, action: MessageKey, params?: Record<string, string | number>): Promise<boolean> {
  const response = await messageBox(owner, {
    type: 'warning',
    title: tm('remote.confirm.title'),
    message: tm(message, params),
    detail,
    buttons: [tm('common.cancel'), tm(action)],
    defaultId: 0,
    cancelId: 0,
    noLink: true
  })
  return response === 1
}

export const remoteSessions = new RemoteSessions({
  profiles: remoteProfiles,
  secrets: remoteSecrets,
  knownHosts: remoteKnownHosts,
  settings: remoteSettings,
  logsDir: remoteLogsDir,
  emit: (owner, event) => {
    const wc = owner as WebContents
    if (!wc.isDestroyed()) wc.send(RemoteEventChannels.event, event)
  },
  prompts: {
    hostKeyUnknown: (owner, hostPort, algorithm, fingerprint) =>
      confirm(owner, 'remote.confirm.hostKeyUnknown', `${hostPort}\n\n${tm('remote.confirm.algorithm')}: ${algorithm}\n${tm('remote.confirm.fingerprint')}: ${fingerprint}\n\n${tm('remote.confirm.hostKeyUnknownDetail')}`, 'remote.confirm.trust'),
    hostKeyChanged: async (owner, hostPort, expected, received) => {
      await messageBox(owner, {
        type: 'error',
        title: tm('remote.confirm.title'),
        message: tm('remote.confirm.hostKeyChanged'),
        detail: `${hostPort}\n\n${tm('remote.confirm.expected')}: ${expected}\n${tm('remote.confirm.received')}: ${received}\n\n${tm('remote.confirm.hostKeyChangedDetail')}`,
        buttons: [tm('common.close')],
        noLink: true
      })
    },
    logWarning: (owner) => confirm(owner, 'remote.confirm.logWarning', tm('remote.confirm.logWarningDetail', { dir: remoteLogsDir() }), 'remote.confirm.logAction')
  }
})

async function toPublic(p: StoredRemoteProfile): Promise<RemoteProfile> {
  return { ...p, secrets: await remoteSecrets.info(p.id) }
}

/** Cria (ou atualiza) a conexão SFTP das Transferências ligada ao perfil SSH, com os mesmos segredos e chave. */
async function openSftp(profileId: string): Promise<{ connectionId: string }> {
  const p = await remoteProfiles.get(profileId)
  if (!p) throw new RemoteError('notFound')
  // As Transferências conectam direto, com senha ou chave: proxy e agente ficam só no console.
  if (p.protocol !== 'ssh' || p.proxy.type !== 'none' || p.authentication === 'agent') throw new RemoteError('sftpUnsupported')
  const existing = p.sftpConnectionId ? await transferManager.publicProfile(p.sftpConnectionId).catch(() => null) : null
  const input: TransferProfileInput = {
    ...(existing ? { id: existing.id } : {}),
    name: `${p.name} (SSH)`.slice(0, TRANSFER_LIMITS.profileName),
    protocol: 'sftp',
    host: p.host,
    port: p.port,
    username: p.username,
    authentication: p.authentication,
    remoteDirectory: existing?.remoteDirectory ?? '',
    timeoutMs: Math.min(p.timeoutMs, TRANSFER_LIMITS.timeoutMs),
    maxConcurrentTransfers: existing?.maxConcurrentTransfers ?? 1,
    publishOnSave: true
  }
  const saved = await transferManager.saveConnection(input)
  const secrets = await remoteSecrets.get(profileId)
  const copy = {
    ...(p.authentication === 'password' && secrets.password ? { password: secrets.password } : {}),
    ...(p.authentication === 'private-key' && secrets.privateKey ? { privateKey: secrets.privateKey } : {}),
    ...(p.authentication === 'private-key' && secrets.passphrase ? { passphrase: secrets.passphrase } : {})
  }
  if (Object.keys(copy).length) {
    const sessionOnly = (['password', 'privateKey', 'passphrase'] as const).some((n) => remoteSecrets.isSessionOnly(profileId, n))
    await transferCredentials.set(saved.id, copy, !sessionOnly)
  }
  const known = await remoteKnownHosts.get(hostPortOf(p.host, p.port))
  if (known && saved.sshHostKeyFingerprint !== known.fingerprint) await transferManager.trustHostKey(saved.id, known.fingerprint)
  if (p.sftpConnectionId !== saved.id) await remoteProfiles.patch(profileId, { sftpConnectionId: saved.id })
  return { connectionId: saved.id }
}

export function registerRemoteHandlers(): void {
  const C = RemoteChannels
  const on = (channel: string, fn: (e: IpcMainInvokeEvent, ...args: unknown[]) => Promise<unknown>): void => handle(channel, fn)

  on(C.info, () => respond(async () => ({ persistentSecrets: await remoteSecrets.isPersistent(), logsDirectory: remoteLogsDir() })))
  on(C.listProfiles, () => respond(async () => Promise.all((await remoteProfiles.list()).map(toPublic))))
  on(C.saveProfile, (_e, raw) =>
    respond(async () => {
      const input = remoteProfileInputSchema.parse(raw)
      try {
        return await toPublic(await remoteProfiles.save(input))
      } catch (err) {
        if ((err as { code?: string }).code === 'notFound') throw new RemoteError('notFound')
        throw err
      }
    })
  )
  on(C.deleteProfile, (e, raw) =>
    respond(async () => {
      const id = remoteIdSchema.parse(raw)
      const p = await remoteProfiles.get(id)
      if (!p) throw new RemoteError('notFound')
      if (!(await confirm(e.sender, 'remote.confirm.deleteProfile', `${p.name}\n${p.host}:${p.port}`, 'remote.confirm.deleteAction'))) return false
      await remoteSecrets.clear(id)
      return remoteProfiles.remove(id)
    })
  )
  on(C.setSecrets, (_e, raw) =>
    respond(async () => {
      const { profileId, remember, ...values } = remoteSecretsInputSchema.parse(raw)
      if (!(await remoteProfiles.get(profileId))) throw new RemoteError('notFound')
      return remoteSecrets.set(profileId, values, remember)
    })
  )
  on(C.pickPrivateKey, (e, rawId, rawRemember) =>
    respond(async () => {
      const id = remoteIdSchema.parse(rawId)
      const remember = z.boolean().parse(rawRemember)
      if (!(await remoteProfiles.get(id))) throw new RemoteError('notFound')
      const win = windowOf(e.sender)
      const options: Electron.OpenDialogOptions = { title: tm('remote.dialog.pickKey'), properties: ['openFile', 'showHiddenFiles'] }
      const result = win ? await dialog.showOpenDialog(win, options) : await dialog.showOpenDialog(options)
      if (result.canceled || !result.filePaths[0]) return null
      const path = result.filePaths[0]
      if ((await stat(path)).size > REMOTE_LIMITS.privateKeyBytes) throw new RemoteError('keyInvalid')
      // O conteúdo vai direto para o cofre: o Renderer só fica sabendo que existe uma chave guardada.
      return remoteSecrets.set(id, { privateKey: await readPrivateKey(path) }, remember)
    })
  )
  on(C.clearSecrets, (_e, raw) => respond(() => remoteSecrets.clear(remoteIdSchema.parse(raw))))
  on(C.listKnownHosts, () => respond(() => remoteKnownHosts.list()))
  on(C.forgetKnownHost, (e, raw) =>
    respond(async () => {
      const hostPort = remoteHostPortSchema.parse(raw)
      const known = await remoteKnownHosts.get(hostPort)
      if (!known) return false
      if (!(await confirm(e.sender, 'remote.confirm.forgetHost', `${hostPort}\n${known.fingerprint}`, 'remote.confirm.forgetAction'))) return false
      return remoteKnownHosts.forget(hostPort)
    })
  )
  on(C.getSettings, () => respond(() => remoteSettings.get()))
  on(C.setSettings, (e, raw) =>
    respond(async () => {
      const next = remoteSettingsSchema.parse(raw)
      const current = await remoteSettings.get()
      if (next.telnetEnabled && !current.telnetEnabled) {
        if (!(await confirm(e.sender, 'remote.confirm.telnet', tm('remote.confirm.telnetDetail'), 'remote.confirm.telnetAction'))) return current
      }
      await remoteSettings.set(next)
      return next
    })
  )
  on(C.open, (e, raw) => respond(() => remoteSessions.open(e.sender, remoteOpenInputSchema.parse(raw))))
  on(C.reconnect, (e, rawId, raw) => respond(() => remoteSessions.reconnect(e.sender, remoteSessionIdSchema.parse(rawId), remoteReconnectInputSchema.parse(raw))))
  on(C.write, (e, rawId, rawData) =>
    respond(async () => {
      remoteSessions.write(e.sender, remoteSessionIdSchema.parse(rawId), z.string().max(REMOTE_LIMITS.writeChars).parse(rawData))
      return true
    })
  )
  on(C.resize, (e, rawId, rawSize) =>
    respond(async () => {
      const { cols, rows } = remoteSizeSchema.parse(rawSize)
      remoteSessions.resize(e.sender, remoteSessionIdSchema.parse(rawId), cols, rows)
      return true
    })
  )
  on(C.ack, (e, rawId, rawBytes) =>
    respond(async () => {
      remoteSessions.ack(e.sender, remoteSessionIdSchema.parse(rawId), z.number().int().min(0).max(1 << 30).parse(rawBytes))
      return true
    })
  )
  on(C.close, (e, rawId) =>
    respond(async () => {
      await remoteSessions.close(e.sender, remoteSessionIdSchema.parse(rawId))
      return true
    })
  )
  on(C.setLogging, (e, rawId, rawOn) => respond(() => remoteSessions.setLogging(e.sender, remoteSessionIdSchema.parse(rawId), z.boolean().parse(rawOn))))
  on(C.openLogsFolder, () =>
    respond(async () => {
      const { mkdir } = await import('node:fs/promises')
      await mkdir(remoteLogsDir(), { recursive: true })
      return (await shell.openPath(remoteLogsDir())) === ''
    })
  )
  on(C.openSftp, (e, raw) =>
    respond(async () => {
      setTransferEventTarget(e.sender)
      return openSftp(remoteIdSchema.parse(raw))
    })
  )
}

/** Fechamento do app: encerra as sessões e fecha os registros. */
export async function shutdownRemoteSessions(): Promise<void> {
  await remoteSessions.closeAll().catch(() => {})
}
