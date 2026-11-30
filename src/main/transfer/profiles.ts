// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Perfis de conexão (sem segredos) em `userData/transfer-connections.json`, com versão para migrações futuras.
 * Gravação atômica (temporário + rename). Um arquivo inválido é copiado para um backup antes de qualquer nova
 * gravação, para não sobrescrever em silêncio dados que talvez ainda sirvam.
 * Este módulo não depende do Electron: o disco é injetado (testes).
 */
import { randomBytes } from 'node:crypto'
import { z } from 'zod'
import { connectionIdSchema, profileInputSchema, TRANSFER_LIMITS, TRANSFER_PROTOCOLS, type TransferConnectionProfile, type TransferProfileInput } from '@shared/transfer'
import { TransferError } from './errors'

export type StoredProfile = Omit<TransferConnectionProfile, 'secrets'> & {
  /** Cadeia do certificado FTPS aceito explicitamente (PEM, público). */
  tlsPinnedChain?: string[]
}

export interface ProfilesStorage {
  read(): Promise<string | null>
  write(text: string): Promise<void>
  /** Guarda uma cópia do arquivo inválido (antes de gravar por cima). */
  backup(text: string): Promise<void>
}

const storedSchema = z.object({
  id: connectionIdSchema,
  name: z.string().min(1).max(TRANSFER_LIMITS.profileName),
  protocol: z.enum(TRANSFER_PROTOCOLS),
  host: z.string().min(1).max(TRANSFER_LIMITS.host),
  port: z.number().int().min(1).max(65535),
  username: z.string().min(1).max(TRANSFER_LIMITS.username),
  authentication: z.enum(['password', 'private-key']),
  remoteDirectory: z.string().max(TRANSFER_LIMITS.path),
  localDirectory: z.string().max(TRANSFER_LIMITS.path).optional(),
  timeoutMs: z.number().int().min(1000).max(TRANSFER_LIMITS.timeoutMs),
  maxConcurrentTransfers: z.number().int().min(1).max(TRANSFER_LIMITS.maxConcurrentPerConnection),
  passiveMode: z.boolean().optional(),
  tlsMode: z.enum(['explicit', 'implicit']).optional(),
  tlsPinnedFingerprint: z.string().max(128).optional(),
  tlsPinnedChain: z.array(z.string().max(16_384)).max(5).optional(),
  sshHostKeyFingerprint: z.string().max(256).optional(),
  publishOnSave: z.boolean().optional(),
  createdAt: z.number(),
  updatedAt: z.number(),
  lastUsedAt: z.number().optional()
})

interface StoredFile {
  version: 1
  connections: StoredProfile[]
}

export const newConnectionId = (): string => `c${Date.now().toString(36)}${randomBytes(6).toString('hex')}`

export class ProfilesRepository {
  private profiles: StoredProfile[] | null = null
  private loading: Promise<StoredProfile[]> | null = null
  private writing: Promise<void> = Promise.resolve()
  /** Texto original de um arquivo inválido, ainda sem backup. */
  private invalidText: string | null = null

  constructor(
    private readonly storage: ProfilesStorage,
    private readonly onError: (message: string) => void = () => {},
    private readonly now: () => number = Date.now
  ) {}

  private load(): Promise<StoredProfile[]> {
    if (this.profiles) return Promise.resolve(this.profiles)
    this.loading ??= this.readFromDisk().then((list) => (this.profiles = list))
    return this.loading
  }

  private async readFromDisk(): Promise<StoredProfile[]> {
    const text = await this.storage.read()
    if (!text) return []
    try {
      const data = JSON.parse(text) as Partial<StoredFile>
      if (data.version !== 1 || !Array.isArray(data.connections)) throw new Error('versão ou formato desconhecido')
      const out: StoredProfile[] = []
      const ids = new Set<string>()
      for (const raw of data.connections) {
        const parsed = storedSchema.safeParse(raw)
        if (!parsed.success || ids.has(parsed.data.id)) {
          this.invalidText = text
          continue
        }
        ids.add(parsed.data.id)
        out.push(parsed.data as StoredProfile)
      }
      if (this.invalidText) this.onError('perfis de transferência com entradas inválidas (mantido backup)')
      return out
    } catch (err) {
      this.invalidText = text
      this.onError(`arquivo de perfis de transferência inválido: ${err instanceof Error ? err.message : String(err)}`)
      return []
    }
  }

  private persist(): Promise<void> {
    this.writing = this.writing.then(async () => {
      if (this.invalidText !== null) {
        await this.storage.backup(this.invalidText)
        this.invalidText = null
      }
      const data: StoredFile = { version: 1, connections: this.profiles ?? [] }
      await this.storage.write(JSON.stringify(data, null, 2))
    })
    return this.writing
  }

  async list(): Promise<StoredProfile[]> {
    return [...(await this.load())].sort((a, b) => a.name.localeCompare(b.name))
  }

  async get(id: string): Promise<StoredProfile> {
    const found = (await this.load()).find((p) => p.id === id)
    if (!found) throw new TransferError('notFound')
    return found
  }

  /** Cria ou atualiza. As identidades confiadas (chave SSH, certificado) não vêm do Renderer: só mudam por `update`. */
  async save(raw: TransferProfileInput): Promise<StoredProfile> {
    const input = profileInputSchema.parse(raw)
    const list = await this.load()
    const now = this.now()
    const existing = input.id ? list.find((p) => p.id === input.id) : undefined
    if (input.id && !existing) throw new TransferError('notFound')
    if (!existing && list.length >= TRANSFER_LIMITS.profiles) throw new TransferError('invalidInput')
    const { id: _id, ...fields } = input
    let profile: StoredProfile
    if (existing) {
      // Trocar servidor, porta ou protocolo invalida a identidade aceita antes.
      const sameServer = existing.host === input.host && existing.port === input.port && existing.protocol === input.protocol && existing.tlsMode === input.tlsMode
      profile = {
        ...existing,
        ...fields,
        updatedAt: now,
        ...(input.protocol === 'ftps' ? {} : { tlsMode: undefined })
      }
      if (!sameServer) {
        delete profile.sshHostKeyFingerprint
        delete profile.tlsPinnedFingerprint
        delete profile.tlsPinnedChain
      }
      if (input.localDirectory === undefined) delete profile.localDirectory
      if (input.tlsMode === undefined) delete profile.tlsMode
    } else {
      profile = { id: newConnectionId(), ...fields, createdAt: now, updatedAt: now }
    }
    if (!profile.publishOnSave) delete profile.publishOnSave
    if (profile.protocol !== 'sftp') profile.passiveMode = true
    else delete profile.passiveMode
    this.profiles = existing ? list.map((p) => (p.id === profile.id ? profile : p)) : [...list, profile]
    await this.persist()
    return profile
  }

  /** Alterações feitas só pelo Main (identidade confiada, último uso). */
  async update(id: string, patch: Partial<Pick<StoredProfile, 'sshHostKeyFingerprint' | 'tlsPinnedFingerprint' | 'tlsPinnedChain' | 'lastUsedAt'>>): Promise<StoredProfile> {
    const list = await this.load()
    const current = list.find((p) => p.id === id)
    if (!current) throw new TransferError('notFound')
    const next: StoredProfile = { ...current, ...patch }
    for (const key of Object.keys(patch) as (keyof typeof patch)[]) if (patch[key] === undefined) delete next[key]
    this.profiles = list.map((p) => (p.id === id ? next : p))
    await this.persist()
    return next
  }

  async delete(id: string): Promise<void> {
    const list = await this.load()
    if (!list.some((p) => p.id === id)) throw new TransferError('notFound')
    this.profiles = list.filter((p) => p.id !== id)
    await this.persist()
  }
}
