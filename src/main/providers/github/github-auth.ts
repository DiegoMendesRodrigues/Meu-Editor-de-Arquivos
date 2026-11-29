// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Conexão com o GitHub: Device Flow, sessão guardada no cofre, renovação do token e desconexão. */
import type { DeviceFlowStatus, GitHubAccount, GitHubStatus } from '@shared/github'
import { DeviceFlow, tokensFrom } from './github-device-flow'
import { GitHubError, githubRequest, type FetchLike } from './github-http'
import type { GitHubTokenVault, StoredSession } from './github-token-vault'

interface RawUser {
  login?: string
  name?: string | null
  html_url?: string
}

/** Margem para renovar antes de o token expirar. */
const REFRESH_MARGIN_MS = 60_000

export class GitHubAuth {
  readonly flow: DeviceFlow
  private session: StoredSession | null | undefined
  private refreshing: Promise<string> | null = null

  constructor(
    private readonly vault: GitHubTokenVault,
    private readonly endpoints: () => { web: string; api: string },
    private readonly clientId: () => string,
    private readonly fetchImpl?: FetchLike,
    private readonly now: () => number = Date.now
  ) {
    this.flow = new DeviceFlow(() => this.endpoints().web, fetchImpl, now)
  }

  private async current(): Promise<StoredSession | null> {
    if (this.session === undefined) this.session = await this.vault.read()
    return this.session
  }

  async status(): Promise<GitHubStatus> {
    const session = await this.current()
    return { configured: !!this.clientId(), account: session?.account ?? null, persistent: await this.vault.isPersistent() }
  }

  start() {
    return this.flow.start(this.clientId())
  }

  async poll(flowId: string): Promise<DeviceFlowStatus> {
    const res = await this.flow.poll(flowId)
    if (res.state !== 'authorized') return res
    const account = await this.fetchAccount(res.tokens.accessToken)
    const session: StoredSession = { ...res.tokens, account, clientId: this.clientId() }
    this.session = session
    await this.vault.save(session)
    return { state: 'connected', account }
  }

  private async fetchAccount(token: string): Promise<GitHubAccount> {
    const { data } = await githubRequest<RawUser>(`${this.endpoints().api}/user`, { token, fetch: this.fetchImpl })
    if (!data?.login) throw new GitHubError('failed')
    return { login: data.login, name: data.name ?? null, htmlUrl: typeof data.html_url === 'string' ? data.html_url : '' }
  }

  async disconnect(): Promise<void> {
    this.session = null
    await this.vault.clear()
  }

  /** Token válido para uma chamada (renova se estiver perto de expirar). */
  async token(): Promise<string> {
    const session = await this.current()
    if (!session) throw new GitHubError('notConnected')
    if (!session.expiresAt || session.expiresAt - REFRESH_MARGIN_MS > this.now()) return session.accessToken
    return this.refresh(session)
  }

  /** A API respondeu 401: tenta renovar uma vez; sem renovação, a sessão é encerrada. */
  async rejected(token: string): Promise<string> {
    const session = await this.current()
    if (!session) throw new GitHubError('notConnected')
    if (session.accessToken !== token) return session.accessToken // outra chamada já renovou
    return this.refresh(session)
  }

  private refresh(session: StoredSession): Promise<string> {
    this.refreshing ??= this.doRefresh(session).finally(() => {
      this.refreshing = null
    })
    return this.refreshing
  }

  private async doRefresh(session: StoredSession): Promise<string> {
    const usable = session.refreshToken && (!session.refreshExpiresAt || session.refreshExpiresAt > this.now())
    if (usable) {
      try {
        const { data } = await githubRequest<Record<string, unknown>>(`${this.endpoints().web}/login/oauth/access_token`, {
          method: 'POST',
          form: { client_id: session.clientId, grant_type: 'refresh_token', refresh_token: session.refreshToken! },
          fetch: this.fetchImpl
        })
        const tokens = tokensFrom(data as never, this.now())
        if (tokens) {
          const next: StoredSession = { ...session, ...tokens }
          this.session = next
          await this.vault.save(next)
          return next.accessToken
        }
      } catch (err) {
        if (err instanceof GitHubError && (err.code === 'network' || err.code === 'timeout')) throw err
      }
    }
    await this.disconnect()
    throw new GitHubError('authExpired')
  }
}
