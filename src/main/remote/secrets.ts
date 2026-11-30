// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Segredos dos perfis do console (senha, chave privada, frase secreta, senha do proxy): cofre próprio
 * `userData/remote-secrets.json` (safeStorage, via `createFileVault`), por id do perfil, ou só na memória quando o
 * usuário não quer lembrar ou o sistema não tem cofre. Nunca vão para os perfis, logs ou o Renderer.
 */
import type { RemoteSecretsInfo } from '@shared/remote'
import type { SecretVault } from '../api/secrets'

export const REMOTE_SECRET_NAMES = ['password', 'privateKey', 'passphrase', 'proxyPassword'] as const
export type RemoteSecretName = (typeof REMOTE_SECRET_NAMES)[number]
export type RemoteSecrets = Partial<Record<RemoteSecretName, string>>

const scopeOf = (profileId: string): string => `conn:${profileId}`

export class RemoteSecretStore {
  private memory = new Map<string, RemoteSecrets>()

  constructor(private readonly vault: SecretVault) {}

  isPersistent(): Promise<boolean> {
    return this.vault.isPersistent()
  }

  async get(profileId: string): Promise<RemoteSecrets> {
    const mem = this.memory.get(profileId) ?? {}
    const out: RemoteSecrets = {}
    for (const name of REMOTE_SECRET_NAMES) {
      const value = mem[name] ?? (await this.vault.get(scopeOf(profileId), name))
      if (value) out[name] = value
    }
    return out
  }

  /** Grava os segredos informados (os ausentes ficam como estão; texto vazio apaga). */
  async set(profileId: string, values: RemoteSecrets, remember: boolean): Promise<RemoteSecretsInfo> {
    const persistent = remember && (await this.isPersistent())
    const mem = { ...(this.memory.get(profileId) ?? {}) }
    for (const name of REMOTE_SECRET_NAMES) {
      const value = values[name]
      if (value === undefined) continue
      delete mem[name]
      if (!value) {
        await this.vault.delete(scopeOf(profileId), name)
        continue
      }
      if (persistent) await this.vault.set(scopeOf(profileId), name, value)
      else {
        mem[name] = value
        await this.vault.delete(scopeOf(profileId), name)
      }
    }
    if (Object.keys(mem).length > 0) this.memory.set(profileId, mem)
    else this.memory.delete(profileId)
    return this.info(profileId)
  }

  async clear(profileId: string): Promise<RemoteSecretsInfo> {
    this.memory.delete(profileId)
    await this.vault.deleteScope(scopeOf(profileId))
    return this.info(profileId)
  }

  /** O que está guardado só na memória (para copiar com a mesma escolha de lembrar). */
  isSessionOnly(profileId: string, name: RemoteSecretName): boolean {
    return !!this.memory.get(profileId)?.[name]
  }

  async info(profileId: string): Promise<RemoteSecretsInfo> {
    const mem = this.memory.get(profileId) ?? {}
    const stored = new Set(await this.vault.names(scopeOf(profileId)))
    const persistent = await this.isPersistent()
    const has = (name: RemoteSecretName): boolean => !!mem[name] || stored.has(name)
    const sessionOnly = REMOTE_SECRET_NAMES.some((n) => !!mem[n]) || (!persistent && REMOTE_SECRET_NAMES.some((n) => stored.has(n)))
    return { password: has('password'), privateKey: has('privateKey'), passphrase: has('passphrase'), proxyPassword: has('proxyPassword'), sessionOnly }
  }
}
