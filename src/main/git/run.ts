// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Execução do Git do sistema: `execFile` (sem shell), tempo limite, limite de saída, cancelamento e
 * ambiente controlado. Nenhum comando é montado a partir de texto livre: quem chama passa a lista de argumentos
 * já validada (src/shared/git.ts).
 */
import { execFile } from 'node:child_process'
import { GIT_LIMITS, type GitErrorCode } from '@shared/git'

export class GitError extends Error {
  constructor(
    readonly code: GitErrorCode,
    /** Mensagem do Git, já sem credenciais. */
    readonly detail = ''
  ) {
    super(code)
  }
}

export interface RunOptions {
  cwd?: string
  timeout?: number
  signal?: AbortSignal
  /** Variáveis extras (ex.: cabeçalho de autorização efêmero do provedor). Nunca vão para o log. */
  env?: Record<string, string>
  /** Códigos de saída tratados como sucesso (ex.: 1 no `git diff --exit-code`). */
  okCodes?: number[]
}

export interface RunResult {
  stdout: string
  stderr: string
  code: number
}

/** Ambiente do Git: sem variáveis do Electron/Node, sem prompts no terminal e com saída em inglês (para o diagnóstico). */
export function gitEnv(extra: Record<string, string> = {}): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = {}
  for (const [key, value] of Object.entries(process.env)) {
    if (key.startsWith('ELECTRON_') || key === 'NODE_OPTIONS' || key === 'NODE_PATH' || key.startsWith('GIT_')) continue
    env[key] = value
  }
  return {
    ...env,
    // Sem pedido de senha no terminal (não há terminal): quem pede é o gerenciador de credenciais do sistema.
    GIT_TERMINAL_PROMPT: '0',
    GIT_OPTIONAL_LOCKS: '0',
    LC_ALL: 'C',
    LANG: 'C',
    ...extra
  }
}

/** Opções que valem para todo comando: nada de programas externos vindos da configuração do repositório. */
export const SAFE_CONFIG = ['-c', 'core.fsmonitor=false', '-c', 'protocol.ext.allow=never', '-c', 'protocol.file.allow=user', '-c', 'core.quotepath=false', '-c', 'color.ui=false']

/** Tira credenciais de URLs que aparecem na saída do Git. */
export const scrub = (text: string): string =>
  text
    .replace(/(\b[a-z][a-z0-9+.-]*:\/\/)[^\s/@]+@/gi, '$1')
    .replace(/(authorization:\s*\w+\s+)\S+/gi, '$1***')
    .slice(0, 2000)
    .trim()

export function classify(stderr: string): GitErrorCode {
  const s = stderr.toLowerCase()
  if (s.includes('not a git repository')) return 'notRepository'
  if (s.includes('dubious ownership')) return 'dubiousOwnership'
  if (s.includes('index.lock') || (s.includes('unable to create') && s.includes('.lock'))) return 'locked'
  if (s.includes('authentication failed') || s.includes('could not read username') || s.includes('permission denied (publickey)') || s.includes('terminal prompts disabled') || s.includes('403'))
    return 'authFailed'
  if (s.includes('could not resolve host') || s.includes('unable to access') || s.includes('connection timed out') || s.includes('could not read from remote')) return 'network'
  if (s.includes('nothing to commit') || s.includes('no changes added to commit')) return 'nothingToCommit'
  if (s.includes('please tell me who you are') || s.includes('unable to auto-detect email')) return 'noIdentity'
  if (s.includes('non-fast-forward') || s.includes('[rejected]') || s.includes('not possible to fast-forward') || s.includes('diverging branches')) return 'nonFastForward'
  if (s.includes('no upstream') || s.includes('has no upstream')) return 'noUpstream'
  if (s.includes('conflict') || s.includes('unmerged')) return 'conflicts'
  if (s.includes('already exists') && s.includes('branch')) return 'branchExists'
  if (s.includes('already exists') && s.includes('tag')) return 'tagExists'
  if (s.includes('already exists and is not an empty directory')) return 'destinationNotEmpty'
  if (s.includes('not fully merged')) return 'branchNotMerged'
  if (s.includes('would be overwritten') || s.includes('please commit your changes or stash them')) return 'localChanges'
  if (s.includes("does not appear to be a git repository") || s.includes('no such remote')) return 'noRemote'
  return 'failed'
}

export function runGit(executable: string, args: string[], options: RunOptions = {}): Promise<RunResult> {
  const timeout = options.timeout ?? GIT_LIMITS.localTimeout
  return new Promise((resolve, reject) => {
    if (options.signal?.aborted) return reject(new GitError('cancelled'))
    const child = execFile(
      executable,
      [...SAFE_CONFIG, ...args],
      {
        cwd: options.cwd,
        env: gitEnv(options.env),
        timeout,
        maxBuffer: GIT_LIMITS.outputBytes,
        windowsHide: true,
        signal: options.signal,
        encoding: 'utf8',
        shell: false
      },
      (error, stdout, stderr) => {
        const out = String(stdout ?? '')
        const err = String(stderr ?? '')
        if (!error) return resolve({ stdout: out, stderr: err, code: 0 })
        const e = error as NodeJS.ErrnoException & { code?: string | number; killed?: boolean; signal?: string }
        if (e.name === 'AbortError' || options.signal?.aborted) return reject(new GitError('cancelled'))
        if (e.code === 'ENOENT' || e.code === 'EACCES') return reject(new GitError('gitMissing'))
        if (e.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER') return reject(new GitError('tooLarge'))
        if (e.killed && e.signal === 'SIGTERM') return reject(new GitError('timeout'))
        const exit = typeof e.code === 'number' ? e.code : -1
        if (options.okCodes?.includes(exit)) return resolve({ stdout: out, stderr: err, code: exit })
        reject(new GitError(classify(err + '\n' + out), scrub(err || out)))
      }
    )
    child.stdin?.end()
  })
}
