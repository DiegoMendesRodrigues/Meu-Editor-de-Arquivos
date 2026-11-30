// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Chamadas HTTP ao GitLab (só no Main): tempo limite, limite de tamanho da resposta, redirecionamentos
 * recusados (o token nunca segue para outro endereço), paginação por X-Next-Page e erros normalizados.
 * Mensagens do servidor nunca seguem para a interface; só códigos conhecidos.
 */
import { GITLAB_LIMITS, type GitLabErrorCode } from '@shared/gitlab'

export class GitLabError extends Error {
  constructor(
    readonly code: GitLabErrorCode,
    readonly status?: number,
    /** Segundos indicados pelo servidor em Retry-After (429). */
    readonly retryAfter?: number
  ) {
    super(code)
  }
}

export type FetchLike = (url: string, init: RequestInit) => Promise<Response>

export interface GitLabHttpOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  token?: string
  json?: unknown
  /** application/x-www-form-urlencoded (OAuth). */
  form?: Record<string, string>
  query?: Record<string, string | number | boolean | undefined>
  /** Resposta como texto (log de job). */
  text?: boolean
  /** Limite do corpo (padrão GITLAB_LIMITS.responseBytes). */
  maxBytes?: number
  /** Devolve a resposta de erro (OAuth responde 400 com `error`) em vez de lançar. */
  acceptErrors?: boolean
  signal?: AbortSignal
  fetch?: FetchLike
}

export interface GitLabHttpResult<T> {
  status: number
  data: T
  hasMore: boolean
}

export function statusCode(status: number): GitLabErrorCode {
  if (status === 401) return 'authExpired'
  if (status === 403) return 'forbidden'
  if (status === 404) return 'notFound'
  if (status === 409) return 'conflict'
  if (status === 400 || status === 422) return 'validation'
  if (status === 413) return 'tooLarge'
  if (status === 429) return 'rateLimited'
  if (status >= 500) return 'unavailable'
  return 'failed'
}

async function readLimited(res: Response, limit: number, keepTail: boolean): Promise<{ text: string; truncated: boolean }> {
  const declared = Number(res.headers.get('content-length') ?? '0')
  if (declared > limit && !keepTail) throw new GitLabError('tooLarge', res.status)
  if (!res.body) return { text: '', truncated: false }
  const reader = res.body.getReader()
  let chunks: Uint8Array[] = []
  let total = 0
  let truncated = false
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    total += value.byteLength
    chunks.push(value)
    if (total > limit) {
      if (!keepTail) {
        await reader.cancel()
        throw new GitLabError('tooLarge', res.status)
      }
      // Guarda só o fim (log de job): descarta o começo, com um teto para não ler sem fim.
      truncated = true
      const joined = Buffer.concat(chunks)
      chunks = [joined.subarray(joined.length - limit)]
      total = limit
    }
  }
  return { text: Buffer.concat(chunks).toString('utf8'), truncated }
}

export async function gitlabRequest<T>(url: string, options: GitLabHttpOptions = {}): Promise<GitLabHttpResult<T> & { truncated?: boolean }> {
  const target = new URL(url)
  for (const [k, v] of Object.entries(options.query ?? {})) if (v !== undefined) target.searchParams.set(k, String(v))
  const headers: Record<string, string> = { Accept: 'application/json', 'User-Agent': 'Meu-Editor-de-Arquivos' }
  if (options.text) headers.Accept = 'text/plain'
  if (options.token) headers.Authorization = `Bearer ${options.token}`
  let body: string | undefined
  if (options.json !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.json)
  } else if (options.form) {
    headers['Content-Type'] = 'application/x-www-form-urlencoded'
    body = new URLSearchParams(options.form).toString()
  }
  const timeout = AbortSignal.timeout(GITLAB_LIMITS.requestTimeoutMs)
  const signal = options.signal ? AbortSignal.any([options.signal, timeout]) : timeout
  let res: Response
  try {
    res = await (options.fetch ?? fetch)(target.href, { method: options.method ?? 'GET', headers, body, signal, redirect: 'manual' })
  } catch {
    if (options.signal?.aborted) throw new GitLabError('cancelled')
    if (timeout.aborted) throw new GitLabError('timeout')
    throw new GitLabError('network')
  }
  // Redirecionamento: nunca seguido (o Authorization iria junto). Instância atrás de outro endereço = configurar o certo.
  if (res.status >= 300 && res.status < 400) throw new GitLabError('redirectBlocked', res.status)
  const { text, truncated } = await readLimited(res, options.maxBytes ?? GITLAB_LIMITS.responseBytes, !!options.text)
  if (!res.ok && !options.acceptErrors) {
    const retry = Number(res.headers.get('retry-after'))
    throw new GitLabError(statusCode(res.status), res.status, Number.isFinite(retry) && retry > 0 ? retry : undefined)
  }
  let data: unknown = null
  if (options.text) data = text
  else if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      if (!res.ok) throw new GitLabError(statusCode(res.status), res.status)
      throw new GitLabError('failed', res.status)
    }
  }
  const next = res.headers.get('x-next-page')
  const hasMore = next ? next.trim() !== '' : /<[^>]+>;\s*rel="next"/.test(res.headers.get('link') ?? '')
  return { status: res.status, data: data as T, hasMore, ...(options.text ? { truncated } : {}) }
}
