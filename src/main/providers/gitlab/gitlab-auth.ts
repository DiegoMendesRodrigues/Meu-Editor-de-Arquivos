// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Conexão com o GitLab por instância. Aplicativo OAuth público (sem secret):
 * - Device Authorization Grant (`/oauth/authorize_device`) quando a instância oferece; o device_code fica aqui.
 * - Senão, Authorization Code com PKCE S256 e retorno em http://127.0.0.1:<porta fixa>/callback (state conferido,
 *   uma chamada só), com o navegador do sistema.
 * Sessão (tokens e conta) no cofre `gitlab-secrets.json`; renovação serializada por instância; token recusado
 * sem renovação possível encerra a sessão. Nada disso vai ao Renderer.
 */
import { randomUUID } from 'node:crypto'
import { GITLAB_SCOPES, type GitLabAccount, type GitLabAuthStart, type GitLabAuthStatus, type GitLabInstance } from '@shared/gitlab'
import type { SecretVault } from '../../api/secrets'
import { codeChallengeS256, createCodeVerifier, randomToken } from '../../api/auth/pkce'
import { startLoopback, type Loopback, type LoopbackOutcome } from '../../api/auth/loopback'
import { GitLabError, gitlabRequest, type FetchLike } from './gitlab-http'

export interface GitLabTokens {
  accessToken: string
  refreshToken?: string
  expiresAt?: number
}

export interface GitLabSession extends GitLabTokens {
  account: GitLabAccount
  /** Dados da instância no momento da conexão (outra configuração invalida a sessão). */
  baseUrl: string
  applicationId: string
  kind: 'device' | 'browser'
  redirectUri?: string
  codeVerifier?: string
}

interface DeviceFlowState {
  kind: 'device'
  instanceId: string
  deviceCode: string
  verificationUri: string
  expiresAt: number
  interval: number
  nextPollAt: number
}

interface BrowserFlowState {
  kind: 'browser'
  instanceId: string
  authorizeUrl: string
  verifier: string
  redirectUri: string
  loop: Loopback
  outcome: LoopbackOutcome | null
  expiresAt: number
}

type Flow = DeviceFlowState | BrowserFlowState

interface TokenResponse {
  access_token?: string
  refresh_token?: string
  expires_in?: number
  error?: string
  interval?: number
}

export interface GitLabAuthDeps {
  instance: (id: string) => GitLabInstance
  vault: SecretVault
  /** Abre a página de autorização no navegador do sistema. */
  openExternal: (url: string) => Promise<void>
  /** Páginas mostradas no navegador ao voltar para o app (já traduzidas). */
  pages: () => { success: string; failure: string }
  fetch?: FetchLike
  now?: () => number
  /** Tempo máximo do retorno pelo navegador. */
  browserTimeoutMs?: number
}

const REFRESH_MARGIN_MS = 60_000
const scopeOf = (instanceId: string): string => `instance:${instanceId}`

export function tokensFrom(res: TokenResponse, now: number): GitLabTokens | null {
  if (typeof res.access_token !== 'string' || !res.access_token) return null
  return {
    accessToken: res.access_token,
    ...(typeof res.refresh_token === 'string' && res.refresh_token ? { refreshToken: res.refresh_token } : {}),
    ...(typeof res.expires_in === 'number' && res.expires_in > 0 ? { expiresAt: now + res.expires_in * 1000 } : {})
  }
}

export class GitLabAuth {
  private flows = new Map<string, Flow>()
  private sessions = new Map<string, GitLabSession | null>()
  private refreshing = new Map<string, Promise<string>>()
  private readonly now: () => number

  constructor(private readonly deps: GitLabAuthDeps) {
    this.now = deps.now ?? Date.now
  }

  isPersistent(): Promise<boolean> {
    return this.deps.vault.isPersistent()
  }

  async session(instanceId: string): Promise<GitLabSession | null> {
    if (!this.sessions.has(instanceId)) {
      let session: GitLabSession | null = null
      const raw = await this.deps.vault.get(scopeOf(instanceId), 'session')
      if (raw) {
        try {
          const data = JSON.parse(raw) as GitLabSession
          if (typeof data.accessToken === 'string' && typeof data.account?.username === 'string') session = data
        } catch {
          session = null
        }
      }
      this.sessions.set(instanceId, session)
    }
    const session = this.sessions.get(instanceId) ?? null
    // Instância reconfigurada depois da conexão: a sessão não vale mais.
    if (session) {
      let inst: GitLabInstance | null = null
      try {
        inst = this.deps.instance(instanceId)
      } catch {
        inst = null
      }
      if (!inst || inst.baseUrl !== session.baseUrl || inst.applicationId !== session.applicationId) {
        await this.forget(instanceId)
        return null
      }
    }
    return session
  }

  async account(instanceId: string): Promise<GitLabAccount | null> {
    return (await this.session(instanceId))?.account ?? null
  }

  private async save(instanceId: string, session: GitLabSession): Promise<void> {
    this.sessions.set(instanceId, session)
    await this.deps.vault.set(scopeOf(instanceId), 'session', JSON.stringify(session))
  }

  /** Apaga a sessão local (sem rede). */
  async forget(instanceId: string): Promise<void> {
    this.sessions.set(instanceId, null)
    await this.deps.vault.deleteScope(scopeOf(instanceId))
  }

  // ---------- Início da conexão ----------

  async start(instanceId: string): Promise<GitLabAuthStart> {
    const inst = this.deps.instance(instanceId)
    if (!inst.applicationId) throw new GitLabError('notConfigured')
    this.cancelAll()
    const device = await gitlabRequest<{ device_code?: string; user_code?: string; verification_uri?: string; expires_in?: number; interval?: number; error?: string }>(
      `${inst.baseUrl}/oauth/authorize_device`,
      { method: 'POST', form: { client_id: inst.applicationId, scope: GITLAB_SCOPES[inst.scope] }, acceptErrors: true, fetch: this.deps.fetch }
    )
    if (device.status === 200 && device.data?.device_code && device.data.user_code) {
      if (!/^[A-Za-z0-9-]{4,20}$/.test(device.data.user_code)) throw new GitLabError('failed')
      const expiresIn = Math.min(Math.max(Number(device.data.expires_in) || 300, 60), 3600)
      const interval = Math.min(Math.max(Number(device.data.interval) || 5, 1), 60)
      const flowId = randomUUID()
      const now = this.now()
      const verificationUri = this.sameOrigin(inst, device.data.verification_uri) ?? `${inst.baseUrl}/oauth/device`
      this.flows.set(flowId, { kind: 'device', instanceId, deviceCode: device.data.device_code, verificationUri, expiresAt: now + expiresIn * 1000, interval, nextPollAt: now + interval * 1000 })
      return { flowId, kind: 'device', userCode: device.data.user_code, verificationUri, expiresIn, interval }
    }
    const err = device.data?.error
    if (err === 'invalid_client' || err === 'unauthorized_client') throw new GitLabError('notConfigured')
    if (err === 'invalid_scope') throw new GitLabError('validation')
    // 404/400 sem suporte ao Device Grant (instância antiga ou aplicativo não-confidencial sem device): navegador + PKCE.
    if (device.status !== 404 && device.status !== 400 && device.status !== 401) throw new GitLabError(device.status >= 500 ? 'unavailable' : 'failed', device.status)
    return this.startBrowser(inst)
  }

  private async startBrowser(inst: GitLabInstance): Promise<GitLabAuthStart> {
    const state = randomToken(16)
    const verifier = createCodeVerifier()
    const timeoutMs = this.deps.browserTimeoutMs ?? 5 * 60_000
    let loop: Loopback
    try {
      loop = await startLoopback({ state, timeoutMs, pages: this.deps.pages(), port: inst.redirectPort })
    } catch (err) {
      throw new GitLabError((err as NodeJS.ErrnoException)?.code === 'EADDRINUSE' ? 'portInUse' : 'failed')
    }
    const url = new URL(`${inst.baseUrl}/oauth/authorize`)
    url.searchParams.set('client_id', inst.applicationId)
    url.searchParams.set('redirect_uri', loop.redirectUri)
    url.searchParams.set('response_type', 'code')
    url.searchParams.set('state', state)
    url.searchParams.set('scope', GITLAB_SCOPES[inst.scope])
    url.searchParams.set('code_challenge', codeChallengeS256(verifier))
    url.searchParams.set('code_challenge_method', 'S256')
    const flowId = randomUUID()
    const flow: BrowserFlowState = { kind: 'browser', instanceId: inst.id, authorizeUrl: url.href, verifier, redirectUri: loop.redirectUri, loop, outcome: null, expiresAt: this.now() + timeoutMs }
    this.flows.set(flowId, flow)
    void loop.result.then((outcome) => {
      flow.outcome = outcome
    })
    await this.deps.openExternal(url.href)
    return { flowId, kind: 'browser', expiresIn: Math.round(timeoutMs / 1000), interval: 1 }
  }

  private sameOrigin(inst: GitLabInstance, raw: unknown): string | null {
    try {
      const url = new URL(String(raw))
      return url.origin === new URL(inst.baseUrl).origin ? url.href : null
    } catch {
      return null
    }
  }

  verificationUri(flowId: string): string | null {
    const flow = this.flows.get(flowId)
    if (!flow) return null
    return flow.kind === 'device' ? flow.verificationUri : flow.authorizeUrl
  }

  /** Instância do fluxo (para conferir a origem antes de abrir a página). */
  flowInstance(flowId: string): string | null {
    return this.flows.get(flowId)?.instanceId ?? null
  }

  cancel(flowId: string): void {
    const flow = this.flows.get(flowId)
    if (flow?.kind === 'browser') flow.loop.close()
    this.flows.delete(flowId)
  }

  private cancelAll(): void {
    for (const id of [...this.flows.keys()]) this.cancel(id)
  }

  // ---------- Andamento ----------

  async poll(flowId: string): Promise<GitLabAuthStatus> {
    const flow = this.flows.get(flowId)
    if (!flow) return { state: 'cancelled' }
    if (this.now() >= flow.expiresAt) {
      this.cancel(flowId)
      return { state: 'expired' }
    }
    const inst = this.deps.instance(flow.instanceId)
    let tokens: GitLabTokens
    if (flow.kind === 'device') {
      if (this.now() < flow.nextPollAt) return { state: 'pending', interval: flow.interval }
      flow.nextPollAt = this.now() + flow.interval * 1000
      const res = await gitlabRequest<TokenResponse>(`${inst.baseUrl}/oauth/token`, {
        method: 'POST',
        form: { client_id: inst.applicationId, device_code: flow.deviceCode, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' },
        acceptErrors: true,
        fetch: this.deps.fetch
      })
      if (!this.flows.has(flowId)) return { state: 'cancelled' }
      const error = res.data?.error
      if (error === 'authorization_pending') return { state: 'pending', interval: flow.interval }
      if (error === 'slow_down') {
        flow.interval = Math.min(flow.interval + 5, 120)
        flow.nextPollAt = this.now() + flow.interval * 1000
        return { state: 'pending', interval: flow.interval }
      }
      this.flows.delete(flowId)
      if (error === 'expired_token') return { state: 'expired' }
      if (error === 'access_denied') return { state: 'denied' }
      if (error || !res.data) throw new GitLabError(error === 'invalid_client' ? 'notConfigured' : 'failed')
      const t = tokensFrom(res.data, this.now())
      if (!t) throw new GitLabError('failed')
      tokens = t
    } else {
      const outcome = flow.outcome
      if (!outcome) return { state: 'pending', interval: 1 }
      this.flows.delete(flowId)
      if (!outcome.ok) {
        if (outcome.code === 'denied') return { state: 'denied' }
        if (outcome.code === 'timeout') return { state: 'expired' }
        if (outcome.code === 'cancelled') return { state: 'cancelled' }
        throw new GitLabError('failed')
      }
      const res = await gitlabRequest<TokenResponse>(`${inst.baseUrl}/oauth/token`, {
        method: 'POST',
        form: { client_id: inst.applicationId, code: outcome.code, grant_type: 'authorization_code', redirect_uri: flow.redirectUri, code_verifier: flow.verifier },
        acceptErrors: true,
        fetch: this.deps.fetch
      })
      const t = res.status === 200 ? tokensFrom(res.data ?? {}, this.now()) : null
      if (!t) throw new GitLabError(res.data?.error === 'invalid_client' ? 'notConfigured' : 'failed')
      tokens = t
    }
    const account = await this.fetchAccount(inst, tokens.accessToken)
    const session: GitLabSession = {
      ...tokens,
      account,
      baseUrl: inst.baseUrl,
      applicationId: inst.applicationId,
      kind: flow.kind,
      ...(flow.kind === 'browser' ? { redirectUri: flow.redirectUri, codeVerifier: flow.verifier } : {})
    }
    await this.save(inst.id, session)
    return { state: 'connected', account }
  }

  private async fetchAccount(inst: GitLabInstance, token: string): Promise<GitLabAccount> {
    const { data } = await gitlabRequest<{ username?: unknown; name?: unknown; web_url?: unknown }>(`${inst.baseUrl}/api/v4/user`, { token, fetch: this.deps.fetch })
    if (typeof data?.username !== 'string' || !data.username) throw new GitLabError('failed')
    return { username: data.username, name: typeof data.name === 'string' ? data.name : data.username, webUrl: typeof data.web_url === 'string' ? data.web_url : '' }
  }

  // ---------- Tokens ----------

  async token(instanceId: string): Promise<string> {
    const session = await this.session(instanceId)
    if (!session) throw new GitLabError('notConnected')
    if (!session.expiresAt || session.expiresAt - REFRESH_MARGIN_MS > this.now()) return session.accessToken
    return this.refresh(instanceId, session)
  }

  /** A API respondeu 401: renova uma vez (se outra chamada já renovou, usa o novo). */
  async rejected(instanceId: string, token: string): Promise<string> {
    const session = await this.session(instanceId)
    if (!session) throw new GitLabError('notConnected')
    if (session.accessToken !== token) return session.accessToken
    return this.refresh(instanceId, session)
  }

  private refresh(instanceId: string, session: GitLabSession): Promise<string> {
    let running = this.refreshing.get(instanceId)
    if (!running) {
      running = this.doRefresh(instanceId, session).finally(() => this.refreshing.delete(instanceId))
      this.refreshing.set(instanceId, running)
    }
    return running
  }

  private async doRefresh(instanceId: string, session: GitLabSession): Promise<string> {
    if (session.refreshToken) {
      const inst = this.deps.instance(instanceId)
      const form: Record<string, string> = { client_id: session.applicationId, refresh_token: session.refreshToken, grant_type: 'refresh_token' }
      if (session.kind === 'browser' && session.redirectUri) form.redirect_uri = session.redirectUri
      if (session.kind === 'browser' && session.codeVerifier) form.code_verifier = session.codeVerifier
      const res = await gitlabRequest<TokenResponse>(`${inst.baseUrl}/oauth/token`, { method: 'POST', form, acceptErrors: true, fetch: this.deps.fetch })
      if (res.status >= 500) throw new GitLabError('unavailable', res.status)
      const tokens = res.status === 200 ? tokensFrom(res.data ?? {}, this.now()) : null
      if (tokens) {
        const next: GitLabSession = { ...session, ...tokens, ...(tokens.refreshToken ? {} : { refreshToken: session.refreshToken }) }
        await this.save(instanceId, next)
        return next.accessToken
      }
    }
    await this.forget(instanceId)
    throw new GitLabError('authExpired')
  }

  /** Revoga o token na instância (melhor esforço) e apaga a sessão local. */
  async disconnect(instanceId: string): Promise<void> {
    const session = await this.session(instanceId)
    await this.forget(instanceId)
    if (!session) return
    try {
      const inst = this.deps.instance(instanceId)
      await gitlabRequest(`${inst.baseUrl}/oauth/revoke`, { method: 'POST', form: { client_id: session.applicationId, token: session.accessToken }, acceptErrors: true, fetch: this.deps.fetch })
    } catch {
      // sem rede: a sessão local já foi apagada
    }
  }
}
