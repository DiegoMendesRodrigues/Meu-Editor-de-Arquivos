// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Instâncias do GitLab (userData/gitlab-settings.json, sem segredos): GitLab.com vem cadastrado (o Application
 * ID fica para o usuário ou o mantenedor) e o usuário acrescenta instâncias Self-Managed. Arquivo inválido é
 * guardado como .invalid e a lista volta ao padrão. Gravação por temporário + renomear.
 */
import { randomBytes } from 'node:crypto'
import { readFile, rename, writeFile } from 'node:fs/promises'
import { renameWithRetry } from '../../fsRetry'
import { GITLAB_LIMITS, instanceIdSchema, normalizeBaseUrl, type GitLabInstance, type GitLabInstanceInput } from '@shared/gitlab'
import { GitLabError } from './gitlab-http'

export const GITLAB_COM_ID = 'gitlab-com'
/** Porta padrão do retorno do OAuth (http://127.0.0.1:<porta>/callback). */
export const DEFAULT_REDIRECT_PORT = 52817

export const defaultInstances = (): GitLabInstance[] => [
  { id: GITLAB_COM_ID, name: 'GitLab.com', baseUrl: 'https://gitlab.com', applicationId: '', redirectPort: DEFAULT_REDIRECT_PORT, scope: 'read', allowHttp: false }
]

function valid(raw: unknown): GitLabInstance | null {
  const v = raw as Partial<GitLabInstance> | null
  if (!v || !instanceIdSchema.safeParse(v.id).success || typeof v.name !== 'string' || !v.name.trim()) return null
  const allowHttp = v.allowHttp === true
  const baseUrl = typeof v.baseUrl === 'string' ? normalizeBaseUrl(v.baseUrl, allowHttp) : null
  if (!baseUrl) return null
  const port = Number(v.redirectPort)
  return {
    id: v.id!,
    name: v.name.trim().slice(0, GITLAB_LIMITS.nameChars),
    baseUrl,
    applicationId: typeof v.applicationId === 'string' && /^[A-Za-z0-9._-]{0,128}$/.test(v.applicationId) ? v.applicationId : '',
    redirectPort: Number.isInteger(port) && port >= 1024 && port <= 65535 ? port : DEFAULT_REDIRECT_PORT,
    scope: v.scope === 'manage' ? 'manage' : 'read',
    allowHttp
  }
}

export class GitLabInstances {
  private list: GitLabInstance[] = defaultInstances()

  constructor(private readonly file: string) {}

  async load(): Promise<void> {
    let text: string
    try {
      text = await readFile(this.file, 'utf8')
    } catch {
      this.list = defaultInstances()
      return
    }
    try {
      const data = JSON.parse(text) as { instances?: unknown[] }
      const items = (Array.isArray(data.instances) ? data.instances : []).map(valid).filter((i): i is GitLabInstance => !!i)
      const unique = items.filter((i, n) => items.findIndex((o) => o.id === i.id) === n).slice(0, GITLAB_LIMITS.instances)
      this.list = unique.length ? unique : defaultInstances()
    } catch {
      await rename(this.file, `${this.file}.invalid`).catch(() => {})
      this.list = defaultInstances()
    }
  }

  all(): GitLabInstance[] {
    return this.list.map((i) => ({ ...i }))
  }

  get(id: string): GitLabInstance {
    const found = this.list.find((i) => i.id === id)
    if (!found) throw new GitLabError('instanceNotFound')
    return { ...found }
  }

  /** Cria ou atualiza; devolve a instância anterior (para saber se a conexão continua valendo). */
  async save(input: GitLabInstanceInput & { baseUrl: string }): Promise<{ saved: GitLabInstance; previous: GitLabInstance | null }> {
    const previous = input.id ? (this.list.find((i) => i.id === input.id) ?? null) : null
    if (input.id && !previous) throw new GitLabError('instanceNotFound')
    if (!previous && this.list.length >= GITLAB_LIMITS.instances) throw new GitLabError('invalidInput')
    const saved: GitLabInstance = {
      id: previous?.id ?? `gl-${randomBytes(6).toString('hex')}`,
      name: input.name.trim(),
      baseUrl: input.baseUrl,
      applicationId: input.applicationId.trim(),
      redirectPort: input.redirectPort,
      scope: input.scope,
      allowHttp: input.allowHttp
    }
    if (this.list.some((i) => i.id !== saved.id && i.baseUrl.toLowerCase() === saved.baseUrl.toLowerCase())) throw new GitLabError('conflict')
    this.list = previous ? this.list.map((i) => (i.id === saved.id ? saved : i)) : [...this.list, saved]
    await this.write()
    return { saved: { ...saved }, previous }
  }

  async remove(id: string): Promise<void> {
    this.get(id)
    this.list = this.list.filter((i) => i.id !== id)
    await this.write()
  }

  private async write(): Promise<void> {
    const tmp = `${this.file}.${randomBytes(4).toString('hex')}.tmp`
    await writeFile(tmp, JSON.stringify({ version: 1, instances: this.list }, null, 2), 'utf8')
    await renameWithRetry(tmp, this.file)
  }
}

/** Mudou algo que invalida a conexão (outro endereço, aplicativo ou escopo)? */
export const connectionChanged = (a: GitLabInstance, b: GitLabInstance): boolean =>
  a.baseUrl !== b.baseUrl || a.applicationId !== b.applicationId || a.scope !== b.scope || a.allowHttp !== b.allowHttp
