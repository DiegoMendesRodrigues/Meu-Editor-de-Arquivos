// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Git Core: operações de repositório sobre o Git do sistema. Não conhece provedores (GitHub etc.); quem
 * quiser fornecer credenciais para um remote registra um `RemoteCredentials` (variáveis de ambiente efêmeras,
 * nunca argumentos nem `.git/config`).
 */
import { mkdir, readdir, stat } from 'node:fs/promises'
import { isAbsolute, join, resolve } from 'node:path'
import {
  GIT_LIMITS,
  type GitBranch,
  type GitCommitSummary,
  type GitConfigKey,
  type GitConfigScope,
  type GitConfigValues,
  type GitRemote,
  type GitRepositoryState,
  type GitStash,
  type GitTag,
  GIT_CONFIG_KEYS
} from '@shared/git'
import { gitExecutable } from './detector'
import { withRepoLock } from './lock'
import { BRANCH_FORMAT, LOG_FORMAT, parseBranches, parseLog, parseRemotes, parseStashes, parseStatus, parseTags } from './parse'
import { GitError, runGit, type RunOptions } from './run'
import { repoGuardArgs } from './trust'

/** Fornece variáveis de ambiente de autenticação para um remote (ex.: GitHub conectado). */
export type RemoteCredentials = (remoteUrl: string) => Promise<Record<string, string> | null>
let remoteCredentials: RemoteCredentials | null = null
export const setRemoteCredentials = (provider: RemoteCredentials | null): void => {
  remoteCredentials = provider
}

/** Comandos que não executam ganchos, filtros nem transporte: não precisam da decisão de confiança. */
const UNGUARDED = new Set(['rev-parse', 'config', 'init', 'clone', 'version'])

async function git(repo: string | undefined, args: string[], options: RunOptions = {}): Promise<string> {
  const exe = await gitExecutable()
  const guard = repo && !UNGUARDED.has(args[0]!) ? await repoGuardArgs(exe, repo) : []
  const { stdout } = await runGit(exe, [...guard, ...args], { cwd: repo, ...options })
  return stdout
}

/** Raiz do repositório que contém `dir` (ou erro `notRepository`). */
export async function repositoryRoot(dir: string): Promise<string> {
  const out = await git(dir, ['rev-parse', '--show-toplevel'])
  const root = out.trim()
  if (!root) throw new GitError('notRepository')
  return resolve(root)
}

async function gitDir(repo: string): Promise<string> {
  const out = (await git(repo, ['rev-parse', '--git-dir'])).trim()
  return isAbsolute(out) ? out : join(repo, out)
}

const pathExists = async (p: string): Promise<boolean> => {
  try {
    await stat(p)
    return true
  } catch {
    return false
  }
}

export async function remotes(repo: string): Promise<GitRemote[]> {
  return parseRemotes(await git(repo, ['remote', '-v']))
}

export async function status(repo: string): Promise<GitRepositoryState> {
  const parsed = parseStatus(await git(repo, ['status', '--porcelain=v2', '--branch', '-z', '--untracked-files=all']))
  const dir = await gitDir(repo)
  const [isMerging, rebaseMerge, rebaseApply, remoteList] = await Promise.all([
    pathExists(join(dir, 'MERGE_HEAD')),
    pathExists(join(dir, 'rebase-merge')),
    pathExists(join(dir, 'rebase-apply')),
    remotes(repo)
  ])
  return {
    repositoryPath: repo,
    branch: parsed.branch,
    detachedAt: parsed.detachedAt,
    upstream: parsed.upstream,
    ahead: parsed.ahead,
    behind: parsed.behind,
    isClean: parsed.changes.length === 0,
    isMerging,
    isRebasing: rebaseMerge || rebaseApply,
    hasConflicts: parsed.changes.some((c) => c.conflicted),
    isEmpty: parsed.isEmpty,
    changes: parsed.changes,
    truncated: parsed.truncated,
    remotes: remoteList,
    checkedAt: Date.now()
  }
}

const locked = <T>(repo: string, task: () => Promise<T>): Promise<T> => withRepoLock(repo, task)

export const stage = (repo: string, files: string[]): Promise<void> =>
  locked(repo, async () => void (await git(repo, ['add', '-A', '--', ...files])))

export const unstage = (repo: string, files: string[]): Promise<void> =>
  locked(repo, async () => {
    const empty = (await status(repo)).isEmpty
    // Sem nenhum commit não há HEAD para restaurar: tira do índice.
    if (empty) await git(repo, ['rm', '--cached', '-r', '-q', '--', ...files])
    else await git(repo, ['restore', '--staged', '--', ...files])
  })

/** Desfaz as mudanças da árvore de trabalho: restaura os rastreados e apaga os não rastreados indicados. */
export const discard = (repo: string, files: string[]): Promise<void> =>
  locked(repo, async () => {
    const changes = new Map((await status(repo)).changes.map((c) => [c.path, c]))
    const untracked = files.filter((f) => changes.get(f)?.untracked)
    const tracked = files.filter((f) => changes.get(f) && !changes.get(f)!.untracked && changes.get(f)!.unstaged)
    if (tracked.length > 0) await git(repo, ['restore', '--worktree', '--', ...tracked])
    if (untracked.length > 0) await git(repo, ['clean', '-f', '-q', '--', ...untracked])
  })

export const commit = (repo: string, message: string, amend = false): Promise<string> =>
  locked(repo, async () => {
    await git(repo, ['commit', '--cleanup=strip', ...(amend ? ['--amend'] : []), '-m', message])
    return (await git(repo, ['rev-parse', 'HEAD'])).trim()
  })

export async function branches(repo: string): Promise<GitBranch[]> {
  return parseBranches(await git(repo, ['for-each-ref', `--format=${BRANCH_FORMAT}`, 'refs/heads', 'refs/remotes']))
}

export const createBranch = (repo: string, name: string, checkout: boolean, startPoint?: string): Promise<void> =>
  locked(repo, async () => {
    const from = startPoint ? [startPoint] : []
    await git(repo, checkout ? ['switch', '-c', name, ...from] : ['branch', name, ...from])
  })

/** Troca de branch; um branch remoto ("origin/x") vira um branch local que o acompanha. */
export const checkoutBranch = (repo: string, name: string, remote = false): Promise<void> =>
  locked(repo, async () => {
    if (!remote) return void (await git(repo, ['switch', name]))
    const local = name.split('/').slice(1).join('/')
    const exists = (await branches(repo)).some((b) => !b.remote && b.name === local)
    await git(repo, exists ? ['switch', local] : ['switch', '-c', local, '--track', name])
  })

export const deleteBranch = (repo: string, name: string, force: boolean): Promise<void> =>
  locked(repo, async () => void (await git(repo, ['branch', force ? '-D' : '-d', '--', name])))

export async function log(repo: string, limit: number, skip: number, ref?: string, file?: string): Promise<GitCommitSummary[]> {
  if ((await status(repo)).isEmpty) return []
  const args = ['log', `--format=${LOG_FORMAT}`, '-n', String(limit), `--skip=${skip}`, ...(ref ? [ref] : []), '--', ...(file ? [file] : [])]
  return parseLog(await git(repo, args))
}

export async function diff(repo: string, input: { file?: string; refA?: string; refB?: string; staged?: boolean }): Promise<string> {
  const args = ['diff', '--no-ext-diff', '--no-textconv', '-M']
  if (input.staged) args.push('--cached')
  if (input.refA) args.push(input.refA)
  if (input.refB) args.push(input.refB)
  args.push('--')
  if (input.file) args.push(input.file)
  let out = await git(repo, args)
  // Arquivo novo ainda não rastreado: mostra o conteúdo inteiro como adição.
  if (!out && input.file && !input.staged && !input.refA) {
    const change = (await status(repo)).changes.find((c) => c.path === input.file)
    if (change?.untracked) out = (await runGit(await gitExecutable(), ['diff', '--no-index', '--no-ext-diff', '--no-textconv', '--', process.platform === 'win32' ? 'NUL' : '/dev/null', input.file], { cwd: repo, okCodes: [1] })).stdout
  }
  return out.length > GIT_LIMITS.diffChars ? out.slice(0, GIT_LIMITS.diffChars) : out
}

async function networkEnv(repo: string | undefined, remoteUrl: string | undefined): Promise<Record<string, string>> {
  if (!remoteCredentials) return {}
  let url = remoteUrl
  if (!url && repo) url = (await remotes(repo))[0]?.url
  return url ? ((await remoteCredentials(url)) ?? {}) : {}
}

async function remoteUrl(repo: string, remote?: string): Promise<string | undefined> {
  const list = await remotes(repo)
  if (list.length === 0) throw new GitError('noRemote')
  return (remote ? list.find((r) => r.name === remote) : (list.find((r) => r.name === 'origin') ?? list[0]))?.url
}

const net = async (repo: string, remote: string | undefined, signal?: AbortSignal): Promise<RunOptions> => ({
  timeout: GIT_LIMITS.networkTimeout,
  signal,
  env: await networkEnv(repo, await remoteUrl(repo, remote))
})

export const fetchRemote = (repo: string, remote: string | undefined, prune: boolean, signal?: AbortSignal): Promise<void> =>
  locked(repo, async () => void (await git(repo, ['fetch', ...(prune ? ['--prune'] : []), ...(remote ? [remote] : ['--all'])], await net(repo, remote, signal))))

export type PullStrategy = 'ff-only' | 'rebase' | 'merge'

export const pull = (repo: string, remote: string | undefined, branch: string | undefined, strategy: PullStrategy, signal?: AbortSignal): Promise<void> =>
  locked(repo, async () => {
    const mode = strategy === 'rebase' ? '--rebase' : strategy === 'merge' ? '--no-rebase' : '--ff-only'
    await git(repo, ['pull', mode, ...(remote ? [remote, ...(branch ? [branch] : [])] : [])], await net(repo, remote, signal))
  })

export const push = (repo: string, remote: string | undefined, branch: string | undefined, setUpstream: boolean, signal?: AbortSignal): Promise<void> =>
  locked(repo, async () => {
    const st = await status(repo)
    const target = remote ?? (st.upstream ? undefined : 'origin')
    const ref = branch ?? (st.upstream ? undefined : (st.branch ?? undefined))
    if (!st.upstream && !ref) throw new GitError('noUpstream')
    const args = ['push', ...(setUpstream || !st.upstream ? ['-u'] : []), ...(target ? [target] : []), ...(ref ? [ref] : [])]
    await git(repo, args, await net(repo, target, signal))
  })

export const pushTag = (repo: string, remote: string, tag: string, signal?: AbortSignal): Promise<void> =>
  locked(repo, async () => void (await git(repo, ['push', remote, `refs/tags/${tag}`], await net(repo, remote, signal))))

export async function stashes(repo: string): Promise<GitStash[]> {
  return parseStashes(await git(repo, ['stash', 'list', '--format=%gd%x1f%s']))
}

export const stashSave = (repo: string, message: string | undefined, includeUntracked: boolean): Promise<void> =>
  locked(repo, async () => void (await git(repo, ['stash', 'push', ...(includeUntracked ? ['-u'] : []), ...(message ? ['-m', message] : [])])))

export const stashApply = (repo: string, index: number, pop: boolean): Promise<void> =>
  locked(repo, async () => void (await git(repo, ['stash', pop ? 'pop' : 'apply', `stash@{${index}}`])))

export const stashDrop = (repo: string, index: number): Promise<void> =>
  locked(repo, async () => void (await git(repo, ['stash', 'drop', `stash@{${index}}`])))

export async function tags(repo: string): Promise<GitTag[]> {
  return parseTags(await git(repo, ['tag', '--list', '--sort=-creatordate', '--format=%(refname:short)%1f%(objectname:short)%1f%(contents:subject)']))
}

export const createTag = (repo: string, name: string, message: string | undefined, target?: string): Promise<void> =>
  locked(repo, async () => {
    await git(repo, message ? ['tag', '-a', name, '-m', message, ...(target ? [target] : [])] : ['tag', name, ...(target ? [target] : [])])
  })

export async function getConfig(repo: string | undefined): Promise<GitConfigValues> {
  const read = async (scope: GitConfigScope): Promise<Partial<Record<GitConfigKey, string>>> => {
    if (scope === 'local' && !repo) return {}
    const values: Partial<Record<GitConfigKey, string>> = {}
    for (const key of GIT_CONFIG_KEYS) {
      const { stdout, code } = await runGit(await gitExecutable(), ['config', `--${scope}`, '--get', key], { cwd: repo, okCodes: [1] })
      if (code === 0) values[key] = stdout.trim()
    }
    return values
  }
  return { local: await read('local'), global: await read('global') }
}

export async function setConfig(repo: string | undefined, scope: GitConfigScope, key: GitConfigKey, value: string): Promise<void> {
  if (scope === 'local' && !repo) throw new GitError('notRepository')
  const run = async (): Promise<void> => {
    if (value === '') await runGit(await gitExecutable(), ['config', `--${scope}`, '--unset', key], { cwd: repo, okCodes: [5] })
    else await git(repo, ['config', `--${scope}`, key, value])
  }
  return repo ? locked(repo, run) : run()
}

/** Conflito: fica com a versão de um dos lados e marca como resolvido. */
export const resolveWith = (repo: string, files: string[], side: 'ours' | 'theirs'): Promise<void> =>
  locked(repo, async () => {
    await git(repo, ['checkout', `--${side}`, '--', ...files])
    await git(repo, ['add', '--', ...files])
  })

export const abortMerge = (repo: string): Promise<void> =>
  locked(repo, async () => {
    const st = await status(repo)
    if (st.isRebasing) await git(repo, ['rebase', '--abort'])
    else await git(repo, ['merge', '--abort'])
  })

export async function init(dir: string, initialBranch: string | undefined): Promise<void> {
  await git(dir, ['init', ...(initialBranch ? [`--initial-branch=${initialBranch}`] : []), '--', dir])
}

export async function clone(url: string, destination: string, branch: string | undefined, signal?: AbortSignal): Promise<void> {
  if (await pathExists(destination)) {
    if ((await readdir(destination)).length > 0) throw new GitError('destinationNotEmpty')
  } else {
    await mkdir(destination, { recursive: true })
  }
  await git(undefined, ['clone', '--no-recurse-submodules', ...(branch ? ['--branch', branch] : []), '--', url, destination], {
    timeout: GIT_LIMITS.networkTimeout,
    signal,
    env: await networkEnv(undefined, url)
  })
}

export const addRemote = (repo: string, name: string, url: string): Promise<void> =>
  locked(repo, async () => {
    const existing = (await remotes(repo)).find((r) => r.name === name)
    await git(repo, existing ? ['remote', 'set-url', name, url] : ['remote', 'add', name, url])
  })
