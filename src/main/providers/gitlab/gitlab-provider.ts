// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Provedor GitLab: chamadas autenticadas à API v4 de cada instância e credencial efêmera para remotos
 * HTTP(S) da instância conectada. O token vai ao Git só por variáveis de ambiente do processo
 * (GIT_CONFIG_COUNT/KEY/VALUE com http.<origem>/.extraheader, Basic oauth2:<token>), nunca por argumento,
 * URL ou .git/config. Remotos SSH usam as chaves do usuário.
 */
import type { GitLabInstance } from '@shared/gitlab'
import type { RemoteProvider } from '../provider-interface'
import { GitLabError, gitlabRequest, type FetchLike, type GitLabHttpOptions, type GitLabHttpResult } from './gitlab-http'
import type { GitLabAuth } from './gitlab-auth'

export interface GitLabClient {
  request<T>(instanceId: string, path: string, options?: Omit<GitLabHttpOptions, 'token' | 'fetch'>): Promise<GitLabHttpResult<T> & { truncated?: boolean }>
}

/** A URL do remoto pertence à instância (mesma origem e dentro do prefixo de caminho)? */
export function remoteInInstance(remoteUrl: string, inst: GitLabInstance): boolean {
  try {
    const url = new URL(remoteUrl)
    const base = new URL(inst.baseUrl)
    if (url.protocol !== 'https:' && !(inst.allowHttp && url.protocol === 'http:')) return false
    if (url.origin.toLowerCase() !== base.origin.toLowerCase()) return false
    const prefix = base.pathname.replace(/\/+$/, '')
    return !prefix || url.pathname.startsWith(`${prefix}/`)
  } catch {
    return false
  }
}

export class GitLabProvider implements RemoteProvider, GitLabClient {
  readonly id = 'gitlab'

  constructor(
    readonly auth: GitLabAuth,
    private readonly instances: () => GitLabInstance[],
    private readonly fetchImpl?: FetchLike
  ) {}

  private instance(id: string): GitLabInstance {
    const inst = this.instances().find((i) => i.id === id)
    if (!inst) throw new GitLabError('instanceNotFound')
    return inst
  }

  async request<T>(instanceId: string, path: string, options: Omit<GitLabHttpOptions, 'token' | 'fetch'> = {}): Promise<GitLabHttpResult<T> & { truncated?: boolean }> {
    if (!path.startsWith('/')) throw new GitLabError('invalidInput')
    const url = `${this.instance(instanceId).baseUrl}/api/v4${path}`
    const token = await this.auth.token(instanceId)
    try {
      return await gitlabRequest<T>(url, { ...options, token, fetch: this.fetchImpl })
    } catch (err) {
      if (!(err instanceof GitLabError) || err.code !== 'authExpired') throw err
      const renewed = await this.auth.rejected(instanceId, token)
      return gitlabRequest<T>(url, { ...options, token: renewed, fetch: this.fetchImpl })
    }
  }

  private instanceFor(remoteUrl: string): GitLabInstance | undefined {
    return this.instances().find((i) => remoteInInstance(remoteUrl, i))
  }

  matches(remoteUrl: string): boolean {
    return !!this.instanceFor(remoteUrl)
  }

  async credentialEnv(remoteUrl: string): Promise<Record<string, string> | null> {
    const inst = this.instanceFor(remoteUrl)
    if (!inst) return null
    let token: string
    try {
      token = await this.auth.token(inst.id)
    } catch {
      return null // sem conexão: o Git usa o gerenciador de credenciais do sistema
    }
    const basic = Buffer.from(`oauth2:${token}`).toString('base64')
    return {
      GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: `http.${new URL(inst.baseUrl).origin}/.extraheader`,
      GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${basic}`
    }
  }
}
