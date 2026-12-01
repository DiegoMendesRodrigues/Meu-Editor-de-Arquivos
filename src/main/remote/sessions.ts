// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Sessões do console remoto (SSH pelo ssh2 e Telnet próprio), por janela dona: no máximo 10 por janela; fecham
 * quando a janela fecha ou recarrega. A saída vai ao Renderer em blocos agrupados (~16 ms, até 64 KB) e, acima
 * de 1 MB ainda não confirmado pelo Renderer, o fluxo do servidor é pausado até a tela alcançar.
 *
 * A chave do servidor SSH é sempre conferida contra `remote-known-hosts.json`: desconhecida → janela nativa
 * (confiar ou cancelar); igual → segue; diferente → bloqueia, com alerta. Os algoritmos são os padrões do ssh2
 * (nada de SSH-1 nem algoritmos enfraquecidos). Agente: `SSH_AUTH_SOCK` no Linux, o pipe do OpenSSH no Windows.
 */
import { randomBytes } from 'node:crypto'
import { readFile } from 'node:fs/promises'
import type { Socket } from 'node:net'
import { StringDecoder } from 'node:string_decoder'
import ssh2 from 'ssh2'
import type { ClientChannel } from 'ssh2'
import { REMOTE_LIMITS, type RemoteErrorCode, type RemoteEvent, type RemoteOpenInput, type RemoteSessionInfo, type RemoteSettings } from '@shared/remote'
import { sshFingerprint } from '../transfer/providers/sftp'
import { logFileName, pruneLogs, SessionLog } from './logs'
import { networkError, openTunnel, RemoteError } from './proxy'
import type { RemoteSecrets, RemoteSecretStore } from './secrets'
import { hostPortOf, type KnownHosts, type RemoteProfiles, type StoredRemoteProfile } from './store'
import { TelnetProtocol } from './telnet'

const { Client, utils } = ssh2

/** Dono das sessões (o webContents, no app; um objeto qualquer nos testes). */
export interface SessionOwner {
  isDestroyed(): boolean
  once(event: 'destroyed', listener: () => void): unknown
  on(event: 'did-start-navigation', listener: (details: { isMainFrame: boolean; isSameDocument: boolean }) => void): unknown
}

export interface SessionPrompts {
  /** Chave desconhecida: o usuário decide numa janela nativa. */
  hostKeyUnknown(owner: SessionOwner, hostPort: string, algorithm: string, fingerprint: string): Promise<boolean>
  /** Chave diferente da confiada: só avisa (a conexão é bloqueada). */
  hostKeyChanged(owner: SessionOwner, hostPort: string, expected: string, received: string): Promise<void>
  /** Primeira ativação de um registro local: aviso de dados sensíveis. */
  logWarning(owner: SessionOwner): Promise<boolean>
}

export interface SessionDeps {
  profiles: RemoteProfiles
  secrets: RemoteSecretStore
  knownHosts: KnownHosts
  settings: { get(): Promise<RemoteSettings>; logWarningAccepted(): Promise<boolean>; acceptLogWarning(): Promise<void> }
  prompts: SessionPrompts
  emit(owner: SessionOwner, event: RemoteEvent): void
  logsDir(): string
  /** Caminho do agente SSH do sistema (null = sem agente). */
  agentPath?: () => string | null
  flushMs?: number
}

/** Ligação com o servidor depois de conectada (SSH ou Telnet). */
interface Link {
  write(data: string): void
  resize(cols: number, rows: number): void
  pause(): void
  resume(): void
  close(): void
}

interface Session {
  id: string
  owner: SessionOwner
  profile: StoredRemoteProfile
  info: RemoteSessionInfo
  link: Link | null
  /** Incrementado a cada conexão: eventos de uma ligação antiga são ignorados. */
  generation: number
  size: { cols: number; rows: number }
  decoder: StringDecoder
  queue: string
  timer: NodeJS.Timeout | null
  pending: number
  paused: boolean
  log: SessionLog | null
}

export function defaultAgentPath(): string | null {
  if (process.platform === 'win32') return '\\\\.\\pipe\\openssh-ssh-agent'
  return process.env['SSH_AUTH_SOCK'] || null
}

/** Erro do ssh2 → código do console (sem a mensagem do servidor). */
export function sshError(err: unknown): RemoteError {
  if (err instanceof RemoteError) return err
  const e = err as { level?: string; message?: string; code?: string }
  if (e?.code) return networkError(err)
  const msg = String(e?.message ?? '')
  if (e?.level === 'client-authentication') return new RemoteError('auth')
  if (e?.level === 'client-timeout' || /timed out/i.test(msg)) return new RemoteError('timeout')
  if (/no matching|handshake failed|unsupported/i.test(msg)) return new RemoteError('algorithm')
  if (/agent/i.test(msg)) return new RemoteError('agentUnavailable')
  return new RemoteError('failed')
}

const newSessionId = (): string => `s${randomBytes(8).toString('hex')}`

export class RemoteSessions {
  private sessions = new Map<string, Session>()
  private watched = new WeakSet<SessionOwner>()

  constructor(private readonly deps: SessionDeps) {}

  private get flushMs(): number {
    return this.deps.flushMs ?? 16
  }

  list(owner: SessionOwner): RemoteSessionInfo[] {
    return [...this.sessions.values()].filter((s) => s.owner === owner).map((s) => ({ ...s.info }))
  }

  private own(owner: SessionOwner, sessionId: string): Session {
    const s = this.sessions.get(sessionId)
    if (!s || s.owner !== owner) throw new RemoteError('notFound')
    return s
  }

  private watch(owner: SessionOwner): void {
    if (this.watched.has(owner)) return
    this.watched.add(owner)
    const closeAll = (): void => {
      for (const s of [...this.sessions.values()]) if (s.owner === owner) void this.dispose(s, 'janela fechada')
    }
    owner.once('destroyed', closeAll)
    owner.on('did-start-navigation', (d) => {
      if (d.isMainFrame && !d.isSameDocument) closeAll()
    })
  }

  /** Passa a sessão para outra janela (aba destacada ou trazida de volta); só a dona atual pode entregar. */
  transfer(from: SessionOwner, to: SessionOwner, sessionId: string): boolean {
    const s = this.sessions.get(sessionId)
    if (!s || s.owner !== from || to.isDestroyed()) return false
    s.owner = to
    this.watch(to)
    // A saída pausada esperava a confirmação da janela antiga: recomeça do zero na nova.
    s.pending = 0
    if (s.paused) {
      s.paused = false
      s.link?.resume?.()
    }
    this.emitState(s)
    return true
  }

  private emitState(s: Session): void {
    if (!s.owner.isDestroyed()) this.deps.emit(s.owner, { type: 'state', session: { ...s.info } })
  }

  async open(owner: SessionOwner, input: RemoteOpenInput): Promise<RemoteSessionInfo> {
    const count = [...this.sessions.values()].filter((s) => s.owner === owner).length
    if (count >= REMOTE_LIMITS.sessions) throw new RemoteError('tooMany')
    const profile = await this.deps.profiles.get(input.profileId)
    if (!profile) throw new RemoteError('notFound')
    const id = newSessionId()
    const s: Session = {
      id,
      owner,
      profile,
      info: { sessionId: id, profileId: profile.id, name: profile.name, protocol: profile.protocol, host: profile.host, port: profile.port, state: 'connecting', logging: false },
      link: null,
      generation: 0,
      size: { cols: input.cols, rows: input.rows },
      decoder: new StringDecoder('utf8'),
      queue: '',
      timer: null,
      pending: 0,
      paused: false,
      log: null
    }
    this.sessions.set(id, s)
    this.watch(owner)
    try {
      await this.connect(s, input)
    } catch (err) {
      this.sessions.delete(id)
      throw err
    }
    return { ...s.info }
  }

  /** Reconecta a mesma aba (mesmo id), com o perfil atual. */
  async reconnect(owner: SessionOwner, sessionId: string, input: Omit<RemoteOpenInput, 'profileId'>): Promise<RemoteSessionInfo> {
    const s = this.own(owner, sessionId)
    const profile = await this.deps.profiles.get(s.profile.id)
    if (!profile) throw new RemoteError('notFound')
    this.dropLink(s)
    s.profile = profile
    s.size = { cols: input.cols, rows: input.rows }
    s.info = { ...s.info, name: profile.name, host: profile.host, port: profile.port, state: 'connecting' }
    delete s.info.error
    this.emitState(s)
    try {
      await this.connect(s, { ...input, profileId: profile.id })
    } catch (err) {
      s.info = { ...s.info, state: 'error', error: (err instanceof RemoteError ? err.code : 'failed') as RemoteErrorCode }
      this.emitState(s)
      throw err
    }
    return { ...s.info }
  }

  private async connect(s: Session, input: RemoteOpenInput): Promise<void> {
    const settings = await this.deps.settings.get()
    const profile = s.profile
    if (profile.protocol === 'telnet' && !settings.telnetEnabled) throw new RemoteError('telnetDisabled')
    const stored = await this.deps.secrets.get(profile.id)
    const secrets: RemoteSecrets = { ...stored, ...(input.password ? { password: input.password } : {}), ...(input.passphrase ? { passphrase: input.passphrase } : {}) }
    if (profile.protocol === 'ssh') this.checkCredentials(profile, secrets)

    s.generation++
    const generation = s.generation
    const onData = (buf: Buffer): void => {
      if (s.generation === generation) this.output(s, buf)
    }
    const onClose = (code?: RemoteErrorCode): void => {
      if (s.generation !== generation || !this.sessions.has(s.id)) return
      this.flush(s)
      s.link = null
      s.info = { ...s.info, state: code ? 'error' : 'closed', ...(code ? { error: code } : {}) }
      void s.log?.close(code ? `sessão encerrada (${code})` : 'sessão encerrada')
      s.log = null
      s.info.logging = false
      this.emitState(s)
    }

    const sock = await openTunnel({ host: profile.host, port: profile.port }, profile.proxy, secrets.proxyPassword ?? '', profile.timeoutMs)
    try {
      s.link = profile.protocol === 'ssh' ? await this.connectSsh(s, sock, secrets, onData, onClose) : this.connectTelnet(s, sock, onData, onClose)
    } catch (err) {
      sock.destroy()
      throw err
    }
    s.info = { ...s.info, state: 'connected' }
    await this.deps.profiles.patch(profile.id, { lastUsedAt: Date.now() })
    // Segredos digitados agora: guardados (ou só na memória) depois de uma conexão bem-sucedida.
    if (profile.protocol === 'ssh' && (input.password || input.passphrase)) {
      await this.deps.secrets.set(profile.id, { ...(input.password ? { password: input.password } : {}), ...(input.passphrase ? { passphrase: input.passphrase } : {}) }, !!input.remember)
    }
    if (profile.log === 'output') await this.startLog(s).catch(() => {})
    this.emitState(s)
  }

  private checkCredentials(profile: StoredRemoteProfile, secrets: RemoteSecrets): void {
    if (profile.authentication === 'password' && !secrets.password) throw new RemoteError('passwordMissing')
    if (profile.authentication === 'agent' && !(this.deps.agentPath ?? defaultAgentPath)()) throw new RemoteError('agentUnavailable')
    if (profile.authentication === 'private-key') {
      if (!secrets.privateKey) throw new RemoteError('keyMissing')
      const parsed = utils.parseKey(secrets.privateKey, secrets.passphrase)
      if (parsed instanceof Error) {
        if (!secrets.passphrase && /passphrase|encrypted/i.test(parsed.message)) throw new RemoteError('passphraseMissing')
        throw new RemoteError('keyInvalid')
      }
    }
  }

  private connectSsh(s: Session, sock: Socket, secrets: RemoteSecrets, onData: (b: Buffer) => void, onClose: (code?: RemoteErrorCode) => void): Promise<Link> {
    const profile = s.profile
    const hostPort = hostPortOf(profile.host, profile.port)
    return new Promise<Link>((resolve, reject) => {
      const client = new Client()
      let settled = false
      let hostKeyError: RemoteError | null = null
      const fail = (err: unknown): void => {
        if (settled) return
        settled = true
        client.end()
        reject(hostKeyError ?? sshError(err))
      }
      client.on('error', (err) => {
        if (!settled) fail(err)
        else onClose(sshError(err).code)
      })
      client.on('keyboard-interactive', (_n, _i, _l, prompts, finish) => {
        // Servidores que pedem a senha por "keyboard-interactive": só a senha do perfil, uma vez.
        finish(prompts.length === 1 && secrets.password ? [secrets.password] : [])
      })
      client.on('ready', () => {
        client.shell({ term: profile.term, cols: s.size.cols, rows: s.size.rows }, (err, stream: ClientChannel) => {
          if (err) return fail(err)
          settled = true
          stream.on('data', onData)
          stream.stderr.on('data', onData)
          stream.on('close', () => {
            onClose()
            client.end()
          })
          client.on('close', () => onClose())
          resolve({
            write: (data) => void stream.write(data),
            resize: (cols, rows) => stream.setWindow(rows, cols, 0, 0),
            pause: () => void stream.pause(),
            resume: () => void stream.resume(),
            close: () => {
              stream.close()
              client.end()
            }
          })
        })
      })
      client.on('close', () => fail(new RemoteError('closed')))
      const agent = profile.authentication === 'agent' ? (this.deps.agentPath ?? defaultAgentPath)() : null
      try {
        client.connect({
          sock,
          username: profile.username,
          readyTimeout: profile.timeoutMs,
          keepaliveInterval: profile.keepaliveSec * 1000,
          keepaliveCountMax: 3,
          ...(profile.authentication === 'password' ? { password: secrets.password ?? '', tryKeyboard: true } : {}),
          ...(profile.authentication === 'private-key' ? { privateKey: secrets.privateKey!, ...(secrets.passphrase ? { passphrase: secrets.passphrase } : {}) } : {}),
          ...(agent ? { agent } : {}),
          hostVerifier: (key: Buffer, verify: (ok: boolean) => void) => {
            const parsed = utils.parseKey(key)
            const algorithm = parsed instanceof Error ? 'desconhecido' : parsed.type
            const fingerprint = sshFingerprint(key)
            void (async () => {
              const check = await this.deps.knownHosts.check(hostPort, fingerprint)
              if (check.status === 'match') {
                await this.deps.knownHosts.trust(hostPort, algorithm, fingerprint)
                return verify(true)
              }
              if (check.status === 'changed') {
                hostKeyError = new RemoteError('hostKeyChanged', fingerprint)
                await this.deps.prompts.hostKeyChanged(s.owner, hostPort, check.expected.fingerprint, fingerprint)
                return verify(false)
              }
              if (await this.deps.prompts.hostKeyUnknown(s.owner, hostPort, algorithm, fingerprint)) {
                await this.deps.knownHosts.trust(hostPort, algorithm, fingerprint)
                return verify(true)
              }
              hostKeyError = new RemoteError('cancelled')
              verify(false)
            })().catch(() => verify(false))
          }
        })
      } catch (err) {
        fail(err)
      }
    })
  }

  private connectTelnet(s: Session, sock: Socket, onData: (b: Buffer) => void, onClose: (code?: RemoteErrorCode) => void): Link {
    const protocol = new TelnetProtocol(s.profile.term)
    protocol.resize(s.size.cols, s.size.rows)
    sock.on('data', (chunk: Buffer) => {
      const { data, reply } = protocol.receive(chunk)
      if (reply.length) sock.write(reply)
      if (data.length) onData(data)
    })
    sock.on('error', (err) => onClose(networkError(err).code))
    sock.on('close', () => onClose())
    sock.setKeepAlive(true, 30_000)
    return {
      write: (text) => void sock.write(protocol.encodeInput(text)),
      resize: (cols, rows) => {
        const b = protocol.resize(cols, rows)
        if (b) sock.write(b)
      },
      pause: () => void sock.pause(),
      resume: () => void sock.resume(),
      close: () => sock.destroy()
    }
  }

  // ---------- Saída com agrupamento e contrapressão ----------

  private output(s: Session, buf: Buffer): void {
    s.log?.write(buf)
    s.queue += s.decoder.write(buf)
    if (s.queue.length >= REMOTE_LIMITS.chunkBytes) this.flush(s)
    else s.timer ??= setTimeout(() => this.flush(s), this.flushMs)
  }

  private flush(s: Session): void {
    if (s.timer) clearTimeout(s.timer)
    s.timer = null
    while (s.queue.length) {
      const data = s.queue.slice(0, REMOTE_LIMITS.chunkBytes)
      s.queue = s.queue.slice(data.length)
      const bytes = Buffer.byteLength(data)
      s.pending += bytes
      if (!s.owner.isDestroyed()) this.deps.emit(s.owner, { type: 'data', sessionId: s.id, data, bytes })
    }
    if (!s.paused && s.pending > REMOTE_LIMITS.pendingBytes && s.link) {
      s.paused = true
      s.link.pause()
    }
  }

  ack(owner: SessionOwner, sessionId: string, bytes: number): void {
    const s = this.own(owner, sessionId)
    s.pending = Math.max(0, s.pending - bytes)
    if (s.paused && s.pending <= REMOTE_LIMITS.pendingBytes / 2) {
      s.paused = false
      s.link?.resume()
    }
  }

  /** Quanto ainda falta o Renderer confirmar (testes). */
  pendingOf(sessionId: string): { pending: number; paused: boolean } {
    const s = this.sessions.get(sessionId)
    return { pending: s?.pending ?? 0, paused: !!s?.paused }
  }

  write(owner: SessionOwner, sessionId: string, data: string): void {
    const s = this.own(owner, sessionId)
    if (!s.link) throw new RemoteError('closed')
    s.link.write(data)
  }

  resize(owner: SessionOwner, sessionId: string, cols: number, rows: number): void {
    const s = this.own(owner, sessionId)
    s.size = { cols, rows }
    s.link?.resize(cols, rows)
  }

  // ---------- Registro local ----------

  private async startLog(s: Session): Promise<boolean> {
    if (s.log) return true
    if (!(await this.deps.settings.logWarningAccepted())) {
      if (!(await this.deps.prompts.logWarning(s.owner))) return false
      await this.deps.settings.acceptLogWarning()
    }
    const settings = await this.deps.settings.get()
    const dir = this.deps.logsDir()
    await pruneLogs(dir, settings.logRetentionDays)
    const name = logFileName(s.profile.name, s.profile.host, new Date(), s.id)
    s.log = await SessionLog.open(dir, name, `Meu Editor de Arquivos: ${s.profile.protocol.toUpperCase()} ${s.profile.host}:${s.profile.port} (${s.profile.name})`, settings.logMaxMb * 1024 * 1024)
    s.info = { ...s.info, logging: true }
    return true
  }

  async setLogging(owner: SessionOwner, sessionId: string, on: boolean): Promise<RemoteSessionInfo> {
    const s = this.own(owner, sessionId)
    if (on && s.link) await this.startLog(s)
    if (!on && s.log) {
      await s.log.close('registro desligado')
      s.log = null
      s.info = { ...s.info, logging: false }
    }
    this.emitState(s)
    return { ...s.info }
  }

  // ---------- Encerramento ----------

  private dropLink(s: Session): void {
    s.generation++
    const link = s.link
    s.link = null
    if (s.timer) clearTimeout(s.timer)
    s.timer = null
    s.queue = ''
    s.pending = 0
    s.paused = false
    try {
      link?.close()
    } catch {
      // já fechada
    }
  }

  private async dispose(s: Session, reason: string): Promise<void> {
    this.sessions.delete(s.id)
    this.dropLink(s)
    const log = s.log
    s.log = null
    await log?.close(reason)
  }

  async close(owner: SessionOwner, sessionId: string): Promise<void> {
    await this.dispose(this.own(owner, sessionId), 'sessão fechada')
  }

  async closeAll(): Promise<void> {
    for (const s of [...this.sessions.values()]) await this.dispose(s, 'aplicativo encerrado')
  }
}

/** Lê uma chave privada escolhida no diálogo (limite de tamanho; só formatos que o ssh2 entende). */
export async function readPrivateKey(path: string): Promise<string> {
  const text = await readFile(path, 'utf8')
  if (text.length > REMOTE_LIMITS.privateKeyBytes) throw new RemoteError('keyInvalid')
  if (!/-----BEGIN [A-Z0-9 ]*PRIVATE KEY-----/.test(text) && !/^PuTTY-User-Key-File-/m.test(text)) throw new RemoteError('keyInvalid')
  return text
}
