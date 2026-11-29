// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Contrato Renderer↔Main da integração com o GitHub (GitHub App + Device Flow).
 * Toda a rede fica no Main; o token nunca chega ao Renderer. O Git Core (src/shared/git.ts) não depende
 * deste módulo: o GitHub só fornece credenciais para remotos github.com por um provedor registrado no Main.
 */
import { z } from 'zod'
import { isValidRefName } from './git'

export const GITHUB_LIMITS = {
  /** Corpo de uma resposta da API. */
  responseBytes: 4 * 1024 * 1024,
  requestTimeoutMs: 30_000,
  perPage: 50,
  titleChars: 256,
  bodyChars: 65_536,
  clientIdChars: 64
} as const

export const GITHUB_ERROR_CODES = [
  'notConfigured',
  'notConnected',
  'authExpired',
  'accessDenied',
  'expiredCode',
  'network',
  'timeout',
  'rateLimited',
  'forbidden',
  'notFound',
  'validation',
  'conflict',
  'tooLarge',
  'invalidInput',
  'notGitHubRepo',
  'noPermission',
  'unknownWorkflow',
  'cancelled',
  'failed'
] as const
export type GitHubErrorCode = (typeof GITHUB_ERROR_CODES)[number]

export type GitHubResponse<T> = { ok: true; data: T } | { ok: false; code: GitHubErrorCode; detail?: string }

export interface GitHubSettings {
  /** Client ID do GitHub App (público; o app desktop não tem client secret). */
  clientId: string
}

export interface GitHubAccount {
  login: string
  name: string | null
  htmlUrl: string
}

export interface GitHubStatus {
  /** Há Client ID configurado? */
  configured: boolean
  account: GitHubAccount | null
  /** O token sobrevive ao fechar o app (há cofre do sistema)? */
  persistent: boolean
}

export interface DeviceFlowStart {
  flowId: string
  userCode: string
  verificationUri: string
  /** Segundos até o código expirar. */
  expiresIn: number
  /** Intervalo mínimo entre consultas, em segundos. */
  interval: number
}

export type DeviceFlowStatus =
  | { state: 'pending'; interval: number }
  | { state: 'connected'; account: GitHubAccount }
  | { state: 'expired' }
  | { state: 'denied' }
  | { state: 'cancelled' }

export interface GitHubPermissions {
  admin: boolean
  maintain: boolean
  push: boolean
  pull: boolean
}

export interface GitHubRepository {
  owner: string
  name: string
  fullName: string
  private: boolean
  description: string | null
  htmlUrl: string
  cloneUrl: string
  defaultBranch: string
  updatedAt: string
  permissions: GitHubPermissions
}

/** Repositório GitHub ligado ao repositório local (pelo remoto). */
export interface GitHubRepoContext {
  owner: string
  repo: string
  remote: string
  repository: GitHubRepository
}

export interface GitHubPullRequest {
  number: number
  title: string
  state: 'open' | 'closed'
  draft: boolean
  merged: boolean
  author: string
  head: string
  base: string
  htmlUrl: string
  createdAt: string
}

export interface GitHubIssue {
  number: number
  title: string
  state: 'open' | 'closed'
  author: string
  labels: string[]
  comments: number
  htmlUrl: string
  createdAt: string
}

export interface GitHubReleaseAsset {
  id: number
  name: string
  size: number
  downloadCount: number
  updatedAt: string
}

export interface GitHubRelease {
  id: number
  tagName: string
  name: string | null
  draft: boolean
  prerelease: boolean
  htmlUrl: string
  publishedAt: string | null
  assets: GitHubReleaseAsset[]
}

export interface GitHubWorkflow {
  id: number
  name: string
  path: string
  state: string
}

export interface GitHubWorkflowRun {
  id: number
  name: string
  workflowId: number
  runNumber: number
  event: string
  status: string
  conclusion: string | null
  headBranch: string | null
  displayTitle: string
  htmlUrl: string
  createdAt: string
}

export type GitHubPage<T> = { items: T[]; hasMore: boolean }

/** Workflows de instaladores conhecidos (o Renderer só escolhe a plataforma, nunca o arquivo). */
export const INSTALLER_WORKFLOWS = { windows: 'release-windows.yml', linux: 'release-linux.yml' } as const
export type InstallerPlatform = keyof typeof INSTALLER_WORKFLOWS
/** Arquivo de checksums anexado ao release por cada workflow. */
export const INSTALLER_CHECKSUMS: Record<InstallerPlatform, string> = { windows: 'SHA256SUMS-windows.txt', linux: 'SHA256SUMS-linux.txt' }

export interface InstallerRegeneration {
  platform: InstallerPlatform
  dispatchedAt: string
}

export interface InstallerValidation {
  platform: InstallerPlatform
  /** Arquivo de checksums presente no release. */
  checksumsFound: boolean
  /** Arquivos listados nos checksums e presentes no release com tamanho > 0. */
  present: string[]
  /** Listados nos checksums mas ausentes (ou vazios) no release. */
  missing: string[]
}

// ---------- Validação (Main) ----------

const NAME = /^[A-Za-z0-9._-]{1,100}$/
export const ownerSchema = z.string().regex(/^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})$/)
export const repoNameSchema = z.string().regex(NAME).refine((v) => v !== '.' && v !== '..')
export const repoTargetSchema = z.object({ owner: ownerSchema, repo: repoNameSchema })
export const clientIdSchema = z.string().trim().max(GITHUB_LIMITS.clientIdChars).regex(/^[A-Za-z0-9._-]*$/)
export const titleSchema = z.string().trim().min(1).max(GITHUB_LIMITS.titleChars)
export const bodySchema = z.string().max(GITHUB_LIMITS.bodyChars)
export const tagSchema = z.string().min(1).max(250).refine(isValidRefName)
export const branchSchema = z.string().min(1).max(250).refine(isValidRefName)
export const pageSchema = z.number().int().min(1).max(1000).default(1)
export const stateFilterSchema = z.enum(['open', 'closed', 'all']).default('open')

/** owner/repo de um remoto do GitHub (https ou ssh), ou null. */
export function parseGitHubRemote(url: string, host = 'github.com', allowHttp = false): { owner: string; repo: string } | null {
  const h = host.replace(/[.[\]]/g, '\\$&')
  const scheme = allowHttp ? 'https?' : 'https'
  const m =
    new RegExp(`^${scheme}://(?:[^@/]+@)?${h}/([^/]+)/([^/]+?)(?:\\.git)?/?$`, 'i').exec(url) ??
    new RegExp(`^(?:ssh://)?git@${h}[:/]([^/]+)/([^/]+?)(?:\\.git)?/?$`, 'i').exec(url)
  if (!m) return null
  const owner = ownerSchema.safeParse(m[1])
  const repo = repoNameSchema.safeParse(m[2])
  return owner.success && repo.success ? { owner: owner.data, repo: repo.data } : null
}

/** Pode criar releases (escrever no repositório)? */
export const canWrite = (p: GitHubPermissions): boolean => p.push || p.maintain || p.admin
/** Regenerar instaladores é ação administrativa: exige manutenção ou administração. */
export const canAdminister = (p: GitHubPermissions): boolean => p.maintain || p.admin

// ---------- API do preload ----------

export interface GitHubApi {
  getSettings(): Promise<GitHubSettings>
  setSettings(input: GitHubSettings): Promise<GitHubResponse<GitHubStatus>>
  status(): Promise<GitHubStatus>
  startAuth(): Promise<GitHubResponse<DeviceFlowStart>>
  pollAuth(flowId: string): Promise<GitHubResponse<DeviceFlowStatus>>
  cancelAuth(flowId: string): Promise<void>
  openVerification(flowId: string): Promise<void>
  disconnect(): Promise<GitHubResponse<GitHubStatus>>
  /** Abre no navegador uma página de github.com (o Main confere o endereço). */
  openPage(url: string): Promise<void>
  repositories(input: { page?: number }): Promise<GitHubResponse<GitHubPage<GitHubRepository>>>
  createRepository(input: { name: string; description?: string; private: boolean }): Promise<GitHubResponse<GitHubRepository>>
  /** Cria o repositório no GitHub, adiciona o remoto origin e envia o branch atual. */
  publishRepository(input: { path: string; name: string; description?: string; private: boolean }): Promise<GitHubResponse<GitHubRepository>>
  context(path: string): Promise<GitHubResponse<GitHubRepoContext>>
  pulls(input: { owner: string; repo: string; state?: 'open' | 'closed' | 'all'; page?: number }): Promise<GitHubResponse<GitHubPage<GitHubPullRequest>>>
  createPull(input: { owner: string; repo: string; title: string; body?: string; head: string; base: string; draft?: boolean }): Promise<GitHubResponse<GitHubPullRequest>>
  issues(input: { owner: string; repo: string; state?: 'open' | 'closed' | 'all'; page?: number }): Promise<GitHubResponse<GitHubPage<GitHubIssue>>>
  createIssue(input: { owner: string; repo: string; title: string; body?: string }): Promise<GitHubResponse<GitHubIssue>>
  setIssueState(input: { owner: string; repo: string; number: number; state: 'open' | 'closed' }): Promise<GitHubResponse<GitHubIssue>>
  commentIssue(input: { owner: string; repo: string; number: number; body: string }): Promise<GitHubResponse<null>>
  releases(input: { owner: string; repo: string; page?: number }): Promise<GitHubResponse<GitHubPage<GitHubRelease>>>
  createRelease(input: {
    owner: string
    repo: string
    tagName: string
    name?: string
    body?: string
    draft: boolean
    prerelease: boolean
    target?: string
  }): Promise<GitHubResponse<GitHubRelease>>
  deleteRelease(input: { owner: string; repo: string; id: number }): Promise<GitHubResponse<null>>
  workflows(input: { owner: string; repo: string }): Promise<GitHubResponse<GitHubWorkflow[]>>
  runs(input: { owner: string; repo: string; workflowId?: number; page?: number }): Promise<GitHubResponse<GitHubPage<GitHubWorkflowRun>>>
  dispatchWorkflow(input: { owner: string; repo: string; workflowId: number; ref: string }): Promise<GitHubResponse<null>>
  regenerateInstallers(input: { owner: string; repo: string; tag: string; platforms: InstallerPlatform[] }): Promise<GitHubResponse<InstallerRegeneration[]>>
  validateInstallers(input: { owner: string; repo: string; tag: string; platform: InstallerPlatform }): Promise<GitHubResponse<InstallerValidation>>
}

export { GitHubChannels } from './vcsChannels'
