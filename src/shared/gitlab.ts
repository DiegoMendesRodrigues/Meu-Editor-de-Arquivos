// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Contrato Renderer↔Main da integração com o GitLab (GitLab.com e GitLab Self-Managed). Toda a rede fica no
 * Main; o token nunca chega ao Renderer. Uma conta por instância. Autenticação OAuth 2.0 de aplicativo
 * público (sem secret): Device Authorization Grant quando a instância oferece; senão Authorization Code com
 * PKCE (S256) e retorno em http://127.0.0.1:<porta>/callback, porta fixa porque o GitLab exige o endereço exato.
 */
import { z } from 'zod'
import { isValidRefName } from './git'

export const GITLAB_LIMITS = {
  responseBytes: 4 * 1024 * 1024,
  requestTimeoutMs: 30_000,
  perPage: 50,
  instances: 10,
  nameChars: 80,
  urlChars: 512,
  applicationIdChars: 128,
  titleChars: 255,
  bodyChars: 65_536,
  searchChars: 100,
  /** Fim do log de um job mostrado (o resto é cortado). */
  jobLogBytes: 512 * 1024,
  variables: 20,
  variableKeyChars: 255,
  variableValueChars: 10_000
} as const

export const GITLAB_ERROR_CODES = [
  'notConfigured',
  'notConnected',
  'authExpired',
  'accessDenied',
  'network',
  'timeout',
  'rateLimited',
  'forbidden',
  'notFound',
  'validation',
  'conflict',
  'tooLarge',
  'unavailable',
  'redirectBlocked',
  'invalidInput',
  'invalidUrl',
  'instanceNotFound',
  'notGitLabRepo',
  'noPermission',
  'portInUse',
  'cancelled',
  'failed'
] as const
export type GitLabErrorCode = (typeof GITLAB_ERROR_CODES)[number]

export type GitLabResponse<T> = { ok: true; data: T } | { ok: false; code: GitLabErrorCode; detail?: string }

/** Leitura (read_user read_api read_repository) ou gerenciamento (api read_repository write_repository). */
export type GitLabScope = 'read' | 'manage'
export const GITLAB_SCOPES: Record<GitLabScope, string> = {
  read: 'read_user read_api read_repository',
  manage: 'api read_repository write_repository'
}

export interface GitLabInstance {
  id: string
  name: string
  /** Endereço base normalizado (https, sem barra final; pode ter prefixo de caminho). */
  baseUrl: string
  /** Application ID do aplicativo OAuth cadastrado na instância (público). */
  applicationId: string
  /** Porta do retorno http://127.0.0.1:<porta>/callback (cadastrada no aplicativo OAuth). */
  redirectPort: number
  scope: GitLabScope
  /** http sem criptografia (opção avançada, com aviso). */
  allowHttp: boolean
}

export type GitLabInstanceInput = Omit<GitLabInstance, 'id'> & { id?: string }

export interface GitLabAccount {
  username: string
  name: string
  webUrl: string
}

export interface GitLabInstanceStatus {
  instance: GitLabInstance
  account: GitLabAccount | null
}

export interface GitLabStatus {
  instances: GitLabInstanceStatus[]
  /** O token sobrevive ao fechar o app (há cofre do sistema)? */
  persistent: boolean
}

export type GitLabAuthStart =
  | { flowId: string; kind: 'device'; userCode: string; verificationUri: string; expiresIn: number; interval: number }
  | { flowId: string; kind: 'browser'; expiresIn: number; interval: number }

export type GitLabAuthStatus =
  | { state: 'pending'; interval: number }
  | { state: 'connected'; account: GitLabAccount }
  | { state: 'expired' }
  | { state: 'denied' }
  | { state: 'cancelled' }

export interface GitLabProject {
  id: number
  name: string
  pathWithNamespace: string
  description: string | null
  visibility: string
  webUrl: string
  httpUrl: string
  defaultBranch: string
  lastActivityAt: string
  /** Maior nível de acesso do usuário (10 guest … 50 owner; 0 sem informação). */
  accessLevel: number
}

export interface GitLabRepoContext {
  instanceId: string
  remote: string
  project: GitLabProject
}

export interface GitLabMergeRequest {
  iid: number
  title: string
  state: 'opened' | 'closed' | 'merged' | 'locked'
  draft: boolean
  author: string
  sourceBranch: string
  targetBranch: string
  mergeStatus: string
  webUrl: string
  createdAt: string
}

export interface GitLabIssue {
  iid: number
  title: string
  state: 'opened' | 'closed'
  author: string
  labels: string[]
  notes: number
  webUrl: string
  createdAt: string
}

export interface GitLabRelease {
  tagName: string
  name: string
  description: string
  releasedAt: string | null
  webUrl: string
  assets: number
}

export interface GitLabPipeline {
  id: number
  status: string
  ref: string
  sha: string
  source: string
  webUrl: string
  createdAt: string
}

export interface GitLabJob {
  id: number
  name: string
  stage: string
  status: string
  webUrl: string
  duration: number | null
}

export type GitLabPage<T> = { items: T[]; hasMore: boolean }

/** Níveis de acesso do GitLab. */
export const GITLAB_ACCESS = { guest: 10, reporter: 20, developer: 30, maintainer: 40, owner: 50 } as const

// ---------- Validação (Main) ----------

export const instanceIdSchema = z.string().regex(/^[a-z0-9-]{1,40}$/)
export const projectIdSchema = z.number().int().min(1).max(2_000_000_000)
export const iidSchema = z.number().int().min(1).max(100_000_000)
export const gitlabTitleSchema = z.string().trim().min(1).max(GITLAB_LIMITS.titleChars)
export const gitlabBodySchema = z.string().max(GITLAB_LIMITS.bodyChars)
export const gitlabRefSchema = z.string().min(1).max(250).refine(isValidRefName)
export const gitlabPageSchema = z.number().int().min(1).max(1000).default(1)
export const applicationIdSchema = z.string().trim().max(GITLAB_LIMITS.applicationIdChars).regex(/^[A-Za-z0-9._-]*$/)
export const variableSchema = z.object({
  key: z.string().regex(/^[A-Za-z_][A-Za-z0-9_]{0,254}$/),
  value: z.string().max(GITLAB_LIMITS.variableValueChars)
})

/**
 * Endereço base da instância: https (http só com a opção), sem usuário/senha, query nem fragmento; barra final
 * removida; prefixo de caminho aceito (GitLab servido em /gitlab). Devolve null se não servir.
 */
export function normalizeBaseUrl(raw: string, allowHttp = false): string | null {
  const text = raw.trim()
  if (!text || text.length > GITLAB_LIMITS.urlChars || /\s/.test(text)) return null
  let url: URL
  try {
    url = new URL(text)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && !(allowHttp && url.protocol === 'http:')) return null
  if (url.username || url.password || url.search || url.hash || !url.hostname) return null
  const path = url.pathname.replace(/\/+$/, '')
  if (path.split('/').some((seg) => seg === '..' || seg === '.')) return null
  return `${url.origin}${path}`
}

export const instanceInputSchema = z
  .object({
    id: instanceIdSchema.optional(),
    name: z.string().trim().min(1).max(GITLAB_LIMITS.nameChars),
    baseUrl: z.string().max(GITLAB_LIMITS.urlChars),
    applicationId: applicationIdSchema,
    redirectPort: z.number().int().min(1024).max(65535),
    scope: z.enum(['read', 'manage']),
    allowHttp: z.boolean()
  })
  .transform((v, ctx) => {
    const baseUrl = normalizeBaseUrl(v.baseUrl, v.allowHttp)
    if (!baseUrl) {
      ctx.addIssue({ code: 'custom', message: 'invalidUrl' })
      return z.NEVER
    }
    return { ...v, baseUrl }
  })

/** Caminho do projeto (grupos aninhados) num remoto da instância (https ou ssh), ou null. */
export function parseGitLabRemote(remoteUrl: string, baseUrl: string): string | null {
  let base: URL
  try {
    base = new URL(baseUrl)
  } catch {
    return null
  }
  const prefix = base.pathname.replace(/\/+$/, '')
  let path: string | null = null
  try {
    const url = new URL(remoteUrl)
    if ((url.protocol === 'https:' || url.protocol === 'http:') && url.host.toLowerCase() === base.host.toLowerCase()) {
      if (prefix && !url.pathname.startsWith(`${prefix}/`)) return null
      path = url.pathname.slice(prefix.length)
    } else if (url.protocol === 'ssh:' && url.hostname.toLowerCase() === base.hostname.toLowerCase()) {
      path = url.pathname
    }
  } catch {
    const m = /^(?:[A-Za-z0-9._-]+@)?([^:/]+):(.+)$/.exec(remoteUrl)
    if (m && m[1]!.toLowerCase() === base.hostname.toLowerCase()) path = `/${m[2]}`
  }
  if (!path) return null
  const clean = path.replace(/^\/+/, '').replace(/\/+$/, '').replace(/\.git$/i, '')
  const parts = clean.split('/')
  if (parts.length < 2 || parts.some((p) => !/^[A-Za-z0-9_.][A-Za-z0-9_.-]*$/.test(p) || p === '.' || p === '..')) return null
  return clean
}

/** Pode escrever no projeto (MR, releases, pipelines)? */
export const canDevelop = (p: GitLabProject): boolean => p.accessLevel >= GITLAB_ACCESS.developer

// ---------- API do preload ----------

export interface GitLabApi {
  status(): Promise<GitLabStatus>
  saveInstance(input: GitLabInstanceInput): Promise<GitLabResponse<GitLabStatus>>
  removeInstance(instanceId: string): Promise<GitLabResponse<GitLabStatus>>
  startAuth(instanceId: string): Promise<GitLabResponse<GitLabAuthStart>>
  pollAuth(flowId: string): Promise<GitLabResponse<GitLabAuthStatus>>
  cancelAuth(flowId: string): Promise<void>
  openVerification(flowId: string): Promise<void>
  disconnect(instanceId: string): Promise<GitLabResponse<GitLabStatus>>
  /** Abre no navegador uma página da instância (o Main confere a origem). */
  openPage(input: { instanceId: string; url: string }): Promise<void>
  projects(input: { instanceId: string; search?: string; page?: number }): Promise<GitLabResponse<GitLabPage<GitLabProject>>>
  context(path: string): Promise<GitLabResponse<GitLabRepoContext>>
  mergeRequests(input: { instanceId: string; projectId: number; state?: 'opened' | 'closed' | 'merged' | 'all'; page?: number }): Promise<GitLabResponse<GitLabPage<GitLabMergeRequest>>>
  createMergeRequest(input: { instanceId: string; projectId: number; title: string; description?: string; sourceBranch: string; targetBranch: string; draft?: boolean }): Promise<GitLabResponse<GitLabMergeRequest>>
  approveMergeRequest(input: { instanceId: string; projectId: number; iid: number }): Promise<GitLabResponse<null>>
  mergeMergeRequest(input: { instanceId: string; projectId: number; iid: number }): Promise<GitLabResponse<GitLabMergeRequest>>
  commentMergeRequest(input: { instanceId: string; projectId: number; iid: number; body: string }): Promise<GitLabResponse<null>>
  issues(input: { instanceId: string; projectId: number; state?: 'opened' | 'closed' | 'all'; page?: number }): Promise<GitLabResponse<GitLabPage<GitLabIssue>>>
  createIssue(input: { instanceId: string; projectId: number; title: string; description?: string }): Promise<GitLabResponse<GitLabIssue>>
  setIssueState(input: { instanceId: string; projectId: number; iid: number; state: 'opened' | 'closed' }): Promise<GitLabResponse<GitLabIssue>>
  commentIssue(input: { instanceId: string; projectId: number; iid: number; body: string }): Promise<GitLabResponse<null>>
  releases(input: { instanceId: string; projectId: number; page?: number }): Promise<GitLabResponse<GitLabPage<GitLabRelease>>>
  createRelease(input: { instanceId: string; projectId: number; tagName: string; name?: string; description?: string; ref?: string }): Promise<GitLabResponse<GitLabRelease>>
  deleteRelease(input: { instanceId: string; projectId: number; tagName: string }): Promise<GitLabResponse<null>>
  pipelines(input: { instanceId: string; projectId: number; page?: number }): Promise<GitLabResponse<GitLabPage<GitLabPipeline>>>
  jobs(input: { instanceId: string; projectId: number; pipelineId: number }): Promise<GitLabResponse<GitLabJob[]>>
  /** Fim do log do job (no máximo `jobLogBytes`), como texto. */
  jobLog(input: { instanceId: string; projectId: number; jobId: number }): Promise<GitLabResponse<{ text: string; truncated: boolean }>>
  retryJob(input: { instanceId: string; projectId: number; jobId: number }): Promise<GitLabResponse<null>>
  cancelJob(input: { instanceId: string; projectId: number; jobId: number }): Promise<GitLabResponse<null>>
  playJob(input: { instanceId: string; projectId: number; jobId: number }): Promise<GitLabResponse<null>>
  /** Executa um pipeline no ref (as variáveis não são guardadas). */
  runPipeline(input: { instanceId: string; projectId: number; ref: string; variables: { key: string; value: string }[] }): Promise<GitLabResponse<GitLabPipeline>>
}

export { GitLabChannels } from './vcsChannels'
