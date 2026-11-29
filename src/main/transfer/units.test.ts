// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { describe, expect, it } from 'vitest'
import { profileInputSchema, type TransferEvent, type TransferProfileInput } from '@shared/transfer'
import { SecretVault, type Cipher } from '../api/secrets'
import { TransferCredentialStore } from './credentials'
import { classifyError, sanitize, TransferError } from './errors'
import { isInsideRemote, isSafeEntryName, isValidLocalName, joinRemote, normalizeRemotePath, permissionsText } from './paths'
import { ProfilesRepository } from './profiles'
import { createProgressTracker } from './progress'
import { TransferQueue, type QueueJob } from './queue'
import { compareSnapshots } from './remoteSnapshot'
import { localNameFor } from './workCopies'

const input: TransferProfileInput = { name: 'Site', protocol: 'ftps', tlsMode: 'explicit', host: 'ftp.example.com', port: 21, username: 'u', authentication: 'password', remoteDirectory: '/', timeoutMs: 20000, maxConcurrentTransfers: 1 }

describe('caminhos remotos', () => {
  it('normaliza e não sobe acima da raiz', () => {
    expect(normalizeRemotePath('a/b/')).toBe('/a/b')
    expect(normalizeRemotePath('/a/../../..')).toBe('/')
    expect(normalizeRemotePath('//a//b')).toBe('/a/b')
  })

  it('recusa caracteres de controle, barra invertida e vazio', () => {
    for (const bad of ['', 'a\u0000b', 'a\\b', 'x\ny']) expect(() => normalizeRemotePath(bad)).toThrow(TransferError)
  })

  it('nomes vindos do servidor precisam ser um único componente seguro', () => {
    expect(isSafeEntryName('a.txt')).toBe(true)
    for (const bad of ['', '.', '..', 'a/b', 'a\\b', 'a\rb']) expect(isSafeEntryName(bad)).toBe(false)
    expect(() => joinRemote('/www', '../etc')).toThrow(TransferError)
    expect(joinRemote('/', 'a')).toBe('/a')
  })

  it('nomes inválidos no Windows', () => {
    for (const bad of ['con', 'NUL.txt', 'a:b', 'a?', 'fim.', 'fim ']) expect(isValidLocalName(bad, 'win32'), bad).toBe(false)
    expect(isValidLocalName('a:b', 'linux')).toBe(true)
    // A cópia local só troca os caracteres proibidos no Windows; no Linux o nome fica como está.
    if (process.platform === 'win32') expect(localNameFor('a:b?.txt')).toMatch(/^[^:?]+$/)
    else expect(localNameFor('a:b?.txt')).toBe('a:b?.txt')
  })

  it('dentro da raiz', () => {
    expect(isInsideRemote('/www', '/www/a')).toBe(true)
    expect(isInsideRemote('/www', '/www2')).toBe(false)
    expect(permissionsText(7, 5, 4)).toBe('rwxr-xr--')
  })
})

describe('erros', () => {
  it('classifica códigos de rede, TLS e FTP sem expor a mensagem do servidor', () => {
    expect(classifyError(Object.assign(new Error('x'), { code: 'ECONNREFUSED' })).code).toBe('hostUnreachable')
    expect(classifyError(Object.assign(new Error('x'), { code: 'DEPTH_ZERO_SELF_SIGNED_CERT' })).code).toBe('tlsCertificateInvalid')
    expect(classifyError(Object.assign(new Error('530 Login incorrect.'), { code: 530 }), 'ftp').code).toBe('authFailed')
    expect(classifyError(Object.assign(new Error('550 Permission denied'), { code: 550 }), 'ftps').code).toBe('permissionDenied')
    expect(classifyError(Object.assign(new Error('550 No such file'), { code: 550 }), 'ftp').code).toBe('notFound')
    expect(classifyError(new Error('All configured authentication methods failed'), 'sftp').code).toBe('authFailed')
    expect(classifyError(new Error('algo estranho com segredo123')).code).toBe('failed')
    expect(classifyError(new Error('algo estranho com segredo123')).detail).toBeUndefined()
  })

  it('sanitize remove segredos e credenciais em URLs', () => {
    const out = sanitize('falhou ftp://u:segredo123@host com senha segredo123', ['segredo123'])
    expect(out).not.toContain('segredo123')
  })
})

describe('instantâneo remoto', () => {
  it('detecta mudança de tamanho ou data e trata a falta de dados como desconhecido', () => {
    expect(compareSnapshots({ size: 3, modifiedAt: 1000 }, { size: 3, modifiedAt: 1500 })).toBe('unchanged')
    expect(compareSnapshots({ size: 3, modifiedAt: 1000 }, { size: 4, modifiedAt: 1000 })).toBe('changed')
    expect(compareSnapshots({ size: 3, modifiedAt: 1000 }, { size: 3, modifiedAt: 9000 })).toBe('changed')
    expect(compareSnapshots({ size: 3, modifiedAt: 1000 }, null)).toBe('changed')
    expect(compareSnapshots(null, { size: 3 })).toBe('unknown')
  })
})

describe('validação do perfil', () => {
  it('chave privada só no SFTP e modo TLS só no FTPS', () => {
    expect(profileInputSchema.safeParse(input).success).toBe(true)
    expect(profileInputSchema.safeParse({ ...input, authentication: 'private-key' }).success).toBe(false)
    expect(profileInputSchema.safeParse({ ...input, tlsMode: undefined }).success).toBe(false)
    expect(profileInputSchema.safeParse({ ...input, protocol: 'ftp' }).success).toBe(false)
    expect(profileInputSchema.safeParse({ ...input, password: 'x' }).success).toBe(false)
    expect(profileInputSchema.safeParse({ ...input, port: 70000 }).success).toBe(false)
  })
})

describe('perfis', () => {
  const storage = (text: string | null) => {
    const s = { text, backups: [] as string[], read: async () => s.text, write: async (t: string) => void (s.text = t), backup: async (t: string) => void s.backups.push(t) }
    return s
  }

  it('arquivo inválido não é perdido: vira backup antes da próxima gravação', async () => {
    const s = storage('{ quebrado')
    const repo = new ProfilesRepository(s)
    expect(await repo.list()).toEqual([])
    await repo.save(input)
    expect(s.backups).toEqual(['{ quebrado'])
    expect(JSON.parse(s.text!).connections).toHaveLength(1)
  })

  it('FTP/FTPS ficam sempre em modo passivo', async () => {
    const repo = new ProfilesRepository(storage(null))
    expect((await repo.save(input)).passiveMode).toBe(true)
    expect((await repo.save({ ...input, protocol: 'sftp', tlsMode: undefined, port: 22 })).passiveMode).toBeUndefined()
  })
})

describe('credenciais', () => {
  const cipher = (ok: boolean): Cipher => ({ available: async () => ok, encrypt: async (s) => `x${s}`, decrypt: async (s) => s.slice(1) })
  const mem = () => {
    let t: string | null = null
    return { read: async () => t, write: async (x: string) => void (t = x), get text() { return t } }
  }

  it('não lembrar guarda só na memória e tira do cofre', async () => {
    const disk = mem()
    const store = new TransferCredentialStore(new SecretVault(cipher(true), disk))
    await store.set('c1', { password: 'p1' }, true)
    expect((await store.info('c1')).sessionOnly).toBe(false)
    await store.set('c1', { password: 'p2' }, false)
    expect(await store.get('c1')).toEqual({ password: 'p2' })
    expect((await store.info('c1')).sessionOnly).toBe(true)
    expect(disk.text ?? '').not.toContain('p1')
  })

  it('sem cofre do sistema, mesmo "lembrar" fica só na sessão', async () => {
    const store = new TransferCredentialStore(new SecretVault(cipher(false), mem()))
    expect((await store.set('c1', { password: 'p' }, true)).sessionOnly).toBe(true)
  })
})

describe('fila', () => {
  const make = (maxGlobal: number, maxPer = 2) => {
    const events: TransferEvent[] = []
    const idle: string[] = []
    const q = new TransferQueue({ maxGlobal: () => maxGlobal, maxPerConnection: () => maxPer, keepFinished: () => 3, emit: (e) => void events.push(e), onConnectionIdle: (id) => void idle.push(id), progressIntervalMs: 0 })
    return { q, events, idle }
  }
  const job = (connectionId: string, remotePath: string, work: (signal: AbortSignal) => Promise<void> = async () => {}): QueueJob => ({
    task: { connectionId, direction: 'upload', name: remotePath, localPath: `L${remotePath}`, remotePath },
    run: async (ctx) => {
      ctx.transferring()
      ctx.progress({ transferredBytes: 1, totalBytes: 2 })
      await work(ctx.signal)
    }
  })
  const wait = (q: TransferQueue) => new Promise<void>((resolve) => {
    const check = () => (q.hasActive() ? setTimeout(check, 2) : resolve())
    check()
  })

  it('nunca roda duas tarefas no mesmo caminho remoto ao mesmo tempo', async () => {
    const { q } = make(4)
    let running = 0
    let max = 0
    const slow = async () => {
      running++
      max = Math.max(max, running)
      await new Promise((r) => setTimeout(r, 15))
      running--
    }
    q.add([job('c', '/a', slow), job('c', '/a', slow)])
    await wait(q)
    expect(max).toBe(1)
  })

  it('erro numa tarefa não para as outras e guarda o código; avisa a conexão ociosa', async () => {
    const { q, idle } = make(2)
    const [bad, good] = q.add([job('c', '/x', async () => { throw new TransferError('permissionDenied') }), job('c', '/y')])
    await wait(q)
    expect(q.get(bad!)).toMatchObject({ status: 'failed', errorCode: 'permissionDenied' })
    expect(q.get(good!)!.status).toBe('completed')
    expect(idle).toContain('c')
  })

  it('cancelar na fila não roda a tarefa; histórico limitado', async () => {
    const { q } = make(1)
    let ran = false
    const ids = q.add([job('c', '/1', () => new Promise((r) => setTimeout(r, 10))), job('c', '/2', async () => void (ran = true))])
    q.cancel(ids[1]!)
    await wait(q)
    expect(ran).toBe(false)
    expect(q.get(ids[1]!)!.status).toBe('cancelled')
    q.add([job('c', '/3'), job('c', '/4'), job('c', '/5')])
    await wait(q)
    expect(q.list().length).toBeLessThanOrEqual(3)
  })
})

describe('progresso', () => {
  it('limita a frequência e estima a velocidade', () => {
    let t = 0
    const tracker = createProgressTracker(150, () => t)
    expect(tracker.update(0, 0)).toBe(false)
    expect(tracker.update(100, 100)).toBe(false)
    expect(tracker.update(1000, 1000)).toBe(true)
    expect(tracker.update(1100, 1050)).toBe(false)
    expect(tracker.bytesPerSecond).toBe(1000)
    t = 2000
    expect(tracker.update(3000)).toBe(true)
    expect(tracker.bytesPerSecond).toBeGreaterThan(1000)
  })
})
