// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { mkdtempSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'
import { isAllowedRemoteUrl, isValidRefName, redactUrl, repoFileSchema, revisionSchema } from '@shared/git'
import { parseBranches, parseLog, parseRemotes, parseStashes, parseStatus } from './parse'
import { classify, gitEnv, scrub } from './run'
import { withRepoLock } from './lock'
import { installPlan } from './installer'

// userData próprio de cada execução: o git-trusted-repos.json não é compartilhado com outra suíte rodando ao mesmo tempo.
const userData = vi.hoisted(() => {
  const { mkdtempSync } = require('node:fs') as typeof import('node:fs')
  const { tmpdir } = require('node:os') as typeof import('node:os')
  const { join } = require('node:path') as typeof import('node:path')
  return mkdtempSync(join(tmpdir(), 'mea-git-userdata-'))
})
vi.mock('electron', () => ({ app: { getPath: () => userData } }))
afterAll(() => rmSync(userData, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }))

describe('validação', () => {
  it('aceita só nomes de branch/tag válidos', () => {
    for (const ok of ['main', 'feature/git-ui', 'v1.2.0', 'release-2026']) expect(isValidRefName(ok), ok).toBe(true)
    for (const bad of ['', '-f', '--upload-pack=x', 'a..b', 'a b', 'x.lock', 'a/', '/a', 'a//b', '.oculto', 'a~1', 'a^', 'a:b', 'a\\b', '@', 'x@{1}'])
      expect(isValidRefName(bad), bad).toBe(false)
  })

  it('URLs de clone: https, ssh e scp; nada de transportes que executam programas', () => {
    for (const ok of ['https://github.com/o/r.git', 'ssh://git@github.com/o/r.git', 'git@github.com:o/r.git', 'http://127.0.0.1:8080/r.git'])
      expect(isAllowedRemoteUrl(ok), ok).toBe(true)
    for (const bad of ['ext::sh -c touch% /tmp/x', 'fd::17', '-uupload-pack=x', 'file:///etc', 'http://example.com/r.git', 'C:\\repo', '/srv/repo', 'git@host:../x', 'https://a b'])
      expect(isAllowedRemoteUrl(bad), bad).toBe(false)
  })

  it('caminhos de arquivo relativos, sem "..", opções ou pathspec mágico', () => {
    for (const ok of ['src/a.ts', 'README.md', 'pasta com espaço/x.md']) expect(repoFileSchema.safeParse(ok).success, ok).toBe(true)
    for (const bad of ['../fora', 'a/../../b', '-x', ':(glob)*', '/etc/passwd', 'C:/x', 'a\0b']) expect(repoFileSchema.safeParse(bad).success, bad).toBe(false)
    expect(revisionSchema.safeParse('HEAD~2').success).toBe(true)
    expect(revisionSchema.safeParse('--output=x').success).toBe(false)
    expect(revisionSchema.safeParse('main..dev').success).toBe(false)
  })

  it('tira credenciais de URLs e mensagens', () => {
    expect(redactUrl('https://user:ghp_secret@github.com/o/r.git')).toBe('https://github.com/o/r.git')
    expect(scrub("fatal: unable to access 'https://x-access-token:ghs_abc@github.com/o/r/'")).not.toContain('ghs_abc')
    expect(scrub('Authorization: Basic eDp5')).not.toContain('eDp5')
  })

  it('o ambiente do Git não leva variáveis do Electron/Node nem GIT_* herdadas e não abre prompts', () => {
    process.env['ELECTRON_RUN_AS_NODE'] = '1'
    process.env['GIT_DIR'] = '/tmp/outro'
    const env = gitEnv()
    expect(env['ELECTRON_RUN_AS_NODE']).toBeUndefined()
    expect(env['GIT_DIR']).toBeUndefined()
    expect(env['GIT_TERMINAL_PROMPT']).toBe('0')
    delete process.env['ELECTRON_RUN_AS_NODE']
    delete process.env['GIT_DIR']
  })

  it('classifica as mensagens do Git', () => {
    expect(classify('fatal: not a git repository (or any of the parent directories): .git')).toBe('notRepository')
    expect(classify("fatal: Authentication failed for 'https://github.com/o/r/'")).toBe('authFailed')
    expect(classify(' ! [rejected]        main -> main (non-fast-forward)')).toBe('nonFastForward')
    expect(classify('Author identity unknown\n*** Please tell me who you are.')).toBe('noIdentity')
    expect(classify("fatal: Unable to create '/r/.git/index.lock': File exists.")).toBe('locked')
  })

  it('instalação assistida: comando oficial, nunca executado pelo app', () => {
    expect(installPlan('winget', 'win32').command).toBe('winget install --id Git.Git -e --source winget')
    expect(installPlan('apt', 'linux').command).toMatch(/^sudo apt-get install -y git$/)
    expect(installPlan('download', 'linux').url).toMatch(/^https:\/\/git-scm\.com\//)
  })
})

describe('leitura da saída', () => {
  it('status porcelain v2', () => {
    const raw = [
      '# branch.oid 1234567890abcdef',
      '# branch.head main',
      '# branch.upstream origin/main',
      '# branch.ab +2 -1',
      '1 M. N... 100644 100644 100644 a b src/a.ts',
      '1 .M N... 100644 100644 100644 a b com espaço.md',
      '2 R. N... 100644 100644 100644 a b R100 novo.txt',
      'velho.txt',
      'u UU N... 100644 100644 100644 100644 a b c conflito.txt',
      '? solto.log',
      ''
    ].join('\0')
    const s = parseStatus(raw)
    expect(s).toMatchObject({ branch: 'main', upstream: 'origin/main', ahead: 2, behind: 1, isEmpty: false, detachedAt: null })
    expect(s.changes.map((c) => [c.path, c.staged, c.unstaged, c.untracked, c.conflicted])).toEqual([
      ['src/a.ts', true, false, false, false],
      ['com espaço.md', false, true, false, false],
      ['novo.txt', true, false, false, false],
      ['conflito.txt', false, true, false, true],
      ['solto.log', false, true, true, false]
    ])
    expect(s.changes[2]).toMatchObject({ oldPath: 'velho.txt', index: 'renamed' })
  })

  it('repositório vazio e HEAD destacado', () => {
    expect(parseStatus('# branch.oid (initial)\0# branch.head main\0').isEmpty).toBe(true)
    expect(parseStatus('# branch.oid abcdef1234\0# branch.head (detached)\0')).toMatchObject({ branch: null, detachedAt: 'abcdef1' })
  })

  it('log, branches, stashes e remotes', () => {
    const log = parseLog('a'.repeat(40) + '\x1fabc1234\x1fAna\x1fana@x\x1f2026-11-28T10:00:00-03:00\x1fPrimeiro\x1fHEAD -> main\x1e\n')
    expect(log).toEqual([{ hash: 'a'.repeat(40), shortHash: 'abc1234', authorName: 'Ana', authorEmail: 'ana@x', date: '2026-11-28T10:00:00-03:00', subject: 'Primeiro', refs: 'HEAD -> main' }])
    const branches = parseBranches(
      ['refs/heads/main\x1fmain\x1f*\x1forigin/main\x1f[ahead 1, behind 2]', 'refs/remotes/origin/HEAD\x1forigin/HEAD\x1f \x1f\x1f', 'refs/remotes/origin/dev\x1forigin/dev\x1f \x1f\x1f'].join('\n')
    )
    expect(branches).toEqual([
      { name: 'main', current: true, remote: false, upstream: 'origin/main', ahead: 1, behind: 2 },
      { name: 'origin/dev', current: false, remote: true }
    ])
    expect(parseStashes('stash@{0}\x1fWIP on main: x\nstash@{1}\x1fajustes')).toEqual([
      { index: 0, ref: 'stash@{0}', message: 'WIP on main: x' },
      { index: 1, ref: 'stash@{1}', message: 'ajustes' }
    ])
    expect(parseRemotes('origin\thttps://tok@github.com/o/r.git (fetch)\norigin\thttps://tok@github.com/o/r.git (push)\n')).toEqual([{ name: 'origin', url: 'https://github.com/o/r.git' }])
  })
})

describe('fila por repositório', () => {
  it('executa uma operação por vez, na ordem, mesmo com falhas', async () => {
    const order: string[] = []
    const wait = (ms: number) => new Promise((r) => setTimeout(r, ms))
    const a = withRepoLock('/r', async () => {
      await wait(30)
      order.push('a')
      throw new Error('falhou')
    })
    const b = withRepoLock('/r', async () => {
      order.push('b')
    })
    await expect(a).rejects.toThrow('falhou')
    await b
    expect(order).toEqual(['a', 'b'])
  })
})

// Operações reais com o Git do sistema (o teste é pulado se ele não estiver instalado).
const { detectGit } = await import('./detector')
const hasGit = (await detectGit(true)).installed

// Cada passo abre um processo git real: sob carga passa do limite padrão de 5 s.
describe.runIf(hasGit)('Git do sistema', { timeout: 30_000 }, async () => {
  const git = await import('./service')
  let dir = ''
  const identity = async (repo: string) => {
    await git.setConfig(repo, 'local', 'user.name', 'Teste')
    await git.setConfig(repo, 'local', 'user.email', 'teste@example.com')
    await git.setConfig(repo, 'local', 'core.autocrlf', 'false')
  }

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'mea-git-'))
    await git.init(dir, 'main')
    await identity(dir)
  })
  afterAll(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }))

  it('init, status, stage, commit, log e diff', async () => {
    let st = await git.status(dir)
    expect(st).toMatchObject({ isEmpty: true, branch: 'main', isClean: true })
    writeFileSync(join(dir, 'a.txt'), 'um\n')
    st = await git.status(dir)
    expect(st.changes).toEqual([expect.objectContaining({ path: 'a.txt', untracked: true })])
    expect(await git.diff(dir, { file: 'a.txt' })).toContain('+um')
    await git.stage(dir, ['a.txt'])
    await git.unstage(dir, ['a.txt'])
    expect((await git.status(dir)).changes[0]!.untracked).toBe(true)
    await git.stage(dir, ['a.txt'])
    const hash = await git.commit(dir, 'Primeiro commit')
    expect(hash).toMatch(/^[0-9a-f]{40}$/)
    writeFileSync(join(dir, 'a.txt'), 'um\ndois\n')
    expect(await git.diff(dir, { file: 'a.txt' })).toContain('+dois')
    await git.stage(dir, ['a.txt'])
    expect(await git.diff(dir, { staged: true })).toContain('+dois')
    await git.commit(dir, 'Segundo')
    const log = await git.log(dir, 10, 0)
    expect(log.map((c) => c.subject)).toEqual(['Segundo', 'Primeiro commit'])
    expect(await git.diff(dir, { refA: log[1]!.hash, refB: log[0]!.hash })).toContain('+dois')
  })

  it('commit sem alterações devolve nothingToCommit', async () => {
    await expect(git.commit(dir, 'vazio')).rejects.toMatchObject({ code: 'nothingToCommit' })
  })

  it('descartar restaura rastreados e apaga só os não rastreados pedidos', async () => {
    writeFileSync(join(dir, 'a.txt'), 'mudado\n')
    writeFileSync(join(dir, 'lixo.tmp'), 'x')
    writeFileSync(join(dir, 'fica.tmp'), 'x')
    await git.discard(dir, ['a.txt', 'lixo.tmp'])
    expect(readFileSync(join(dir, 'a.txt'), 'utf8')).toBe('um\ndois\n')
    expect(existsSync(join(dir, 'lixo.tmp'))).toBe(false)
    expect(existsSync(join(dir, 'fica.tmp'))).toBe(true)
    rmSync(join(dir, 'fica.tmp'))
  })

  it('branches, stash e tags', async () => {
    await git.createBranch(dir, 'recurso', true)
    expect((await git.status(dir)).branch).toBe('recurso')
    await git.checkoutBranch(dir, 'main')
    expect((await git.branches(dir)).map((b) => [b.name, b.current])).toEqual([
      ['main', true],
      ['recurso', false]
    ])
    await git.deleteBranch(dir, 'recurso', false)
    writeFileSync(join(dir, 'a.txt'), 'guardado\n')
    await git.stashSave(dir, 'meu stash', false)
    expect((await git.status(dir)).isClean).toBe(true)
    expect((await git.stashes(dir))[0]).toMatchObject({ index: 0, message: expect.stringContaining('meu stash') })
    await git.stashApply(dir, 0, true)
    expect(readFileSync(join(dir, 'a.txt'), 'utf8')).toBe('guardado\n')
    expect(await git.stashes(dir)).toEqual([])
    await git.discard(dir, ['a.txt'])
    await git.createTag(dir, 'v1.0.0', 'Versão 1')
    expect((await git.tags(dir))[0]).toMatchObject({ name: 'v1.0.0', subject: 'Versão 1' })
    await expect(git.createTag(dir, 'v1.0.0', undefined)).rejects.toMatchObject({ code: 'tagExists' })
  })

  it('conflito de merge: detecta, resolve com um lado e conclui', async () => {
    await git.createBranch(dir, 'outro', true)
    writeFileSync(join(dir, 'a.txt'), 'do outro\n')
    await git.stage(dir, ['a.txt'])
    await git.commit(dir, 'no outro')
    await git.checkoutBranch(dir, 'main')
    writeFileSync(join(dir, 'a.txt'), 'da main\n')
    await git.stage(dir, ['a.txt'])
    await git.commit(dir, 'na main')
    const { gitExecutable } = await import('./detector')
    const { runGit } = await import('./run')
    await expect(runGit(await gitExecutable(), ['merge', 'outro'], { cwd: dir })).rejects.toBeTruthy()
    let st = await git.status(dir)
    expect(st).toMatchObject({ isMerging: true, hasConflicts: true })
    await git.resolveWith(dir, ['a.txt'], 'theirs')
    st = await git.status(dir)
    expect(st.hasConflicts).toBe(false)
    expect(readFileSync(join(dir, 'a.txt'), 'utf8')).toBe('do outro\n')
    await git.commit(dir, 'merge')
    expect((await git.status(dir)).isMerging).toBe(false)
  })

  it('caminho fora de um repositório devolve notRepository', async () => {
    const outside = mkdtempSync(join(tmpdir(), 'mea-nogit-'))
    try {
      await expect(git.repositoryRoot(outside)).rejects.toMatchObject({ code: 'notRepository' })
    } finally {
      rmSync(outside, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
    }
  })

  it('repositório com gancho: sem confiança o gancho não roda; confiando, roda e a escolha fica gravada', async () => {
    const trust = await import('./trust')
    const repo = mkdtempSync(join(tmpdir(), 'mea-git-trust-'))
    const asked: string[][] = []
    let answer = false
    trust.setTrustPrompt(async (_root, f) => {
      asked.push([...f.hooks, ...f.keys])
      return answer
    })
    try {
      await git.init(repo, 'main')
      await identity(repo)
      await git.setConfig(repo, 'local', 'core.autocrlf', 'false')
      const marker = join(repo, 'hook-ran.txt').replace(/\\/g, '/')
      writeFileSync(join(repo, '.git', 'hooks', 'pre-commit'), `#!/bin/sh\necho x > "${marker}"\n`, { mode: 0o755 })
      writeFileSync(join(repo, 'a.txt'), 'a\n')
      trust.resetTrustCache()
      await git.stage(repo, ['a.txt'])
      await git.commit(repo, 'sem gancho')
      expect(asked).toEqual([['pre-commit']])
      expect(existsSync(marker)).toBe(false)

      answer = true
      trust.resetTrustCache()
      writeFileSync(join(repo, 'a.txt'), 'b\n')
      await git.stage(repo, ['a.txt'])
      await git.commit(repo, 'com gancho')
      expect(asked).toHaveLength(2)
      expect(existsSync(marker)).toBe(true)
      // Já confiável (mesma impressão digital): não pergunta de novo.
      trust.resetTrustCache()
      await git.status(repo)
      expect(asked).toHaveLength(2)
    } finally {
      trust.setTrustPrompt(null)
      rmSync(repo, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
    }
  })
})
