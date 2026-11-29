// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Chamadas HTTP ao GitHub (só no Main): tempo limite, limite de tamanho da resposta e erros normalizados.
 * Mensagens do servidor nunca seguem para a interface; só códigos conhecidos.
 */
import { GITHUB_LIMITS, type GitHubErrorCode } from '@shared/github'

export class GitHubError extends Error {
  constructor(
    readonly code: GitHubErrorCode,
    readonly status?: number
  ) {
    super(code)
  }
}

export type FetchLike = (url: string, init: RequestInit) => Promise<Response>

export interface HttpOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE'
  token?: string
  /** Corpo JSON. */
  json?: unknown
  /** Corpo application/x-www-form-urlencoded (Device Flow). */
  form?: Record<string, string>
  query?: Record<string, string | number | undefined>
  /** Resposta como texto (download de asset, Accept: application/octet-stream). */
  raw?: boolean
  signal?: AbortSignal
  fetch?: FetchLike
}

export interface HttpResult<T> {
  status: number
  data: T
  /** Há próxima página (cabeçalho Link rel="next")? */
  hasMore: boolean
}

export function statusCode(status: number, headers: Headers): GitHubErrorCode {
  if (status === 401) return 'authExpired'
  if (status === 429 || (status === 403 && headers.get('x-ratelimit-remaining') === '0')) return 'rateLimited'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'notFound'
  if (status === 409) return 'conflict'
  if (status === 422) return 'validation'
  return 'failed'
}

async function readLimited(res: Response, limit: number): Promise<string> {
  const declared = Number(res.headers.get('content-length') ?? '0')
  if (declared > limit) throw new GitHubError('tooLarge', res.status)
  if (!res.body) return ''
  const reader = res.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    if (total > limit) {
      await reader.cancel()
      throw new GitHubError('tooLarge', res.status)
    }
    chunks.push(value)
  }
  return Buffer.concat(chunks).toString('utf8')
}

export async function githubRequest<T>(url: string, options: HttpOptions = {}): Promise<HttpResult<T>> {
  const target = new URL(url)
  for (const [k, v] of Object.entries(options.query ?? {})) if (v !== undefined) target.searchParams.set(k, String(v))
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'Meu-Editor-de-Arquivos' }
  if (options.raw) headers.Accept = 'application/octet-stream'
  if (options.token) headers.Authorization = `Bearer ${options.token}`
  let body: string | undefined
  if (options.json !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.json)
  } else if (options.form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded'
    headers.Accept = 'application/json'
    body = new URLSearchParams(options.form).toString()
  }
  const timeout = AbortSignal.timeout(GITHUB_LIMITS.requestTimeoutMs)
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout
  let res: Response
  try {
    res = await (options.fetch ?? fetch)(target.href, { method: options.method ?? 'GET', headers, body, signal, redirect: 'follow' })
  } catch {
    if (options.signal?.aborted) throw new GitHubError('cancelled')
    if (timeout.aborted) throw new GitHubError('timeout')
    throw new GitHubError('network')
  }
  const text = await readLimited(res, GITHUB_LIMITS.responseBytes)
  if (!res.ok) throw new GitHubError(statusCode(res.status, res.headers), res.status)
  let data: unknown = null
  if (options.raw) data = text
  else if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      throw new GitHubError('failed', res.status)
    }
  }
  return { status: res.status, data: data as T, hasMore: /<[^>]+>;\s*rel="next"/.test(res.headers.get('link') ?? '') }
}
