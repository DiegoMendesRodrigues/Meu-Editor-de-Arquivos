// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * GitLab falso para os testes de ponta a ponta (só em 127.0.0.1, http): Device Grant que autoriza na segunda
 * consulta, API v4 com um projeto (MRs, issues, releases, pipelines e jobs em memória) e o repositório do
 * projeto servido pelo protocolo HTTP "dumb" do Git (para o clone), exigindo o token por Basic oauth2:<token>.
 */
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'
import type { AddressInfo } from 'node:net'
import { tmpdir } from 'node:os'
import { join, normalize, sep } from 'node:path'

export const FAKE_TOKEN = 'glpat-token-de-teste'
export const FAKE_APP_ID = 'app-de-teste'

export interface FakeGitLab {
  url: string
  /** Requisições recebidas (método e caminho). */
  requests: { method: string; path: string; auth: string }[]
  mergeRequests: { iid: number; title: string; source_branch: string; target_branch: string; state: string }[]
  issues: { iid: number; title: string; state: string }[]
  close(): Promise<void>
}

const git = (cwd: string, ...args: string[]): string => execFileSync('git', args, { cwd, encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_NAME: 'Teste', GIT_AUTHOR_EMAIL: 't@e.st', GIT_COMMITTER_NAME: 'Teste', GIT_COMMITTER_EMAIL: 't@e.st' } })

export async function startFakeGitLab(): Promise<FakeGitLab> {
  // Repositório do projeto: um commit em main, servido como repositório "bare" pelo HTTP dumb.
  const root = mkdtempSync(join(tmpdir(), 'mea-fake-gitlab-'))
  const work = join(root, 'work')
  const bare = join(root, 'projeto.git')
  execFileSync('git', ['init', '-b', 'main', work])
  writeFileSync(join(work, 'README.md'), '# Projeto de teste\n')
  git(work, 'add', '.')
  git(work, 'commit', '-m', 'Primeiro commit')
  execFileSync('git', ['clone', '--bare', work, bare])
  git(bare, 'update-server-info')

  let port = 0
  const base = () => `http://127.0.0.1:${port}`
  const requests: FakeGitLab['requests'] = []
  const mergeRequests: FakeGitLab['mergeRequests'] = [{ iid: 1, title: 'Primeiro MR', source_branch: 'feature', target_branch: 'main', state: 'opened' }]
  const issues: FakeGitLab['issues'] = [{ iid: 1, title: 'Erro ao salvar', state: 'opened' }]
  let tokenPolls = 0

  const project = () => ({
    id: 42,
    name: 'projeto',
    path_with_namespace: 'grupo/projeto',
    description: 'Projeto de teste',
    visibility: 'private',
    web_url: `${base()}/grupo/projeto`,
    http_url_to_repo: `${base()}/grupo/projeto.git`,
    default_branch: 'main',
    last_activity_at: '2026-11-01T10:00:00Z',
    permissions: { project_access: { access_level: 40 } }
  })
  const mr = (m: FakeGitLab['mergeRequests'][number]) => ({ ...m, author: { username: 'ana' }, web_url: `${base()}/grupo/projeto/-/merge_requests/${m.iid}`, created_at: '2026-11-02T10:00:00Z', draft: false })
  const issue = (i: FakeGitLab['issues'][number]) => ({ ...i, author: { username: 'bob' }, labels: ['bug'], user_notes_count: 0, web_url: `${base()}/grupo/projeto/-/issues/${i.iid}`, created_at: '2026-11-03T10:00:00Z' })

  const json = (res: ServerResponse, status: number, body: unknown, headers: Record<string, string> = {}): void => {
    res.writeHead(status, { 'content-type': 'application/json', ...headers })
    res.end(JSON.stringify(body))
  }
  const readBody = (req: IncomingMessage): Promise<string> =>
    new Promise((resolve) => {
      let data = ''
      req.on('data', (c) => (data += c))
      req.on('end', () => resolve(data))
    })

  const server: Server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', base())
    const auth = req.headers.authorization ?? ''
    requests.push({ method: req.method ?? 'GET', path: url.pathname, auth })
    const body = await readBody(req)

    // ---------- OAuth ----------
    if (url.pathname === '/oauth/authorize_device' && req.method === 'POST') {
      const form = new URLSearchParams(body)
      if (form.get('client_id') !== FAKE_APP_ID) return json(res, 401, { error: 'invalid_client' })
      return json(res, 200, { device_code: 'device-secreto', user_code: 'GLAB-2026', verification_uri: `${base()}/oauth/device`, expires_in: 300, interval: 1 })
    }
    if (url.pathname === '/oauth/token' && req.method === 'POST') {
      const form = new URLSearchParams(body)
      if (form.get('device_code') !== 'device-secreto') return json(res, 400, { error: 'invalid_grant' })
      tokenPolls++
      if (tokenPolls < 2) return json(res, 400, { error: 'authorization_pending' })
      return json(res, 200, { access_token: FAKE_TOKEN, token_type: 'Bearer', expires_in: 7200, refresh_token: 'refresh-de-teste' })
    }
    if (url.pathname === '/oauth/revoke') return json(res, 200, {})

    // ---------- Git (HTTP dumb) ----------
    const gitPrefix = '/grupo/projeto.git/'
    if (url.pathname.startsWith(gitPrefix)) {
      if (auth !== `Basic ${Buffer.from(`oauth2:${FAKE_TOKEN}`).toString('base64')}` && auth !== `basic ${Buffer.from(`oauth2:${FAKE_TOKEN}`).toString('base64')}`) {
        res.writeHead(401, { 'www-authenticate': 'Basic realm="GitLab"' })
        return res.end()
      }
      const rel = normalize(decodeURIComponent(url.pathname.slice(gitPrefix.length)))
      const file = join(bare, rel)
      if (!file.startsWith(bare + sep)) return json(res, 403, {})
      try {
        if (!statSync(file).isFile()) throw new Error('dir')
        res.writeHead(200, { 'content-type': 'application/octet-stream' })
        return res.end(readFileSync(file))
      } catch {
        return json(res, 404, {})
      }
    }

    // ---------- API v4 ----------
    if (!url.pathname.startsWith('/api/v4/')) return json(res, 404, { message: '404 Not Found' })
    if (auth !== `Bearer ${FAKE_TOKEN}`) return json(res, 401, { message: '401 Unauthorized' })
    const p = url.pathname.slice('/api/v4'.length)
    const send = (status: number, data: unknown) => json(res, status, data, { 'x-next-page': '' })
    if (p === '/user') return send(200, { username: 'ana', name: 'Ana Teste', web_url: `${base()}/ana` })
    if (p === '/projects') {
      const search = url.searchParams.get('search') ?? ''
      return send(200, 'grupo/projeto'.includes(search) ? [project()] : [])
    }
    if (p === '/projects/42' || p === `/projects/${encodeURIComponent('grupo/projeto')}`) return send(200, project())
    if (p === '/projects/42/merge_requests' && req.method === 'GET') {
      const state = url.searchParams.get('state') ?? 'opened'
      return send(200, mergeRequests.filter((m) => state === 'all' || m.state === state).map(mr).reverse())
    }
    if (p === '/projects/42/merge_requests' && req.method === 'POST') {
      const data = JSON.parse(body) as { title: string; source_branch: string; target_branch: string }
      const created = { iid: mergeRequests.length + 1, title: data.title, source_branch: data.source_branch, target_branch: data.target_branch, state: 'opened' }
      mergeRequests.push(created)
      return send(201, mr(created))
    }
    if (p === '/projects/42/issues' && req.method === 'GET') {
      const state = url.searchParams.get('state') ?? 'opened'
      return send(200, issues.filter((i) => state === 'all' || i.state === state).map(issue).reverse())
    }
    if (p === '/projects/42/issues' && req.method === 'POST') {
      const data = JSON.parse(body) as { title: string }
      const created = { iid: issues.length + 1, title: data.title, state: 'opened' }
      issues.push(created)
      return send(201, issue(created))
    }
    if (p === '/projects/42/releases') return send(200, [{ tag_name: 'v1.0.0', name: 'Versão 1.0.0', description: 'Primeira versão', released_at: '2026-11-04T10:00:00Z', assets: { count: 4 }, _links: { self: `${base()}/grupo/projeto/-/releases/v1.0.0` } }])
    if (p === '/projects/42/pipelines') return send(200, [{ id: 501, status: 'failed', ref: 'main', sha: 'abcdef0123456789abcdef0123456789abcdef01', source: 'push', web_url: `${base()}/grupo/projeto/-/pipelines/501`, created_at: '2026-11-05T10:00:00Z' }])
    if (p === '/projects/42/pipelines/501/jobs')
      return send(200, [
        { id: 9001, name: 'compilar', stage: 'build', status: 'success', duration: 42.5, web_url: `${base()}/grupo/projeto/-/jobs/9001` },
        { id: 9002, name: 'testar', stage: 'test', status: 'failed', duration: 12, web_url: `${base()}/grupo/projeto/-/jobs/9002` }
      ])
    if (p === '/projects/42/jobs/9002/trace') {
      res.writeHead(200, { 'content-type': 'text/plain' })
      return res.end('\u001b[32m$ npm test\u001b[0m\nFALHOU: 1 teste\n')
    }
    return json(res, 404, { message: '404 Not Found' })
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  port = (server.address() as AddressInfo).port
  return {
    url: base(),
    requests,
    mergeRequests,
    issues,
    close: () =>
      new Promise<void>((r) => {
        server.closeAllConnections()
        server.close(() => {
          rmSync(root, { recursive: true, force: true })
          r()
        })
      })
  }
}
