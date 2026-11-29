// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Device Flow do GitHub App. O device_code fica só aqui; o Renderer recebe o user_code, o endereço de
 * verificação, o intervalo e a expiração, e consulta o andamento pelo flowId. Não há client secret.
 * Trata authorization_pending, slow_down, expired_token, access_denied e cancelamento.
 */
import { randomUUID } from 'node:crypto'
import type { DeviceFlowStart } from '@shared/github'
import { GitHubError, githubRequest, type FetchLike } from './github-http'

export interface DeviceTokens {
  accessToken: string
  refreshToken?: string
  /** Data (ms) em que o token de acesso expira, se expirar. */
  expiresAt?: number
  refreshExpiresAt?: number
}

export type DevicePoll =
  | { state: 'pending'; interval: number }
  | { state: 'authorized'; tokens: DeviceTokens }
  | { state: 'expired' }
  | { state: 'denied' }
  | { state: 'cancelled' }

interface Flow {
  clientId: string
  deviceCode: string
  verificationUri: string
  expiresAt: number
  interval: number
  nextPollAt: number
}

interface CodeResponse {
  device_code?: string
  user_code?: string
  verification_uri?: string
  expires_in?: number
  interval?: number
}

interface TokenResponse {
  access_token?: string
  refresh_token?: string
  expires_in?: number
  refresh_token_expires_in?: number
  error?: string
  interval?: number
}

export function tokensFrom(res: TokenResponse, now: number): DeviceTokens | null {
  if (typeof res.access_token !== 'string' || !res.access_token) return null
  return {
    accessToken: res.access_token,
    ...(typeof res.refresh_token === 'string' && res.refresh_token ? { refreshToken: res.refresh_token } : {}),
    ...(typeof res.expires_in === 'number' ? { expiresAt: now + res.expires_in * 1000 } : {}),
    ...(typeof res.refresh_token_expires_in === 'number' ? { refreshExpiresAt: now + res.refresh_token_expires_in * 1000 } : {})
  }
}

export class DeviceFlow {
  private flows = new Map<string, Flow>()

  constructor(
    private readonly web: () => string,
    private readonly fetchImpl?: FetchLike,
    private readonly now: () => number = Date.now
  ) {}

  async start(clientId: string): Promise<DeviceFlowStart> {
    if (!clientId) throw new GitHubError('notConfigured')
    const { data } = await githubRequest<CodeResponse>(`${this.web()}/login/device/code`, { method: 'POST', form: { client_id: clientId }, fetch: this.fetchImpl })
    const verification = this.checkVerificationUri(data.verification_uri)
    if (!data.device_code || !data.user_code || !/^[A-Z0-9-]{4,20}$/i.test(data.user_code)) throw new GitHubError('failed')
    const expiresIn = Math.min(Math.max(Number(data.expires_in) || 900, 60), 3600)
    const interval = Math.min(Math.max(Number(data.interval) || 5, 1), 60)
    // Um fluxo por vez: começar outro cancela o anterior.
    this.flows.clear()
    const flowId = randomUUID()
    const now = this.now()
    this.flows.set(flowId, { clientId, deviceCode: data.device_code, verificationUri: verification, expiresAt: now + expiresIn * 1000, interval, nextPollAt: now + interval * 1000 })
    return { flowId, userCode: data.user_code, verificationUri: verification, expiresIn, interval }
  }

  /** Só aceita a página de verificação do próprio GitHub (ou do servidor de teste). */
  private checkVerificationUri(raw: unknown): string {
    const base = new URL(this.web())
    try {
      const url = new URL(String(raw))
      if (url.origin === base.origin) return url.href
    } catch {
      /* cai no padrão */
    }
    return `${base.origin}/login/device`
  }

  verificationUri(flowId: string): string | null {
    return this.flows.get(flowId)?.verificationUri ?? null
  }

  cancel(flowId: string): void {
    this.flows.delete(flowId)
  }

  async poll(flowId: string): Promise<DevicePoll> {
    const flow = this.flows.get(flowId)
    if (!flow) return { state: 'cancelled' }
    const now = this.now()
    if (now >= flow.expiresAt) {
      this.flows.delete(flowId)
      return { state: 'expired' }
    }
    // Chamado antes do intervalo: responde sem ir à rede (o GitHub penaliza consultas rápidas).
    if (now < flow.nextPollAt) return { state: 'pending', interval: flow.interval }
    flow.nextPollAt = now + flow.interval * 1000
    const { data } = await githubRequest<TokenResponse>(`${this.web()}/login/oauth/access_token`, {
      method: 'POST',
      form: { client_id: flow.clientId, device_code: flow.deviceCode, grant_type: 'urn:ietf:params:oauth:grant-type:device_code' },
      fetch: this.fetchImpl
    })
    if (!this.flows.has(flowId)) return { state: 'cancelled' }
    switch (data.error) {
      case undefined: {
        const tokens = tokensFrom(data, this.now())
        if (!tokens) throw new GitHubError('failed')
        this.flows.delete(flowId)
        return { state: 'authorized', tokens }
      }
      case 'authorization_pending':
        return { state: 'pending', interval: flow.interval }
      case 'slow_down':
        flow.interval = Math.min(Math.max(Number(data.interval) || flow.interval + 5, flow.interval + 1), 120)
        flow.nextPollAt = this.now() + flow.interval * 1000
        return { state: 'pending', interval: flow.interval }
      case 'expired_token':
        this.flows.delete(flowId)
        return { state: 'expired' }
      case 'access_denied':
        this.flows.delete(flowId)
        return { state: 'denied' }
      case 'incorrect_client_credentials':
      case 'unsupported_grant_type':
      case 'device_flow_disabled':
        this.flows.delete(flowId)
        throw new GitHubError('notConfigured')
      default:
        this.flows.delete(flowId)
        throw new GitHubError('failed')
    }
  }
}
