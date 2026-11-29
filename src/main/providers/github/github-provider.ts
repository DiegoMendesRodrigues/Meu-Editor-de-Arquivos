// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Provedor GitHub: chamadas autenticadas à API e credencial efêmera para remotos HTTPS do github.com.
 * O token vai ao Git só por variáveis de ambiente do processo (GIT_CONFIG_COUNT/KEY/VALUE com
 * http.<origem>/.extraheader), nunca por argumento, URL ou .git/config.
 */
import type { RemoteProvider } from '../provider-interface'
import { GitHubError, githubRequest, type FetchLike, type HttpOptions, type HttpResult } from './github-http'
import type { GitHubAuth } from './github-auth'
import type { GitHubEndpoints } from './github-config'

export interface GitHubClient {
  request<T>(path: string, options?: Omit<HttpOptions, 'token' | 'fetch'>): Promise<HttpResult<T>>
}

export class GitHubProvider implements RemoteProvider, GitHubClient {
  readonly id = 'github'

  constructor(
    readonly auth: GitHubAuth,
    readonly endpoints: () => GitHubEndpoints,
    private readonly fetchImpl?: FetchLike
  ) {}

  async request<T>(path: string, options: Omit<HttpOptions, 'token' | 'fetch'> = {}): Promise<HttpResult<T>> {
    if (!path.startsWith('/')) throw new GitHubError('invalidInput')
    const url = `${this.endpoints().api}${path}`
    const token = await this.auth.token()
    try {
      return await githubRequest<T>(url, { ...options, token, fetch: this.fetchImpl })
    } catch (err) {
      if (!(err instanceof GitHubError) || err.code !== 'authExpired') throw err
      const renewed = await this.auth.rejected(token)
      return githubRequest<T>(url, { ...options, token: renewed, fetch: this.fetchImpl })
    }
  }

  private origin(): string {
    const { gitHost, test } = this.endpoints()
    return `${test ? 'http' : 'https'}://${gitHost}`
  }

  matches(remoteUrl: string): boolean {
    try {
      const url = new URL(remoteUrl)
      return url.origin.toLowerCase() === this.origin().toLowerCase()
    } catch {
      return false // SSH (git@github.com:...) usa as chaves do usuário
    }
  }

  async credentialEnv(remoteUrl: string): Promise<Record<string, string> | null> {
    if (!this.matches(remoteUrl)) return null
    let token: string
    try {
      token = await this.auth.token()
    } catch {
      return null // sem conexão: o Git usa o gerenciador de credenciais do sistema
    }
    const basic = Buffer.from(`x-access-token:${token}`).toString('base64')
    return {
      GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: `http.${this.origin()}/.extraheader`,
      GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${basic}`
    }
  }
}
