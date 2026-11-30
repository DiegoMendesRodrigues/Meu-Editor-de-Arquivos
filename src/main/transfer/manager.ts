// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Gerenciador da Transferência de Arquivos (Main): perfis, credenciais, sessões, fila e cópias de trabalho.
 *
 * - Conexões sob demanda. Cada perfil conectado tem uma sessão de navegação (um comando por vez); a conexão
 *   física fecha depois de um tempo sem uso e reabre sozinha na próxima operação (um único temporizador por
 *   sessão, sem consultas periódicas).
 * - Cada transferência usa uma conexão própria (até o limite do perfil), reaproveitada pela próxima tarefa da
 *   mesma conexão e fechada quando a fila dela esvazia. Cancelar uma transferência não derruba a navegação.
 * - As confirmações (chave SSH, certificado, FTP sem criptografia, substituir, excluir) ficam no IPC.
 */
import { lstat, mkdir, readdir, readFile, rm, stat } from 'node:fs/promises'
import { renameWithRetry } from '../fsRetry'
import { tmpdir } from 'node:os'
import { basename, join, relative, sep } from 'node:path'
import { randomBytes } from 'node:crypto'
import {
  TRANSFER_LIMITS,
  type TransferConnectionProfile,
  type TransferConnectionStatus,
  type TransferDirectoryListing,
  type TransferEvent,
  type TransferProfileInput,
  type TransferRemoteEntry,
  type TransferRemoteText,
  type TransferSettings,
  type TransferTask,
  type TransferWorkCopy
} from '@shared/transfer'
import type { TransferCredentialStore } from './credentials'
import { classifyError, TransferError } from './errors'
import { isSafeEntryName, isValidLocalName, joinRemote, normalizeRemotePath, remoteBaseName, remoteParent } from './paths'
import type { ProfilesRepository, StoredProfile } from './profiles'
import type { TransferConnectOptions, TransferOperationOptions, TransferProvider, TransferProviderFactory } from './provider'
import { isFinished, TransferQueue, type QueueJob } from './queue'
import { compareSnapshots, snapshotOf, type SnapshotComparison } from './remoteSnapshot'
import type { WorkCopyRegistry } from './workCopies'
import { probeCertificate, type CertificateInfo } from './providers/ftps'

export interface ManagerDeps {
  profiles: ProfilesRepository
  credentials: TransferCredentialStore
  workCopies: WorkCopyRegistry
  createProvider: TransferProviderFactory
  settings(): TransferSettings
  emit(event: TransferEvent): void
  /** Autoridades extras de teste (só fora do pacote). */
  extraCa?(): string[] | undefined
  log?(message: string): void
  /** Lê o certificado do servidor FTPS (injetável nos testes). */
  probe?(profile: StoredProfile): Promise<CertificateInfo>
  now?(): number
}

interface Session {
  provider: TransferProvider | null
  status: TransferConnectionStatus
  lock: Promise<unknown>
  idleTimer?: ReturnType<typeof setTimeout>
}

export interface PlannedUpload {
  connectionId: string
  files: { localPath: string; remotePath: string; size: number }[]
  directories: string[]
  conflicts: string[]
}

export interface PlannedDownload {
  connectionId: string
  files: { remotePath: string; localPath: string; size?: number }[]
  directories: string[]
  conflicts: string[]
}

const toPublic = (p: StoredProfile, secrets: TransferConnectionProfile['secrets']): TransferConnectionProfile => {
  const { tlsPinnedChain: _chain, ...rest } = p
  return { ...rest, secrets }
}

const exists = async (path: string): Promise<boolean> => {
  try {
    await lstat(path)
    return true
  } catch {
    return false
  }
}

export class TransferManager {
  private sessions = new Map<string, Session>()
  /** Conexões de transferência livres, por perfil. */
  private pools = new Map<string, TransferProvider[]>()
  private waiters = new Map<string, { resolve: (t: TransferTask) => void }>()
  readonly queue: TransferQueue
  private readonly now: () => number

  constructor(private readonly deps: ManagerDeps) {
    this.now = deps.now ?? Date.now
    this.queue = new TransferQueue({
      maxGlobal: () => this.deps.settings().maxConcurrentGlobal,
      maxPerConnection: (id) => this.profileCache.get(id)?.maxConcurrentTransfers ?? 1,
      keepFinished: () => this.deps.settings().keepFinishedTasks,
      emit: (event) => this.emit(event),
      onConnectionIdle: (id) => void this.closePool(id),
      log: (m) => this.deps.log?.(m),
      now: this.now
    })
  }

  /** Perfis já lidos (para os limites da fila, que precisam de resposta síncrona). */
  private profileCache = new Map<string, StoredProfile>()

  private emit(event: TransferEvent): void {
    if ((event.type === 'task-completed' || event.type === 'task-failed' || event.type === 'task-status') && isFinished(event.task)) {
      const waiter = this.waiters.get(event.task.id)
      if (waiter) {
        this.waiters.delete(event.task.id)
        waiter.resolve(event.task)
      }
    }
    this.deps.emit(event)
  }

  // ------------------------------------------------------------------ perfis

  private async profile(id: string): Promise<StoredProfile> {
    const p = await this.deps.profiles.get(id)
    this.profileCache.set(id, p)
    return p
  }

  async listConnections(): Promise<TransferConnectionProfile[]> {
    const list = await this.deps.profiles.list()
    const out: TransferConnectionProfile[] = []
    for (const p of list) {
      this.profileCache.set(p.id, p)
      out.push(toPublic(p, await this.deps.credentials.info(p.id)))
    }
    return out
  }

  async publicProfile(id: string): Promise<TransferConnectionProfile> {
    const p = await this.profile(id)
    return toPublic(p, await this.deps.credentials.info(id))
  }

  async saveConnection(input: TransferProfileInput): Promise<TransferConnectionProfile> {
    const before = input.id ? await this.profile(input.id).catch(() => null) : null
    const saved = await this.deps.profiles.save(input)
    this.profileCache.set(saved.id, saved)
    // Servidor, porta, usuário ou protocolo mudou: a sessão aberta não vale mais.
    if (before && (before.host !== saved.host || before.port !== saved.port || before.protocol !== saved.protocol || before.username !== saved.username || before.tlsMode !== saved.tlsMode)) {
      await this.disconnect(saved.id)
    }
    // Chave privada só existe no SFTP.
    if (saved.authentication === 'password') await this.deps.credentials.remove(saved.id, 'privateKey')
    this.emit({ type: 'connections-changed' })
    return this.publicProfile(saved.id)
  }

  async deleteConnection(id: string): Promise<void> {
    await this.profile(id)
    await this.disconnect(id)
    await this.deps.credentials.clear(id)
    await this.deps.workCopies.removeConnection(id)
    await this.deps.profiles.delete(id)
    this.profileCache.delete(id)
    this.sessions.delete(id)
    this.emit({ type: 'connections-changed' })
  }

  async trustHostKey(id: string, fingerprint: string): Promise<void> {
    this.profileCache.set(id, await this.deps.profiles.update(id, { sshHostKeyFingerprint: fingerprint }))
    this.emit({ type: 'connections-changed' })
  }

  async pinCertificate(id: string, cert: CertificateInfo): Promise<void> {
    this.profileCache.set(id, await this.deps.profiles.update(id, { tlsPinnedFingerprint: cert.fingerprint256, tlsPinnedChain: cert.chain }))
    this.emit({ type: 'connections-changed' })
  }

  async forgetServerIdentity(id: string): Promise<void> {
    await this.disconnect(id)
    this.profileCache.set(id, await this.deps.profiles.update(id, { sshHostKeyFingerprint: undefined, tlsPinnedFingerprint: undefined, tlsPinnedChain: undefined }))
    this.emit({ type: 'connections-changed' })
  }

  /** Certificado apresentado pelo servidor FTPS (sem login), para o usuário decidir se aceita. */
  async probe(id: string): Promise<CertificateInfo> {
    const p = await this.profile(id)
    if (p.protocol !== 'ftps') throw new TransferError('unsupportedOperation')
    if (this.deps.probe) return this.deps.probe(p)
    return probeCertificate(p.host, p.port, p.tlsMode ?? 'explicit', p.timeoutMs, { extraCa: this.deps.extraCa?.() })
  }

  // ------------------------------------------------------------------ conexões

  private async connectOptions(id: string): Promise<TransferConnectOptions> {
    const p = await this.profile(id)
    const credentials = await this.deps.credentials.get(id)
    if (p.authentication === 'password' && !credentials.password) throw new TransferError('credentialsMissing')
    if (p.authentication === 'private-key' && !credentials.privateKey) throw new TransferError('credentialsMissing')
    if (p.authentication === 'private-key') delete credentials.password
    else {
      delete credentials.privateKey
      delete credentials.passphrase
    }
    return {
      protocol: p.protocol,
      host: p.host,
      port: p.port,
      username: p.username,
      timeoutMs: p.timeoutMs,
      ...(p.tlsMode ? { tlsMode: p.tlsMode } : {}),
      credentials,
      trust: {
        ...(p.sshHostKeyFingerprint ? { sshHostKeyFingerprint: p.sshHostKeyFingerprint } : {}),
        ...(p.tlsPinnedFingerprint ? { tlsPinnedFingerprint: p.tlsPinnedFingerprint, tlsPinnedChain: p.tlsPinnedChain ?? [] } : {}),
        ...(this.deps.extraCa?.()?.length ? { extraCa: this.deps.extraCa()! } : {})
      }
    }
  }

  /** Abre uma conexão nova (para testar, navegar ou transferir). */
  private async openProvider(id: string): Promise<TransferProvider> {
    const options = await this.connectOptions(id)
    const provider = this.deps.createProvider(options.protocol)
    const started = this.now()
    try {
      await provider.connect(options)
    } catch (err) {
      await provider.close().catch(() => {})
      const e = classifyError(err, options.protocol)
      this.deps.log?.(`conexão ${options.protocol} recusada [${e.code}] em ${this.now() - started} ms`)
      throw e
    }
    return provider
  }

  async testConnection(id: string): Promise<void> {
    const provider = await this.openProvider(id)
    try {
      await provider.home()
    } finally {
      await provider.close().catch(() => {})
    }
  }

  statuses(): TransferConnectionStatus[] {
    return [...this.sessions.values()].map((s) => ({ ...s.status }))
  }

  status(id: string): TransferConnectionStatus {
    return { ...(this.sessions.get(id)?.status ?? { connectionId: id, state: 'disconnected' }) }
  }

  isConnected(id: string): boolean {
    return this.sessions.get(id)?.status.state === 'connected'
  }

  private setStatus(session: Session, status: TransferConnectionStatus): void {
    session.status = status
    this.emit({ type: 'connection-status', status: { ...status } })
  }

  async connect(id: string): Promise<TransferConnectionStatus> {
    const existing = this.sessions.get(id)
    if (existing?.status.state === 'connected') return { ...existing.status }
    if (existing?.status.state === 'connecting') throw new TransferError('alreadyConnected')
    const p = await this.profile(id)
    const session: Session = existing ?? { provider: null, status: { connectionId: id, state: 'disconnected' }, lock: Promise.resolve() }
    this.sessions.set(id, session)
    this.setStatus(session, { connectionId: id, state: 'connecting' })
    try {
      const provider = await this.openProvider(id)
      session.provider = provider
      const home = p.remoteDirectory ? normalizeRemotePath(p.remoteDirectory) : await provider.home()
      this.setStatus(session, { connectionId: id, state: 'connected', connectedAt: this.now(), homeDirectory: home })
      this.touch(id)
      this.profileCache.set(id, await this.deps.profiles.update(id, { lastUsedAt: this.now() }))
      return { ...session.status }
    } catch (err) {
      const e = classifyError(err, p.protocol)
      await session.provider?.close().catch(() => {})
      session.provider = null
      this.setStatus(session, { connectionId: id, state: e.code === 'credentialsMissing' || e.code.startsWith('ssh') || e.code.startsWith('tls') ? 'disconnected' : 'error', messageCode: e.code })
      throw e
    }
  }

  async disconnect(id: string): Promise<void> {
    this.queue.cancelConnection(id)
    await this.closePool(id)
    const session = this.sessions.get(id)
    if (!session) return
    clearTimeout(session.idleTimer)
    const provider = session.provider
    session.provider = null
    await provider?.close().catch(() => {})
    if (session.status.state !== 'disconnected') this.setStatus(session, { connectionId: id, state: 'disconnected' })
  }

  /** Reinicia o temporizador de inatividade da sessão de navegação. */
  private touch(id: string): void {
    const session = this.sessions.get(id)
    if (!session) return
    clearTimeout(session.idleTimer)
    const minutes = this.deps.settings().idleDisconnectMinutes
    session.idleTimer = setTimeout(() => {
      // Só a conexão física fecha; o perfil continua "conectado" e reabre na próxima operação.
      const provider = session.provider
      session.provider = null
      void provider?.close().catch(() => {})
    }, minutes * 60_000)
    session.idleTimer.unref?.()
  }

  /** Executa na sessão de navegação, um comando por vez; reabre a conexão se ela tiver caído. */
  private withSession<T>(id: string, fn: (provider: TransferProvider) => Promise<T>): Promise<T> {
    const session = this.sessions.get(id)
    if (!session || session.status.state !== 'connected') return Promise.reject(new TransferError('notConnected'))
    const run = async (): Promise<T> => {
      if (session.status.state !== 'connected') throw new TransferError('notConnected')
      if (!session.provider?.connected) {
        await session.provider?.close().catch(() => {})
        session.provider = await this.openProvider(id)
      }
      try {
        return await fn(session.provider)
      } catch (err) {
        const e = classifyError(err, session.provider?.protocol)
        // Conexão perdida no meio: uma nova tentativa com conexão nova.
        if ((e.code === 'hostUnreachable' || e.code === 'notConnected') && !session.provider?.connected) {
          session.provider = await this.openProvider(id)
          return await fn(session.provider)
        }
        throw e
      } finally {
        this.touch(id)
      }
    }
    const result = session.lock.then(run, run)
    session.lock = result.catch(() => {})
    return result
  }

  async listDirectory(id: string, path: string): Promise<TransferDirectoryListing> {
    const dir = normalizeRemotePath(path)
    const entries = await this.withSession(id, (p) => p.listDirectory(dir))
    entries.sort((a, b) => (a.type === 'directory') === (b.type === 'directory') ? a.name.localeCompare(b.name) : a.type === 'directory' ? -1 : 1)
    const truncated = entries.length > TRANSFER_LIMITS.listEntries
    return { path: dir, entries: truncated ? entries.slice(0, TRANSFER_LIMITS.listEntries) : entries, truncated }
  }

  stat(id: string, path: string): Promise<TransferRemoteEntry | null> {
    return this.withSession(id, (p) => p.stat(normalizeRemotePath(path)))
  }

  async createDirectory(id: string, path: string): Promise<void> {
    const target = normalizeRemotePath(path)
    if (target === '/' || !isSafeEntryName(remoteBaseName(target))) throw new TransferError('remotePathInvalid')
    await this.withSession(id, async (p) => {
      if (await p.stat(target)) throw new TransferError('alreadyExists')
      await p.createDirectory(target)
    })
  }

  async renameEntry(id: string, source: string, destination: string): Promise<void> {
    const from = normalizeRemotePath(source)
    const to = normalizeRemotePath(destination)
    if (from === '/' || to === '/' || from === to) throw new TransferError('remotePathInvalid')
    // Não move uma pasta para dentro dela mesma.
    if (to.startsWith(`${from}/`)) throw new TransferError('remotePathInvalid')
    await this.withSession(id, async (p) => {
      if (await p.stat(to)) throw new TransferError('alreadyExists')
      await p.rename(from, to)
    })
  }

  async deleteEntry(id: string, path: string, type: 'file' | 'directory'): Promise<void> {
    const target = normalizeRemotePath(path)
    if (target === '/') throw new TransferError('remotePathInvalid')
    await this.withSession(id, (p) => (type === 'directory' ? p.deleteDirectory(target) : p.deleteFile(target)))
  }

  // ------------------------------------------------------------------ fila

  private async acquire(id: string): Promise<TransferProvider> {
    const pool = this.pools.get(id) ?? []
    while (pool.length) {
      const p = pool.pop()!
      if (p.connected) return p
      await p.close().catch(() => {})
    }
    return this.openProvider(id)
  }

  private release(id: string, provider: TransferProvider): void {
    if (!provider.connected || !this.isConnected(id)) {
      void provider.close().catch(() => {})
      return
    }
    const pool = this.pools.get(id) ?? []
    pool.push(provider)
    this.pools.set(id, pool)
  }

  private async closePool(id: string): Promise<void> {
    const pool = this.pools.get(id) ?? []
    this.pools.delete(id)
    await Promise.all(pool.map((p) => p.close().catch(() => {})))
  }

  /** Tarefa que usa uma conexão de transferência própria. */
  private job(task: QueueJob['task'], work: (provider: TransferProvider, options: TransferOperationOptions) => Promise<void>): QueueJob {
    return {
      task,
      run: async (ctx) => {
        const provider = await this.acquire(task.connectionId)
        let ok = false
        try {
          if (ctx.signal.aborted) throw new TransferError('cancelled')
          ctx.transferring()
          await work(provider, { signal: ctx.signal, onProgress: ctx.progress })
          ok = true
        } finally {
          if (ok) this.release(task.connectionId, provider)
          else await provider.close().catch(() => {})
        }
      }
    }
  }

  /** Enfileira e espera o fim da tarefa. */
  private runAndWait(job: QueueJob): Promise<TransferTask> {
    const [id] = this.queue.add([job])
    const current = this.queue.get(id!)
    if (current && isFinished(current)) return Promise.resolve(current)
    return new Promise((resolve) => this.waiters.set(id!, { resolve }))
  }

  private throwIfFailed(task: TransferTask): void {
    if (task.status === 'completed') return
    throw new TransferError(task.status === 'cancelled' ? 'cancelled' : (task.errorCode ?? 'failed'), task.errorDetail)
  }

  listTasks(): TransferTask[] {
    return this.queue.list()
  }

  cancelTask(taskId: string): void {
    if (!this.queue.cancel(taskId)) throw new TransferError('notFound')
  }

  clearFinishedTasks(): void {
    this.queue.clearFinished()
  }

  // ------------------------------------------------------------------ envio

  /** Monta a lista de arquivos (pastas expandidas, links simbólicos ignorados) e os conflitos no servidor. */
  async planUpload(id: string, localPaths: string[], remoteDirectory: string): Promise<PlannedUpload> {
    const base = normalizeRemotePath(remoteDirectory)
    const files: PlannedUpload['files'] = []
    const directories: string[] = []
    const add = (localPath: string, remotePath: string, size: number): void => {
      files.push({ localPath, remotePath, size })
      if (files.length > TRANSFER_LIMITS.tasksPerBatch) throw new TransferError('tooManyFiles')
    }
    const walk = async (dir: string, remoteDir: string): Promise<void> => {
      directories.push(remoteDir)
      const children = await readdir(dir, { withFileTypes: true })
      for (const child of children) {
        if (child.isSymbolicLink()) continue
        const local = join(dir, child.name)
        const remote = joinRemote(remoteDir, child.name)
        if (child.isDirectory()) await walk(local, remote)
        else if (child.isFile()) add(local, remote, (await stat(local)).size)
      }
    }
    for (const localPath of localPaths) {
      const info = await lstat(localPath)
      if (info.isSymbolicLink()) continue
      const remote = joinRemote(base, basename(localPath))
      if (info.isDirectory()) await walk(localPath, remote)
      else if (info.isFile()) add(localPath, remote, info.size)
    }
    // Conflitos: lista cada pasta de destino uma vez.
    const conflicts: string[] = []
    const listing = new Map<string, Map<string, TransferRemoteEntry> | null>()
    const entriesOf = async (dir: string): Promise<Map<string, TransferRemoteEntry> | null> => {
      if (listing.has(dir)) return listing.get(dir)!
      let map: Map<string, TransferRemoteEntry> | null = null
      try {
        map = new Map((await this.withSession(id, (p) => p.listDirectory(dir))).map((e) => [e.name, e]))
      } catch (err) {
        if (classifyError(err).code !== 'notFound') throw err
      }
      listing.set(dir, map)
      return map
    }
    for (const f of files) {
      const existing = (await entriesOf(remoteParent(f.remotePath)))?.get(remoteBaseName(f.remotePath))
      if (existing?.type === 'directory') throw new TransferError('alreadyExists', f.remotePath)
      if (existing) conflicts.push(f.remotePath)
    }
    return { connectionId: id, files, directories, conflicts }
  }

  async enqueueUpload(plan: PlannedUpload): Promise<string[]> {
    const id = plan.connectionId
    // Cria as pastas antes, na ordem (pai antes do filho).
    for (const dir of [...new Set(plan.directories)].sort((a, b) => a.length - b.length)) {
      await this.withSession(id, async (p) => {
        const found = await p.stat(dir)
        if (found?.type === 'directory') return
        if (found) throw new TransferError('alreadyExists', dir)
        await p.createDirectory(dir)
      })
    }
    return this.queue.add(
      plan.files.map((f) =>
        this.job({ connectionId: id, direction: 'upload', name: basename(f.localPath), localPath: f.localPath, remotePath: f.remotePath, totalBytes: f.size }, (p, o) =>
          p.upload(f.localPath, f.remotePath, o)
        )
      )
    )
  }

  // ------------------------------------------------------------------ download

  async planDownload(id: string, items: { path: string; type: 'file' | 'directory' }[], localDirectory: string): Promise<PlannedDownload> {
    const files: PlannedDownload['files'] = []
    const directories: string[] = []
    const localFor = (dir: string, name: string): string => {
      if (!isValidLocalName(name)) throw new TransferError('localNameInvalid', name)
      return join(dir, name)
    }
    const add = (remotePath: string, localPath: string, size?: number): void => {
      files.push({ remotePath, localPath, ...(size !== undefined ? { size } : {}) })
      if (files.length > TRANSFER_LIMITS.tasksPerBatch) throw new TransferError('tooManyFiles')
    }
    const walk = async (remoteDir: string, localDir: string): Promise<void> => {
      directories.push(localDir)
      const entries = await this.withSession(id, (p) => p.listDirectory(remoteDir))
      for (const e of entries) {
        if (e.type === 'directory') await walk(e.path, localFor(localDir, e.name))
        else if (e.type === 'file') add(e.path, localFor(localDir, e.name), e.size)
        // Links simbólicos e tipos desconhecidos não são seguidos em downloads recursivos.
      }
    }
    for (const item of items) {
      const remote = normalizeRemotePath(item.path)
      const name = remoteBaseName(remote)
      if (item.type === 'directory') await walk(remote, localFor(localDirectory, name))
      else add(remote, localFor(localDirectory, name))
    }
    const conflicts: string[] = []
    for (const f of files) {
      if (!(await exists(f.localPath))) continue
      if ((await lstat(f.localPath)).isDirectory()) throw new TransferError('alreadyExists', f.localPath)
      conflicts.push(f.localPath)
    }
    return { connectionId: id, files, directories, conflicts }
  }

  /** Download para um arquivo parcial ao lado do destino, renomeado só no fim (nada pela metade com o nome final). */
  private async downloadTo(provider: TransferProvider, remotePath: string, localPath: string, options: TransferOperationOptions): Promise<void> {
    const part = `${localPath}.${randomBytes(4).toString('hex')}.part`
    try {
      await provider.download(remotePath, part, options)
      await renameWithRetry(part, localPath)
    } catch (err) {
      await rm(part, { force: true }).catch(() => {})
      throw err
    }
  }

  async enqueueDownload(plan: PlannedDownload): Promise<string[]> {
    for (const dir of plan.directories) await mkdir(dir, { recursive: true })
    return this.queue.add(
      plan.files.map((f) =>
        this.job(
          { connectionId: plan.connectionId, direction: 'download', name: basename(f.localPath), localPath: f.localPath, remotePath: f.remotePath, ...(f.size !== undefined ? { totalBytes: f.size } : {}) },
          (p, o) => this.downloadTo(p, f.remotePath, f.localPath, o)
        )
      )
    )
  }

  // ------------------------------------------------------------------ edição remota

  async openRemote(id: string, remotePath: string): Promise<TransferWorkCopy> {
    const path = normalizeRemotePath(remotePath)
    const entry = await this.stat(id, path)
    if (!entry) throw new TransferError('notFound')
    if (entry.type !== 'file') throw new TransferError('unsupportedOperation')
    const p = await this.profile(id)
    // Já existe cópia deste arquivo: baixa de novo por cima dela (o documento aberto é atualizado pelo monitor).
    const previous = await this.deps.workCopies.find(id, path)
    const localPath = previous?.localPath ?? (await this.deps.workCopies.allocate(remoteBaseName(path)))
    const task = await this.runAndWait(
      this.job({ connectionId: id, direction: 'download', name: remoteBaseName(path), localPath, remotePath: path, ...(entry.size !== undefined ? { totalBytes: entry.size } : {}) }, (provider, o) =>
        this.downloadTo(provider, path, localPath, o)
      )
    )
    this.throwIfFailed(task)
    const copy: TransferWorkCopy = {
      localPath,
      connectionId: id,
      connectionName: p.name,
      remotePath: path,
      ...snapshotFields(entry),
      downloadedAt: this.now()
    }
    await this.deps.workCopies.put(copy)
    this.emit({ type: 'work-copy-changed', workCopy: copy })
    return copy
  }

  async workCopy(localPath: string): Promise<TransferWorkCopy | null> {
    return this.deps.workCopies.get(localPath)
  }

  private async requireWorkCopy(localPath: string): Promise<TransferWorkCopy> {
    const copy = await this.deps.workCopies.get(localPath)
    if (!copy) throw new TransferError('notWorkCopy')
    await this.profile(copy.connectionId)
    return copy
  }

  /** Confere se o arquivo remoto mudou desde o download (ou a última publicação). */
  async checkPublish(localPath: string): Promise<{ copy: TransferWorkCopy; comparison: SnapshotComparison; current: TransferRemoteEntry | null }> {
    const copy = await this.requireWorkCopy(localPath)
    const current = await this.stat(copy.connectionId, copy.remotePath)
    const before = copy.remoteSize === undefined && copy.remoteModifiedAt === undefined ? null : { size: copy.remoteSize, modifiedAt: copy.remoteModifiedAt }
    const comparison: SnapshotComparison = current && current.type !== 'file' ? 'changed' : compareSnapshots(before, snapshotOf(current))
    return { copy, comparison, current }
  }

  /** Envia a cópia de trabalho; no SFTP, por um nome temporário e posix-rename (quando o servidor oferece). */
  async publishNow(localPath: string): Promise<{ copy: TransferWorkCopy; taskId: string }> {
    const copy = await this.requireWorkCopy(localPath)
    const id = copy.connectionId
    const size = (await stat(localPath)).size
    const task = await this.runAndWait(
      this.job({ connectionId: id, direction: 'upload', name: remoteBaseName(copy.remotePath), localPath, remotePath: copy.remotePath, totalBytes: size, publish: true }, async (p, o) => {
        if (p.replaceByRename) {
          const temp = joinRemote(remoteParent(copy.remotePath), `.${remoteBaseName(copy.remotePath)}.${randomBytes(4).toString('hex')}.mea-upload`)
          await p.upload(localPath, temp, o)
          if (await p.replaceByRename(temp, copy.remotePath)) return
          await p.deleteFile(temp).catch(() => {})
        }
        await p.upload(localPath, copy.remotePath, o)
      })
    )
    const taskId = task.id
    this.throwIfFailed(task)
    const after = await this.stat(id, copy.remotePath).catch(() => null)
    const updated: TransferWorkCopy = { ...copy, ...snapshotFields(after), publishedAt: this.now() }
    if (!after || after.size === undefined) delete updated.remoteSize
    if (!after || after.modifiedAt === undefined) delete updated.remoteModifiedAt
    await this.deps.workCopies.put(updated)
    this.emit({ type: 'work-copy-changed', workCopy: updated })
    return { copy: updated, taskId }
  }

  /** Baixa de novo a versão do servidor por cima da cópia de trabalho. */
  async refreshWorkCopy(localPath: string): Promise<TransferWorkCopy> {
    const copy = await this.requireWorkCopy(localPath)
    return this.openRemote(copy.connectionId, copy.remotePath)
  }

  /** Texto do arquivo remoto (até o limite), sem tocar na cópia de trabalho. */
  async readRemoteText(id: string, remotePath: string): Promise<TransferRemoteText> {
    const path = normalizeRemotePath(remotePath)
    const entry = await this.stat(id, path)
    if (!entry || entry.type !== 'file') throw new TransferError('notFound')
    if (entry.size !== undefined && entry.size > TRANSFER_LIMITS.compareBytes) throw new TransferError('tooLarge')
    const temp = join(tmpdir(), `mea-remote-${randomBytes(8).toString('hex')}`)
    try {
      const task = await this.runAndWait(
        this.job({ connectionId: id, direction: 'download', name: remoteBaseName(path), localPath: temp, remotePath: path, ...(entry.size !== undefined ? { totalBytes: entry.size } : {}) }, (p, o) =>
          p.download(path, temp, o)
        )
      )
      this.throwIfFailed(task)
      const buffer = await readFile(temp)
      if (buffer.length > TRANSFER_LIMITS.compareBytes) throw new TransferError('tooLarge')
      return { name: remoteBaseName(path), remotePath: path, content: buffer.toString('utf8').replace(/^﻿/, '') }
    } finally {
      await rm(temp, { force: true }).catch(() => {})
    }
  }

  // ------------------------------------------------------------------ encerramento

  /** Cancela as tarefas e fecha todas as conexões (fechamento do app). */
  async shutdown(): Promise<void> {
    this.queue.cancelAll()
    await Promise.race([this.queue.drain(), new Promise((r) => setTimeout(r, 3000))])
    for (const id of [...this.sessions.keys(), ...this.pools.keys()]) {
      await this.closePool(id)
      const session = this.sessions.get(id)
      if (session) {
        clearTimeout(session.idleTimer)
        await session.provider?.close().catch(() => {})
        session.provider = null
        session.status = { connectionId: id, state: 'disconnected' }
      }
    }
  }
}

const snapshotFields = (entry: TransferRemoteEntry | null): Pick<TransferWorkCopy, 'remoteSize' | 'remoteModifiedAt'> => ({
  ...(entry?.size !== undefined ? { remoteSize: entry.size } : {}),
  ...(entry?.modifiedAt !== undefined ? { remoteModifiedAt: entry.modifiedAt } : {})
})

/** Caminho relativo para mostrar em confirmações (evita caminhos enormes). */
export const shortLocal = (root: string, path: string): string => {
  const rel = relative(root, path)
  return rel && !rel.startsWith('..') ? rel.split(sep).join('/') : path
}
