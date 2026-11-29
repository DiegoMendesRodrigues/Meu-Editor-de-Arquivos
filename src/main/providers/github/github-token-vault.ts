// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Token do GitHub guardado no cofre próprio (userData/github-secrets.json, cifrado pelo safeStorage; sem
 * cofre do sistema, só na memória até o app fechar). Nunca vai para o Renderer, logs, argumentos ou .git/config.
 */
import type { GitHubAccount } from '@shared/github'
import type { SecretVault } from '../../api/secrets'
import type { DeviceTokens } from './github-device-flow'

const SCOPE = 'github'
const NAME = 'session'

export interface StoredSession extends DeviceTokens {
  account: GitHubAccount
  clientId: string
}

export class GitHubTokenVault {
  constructor(private readonly vault: SecretVault) {}

  isPersistent(): Promise<boolean> {
    return this.vault.isPersistent()
  }

  async read(): Promise<StoredSession | null> {
    const raw = await this.vault.get(SCOPE, NAME)
    if (!raw) return null
    try {
      const data = JSON.parse(raw) as Partial<StoredSession>
      if (typeof data.accessToken !== 'string' || !data.account || typeof data.account.login !== 'string') return null
      return data as StoredSession
    } catch {
      return null
    }
  }

  save(session: StoredSession): Promise<void> {
    return this.vault.set(SCOPE, NAME, JSON.stringify(session))
  }

  clear(): Promise<void> {
    return this.vault.delete(SCOPE, NAME)
  }
}
