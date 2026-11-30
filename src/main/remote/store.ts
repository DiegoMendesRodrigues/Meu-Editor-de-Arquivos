// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Arquivos JSON do console remoto na pasta de dados: perfis (`remote-connections.json`, sem segredos), servidores
 * conhecidos (`remote-known-hosts.json`) e configurações (`remote-settings.json`). Gravação atômica (temporário +
 * rename) e, para um arquivo inválido, uma cópia de segurança antes da primeira gravação por cima.
 * Este módulo não depende do Electron: o disco é injetado (testes).
 */
import { randomBytes } from 'node:crypto'
import { z } from 'zod'
import {
  DEFAULT_REMOTE_SETTINGS,
  REMOTE_AUTHS,
  REMOTE_LIMITS,
  REMOTE_LOG_MODES,
  REMOTE_PROTOCOLS,
  REMOTE_TERMS,
  remoteIdSchema,
  remoteProxySchema,
  remoteSettingsSchema,
  type RemoteKnownHost,
  type RemoteProfile,
  type RemoteProfileInput,
  type RemoteSettings
} from '@shared/remote'

export interface JsonStorage {
  read(): Promise<string | null>
  write(text: string): Promise<void>
  backup(text: string): Promise<void>
}

/** Um documento JSON versionado com validação; erros de leitura não apagam o arquivo antigo. */
class JsonDocument<T> {
  private value: T | null = null
  private loading: Promise<T> | null = null
  private writing: Promise<void> = Promise.resolve()
  private invalidText: string | null = null

  constructor(
    private readonly storage: JsonStorage,
    private readonly parse: (data: unknown) => T,
    private readonly empty: () => T,
    private readonly onError: (message: string) => void
  ) {}

  get(): Promise<T> {
    if (this.value) return Promise.resolve(this.value)
    this.loading ??= this.storage.read().then((text) => {
      let out = this.empty()
      if (text) {
        try {
          out = this.parse(JSON.parse(text))
        } catch (err) {
          this.invalidText = text
          this.onError(`arquivo inválido ignorado: ${err instanceof Error ? err.message : String(err)}`)
        }
      }
      this.value = out
      return out
    })
    return this.loading
  }

  async set(next: T): Promise<void> {
    this.value = next
    const text = JSON.stringify(next, null, 2)
    this.writing = this.writing
      .catch(() => {})
      .then(async () => {
        if (this.invalidText !== null) {
          await this.storage.backup(this.invalidText)
          this.invalidText = null
        }
        await this.storage.write(text)
      })
    await this.writing
  }
}

export type StoredRemoteProfile = Omit<RemoteProfile, 'secrets'>

const storedProfileSchema = z.object({
  id: remoteIdSchema,
  name: z.string().min(1).max(REMOTE_LIMITS.profileName),
  protocol: z.enum(REMOTE_PROTOCOLS),
  host: z.string().min(1).max(REMOTE_LIMITS.host),
  port: z.number().int().min(1).max(65535),
  username: z.string().max(REMOTE_LIMITS.username),
  authentication: z.enum(REMOTE_AUTHS),
  proxy: remoteProxySchema,
  term: z.enum(REMOTE_TERMS),
  timeoutMs: z.number().int().min(1000).max(REMOTE_LIMITS.timeoutMs),
  keepaliveSec: z.number().int().min(0).max(3600),
  log: z.enum(REMOTE_LOG_MODES),
  notes: z.string().max(REMOTE_LIMITS.notes),
  createdAt: z.number(),
  updatedAt: z.number(),
  lastUsedAt: z.number().optional(),
  sftpConnectionId: z.string().regex(/^[A-Za-z0-9_-]{1,64}$/).optional()
})

const profilesFileSchema = z.object({ version: z.literal(1), connections: z.array(storedProfileSchema).max(1000) })

export const newProfileId = (): string => `r${Date.now().toString(36)}${randomBytes(6).toString('hex')}`

export class RemoteProfiles {
  private doc: JsonDocument<StoredRemoteProfile[]>

  constructor(
    storage: JsonStorage,
    onError: (message: string) => void = () => {},
    private readonly now: () => number = Date.now
  ) {
    this.doc = new JsonDocument(
      { read: storage.read, backup: storage.backup, write: (text) => storage.write(JSON.stringify({ version: 1, connections: JSON.parse(text) }, null, 2)) },
      (data) => profilesFileSchema.parse(data).connections,
      () => [],
      onError
    )
  }

  list(): Promise<StoredRemoteProfile[]> {
    return this.doc.get().then((l) => [...l].sort((a, b) => a.name.localeCompare(b.name)))
  }

  async get(id: string): Promise<StoredRemoteProfile | null> {
    return (await this.doc.get()).find((p) => p.id === id) ?? null
  }

  /** Cria ou atualiza (o id vem do Main na criação). */
  async save(input: RemoteProfileInput): Promise<StoredRemoteProfile> {
    const list = await this.doc.get()
    const now = this.now()
    const existing = input.id ? list.find((p) => p.id === input.id) : undefined
    if (input.id && !existing) throw Object.assign(new Error('perfil inexistente'), { code: 'notFound' })
    const profile: StoredRemoteProfile = {
      ...(existing ?? { createdAt: now }),
      ...input,
      username: input.protocol === 'telnet' ? '' : input.username,
      // Telnet não tem chave nem agente: o login é digitado no terminal.
      authentication: input.protocol === 'telnet' ? 'password' : input.authentication,
      proxy: input.proxy.type === 'none' ? { type: 'none', host: '', port: 0, username: '' } : input.proxy,
      id: existing?.id ?? newProfileId(),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now
    }
    await this.doc.set(existing ? list.map((p) => (p.id === profile.id ? profile : p)) : [...list, profile])
    return profile
  }

  async patch(id: string, patch: Partial<Pick<StoredRemoteProfile, 'lastUsedAt' | 'sftpConnectionId'>>): Promise<void> {
    const list = await this.doc.get()
    if (!list.some((p) => p.id === id)) return
    await this.doc.set(list.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  }

  async remove(id: string): Promise<boolean> {
    const list = await this.doc.get()
    if (!list.some((p) => p.id === id)) return false
    await this.doc.set(list.filter((p) => p.id !== id))
    return true
  }
}

const knownHostSchema = z.object({
  hostPort: z.string().min(3).max(300),
  algorithm: z.string().max(64),
  fingerprint: z.string().max(256),
  firstSeen: z.number(),
  lastSeen: z.number()
})
const knownHostsFileSchema = z.object({ version: z.literal(1), hosts: z.array(knownHostSchema).max(5000) })

export type HostKeyCheck = { status: 'unknown' } | { status: 'match' } | { status: 'changed'; expected: RemoteKnownHost }

/** "host:porta" com IPv6 entre colchetes, como no known_hosts do OpenSSH. */
export const hostPortOf = (host: string, port: number): string => `${host.includes(':') ? `[${host.toLowerCase()}]` : host.toLowerCase()}:${port}`

export class KnownHosts {
  private doc: JsonDocument<RemoteKnownHost[]>

  constructor(
    storage: JsonStorage,
    onError: (message: string) => void = () => {},
    private readonly now: () => number = Date.now
  ) {
    this.doc = new JsonDocument(
      { read: storage.read, backup: storage.backup, write: (text) => storage.write(JSON.stringify({ version: 1, hosts: JSON.parse(text) }, null, 2)) },
      (data) => knownHostsFileSchema.parse(data).hosts,
      () => [],
      onError
    )
  }

  list(): Promise<RemoteKnownHost[]> {
    return this.doc.get().then((l) => [...l])
  }

  async check(hostPort: string, fingerprint: string): Promise<HostKeyCheck> {
    const entry = (await this.doc.get()).find((h) => h.hostPort === hostPort)
    if (!entry) return { status: 'unknown' }
    if (entry.fingerprint !== fingerprint) return { status: 'changed', expected: entry }
    return { status: 'match' }
  }

  async get(hostPort: string): Promise<RemoteKnownHost | null> {
    return (await this.doc.get()).find((h) => h.hostPort === hostPort) ?? null
  }

  /** Confia na chave (só para servidor desconhecido: uma chave trocada exige esquecer antes). */
  async trust(hostPort: string, algorithm: string, fingerprint: string): Promise<void> {
    const list = await this.doc.get()
    const existing = list.find((h) => h.hostPort === hostPort)
    if (existing && existing.fingerprint !== fingerprint) throw new Error('chave diferente da confiada')
    const now = this.now()
    const entry: RemoteKnownHost = existing ? { ...existing, lastSeen: now } : { hostPort, algorithm, fingerprint, firstSeen: now, lastSeen: now }
    await this.doc.set(existing ? list.map((h) => (h.hostPort === hostPort ? entry : h)) : [...list, entry])
  }

  async forget(hostPort: string): Promise<boolean> {
    const list = await this.doc.get()
    if (!list.some((h) => h.hostPort === hostPort)) return false
    await this.doc.set(list.filter((h) => h.hostPort !== hostPort))
    return true
  }
}

type StoredSettings = RemoteSettings & { logWarned?: boolean }

export class RemoteSettingsStore {
  private doc: JsonDocument<StoredSettings>

  constructor(storage: JsonStorage, onError: (message: string) => void = () => {}) {
    this.doc = new JsonDocument(
      storage,
      (data) => ({ ...DEFAULT_REMOTE_SETTINGS, ...remoteSettingsSchema.partial().extend({ logWarned: z.boolean().optional() }).parse(data) }),
      () => ({ ...DEFAULT_REMOTE_SETTINGS }),
      onError
    )
  }

  async get(): Promise<RemoteSettings> {
    const { telnetEnabled, logRetentionDays, logMaxMb } = await this.doc.get()
    return { telnetEnabled, logRetentionDays, logMaxMb }
  }

  async set(settings: RemoteSettings): Promise<void> {
    const current = await this.doc.get()
    await this.doc.set({ ...settings, ...(current.logWarned ? { logWarned: true } : {}) })
  }

  /** O aviso dos registros locais (podem conter dados sensíveis) já foi aceito uma vez. */
  async logWarningAccepted(): Promise<boolean> {
    return !!(await this.doc.get()).logWarned
  }

  async acceptLogWarning(): Promise<void> {
    await this.doc.set({ ...(await this.doc.get()), logWarned: true })
  }
}
