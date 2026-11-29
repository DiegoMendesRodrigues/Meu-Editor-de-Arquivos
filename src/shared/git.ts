// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Controle de versão (Git local). Contrato entre Renderer e Main: o Git do sistema roda só no Main,
 * sem shell, com argumentos validados aqui. O Git Core não conhece nenhum provedor (GitHub etc.).
 */
import { z } from 'zod'

export const GIT_LIMITS = {
  /** Saída máxima lida de um comando (bytes). */
  outputBytes: 8 * 1024 * 1024,
  /** Diff máximo devolvido ao Renderer (caracteres). */
  diffChars: 2_000_000,
  /** Arquivos por chamada de stage/unstage/descartar. */
  files: 2000,
  /** Mudanças listadas no status. */
  changes: 5000,
  /** Commits por página do histórico. */
  logPage: 200,
  messageChars: 20_000,
  pathChars: 4096,
  /** Tempo máximo de comandos locais e de rede (ms). */
  localTimeout: 60_000,
  networkTimeout: 10 * 60_000
} as const

export const GIT_ERROR_CODES = [
  'gitMissing',
  'notRepository',
  'notAuthorized',
  'invalidInput',
  'invalidUrl',
  'timeout',
  'cancelled',
  'locked',
  'dubiousOwnership',
  'authFailed',
  'network',
  'nothingToCommit',
  'noIdentity',
  'conflicts',
  'nonFastForward',
  'noUpstream',
  'noRemote',
  'branchExists',
  'branchNotMerged',
  'tagExists',
  'destinationNotEmpty',
  'localChanges',
  'tooLarge',
  'failed'
] as const
export type GitErrorCode = (typeof GIT_ERROR_CODES)[number]

export type GitFileStatus = 'modified' | 'added' | 'deleted' | 'renamed' | 'copied' | 'untracked' | 'conflicted' | 'typechange'

export interface GitFileChange {
  /** Relativo à raiz do repositório, com "/". */
  path: string
  oldPath?: string
  /** Situação no índice (staged) e na árvore de trabalho; null quando não há mudança naquele lado. */
  index: GitFileStatus | null
  worktree: GitFileStatus | null
  staged: boolean
  unstaged: boolean
  untracked: boolean
  conflicted: boolean
}

export interface GitRepositoryState {
  repositoryPath: string
  /** null quando o HEAD está destacado. */
  branch: string | null
  detachedAt: string | null
  upstream: string | null
  ahead: number
  behind: number
  isClean: boolean
  isMerging: boolean
  isRebasing: boolean
  hasConflicts: boolean
  /** Repositório sem nenhum commit ainda. */
  isEmpty: boolean
  changes: GitFileChange[]
  /** A lista foi cortada em GIT_LIMITS.changes. */
  truncated: boolean
  remotes: GitRemote[]
  checkedAt: number
}

export interface GitRemote {
  name: string
  /** URL sem usuário/senha. */
  url: string
}

export interface GitCommitSummary {
  hash: string
  shortHash: string
  authorName: string
  authorEmail: string
  date: string
  subject: string
  refs: string
}

export interface GitBranch {
  name: string
  current: boolean
  remote: boolean
  upstream?: string
  ahead?: number
  behind?: number
}

export interface GitStash {
  index: number
  ref: string
  message: string
}

export interface GitTag {
  name: string
  hash: string
  subject: string
}

export type GitInstallMethod = 'winget' | 'download' | 'apt' | 'dnf' | 'pacman' | 'zypper' | 'brew'

export interface GitInstallationStatus {
  installed: boolean
  executablePath?: string
  version?: string
  platform: 'win32' | 'linux' | 'darwin'
  /** Formas de instalar disponíveis, na ordem recomendada. */
  installMethods: GitInstallMethod[]
}

/** Como instalar: um comando para o terminal do app (sem Enter) ou a página oficial. */
export interface GitInstallPlan {
  method: GitInstallMethod
  command?: string
  url?: string
}

export interface GitOperationResult {
  ok: boolean
  code?: GitErrorCode
  /** Texto curto do próprio Git (sem caminhos de usuário/senha), para detalhar o erro. */
  detail?: string
  repositoryPath?: string
  state?: GitRepositoryState
  /** Hash do commit criado. */
  commit?: string
}

/** Chaves de configuração que o app lê e grava (nenhuma executa programas). */
export const GIT_CONFIG_KEYS = ['user.name', 'user.email', 'init.defaultBranch', 'pull.rebase', 'push.autoSetupRemote', 'core.autocrlf', 'fetch.prune'] as const
export type GitConfigKey = (typeof GIT_CONFIG_KEYS)[number]
export type GitConfigScope = 'local' | 'global'

export interface GitConfigValues {
  local: Partial<Record<GitConfigKey, string>>
  global: Partial<Record<GitConfigKey, string>>
}

export interface GitSettings {
  /** Caminho do executável escolhido pelo usuário (vazio = procurar no sistema). */
  executablePath: string
}

// --- Validação (usada no Main; o Renderer pode usar para avisar antes) ---

const noControl = (s: string): boolean => !/[\0-\x1f\x7f]/.test(s)

export const repoPathSchema = z.string().min(1).max(GIT_LIMITS.pathChars).refine(noControl)

/** Caminho de arquivo dentro do repositório: relativo, sem "..", sem começar por "-" ou ":" (pathspec mágico). */
export const repoFileSchema = z
  .string()
  .min(1)
  .max(GIT_LIMITS.pathChars)
  .refine(noControl)
  .refine((p) => !/^[-:]/.test(p) && !p.startsWith('/') && !/^[A-Za-z]:/.test(p))
  .refine((p) => !p.split(/[\\/]/).includes('..'))

export const filesSchema = z.array(repoFileSchema).min(1).max(GIT_LIMITS.files)

/** Nome de branch/tag no formato aceito pelo `git check-ref-format`, sem começar por "-". */
export function isValidRefName(name: string): boolean {
  if (name.length === 0 || name.length > 250) return false
  if (name.startsWith('-') || name.startsWith('/') || name.endsWith('/') || name.endsWith('.') || name.endsWith('.lock')) return false
  if (name === '@' || name.includes('..') || name.includes('//') || name.includes('@{')) return false
  if (/[\0-\x20\x7f~^:?*[\\]/.test(name)) return false
  return name.split('/').every((part) => part.length > 0 && !part.startsWith('.') && !part.endsWith('.lock'))
}
export const refNameSchema = z.string().refine(isValidRefName)

/** Referência para log/diff: nome válido, hash, ou forma relativa (HEAD~2, main^). */
export const revisionSchema = z
  .string()
  .min(1)
  .max(250)
  .refine((r) => !r.startsWith('-') && noControl(r) && !/\s/.test(r) && !r.includes('..') && !r.includes(':'))

export const remoteNameSchema = z.string().min(1).max(100).regex(/^[A-Za-z0-9][A-Za-z0-9._-]*$/)

/**
 * URL de clone/remote: https (ou http em loopback), ssh:// ou a forma scp `usuario@host:caminho`.
 * Recusa transportes que executam programas (`ext::`, `fd::`) e caminhos locais.
 */
export function isAllowedRemoteUrl(url: string): boolean {
  if (url.length > 2000 || !noControl(url) || /\s/.test(url) || url.startsWith('-')) return false
  if (/^[A-Za-z0-9+.-]+::/.test(url)) return false
  const scp = /^[A-Za-z0-9._-]+@[A-Za-z0-9.-]+:(?!\/\/)[^\\]+$/.exec(url)
  if (scp) return !url.includes('..')
  try {
    const u = new URL(url)
    if (u.protocol === 'https:' || u.protocol === 'ssh:') return u.hostname.length > 0
    if (u.protocol === 'http:') return ['127.0.0.1', 'localhost', '[::1]'].includes(u.hostname)
    return false
  } catch {
    return false
  }
}
export const remoteUrlSchema = z.string().refine(isAllowedRemoteUrl)

/** Tira usuário e senha de uma URL antes de mostrá-la (um remote pode ter sido configurado com token). */
export function redactUrl(url: string): string {
  try {
    const u = new URL(url)
    if (u.username || u.password) {
      u.username = ''
      u.password = ''
    }
    return u.toString()
  } catch {
    return url
  }
}

export const gitConfigValueSchema = z.string().max(500).refine(noControl)

/** Resposta das chamadas do Git: dados ou um código de erro conhecido (traduzido no Renderer). */
export type GitResponse<T> = { ok: true; data: T } | { ok: false; code: GitErrorCode; detail?: string }

export interface GitRepoRef {
  path: string
  name: string
}

export type GitPullStrategy = 'ff-only' | 'rebase' | 'merge'

/** API do Git exposta em `window.api.git` (o Renderer não vê processos nem o executável). */
export interface GitApi {
  detect(force?: boolean): Promise<GitInstallationStatus>
  installPlan(method: GitInstallMethod): Promise<GitInstallPlan>
  openDownloadPage(): Promise<void>
  getSettings(): Promise<GitSettings>
  pickExecutable(): Promise<GitResponse<GitInstallationStatus>>
  resetExecutable(): Promise<GitInstallationStatus>
  /** Repositório que contém a pasta (já autorizada); null se a pasta não está num repositório. */
  open(path: string): Promise<GitResponse<GitRepositoryState | null>>
  /** Escolhe uma pasta no diálogo do sistema e abre o repositório dela. */
  pickRepository(): Promise<GitResponse<GitRepoRef | null>>
  status(path: string): Promise<GitResponse<GitRepositoryState>>
  init(input: { path?: string; initialBranch?: string }): Promise<GitResponse<GitRepoRef | null>>
  clone(input: { url: string; branch?: string; opId?: string }): Promise<GitResponse<GitRepoRef | null>>
  cancel(opId: string): Promise<boolean>
  stage(path: string, files: string[]): Promise<GitResponse<GitRepositoryState>>
  unstage(path: string, files: string[]): Promise<GitResponse<GitRepositoryState>>
  discard(path: string, files: string[]): Promise<GitResponse<GitRepositoryState | null>>
  commit(input: { path: string; message: string; amend?: boolean }): Promise<GitResponse<{ commit: string; state: GitRepositoryState }>>
  branches(path: string): Promise<GitResponse<GitBranch[]>>
  createBranch(input: { path: string; name: string; checkout?: boolean; startPoint?: string }): Promise<GitResponse<GitRepositoryState>>
  checkoutBranch(input: { path: string; name: string; remote?: boolean }): Promise<GitResponse<GitRepositoryState>>
  deleteBranch(input: { path: string; name: string; force?: boolean }): Promise<GitResponse<boolean>>
  log(input: { path: string; limit?: number; skip?: number; ref?: string; file?: string }): Promise<GitResponse<GitCommitSummary[]>>
  diff(input: { path: string; file?: string; refA?: string; refB?: string; staged?: boolean }): Promise<GitResponse<string>>
  fetch(input: { path: string; remote?: string; prune?: boolean; opId?: string }): Promise<GitResponse<GitRepositoryState>>
  pull(input: { path: string; remote?: string; branch?: string; strategy?: GitPullStrategy; opId?: string }): Promise<GitResponse<GitRepositoryState>>
  push(input: { path: string; remote?: string; branch?: string; setUpstream?: boolean; opId?: string }): Promise<GitResponse<GitRepositoryState>>
  stashList(path: string): Promise<GitResponse<GitStash[]>>
  stashSave(input: { path: string; message?: string; includeUntracked?: boolean }): Promise<GitResponse<GitRepositoryState>>
  stashApply(input: { path: string; index: number; pop?: boolean }): Promise<GitResponse<GitRepositoryState>>
  stashDrop(input: { path: string; index: number }): Promise<GitResponse<boolean>>
  tags(path: string): Promise<GitResponse<GitTag[]>>
  createTag(input: { path: string; name: string; message?: string; target?: string; push?: boolean }): Promise<GitResponse<GitTag[]>>
  getConfig(path?: string): Promise<GitResponse<GitConfigValues>>
  setConfig(input: { path?: string; scope: GitConfigScope; key: GitConfigKey; value: string }): Promise<GitResponse<GitConfigValues>>
  resolveConflict(input: { path: string; files: string[]; side: 'ours' | 'theirs' | 'mark' }): Promise<GitResponse<GitRepositoryState>>
  abortMerge(path: string): Promise<GitResponse<GitRepositoryState | null>>
  addRemote(input: { path: string; name: string; url: string }): Promise<GitResponse<GitRepositoryState>>
}

export { GitChannels } from './vcsChannels'
