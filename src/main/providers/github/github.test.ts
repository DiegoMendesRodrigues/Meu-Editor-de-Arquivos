// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it, vi } from 'vitest'
import { canAdminister, canWrite, parseGitHubRemote } from '@shared/github'
import { SecretVault } from '../../api/secrets'
import { GitHubAuth } from './github-auth'
import { resolveEndpoints } from './github-config'
import { DeviceFlow } from './github-device-flow'
import { GitHubError, githubRequest, statusCode, type FetchLike } from './github-http'
import { GitHubProvider } from './github-provider'
import { GitHubTokenVault } from './github-token-vault'
import { parseChecksums, regenerateInstallers, validateInstallers } from './github-actions'

vi.mock('electron', () => ({ app: { isPackaged: false, getPath: () => '' }, safeStorage: {} }))
vi.mock('electron-log/main', () => ({ default: { warn: () => {} } }))

const WEB = 'https://github.com'
const API = 'https://api.github.com'

type Route = (url: URL, init: RequestInit) => { status?: number; body?: unknown; headers?: Record<string, string> } | undefined

/** fetch falso: cada rota responde (ou não) à URL; guarda as chamadas. */
function fakeFetch(route: Route) {
  const calls: { url: string; init: RequestInit }[] = []
  const fn: FetchLike = async (url, init) => {
    calls.push({ url, init })
    const r = route(new URL(url), init)
    if (!r) return new Response('not found', { status: 404 })
    const body = typeof r.body === 'string' ? r.body : JSON.stringify(r.body ?? {})
    return new Response(r.status === 204 ? null : body, { status: r.status ?? 200, headers: r.headers })
  }
  return { fn, calls }
}

const memoryVault = () =>
  new SecretVault({ available: async () => false, encrypt: async (s) => s, decrypt: async (s) => s }, { read: async () => null, write: async () => {} })

const form = (init: RequestInit) => new URLSearchParams(String(init.body))

describe('Device Flow', () => {
  const codeRoute =
    (tokenResponses: unknown[]): Route =>
    (url, init) => {
      if (url.pathname === '/login/device/code') return { body: { device_code: 'DEV-SECRET', user_code: 'ABCD-1234', verification_uri: 'https://github.com/login/device', expires_in: 900, interval: 5 } }
      if (url.pathname === '/login/oauth/access_token') {
        expect(form(init).get('device_code')).toBe('DEV-SECRET')
        return { body: tokenResponses.shift() }
      }
      return undefined
    }

  it('o Renderer recebe só o user_code; pending, slow_down e autorização', async () => {
    let now = 0
    const { fn, calls } = fakeFetch(codeRoute([{ error: 'authorization_pending' }, { error: 'slow_down', interval: 10 }, { access_token: 'TOKEN', expires_in: 28800, refresh_token: 'R' }]))
    const flow = new DeviceFlow(() => WEB, fn, () => now)
    const start = await flow.start('Iv1.abc')
    expect(start).toMatchObject({ userCode: 'ABCD-1234', interval: 5, verificationUri: 'https://github.com/login/device' })
    expect(JSON.stringify(start)).not.toContain('DEV-SECRET')

    // Antes do intervalo: não vai à rede.
    expect(await flow.poll(start.flowId)).toEqual({ state: 'pending', interval: 5 })
    expect(calls).toHaveLength(1)

    now = 5000
    expect(await flow.poll(start.flowId)).toEqual({ state: 'pending', interval: 5 })
    now = 10_000
    expect(await flow.poll(start.flowId)).toEqual({ state: 'pending', interval: 10 })
    now = 15_000
    expect((await flow.poll(start.flowId)).state).toBe('pending') // respeita o novo intervalo sem consultar
    expect(calls).toHaveLength(3)
    now = 20_000
    const done = await flow.poll(start.flowId)
    expect(done).toEqual({ state: 'authorized', tokens: { accessToken: 'TOKEN', refreshToken: 'R', expiresAt: 20_000 + 28_800_000 } })
  })

  it('expiração, recusa, cancelamento e app sem Client ID', async () => {
    let now = 0
    const { fn } = fakeFetch(codeRoute([{ error: 'access_denied' }]))
    const flow = new DeviceFlow(() => WEB, fn, () => now)
    await expect(flow.start('')).rejects.toMatchObject({ code: 'notConfigured' })

    const a = await flow.start('id')
    now = 901_000
    expect(await flow.poll(a.flowId)).toEqual({ state: 'expired' })

    now = 0
    const b = await flow.start('id')
    now = 5000
    expect(await flow.poll(b.flowId)).toEqual({ state: 'denied' })

    const c = await flow.start('id')
    flow.cancel(c.flowId)
    expect(await flow.poll(c.flowId)).toEqual({ state: 'cancelled' })
  })

  it('endereço de verificação de outro site é trocado pelo do GitHub', async () => {
    const { fn } = fakeFetch((url) => (url.pathname === '/login/device/code' ? { body: { device_code: 'd', user_code: 'WXYZ-0000', verification_uri: 'https://evil.example/login', interval: 5 } } : undefined))
    const start = await new DeviceFlow(() => WEB, fn).start('id')
    expect(start.verificationUri).toBe('https://github.com/login/device')
  })
})

describe('HTTP do GitHub', () => {
  it('códigos de erro normalizados (rate limit, 401, 404, 422)', () => {
    expect(statusCode(401, new Headers())).toBe('authExpired')
    expect(statusCode(403, new Headers({ 'x-ratelimit-remaining': '0' }))).toBe('rateLimited')
    expect(statusCode(429, new Headers())).toBe('rateLimited')
    expect(statusCode(403, new Headers())).toBe('forbidden')
    expect(statusCode(404, new Headers())).toBe('notFound')
    expect(statusCode(422, new Headers())).toBe('validation')
  })

  it('falta de rede vira "network" e resposta grande demais é recusada', async () => {
    await expect(githubRequest(`${API}/user`, { fetch: async () => Promise.reject(new TypeError('fetch failed')) })).rejects.toMatchObject({ code: 'network' })
    const big = async () => new Response('x', { headers: { 'content-length': String(50 * 1024 * 1024) } })
    await expect(githubRequest(`${API}/user`, { fetch: big })).rejects.toMatchObject({ code: 'tooLarge' })
  })

  it('paginação pelo cabeçalho Link', async () => {
    const { fn } = fakeFetch(() => ({ body: [], headers: { link: '<https://api.github.com/user/repos?page=2>; rel="next"' } }))
    expect((await githubRequest(`${API}/user/repos`, { fetch: fn })).hasMore).toBe(true)
  })

  it('servidor de teste só fora do pacote e em loopback', () => {
    expect(resolveEndpoints(true, { MEA_TEST_GITHUB_URL: 'http://127.0.0.1:9000' }).web).toBe(WEB)
    expect(resolveEndpoints(false, { MEA_TEST_GITHUB_URL: 'http://example.com' }).web).toBe(WEB)
    expect(resolveEndpoints(false, { MEA_TEST_GITHUB_URL: 'http://127.0.0.1:9000' })).toMatchObject({ web: 'http://127.0.0.1:9000', api: 'http://127.0.0.1:9000/api', test: true })
  })
})

function connected(route: Route, now = () => 0) {
  const { fn, calls } = fakeFetch(route)
  const vault = new GitHubTokenVault(memoryVault())
  const auth = new GitHubAuth(vault, () => ({ web: WEB, api: API }), () => 'Iv1.abc', fn, now)
  const provider = new GitHubProvider(auth, () => ({ web: WEB, api: API, gitHost: 'github.com', test: false }), fn)
  return { auth, vault, provider, calls }
}

describe('sessão e credenciais', () => {
  const session = { accessToken: 'TOKEN', account: { login: 'ana', name: null, htmlUrl: '' }, clientId: 'Iv1.abc' }

  it('token só em variáveis de ambiente para remotos HTTPS do github.com', async () => {
    const { vault, provider } = connected(() => undefined)
    expect(await provider.credentialEnv('https://github.com/ana/p.git')).toBeNull() // sem conexão: gerenciador do sistema
    await vault.save(session)
    const fresh = connected(() => undefined)
    await fresh.vault.save(session)
    const env = await fresh.provider.credentialEnv('https://github.com/ana/p.git')
    expect(env).toEqual({
      GIT_CONFIG_COUNT: '1',
      GIT_CONFIG_KEY_0: 'http.https://github.com/.extraheader',
      GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${Buffer.from('x-access-token:TOKEN').toString('base64')}`
    })
    expect(await fresh.provider.credentialEnv('https://gitlab.com/ana/p.git')).toBeNull()
    expect(await fresh.provider.credentialEnv('git@github.com:ana/p.git')).toBeNull()
    expect(fresh.provider.matches('https://github.com.evil.com/x/y')).toBe(false)
  })

  it('desconectar apaga a sessão; 401 sem renovação encerra a sessão', async () => {
    const { auth, vault, provider } = connected((url) => (url.pathname === '/user' ? { status: 401 } : undefined))
    await vault.save(session)
    expect((await auth.status()).account?.login).toBe('ana')
    await expect(provider.request('/user')).rejects.toMatchObject({ code: 'authExpired' })
    expect((await auth.status()).account).toBeNull()
    expect(await vault.read()).toBeNull()
  })

  it('token perto de expirar é renovado com o refresh token', async () => {
    let now = 1_000_000
    const { auth, vault, calls } = connected(
      (url, init) => (url.pathname === '/login/oauth/access_token' && form(init).get('grant_type') === 'refresh_token' ? { body: { access_token: 'NEW', expires_in: 28800, refresh_token: 'R2' } } : undefined),
      () => now
    )
    await vault.save({ ...session, refreshToken: 'R1', expiresAt: now + 30_000 })
    expect(await auth.token()).toBe('NEW')
    expect(calls).toHaveLength(1)
    now += 1000
    expect(await auth.token()).toBe('NEW')
    expect((await vault.read())?.refreshToken).toBe('R2')
  })

  it('conectar grava a sessão no cofre com a conta', async () => {
    let now = 0
    const { auth, vault } = connected(
      (url) => {
        if (url.pathname === '/login/device/code') return { body: { device_code: 'd', user_code: 'ABCD-EFGH', interval: 1 } }
        if (url.pathname === '/login/oauth/access_token') return { body: { access_token: 'T' } }
        if (url.pathname === '/user') return { body: { login: 'ana', name: 'Ana', html_url: 'https://github.com/ana' } }
        return undefined
      },
      () => now
    )
    const start = await auth.start()
    now = 1000
    expect(await auth.poll(start.flowId)).toEqual({ state: 'connected', account: { login: 'ana', name: 'Ana', htmlUrl: 'https://github.com/ana' } })
    expect((await vault.read())?.accessToken).toBe('T')
  })
})

describe('repositório, permissões e instaladores', () => {
  it('owner/repo a partir do remoto', () => {
    expect(parseGitHubRemote('https://github.com/ana/projeto.git')).toEqual({ owner: 'ana', repo: 'projeto' })
    expect(parseGitHubRemote('git@github.com:ana/projeto.git')).toEqual({ owner: 'ana', repo: 'projeto' })
    expect(parseGitHubRemote('https://gitlab.com/ana/projeto.git')).toBeNull()
    expect(parseGitHubRemote('http://github.com/ana/projeto.git')).toBeNull()
    expect(parseGitHubRemote('http://127.0.0.1:9000/ana/p.git', '127.0.0.1:9000', true)).toEqual({ owner: 'ana', repo: 'p' })
  })

  it('permissões: escrita e administração', () => {
    const none = { admin: false, maintain: false, push: false, pull: true }
    expect(canWrite(none)).toBe(false)
    expect(canWrite({ ...none, push: true })).toBe(true)
    expect(canAdminister({ ...none, push: true })).toBe(false)
    expect(canAdminister({ ...none, maintain: true })).toBe(true)
  })

  it('checksums no formato do sha256sum', () => {
    const h = 'a'.repeat(64)
    expect(parseChecksums(`${h}  app.deb\n${h} *app.AppImage\nlixo\n${h}  ../fora.exe\n`)).toEqual([
      { hash: h, name: 'app.deb' },
      { hash: h, name: 'app.AppImage' }
    ])
  })

  const repoBody = (permissions: object) => ({ name: 'p', full_name: 'ana/p', owner: { login: 'ana' }, default_branch: 'main', permissions })

  it('regenerar: sem manutenção/administração é recusado; workflow ausente vira unknownWorkflow', async () => {
    const dispatches: unknown[] = []
    const { provider, vault } = connected((url, init) => {
      if (url.pathname === '/repos/ana/p') return { body: repoBody({ push: true }) }
      if (url.pathname === '/repos/ana/p/releases/tags/v1.0.0') return { body: { id: 1, tag_name: 'v1.0.0', assets: [] } }
      if (url.pathname.endsWith('/dispatches')) {
        dispatches.push(JSON.parse(String(init.body)))
        return { status: 204, body: '' }
      }
      return undefined
    })
    await vault.save({ accessToken: 'T', account: { login: 'ana', name: null, htmlUrl: '' }, clientId: 'x' })
    await expect(regenerateInstallers(provider, 'ana', 'p', 'v1.0.0', ['linux'])).rejects.toMatchObject({ code: 'noPermission' })
    expect(dispatches).toHaveLength(0)

    const admin = connected((url, init) => {
      if (url.pathname === '/repos/ana/p') return { body: repoBody({ admin: true }) }
      if (url.pathname === '/repos/ana/p/releases/tags/v1.0.0') return { body: { id: 1, tag_name: 'v1.0.0', assets: [] } }
      if (url.pathname === '/repos/ana/p/actions/workflows/release-linux.yml/dispatches') {
        dispatches.push(JSON.parse(String(init.body)))
        return { status: 204, body: '' }
      }
      return undefined
    })
    await admin.vault.save({ accessToken: 'T', account: { login: 'ana', name: null, htmlUrl: '' }, clientId: 'x' })
    const started = await regenerateInstallers(admin.provider, 'ana', 'p', 'v1.0.0', ['linux'])
    expect(started.map((s) => s.platform)).toEqual(['linux'])
    expect(dispatches).toEqual([{ ref: 'main', inputs: { tag: 'v1.0.0', replace_assets: 'true' } }])
    await expect(regenerateInstallers(admin.provider, 'ana', 'p', 'v1.0.0', ['windows'])).rejects.toMatchObject({ code: 'unknownWorkflow' })
    await expect(regenerateInstallers(admin.provider, 'ana', 'p', 'v9.9.9', ['linux'])).rejects.toBeInstanceOf(GitHubError)
  })

  it('validação depois do workflow: arquivos listados nos checksums presentes ou ausentes', async () => {
    const h = 'b'.repeat(64)
    const { provider, vault } = connected((url) => {
      if (url.pathname === '/repos/ana/p/releases/tags/v1.0.0')
        return {
          body: {
            id: 1,
            tag_name: 'v1.0.0',
            assets: [
              { id: 7, name: 'SHA256SUMS-linux.txt', size: 200 },
              { id: 8, name: 'app.deb', size: 1000 },
              { id: 9, name: 'app.AppImage', size: 0 }
            ]
          }
        }
      if (url.pathname === '/repos/ana/p/releases/assets/7') return { body: `${h}  app.deb\n${h}  app.AppImage\n` }
      return undefined
    })
    await vault.save({ accessToken: 'T', account: { login: 'ana', name: null, htmlUrl: '' }, clientId: 'x' })
    expect(await validateInstallers(provider, 'ana', 'p', 'v1.0.0', 'linux')).toEqual({ platform: 'linux', checksumsFound: true, present: ['app.deb'], missing: ['app.AppImage'] })
    expect(await validateInstallers(provider, 'ana', 'p', 'v1.0.0', 'windows')).toEqual({ platform: 'windows', checksumsFound: false, present: [], missing: [] })
  })
})
