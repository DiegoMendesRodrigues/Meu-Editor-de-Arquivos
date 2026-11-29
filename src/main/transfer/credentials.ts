// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Segredos das conexões (senha, chave privada, frase secreta). Ficam no cofre próprio
 * `userData/transfer-secrets.json` (safeStorage), por id da conexão, ou só na memória quando o usuário não
 * quer lembrar ou o sistema não tem cofre (Linux sem chaveiro: o `createFileVault` já trata o "basic_text").
 * Nunca vão para os perfis, a sessão, a nuvem, os logs ou o Renderer.
 */
import type { TransferCredentials, TransferSecretsInfo } from '@shared/transfer'
import type { SecretVault } from '../api/secrets'

const NAMES = ['password', 'privateKey', 'passphrase'] as const
type SecretName = (typeof NAMES)[number]

const scopeOf = (connectionId: string): string => `conn:${connectionId}`

export class TransferCredentialStore {
  /** Segredos que valem só até fechar o app. */
  private memory = new Map<string, Partial<Record<SecretName, string>>>()

  constructor(private readonly vault: SecretVault) {}

  isPersistent(): Promise<boolean> {
    return this.vault.isPersistent()
  }

  async get(connectionId: string): Promise<TransferCredentials> {
    const mem = this.memory.get(connectionId) ?? {}
    const out: TransferCredentials = {}
    for (const name of NAMES) {
      const value = mem[name] ?? (await this.vault.get(scopeOf(connectionId), name))
      if (value) out[name] = value
    }
    return out
  }

  /** Grava os segredos informados (os ausentes ficam como estão). */
  async set(connectionId: string, values: Partial<Record<SecretName, string>>, remember: boolean): Promise<TransferSecretsInfo> {
    const persistent = remember && (await this.isPersistent())
    const mem = { ...(this.memory.get(connectionId) ?? {}) }
    for (const name of NAMES) {
      const value = values[name]
      if (value === undefined) continue
      if (persistent) {
        delete mem[name]
        await this.vault.set(scopeOf(connectionId), name, value)
      } else {
        mem[name] = value
        // Não lembrar: tira do cofre o valor antigo.
        await this.vault.delete(scopeOf(connectionId), name)
      }
    }
    if (Object.keys(mem).length > 0) this.memory.set(connectionId, mem)
    else this.memory.delete(connectionId)
    return this.info(connectionId)
  }

  async remove(connectionId: string, name: SecretName): Promise<void> {
    const mem = this.memory.get(connectionId)
    if (mem) delete mem[name]
    await this.vault.delete(scopeOf(connectionId), name)
  }

  async clear(connectionId: string): Promise<TransferSecretsInfo> {
    this.memory.delete(connectionId)
    await this.vault.deleteScope(scopeOf(connectionId))
    return this.info(connectionId)
  }

  async info(connectionId: string): Promise<TransferSecretsInfo> {
    const mem = this.memory.get(connectionId) ?? {}
    const stored = new Set(await this.vault.names(scopeOf(connectionId)))
    const persistent = await this.isPersistent()
    const has = (name: SecretName): boolean => !!mem[name] || stored.has(name)
    const sessionOnly = NAMES.some((n) => !!mem[n]) || (!persistent && NAMES.some((n) => stored.has(n)))
    return { password: has('password'), privateKey: has('privateKey'), passphrase: has('passphrase'), sessionOnly }
  }
}
