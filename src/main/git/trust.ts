// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Repositórios de origem desconhecida (um .zip baixado, uma pasta copiada) podem trazer em `.git/config` ou
 * `.git/hooks` programas que o Git executa sozinho: ganchos, filtros clean/smudge, `core.sshCommand`,
 * auxiliares de credencial, drivers de diff/merge. Antes do primeiro comando num repositório assim, o usuário
 * decide (janela nativa): confiar (fica gravado em `userData/git-trusted-repos.json`, junto com a impressão
 * digital do que foi encontrado) ou usar sem esses programas (cada chave é anulada por `-c chave=` e os ganchos
 * apontam para uma pasta vazia). Clonar não passa por aqui: o clone não tem configuração local nem ganchos.
 */
import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises'
import { isAbsolute, join, resolve } from 'node:path'
import { app } from 'electron'
import { z } from 'zod'
import { renameWithRetry } from '../fsRetry'
import { GitError, runGit } from './run'

/** Chaves que fazem o Git executar um programa ou trocar o transporte. */
const DANGEROUS_KEY =
  /^(core\.(hookspath|sshcommand|gitproxy|pager|editor|askpass|fsmonitor)|sequence\.editor|credential\.(.+\.)?helper|filter\..+\.(clean|smudge|process)|diff\..+\.(textconv|command)|merge\..+\.driver|gpg\.program|gpg\..+\.program|remote\..+\.(uploadpack|receivepack|vcs)|uploadpack\.packobjectshook)$/i

export interface RepoFindings {
  /** Chaves perigosas da configuração local (já com includes). */
  keys: string[]
  /** Ganchos presentes em `.git/hooks` (sem os `.sample`). */
  hooks: string[]
}

/** Pergunta ao usuário (registrada pelo IPC, que tem a janela). Sem pergunta registrada: não confia. */
export type TrustPrompt = (root: string, findings: RepoFindings) => Promise<boolean>
let prompt: TrustPrompt | null = null
export const setTrustPrompt = (p: TrustPrompt | null): void => {
  prompt = p
}

interface Decision {
  stamp: string
  args: string[]
}
const decisions = new Map<string, Decision>()
const pending = new Map<string, Promise<string[]>>()

const trustFile = (): string => join(app.getPath('userData'), 'git-trusted-repos.json')
const trustSchema = z.record(z.string().max(4096), z.string().regex(/^[0-9a-f]{64}$/))
let trusted: Record<string, string> | null = null

async function loadTrusted(): Promise<Record<string, string>> {
  if (trusted) return trusted
  try {
    trusted = trustSchema.parse(JSON.parse(await readFile(trustFile(), 'utf8')))
  } catch {
    trusted = {}
  }
  return trusted
}

async function saveTrusted(root: string, fingerprint: string): Promise<void> {
  const all = await loadTrusted()
  delete all[root]
  all[root] = fingerprint
  const keys = Object.keys(all)
  for (const old of keys.slice(0, Math.max(0, keys.length - 500))) delete all[old]
  const tmp = `${trustFile()}.tmp`
  await writeFile(tmp, JSON.stringify(all, null, 2), 'utf8')
  await renameWithRetry(tmp, trustFile())
}

/** Pasta vazia para onde os ganchos apontam quando o repositório não é confiável. */
async function emptyHooksDir(): Promise<string> {
  const dir = join(app.getPath('userData'), 'git-no-hooks')
  await mkdir(dir, { recursive: true })
  return dir
}

const mtime = async (p: string): Promise<number> => {
  try {
    return (await stat(p)).mtimeMs
  } catch {
    return 0
  }
}

/** Lê a configuração local (`-z`: chave\nvalor\0) e a lista de ganchos. */
export async function scanRepository(exe: string, root: string, commonDir: string): Promise<RepoFindings> {
  const { stdout } = await runGit(exe, ['config', '--local', '--includes', '--list', '-z'], { cwd: root, okCodes: [1] })
  const keys = new Set<string>()
  for (const entry of stdout.split('\0')) {
    const key = entry.split('\n', 1)[0]!.trim()
    if (key && DANGEROUS_KEY.test(key)) keys.add(key)
  }
  let hooks: string[] = []
  try {
    hooks = (await readdir(join(commonDir, 'hooks'), { withFileTypes: true }))
      .filter((d) => (d.isFile() || d.isSymbolicLink()) && !d.name.endsWith('.sample'))
      .map((d) => d.name)
      .sort()
  } catch {
    // sem pasta de ganchos
  }
  return { keys: [...keys].sort(), hooks }
}

export const fingerprint = (f: RepoFindings): string => createHash('sha256').update(JSON.stringify(f)).digest('hex')

/** Opções `-c` que anulam o que foi encontrado. */
export async function restrictArgs(f: RepoFindings): Promise<string[]> {
  const args: string[] = ['-c', `core.hooksPath=${await emptyHooksDir()}`]
  for (const key of f.keys) {
    const lower = key.toLowerCase()
    if (lower === 'core.hookspath') continue
    // `-c` separa no primeiro "=": um nome de subseção com "=" não pode ser anulado.
    if (key.includes('=')) throw new GitError('notAuthorized')
    if (lower.startsWith('credential.')) args.push('-c', 'credential.helper=')
    else if (lower === 'core.fsmonitor') args.push('-c', 'core.fsmonitor=false')
    else args.push('-c', `${key}=`)
  }
  return args
}

async function decide(exe: string, root: string): Promise<string[]> {
  const common = (await runGit(exe, ['rev-parse', '--git-common-dir'], { cwd: root })).stdout.trim()
  const commonDir = isAbsolute(common) ? common : resolve(root, common)
  const stamp = `${await mtime(join(commonDir, 'config'))}:${await mtime(join(commonDir, 'hooks'))}`
  const known = decisions.get(root)
  if (known && known.stamp === stamp) return known.args

  const findings = await scanRepository(exe, root, commonDir)
  let args: string[] = []
  if (findings.keys.length > 0 || findings.hooks.length > 0) {
    const print = fingerprint(findings)
    const all = await loadTrusted()
    if (all[root] !== print) {
      const ok = prompt ? await prompt(root, findings) : false
      if (ok) await saveTrusted(root, print)
      else args = await restrictArgs(findings)
    }
  }
  decisions.set(root, { stamp, args })
  return args
}

/** Opções extras para os comandos do Git em `root` (vazio quando o repositório é confiável ou não tem nada a anular). */
export function repoGuardArgs(exe: string, root: string): Promise<string[]> {
  const key = resolve(root)
  const running = pending.get(key)
  if (running) return running
  const p = decide(exe, key).finally(() => pending.delete(key))
  pending.set(key, p)
  return p
}

/** Para os testes. */
export function resetTrustCache(): void {
  decisions.clear()
  pending.clear()
  trusted = null
}
