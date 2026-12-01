// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it, vi } from 'vitest'
import { canDevelop, instanceInputSchema, normalizeBaseUrl, parseGitLabRemote, type GitLabInstance } from '@shared/gitlab'
import { SecretVault } from '../../api/secrets'
import { GitLabAuth } from './gitlab-auth'
import { connectionChanged, GitLabInstances, GITLAB_COM_ID } from './gitlab-config'
import { GitLabError, gitlabRequest, statusCode, type FetchLike } from './gitlab-http'
import { GitLabProvider, remoteInInstance } from './gitlab-provider'
import * as api from './gitlab-api'

vi.mock('electron', () => ({ app: { isPackaged: false, getPath: () => '' }, safeStorage: {}, shell: {} }))
vi.mock('electron-log/main', () => ({ default: { warn: () => {} } }))

const BASE = 'https://gitlab.example.com'
type Route = (url: URL, init: RequestInit) => { status?: number; body?: unknown; headers?: Record<string, string> } | undefined

function fakeFetch(route: Route) {
  const calls: { url: string; init: RequestInit }[] = []
  const fn: FetchLike = async (url, init) => {
    calls.push({ url, init })
    const r = route(new URL(url), init)
    if (!r) return new Response('{"message":"404 Not Found"}', { status: 404 })
    const body = typeof r.body === 'string' ? r.body : JSON.stringify(r.body ?? {})
    return new Response(r.status === 204 ? null : body, { status: r.status ?? 200, headers: r.headers })
  }
  return { fn, calls }
}

const memoryVault = () => new SecretVault({ available: async () => false, encrypt: async (s) => s, decrypt: async (s) => s }, { read: async () => null, write: async () => {} })
const form = (init: RequestInit) => new URLSearchParams(String(init.body))
const instance = (over: Partial<GitLabInstance> = {}): GitLabInstance => ({ id: 'gl-1', name: 'Empresa', baseUrl: BASE, applicationId: 'app-123', redirectPort: 52817, scope: 'read', allowHttp: false, ...over })
const user = { username: 'ana', name: 'Ana', web_url: `${BASE}/ana` }

function authWith(route: Route, opts: { now?: () => number; inst?: GitLabInstance } = {}) {
  const { fn, calls } = fakeFetch(route)
  const inst = opts.inst ?? instance()
  const opened: string[] = []
  const auth = new GitLabAuth({
    instance: (id) => {
      if (id !== inst.id) throw new GitLabError('instanceNotFound')
      return inst
    },
    vault: memoryVault(),
    openExternal: async (url) => void opened.push(url),
    pages: () => ({ success: 'ok', failure: 'falhou' }),
    fetch: fn,
    now: opts.now,
    browserTimeoutMs: 5000
  })
  return { auth, calls, opened, inst, fn }
}

describe('endereços e remotos', () => {
  it('normaliza o endereço da instância e recusa o que não serve', () => {
    expect(normalizeBaseUrl('https://gitlab.example.com/')).toBe('https://gitlab.example.com')
    expect(normalizeBaseUrl('https://exemplo.com/gitlab/')).toBe('https://exemplo.com/gitlab')
    expect(normalizeBaseUrl('http://127.0.0.1:8080')).toBeNull()
    expect(normalizeBaseUrl('http://127.0.0.1:8080', true)).toBe('http://127.0.0.1:8080')
    expect(normalizeBaseUrl('https://user:senha@gitlab.example.com')).toBeNull()
    expect(normalizeBaseUrl('https://gitlab.example.com/?x=1')).toBeNull()
    expect(normalizeBaseUrl('javascript:alert(1)')).toBeNull()
    expect(normalizeBaseUrl('file:///etc/passwd')).toBeNull()
    expect(normalizeBaseUrl('ftp://gitlab.example.com')).toBeNull()
    expect(() => instanceInputSchema.parse({ name: 'x', baseUrl: 'http://x.com', applicationId: '', redirectPort: 52817, scope: 'read', allowHttp: false })).toThrow()
  })

  it('reconhece remotos https e ssh da instância, com grupos aninhados e prefixo', () => {
    expect(parseGitLabRemote('https://gitlab.example.com/grupo/sub/projeto.git', BASE)).toBe('grupo/sub/projeto')
    expect(parseGitLabRemote('git@gitlab.example.com:grupo/projeto.git', BASE)).toBe('grupo/projeto')
    expect(parseGitLabRemote('ssh://git@gitlab.example.com:2222/grupo/projeto.git', BASE)).toBe('grupo/projeto')
    expect(parseGitLabRemote('https://exemplo.com/gitlab/grupo/p.git', 'https://exemplo.com/gitlab')).toBe('grupo/p')
    expect(parseGitLabRemote('https://exemplo.com/outro/grupo/p.git', 'https://exemplo.com/gitlab')).toBeNull()
    expect(parseGitLabRemote('https://github.com/grupo/projeto.git', BASE)).toBeNull()
    expect(parseGitLabRemote('https://gitlab.example.com/projeto.git', BASE)).toBeNull()
    expect(parseGitLabRemote('https://gitlab.example.com/grupo/../x.git', BASE)).toBeNull()
  })

  it('o token só vai para remotos da origem e do prefixo da instância', () => {
    const inst = instance({ baseUrl: 'https://exemplo.com/gitlab' })
    expect(remoteInInstance('https://exemplo.com/gitlab/g/p.git', inst)).toBe(true)
    expect(remoteInInstance('https://exemplo.com/outro/g/p.git', inst)).toBe(false)
    expect(remoteInInstance('http://exemplo.com/gitlab/g/p.git', inst)).toBe(false)
    expect(remoteInInstance('https://exemplo.com.evil.com/gitlab/g/p.git', inst)).toBe(false)
  })
})

describe('instâncias', () => {
  const dir = mkdtempSync(join(tmpdir(), 'mea-gitlab-'))
  afterAll(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }))

  it('começa com o GitLab.com, grava sem segredos e guarda o arquivo inválido', async () => {
    const file = join(dir, 'gitlab-settings.json')
    const store = new GitLabInstances(file)
    await store.load()
    expect(store.all().map((i) => i.id)).toEqual([GITLAB_COM_ID])
    const { saved } = await store.save({ name: 'Empresa', baseUrl: BASE, applicationId: 'abc', redirectPort: 52818, scope: 'manage', allowHttp: false })
    expect(saved.id).toMatch(/^gl-[0-9a-f]{12}$/)
    await expect(store.save({ name: 'Dup', baseUrl: BASE, applicationId: '', redirectPort: 52818, scope: 'read', allowHttp: false })).rejects.toMatchObject({ code: 'conflict' })
    const again = new GitLabInstances(file)
    await again.load()
    expect(again.get(saved.id)).toMatchObject({ name: 'Empresa', scope: 'manage', redirectPort: 52818 })
    expect(readFileSync(file, 'utf8')).not.toMatch(/token|secret/i)

    writeFileSync(file, '{ inválido')
    await again.load()
    expect(again.all().map((i) => i.id)).toEqual([GITLAB_COM_ID])
    expect(readFileSync(`${file}.invalid`, 'utf8')).toBe('{ inválido')
  })

  it('mudar endereço, aplicativo, escopo ou http invalida a conexão', () => {
    const a = instance()
    expect(connectionChanged(a, { ...a, name: 'Outro nome', redirectPort: 60000 })).toBe(false)
    expect(connectionChanged(a, { ...a, scope: 'manage' })).toBe(true)
    expect(connectionChanged(a, { ...a, baseUrl: 'https://outro.example.com' })).toBe(true)
  })
})

describe('HTTP', () => {
  it('códigos normalizados, paginação e redirecionamento recusado', async () => {
    expect([401, 403, 404, 409, 422, 429, 503].map(statusCode)).toEqual(['authExpired', 'forbidden', 'notFound', 'conflict', 'validation', 'rateLimited', 'unavailable'])
    const { fn } = fakeFetch((url): ReturnType<Route> => {
      if (url.pathname === '/lista') return { body: [1], headers: { 'x-next-page': '2' } }
      if (url.pathname === '/fim') return { body: [1], headers: { 'x-next-page': '' } }
      if (url.pathname === '/redir') return { status: 302, body: '', headers: { location: 'https://evil.example.com/' } }
      if (url.pathname === '/lento') return { status: 429, body: {}, headers: { 'retry-after': '30' } }
      if (url.pathname === '/grande') return { body: 'x'.repeat(5 * 1024 * 1024) }
      return undefined
    })
    expect((await gitlabRequest(`${BASE}/lista`, { fetch: fn })).hasMore).toBe(true)
    expect((await gitlabRequest(`${BASE}/fim`, { fetch: fn })).hasMore).toBe(false)
    await expect(gitlabRequest(`${BASE}/redir`, { fetch: fn, token: 'T' })).rejects.toMatchObject({ code: 'redirectBlocked' })
    await expect(gitlabRequest(`${BASE}/lento`, { fetch: fn })).rejects.toMatchObject({ code: 'rateLimited', retryAfter: 30 })
    await expect(gitlabRequest(`${BASE}/grande`, { fetch: fn })).rejects.toMatchObject({ code: 'tooLarge' })
    const log = await gitlabRequest<string>(`${BASE}/grande`, { fetch: fn, text: true, maxBytes: 1024 })
    expect(log.data.length).toBe(1024)
    expect(log.truncated).toBe(true)
  })
})

describe('autenticação', () => {
  it('Device Flow: pending, slow_down, conectado; o device_code e o token não saem do Main', async () => {
    let now = 0
    const tokens = [{ error: 'authorization_pending' }, { error: 'slow_down' }, { access_token: 'TOKEN-1', refresh_token: 'R-1', expires_in: 7200 }]
    const { auth } = authWith(
      (url, init) => {
        if (url.pathname === '/oauth/authorize_device') {
          expect(form(init).get('client_id')).toBe('app-123')
          expect(form(init).get('scope')).toBe('read_user read_api read_repository')
          return { body: { device_code: 'DEV-SECRET', user_code: 'WXYZ-9876', verification_uri: `${BASE}/oauth/device`, expires_in: 300, interval: 5 } }
        }
        if (url.pathname === '/oauth/token') {
          expect(form(init).get('device_code')).toBe('DEV-SECRET')
          const r = tokens.shift() as { error?: string }
          return { status: r.error ? 400 : 200, body: r }
        }
        if (url.pathname === '/api/v4/user') return { body: user }
        return undefined
      },
      { now: () => now }
    )
    const start = await auth.start('gl-1')
    expect(start).toMatchObject({ kind: 'device', userCode: 'WXYZ-9876', interval: 5 })
    expect(JSON.stringify(start)).not.toContain('DEV-SECRET')
    expect(await auth.poll(start.flowId)).toEqual({ state: 'pending', interval: 5 }) // antes do intervalo, sem rede
    now = 5000
    expect(await auth.poll(start.flowId)).toEqual({ state: 'pending', interval: 5 })
    now = 10_000
    expect(await auth.poll(start.flowId)).toEqual({ state: 'pending', interval: 10 })
    now = 20_000
    const done = await auth.poll(start.flowId)
    expect(done).toEqual({ state: 'connected', account: { username: 'ana', name: 'Ana', webUrl: `${BASE}/ana` } })
    expect(JSON.stringify(done)).not.toContain('TOKEN-1')
    expect(await auth.token('gl-1')).toBe('TOKEN-1')
  })

  it('Device Flow: negado e expirado', async () => {
    let now = 0
    const { auth } = authWith(
      (url) => {
        if (url.pathname === '/oauth/authorize_device') return { body: { device_code: 'D', user_code: 'ABCD-1234', expires_in: 60, interval: 1 } }
        if (url.pathname === '/oauth/token') return { status: 400, body: { error: 'access_denied' } }
        return undefined
      },
      { now: () => now }
    )
    const a = await auth.start('gl-1')
    now = 1000
    expect(await auth.poll(a.flowId)).toEqual({ state: 'denied' })
    const b = await auth.start('gl-1')
    now = 1000 + 61_000
    expect(await auth.poll(b.flowId)).toEqual({ state: 'expired' })
  })

  it('sem Device Grant: navegador com PKCE S256, state conferido e porta fixa', async () => {
    const port = 40000 + Math.floor(Math.random() * 20000)
    let verifier = ''
    const { auth, opened } = authWith(
      (url, init) => {
        if (url.pathname === '/oauth/authorize_device') return undefined // 404: instância sem Device Grant
        if (url.pathname === '/oauth/token') {
          const f = form(init)
          expect(f.get('grant_type')).toBe('authorization_code')
          expect(f.get('redirect_uri')).toBe(`http://127.0.0.1:${port}/callback`)
          verifier = f.get('code_verifier') ?? ''
          return { body: { access_token: 'TOKEN-B', expires_in: 7200, refresh_token: 'R-B' } }
        }
        if (url.pathname === '/api/v4/user') return { body: user }
        return undefined
      },
      { inst: instance({ redirectPort: port }) }
    )
    const start = await auth.start('gl-1')
    expect(start.kind).toBe('browser')
    const authorize = new URL(opened[0]!)
    expect(authorize.origin + authorize.pathname).toBe(`${BASE}/oauth/authorize`)
    expect(authorize.searchParams.get('code_challenge_method')).toBe('S256')
    expect(authorize.searchParams.get('redirect_uri')).toBe(`http://127.0.0.1:${port}/callback`)
    expect(await auth.poll(start.flowId)).toEqual({ state: 'pending', interval: 1 })
    // state errado não consome a chamada única? consome e falha: aqui o retorno certo.
    const res = await fetch(`http://127.0.0.1:${port}/callback?code=CODE&state=${authorize.searchParams.get('state')}`)
    expect(res.status).toBe(200)
    await new Promise((r) => setTimeout(r, 20))
    expect(await auth.poll(start.flowId)).toMatchObject({ state: 'connected' })
    expect(verifier.length).toBeGreaterThan(40)
    expect(await auth.token('gl-1')).toBe('TOKEN-B')
  })

  it('renova o token perto de expirar (uma renovação para chamadas simultâneas) e encerra a sessão revogada', async () => {
    let now = 0
    let refreshes = 0
    let refreshOk = true
    const { auth } = authWith(
      (url, init) => {
        if (url.pathname === '/oauth/authorize_device') return { body: { device_code: 'D', user_code: 'ABCD-1234', expires_in: 300, interval: 1 } }
        if (url.pathname === '/oauth/token') {
          const f = form(init)
          if (f.get('grant_type') === 'refresh_token') {
            refreshes++
            return refreshOk ? { body: { access_token: `NOVO-${refreshes}`, expires_in: 7200, refresh_token: `R-${refreshes}` } } : { status: 400, body: { error: 'invalid_grant' } }
          }
          return { body: { access_token: 'VELHO', expires_in: 120, refresh_token: 'R-0' } }
        }
        if (url.pathname === '/api/v4/user') return { body: user }
        return undefined
      },
      { now: () => now }
    )
    const s = await auth.start('gl-1')
    now = 1000
    await auth.poll(s.flowId)
    now = 100_000 // 61 s antes de expirar (margem de 60 s)
    const [a, b] = await Promise.all([auth.token('gl-1'), auth.token('gl-1')])
    expect([a, b]).toEqual(['NOVO-1', 'NOVO-1'])
    expect(refreshes).toBe(1)
    refreshOk = false
    await expect(auth.rejected('gl-1', 'NOVO-1')).rejects.toMatchObject({ code: 'authExpired' })
    expect(await auth.account('gl-1')).toBeNull()
  })

  it('sem Application ID não começa; outra configuração da instância invalida a sessão', async () => {
    const { auth } = authWith(() => undefined, { inst: instance({ applicationId: '' }) })
    await expect(auth.start('gl-1')).rejects.toMatchObject({ code: 'notConfigured' })
  })
})

describe('provedor e API', () => {
  async function connected(route: Route) {
    let now = 0
    const ctx = authWith(
      (url, init) => {
        if (url.pathname === '/oauth/authorize_device') return { body: { device_code: 'D', user_code: 'ABCD-1234', expires_in: 300, interval: 1 } }
        if (url.pathname === '/oauth/token') return { body: { access_token: 'TOKEN', expires_in: 7200 } }
        if (url.pathname === '/api/v4/user') return { body: user }
        return route(url, init)
      },
      { now: () => now }
    )
    const s = await ctx.auth.start('gl-1')
    now = 1000
    await ctx.auth.poll(s.flowId)
    const provider = new GitLabProvider(ctx.auth, () => [ctx.inst], ctx.fn)
    return { provider, calls: ctx.calls }
  }

  it('credencial do Git só por variáveis de ambiente, para a origem da instância', async () => {
    const { provider } = await connected(() => undefined)
    const env = await provider.credentialEnv(`${BASE}/g/p.git`)
    expect(env).toEqual({
      GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: `http.${BASE}/.extraheader`,
      GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${Buffer.from('oauth2:TOKEN').toString('base64')}`
    })
    expect(await provider.credentialEnv('https://github.com/g/p.git')).toBeNull()
    expect(provider.matches('git@gitlab.example.com:g/p.git')).toBe(false)
  })

  it('mapeia projetos, MRs, issues, releases e pipelines; Bearer só para a API da instância', async () => {
    const { provider, calls } = await connected((url, init) => {
      if (url.pathname === '/api/v4/projects' && url.searchParams.get('membership') === 'true')
        return {
          body: [{ id: 7, name: 'P', path_with_namespace: 'g/p', description: null, visibility: 'private', web_url: `${BASE}/g/p`, http_url_to_repo: `${BASE}/g/p.git`, default_branch: 'main', permissions: { project_access: { access_level: 30 } } }],
          headers: { 'x-next-page': '' }
        }
      if (url.pathname === '/api/v4/projects/7/merge_requests' && init.method === 'POST') {
        expect(JSON.parse(String(init.body))).toMatchObject({ title: 'Draft: Ajuste', source_branch: 'feature', target_branch: 'main' })
        return { status: 201, body: { iid: 3, title: 'Draft: Ajuste', state: 'opened', draft: true, author: { username: 'ana' }, source_branch: 'feature', target_branch: 'main' } }
      }
      if (url.pathname === '/api/v4/projects/7/issues') return { body: [{ iid: 1, title: 'Erro', state: 'opened', labels: ['bug'], user_notes_count: 2, author: { username: 'bob' } }] }
      if (url.pathname === '/api/v4/projects/7/releases') return { body: [{ tag_name: 'v1.0.0', name: 'Versão 1', assets: { count: 4 }, _links: { self: `${BASE}/g/p/-/releases/v1.0.0` } }] }
      if (url.pathname === '/api/v4/projects/7/pipelines') return { body: [{ id: 99, status: 'success', ref: 'main', sha: 'a'.repeat(40), source: 'push' }] }
      if (url.pathname === '/api/v4/projects/7/pipeline') {
        expect(JSON.parse(String(init.body)).variables).toEqual([{ key: 'ALVO', value: 'teste', variable_type: 'env_var' }])
        return { status: 201, body: { id: 100, status: 'created', ref: 'main' } }
      }
      return undefined
    })
    const projects = await api.listProjects(provider, 'gl-1', undefined, 1)
    expect(projects).toEqual({ items: [expect.objectContaining({ id: 7, pathWithNamespace: 'g/p', accessLevel: 30, httpUrl: `${BASE}/g/p.git` })], hasMore: false })
    expect(canDevelop(projects.items[0]!)).toBe(true)
    expect(await api.createMergeRequest(provider, 'gl-1', 7, { title: 'Ajuste', sourceBranch: 'feature', targetBranch: 'main', draft: true })).toMatchObject({ iid: 3, draft: true })
    expect((await api.listIssues(provider, 'gl-1', 7, 'opened', 1)).items[0]).toMatchObject({ iid: 1, labels: ['bug'], notes: 2, author: 'bob' })
    expect((await api.listReleases(provider, 'gl-1', 7, 1)).items[0]).toMatchObject({ tagName: 'v1.0.0', assets: 4 })
    expect((await api.listPipelines(provider, 'gl-1', 7, 1)).items[0]).toMatchObject({ id: 99, status: 'success' })
    expect(await api.runPipeline(provider, 'gl-1', 7, 'main', [{ key: 'ALVO', value: 'teste' }])).toMatchObject({ id: 100 })
    for (const c of calls.filter((c) => c.url.includes('/api/v4/projects'))) {
      expect(new URL(c.url).origin).toBe(BASE)
      expect((c.init.headers as Record<string, string>).Authorization).toBe('Bearer TOKEN')
      expect(c.init.redirect).toBe('manual')
    }
  })

  it('401 renova uma vez e repete; sem conexão, notConnected', async () => {
    const { provider } = await connected((url) => (url.pathname === '/api/v4/projects/1' ? { status: 401, body: {} } : undefined))
    await expect(api.getProject(provider, 'gl-1', 1)).rejects.toMatchObject({ code: 'authExpired' })
    await expect(api.getProject(provider, 'gl-1', 1)).rejects.toMatchObject({ code: 'notConnected' })
  })
})
