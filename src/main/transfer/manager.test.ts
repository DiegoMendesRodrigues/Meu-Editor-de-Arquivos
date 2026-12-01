// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_TRANSFER_SETTINGS, type TransferEvent, type TransferProfileInput, type TransferTask } from '@shared/transfer'
import { SecretVault, type Cipher } from '../api/secrets'
import { TransferCredentialStore } from './credentials'
import { TransferManager } from './manager'
import { ProfilesRepository } from './profiles'
import { WorkCopyRegistry } from './workCopies'
import { FakeProvider, FakeServer } from './testing/fakeProvider'

const memory = () => {
  let text: string | null = null
  return {
    read: async () => text,
    write: async (t: string) => void (text = t),
    backup: async () => {},
    get text() {
      return text
    }
  }
}
const cipher: Cipher = { available: async () => true, encrypt: async (s) => Buffer.from(s).toString('base64'), decrypt: async (s) => Buffer.from(s, 'base64').toString() }

let dir: string
let server: FakeServer
let events: TransferEvent[]
let manager: TransferManager
let credentials: TransferCredentialStore
let profilesStorage: ReturnType<typeof memory>
let settings = { ...DEFAULT_TRANSFER_SETTINGS }

const base: TransferProfileInput = { name: 'Teste', protocol: 'sftp', host: 'localhost', port: 22, username: 'diego', authentication: 'password', remoteDirectory: '', timeoutMs: 5000, maxConcurrentTransfers: 2 }

function build(options: { replaceByRename?: boolean } = {}): TransferManager {
  profilesStorage = memory()
  credentials = new TransferCredentialStore(new SecretVault(cipher, memory()))
  return new TransferManager({
    profiles: new ProfilesRepository(profilesStorage),
    credentials,
    workCopies: new WorkCopyRegistry(() => join(dir, 'work'), memory()),
    createProvider: (protocol) => new FakeProvider(protocol, server, options),
    settings: () => settings,
    emit: (e) => void events.push(e)
  })
}

async function connected(input: Partial<TransferProfileInput> = {}): Promise<string> {
  const p = await manager.saveConnection({ ...base, ...input })
  await credentials.set(p.id, { password: 'segredo' }, true)
  if ((input.protocol ?? 'sftp') === 'sftp') await manager.trustHostKey(p.id, server.hostKey)
  await manager.connect(p.id)
  return p.id
}

const finished = (ids: string[]): Promise<TransferTask[]> =>
  new Promise((resolve) => {
    const check = (): void => {
      const tasks = ids.map((id) => manager.listTasks().find((t) => t.id === id)!)
      if (tasks.every((t) => ['completed', 'failed', 'cancelled'].includes(t.status))) resolve(tasks)
      else setTimeout(check, 5)
    }
    check()
  })

beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'mea-transfer-'))
  server = new FakeServer()
  events = []
  settings = { ...DEFAULT_TRANSFER_SETTINGS }
  manager = build()
})

afterEach(async () => {
  await manager.shutdown()
  await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
})

describe('TransferManager: perfis e conexão', () => {
  it('salva o perfil sem segredos no arquivo e devolve só se há senha guardada', async () => {
    const p = await manager.saveConnection(base)
    await credentials.set(p.id, { password: 'segredo' }, true)
    const [listed] = await manager.listConnections()
    expect(listed!.secrets.password).toBe(true)
    expect(profilesStorage.text).not.toContain('segredo')
    expect(JSON.stringify(listed)).not.toContain('segredo')
  })

  it('sem senha guardada pede credenciais (credentialsMissing) sem abrir conexão', async () => {
    const p = await manager.saveConnection(base)
    await expect(manager.connect(p.id)).rejects.toMatchObject({ code: 'credentialsMissing' })
    expect(server.connections).toBe(0)
    expect(manager.status(p.id).state).toBe('disconnected')
  })

  it('chave SSH desconhecida e chave trocada são erros diferentes; a confiada conecta', async () => {
    const p = await manager.saveConnection(base)
    await credentials.set(p.id, { password: 'segredo' }, true)
    await expect(manager.connect(p.id)).rejects.toMatchObject({ code: 'sshHostKeyUnknown', detail: server.hostKey })
    await manager.trustHostKey(p.id, 'SHA256:outra')
    await expect(manager.connect(p.id)).rejects.toMatchObject({ code: 'sshHostKeyChanged' })
    await manager.trustHostKey(p.id, server.hostKey)
    expect((await manager.connect(p.id)).state).toBe('connected')
    expect(events.some((e) => e.type === 'connection-status' && e.status.state === 'connected')).toBe(true)
  })

  it('trocar o servidor do perfil esquece a identidade confiada', async () => {
    const id = await connected()
    expect((await manager.publicProfile(id)).sshHostKeyFingerprint).toBe(server.hostKey)
    await manager.saveConnection({ ...base, id, host: 'outro.example.com' })
    expect((await manager.publicProfile(id)).sshHostKeyFingerprint).toBeUndefined()
  })

  it('senha errada vira authFailed e o estado fica em erro', async () => {
    const p = await manager.saveConnection(base)
    await credentials.set(p.id, { password: 'errada' }, false)
    await manager.trustHostKey(p.id, server.hostKey)
    await expect(manager.connect(p.id)).rejects.toMatchObject({ code: 'authFailed' })
    expect(manager.status(p.id)).toMatchObject({ state: 'error', messageCode: 'authFailed' })
  })

  it('desconectar fecha a sessão; operações depois disso falham com notConnected', async () => {
    const id = await connected()
    await manager.disconnect(id)
    expect(server.open).toBe(0)
    await expect(manager.listDirectory(id, '/')).rejects.toMatchObject({ code: 'notConnected' })
  })

  it('reconecta sozinho quando a conexão de navegação caiu', async () => {
    const id = await connected()
    server.put('/a.txt', 'a')
    await manager['sessions'].get(id)!.provider!.close()
    const list = await manager.listDirectory(id, '/')
    expect(list.entries.map((e) => e.name)).toEqual(['a.txt'])
    expect(server.connections).toBe(2)
  })

  it('excluir a conexão apaga as credenciais guardadas', async () => {
    const id = await connected()
    await manager.disconnect(id)
    await manager.deleteConnection(id)
    expect(await manager.listConnections()).toEqual([])
    expect((await credentials.info(id)).password).toBe(false)
  })
})

describe('TransferManager: operações remotas', () => {
  it('cria, renomeia e exclui (a raiz não pode ser excluída)', async () => {
    const id = await connected()
    await manager.createDirectory(id, '/docs')
    server.put('/docs/a.txt', 'a')
    await manager.renameEntry(id, '/docs', '/papers')
    expect(server.text('/papers/a.txt')).toBe('a')
    await manager.deleteEntry(id, '/papers', 'directory')
    expect(server.nodes.has('/papers/a.txt')).toBe(false)
    await expect(manager.deleteEntry(id, '/', 'directory')).rejects.toMatchObject({ code: 'remotePathInvalid' })
  })

  it('caminhos remotos com .. são normalizados e não sobem acima da raiz', async () => {
    const id = await connected()
    expect((await manager.listDirectory(id, '/x/../../')).path).toBe('/')
  })
})

describe('TransferManager: fila', () => {
  it('envia uma pasta inteira (cria as subpastas) e aponta conflitos', async () => {
    const id = await connected()
    const src = join(dir, 'site')
    await mkdir(join(src, 'css'), { recursive: true })
    await writeFile(join(src, 'index.html'), '<h1>oi</h1>')
    await writeFile(join(src, 'css', 'a.css'), 'a{}')
    server.put('/site/index.html', 'antigo')
    const plan = await manager.planUpload(id, [src], '/')
    expect(plan.conflicts).toEqual(['/site/index.html'])
    const tasks = await finished(await manager.enqueueUpload(plan))
    expect(tasks.every((t) => t.status === 'completed')).toBe(true)
    expect(server.text('/site/index.html')).toBe('<h1>oi</h1>')
    expect(server.text('/site/css/a.css')).toBe('a{}')
  })

  it('respeita o limite global de transferências simultâneas', async () => {
    settings.maxConcurrentGlobal = 1
    const id = await connected()
    server.delayMs = 20
    const files = await Promise.all(
      [1, 2, 3].map(async (n) => {
        const f = join(dir, `f${n}.txt`)
        await writeFile(f, `conteúdo ${n}`)
        return f
      })
    )
    await finished(await manager.enqueueUpload(await manager.planUpload(id, files, '/')))
    expect(server.maxRunning).toBe(1)
    expect(server.text('/f3.txt')).toBe('conteúdo 3')
  })

  it('usa até o limite do perfil em paralelo e fecha as conexões de transferência quando a fila esvazia', async () => {
    settings.maxConcurrentGlobal = 4
    const id = await connected({ maxConcurrentTransfers: 2 })
    server.delayMs = 30
    const files = await Promise.all(
      [1, 2, 3, 4].map(async (n) => {
        const f = join(dir, `p${n}.txt`)
        await writeFile(f, String(n))
        return f
      })
    )
    await finished(await manager.enqueueUpload(await manager.planUpload(id, files, '/')))
    expect(server.maxRunning).toBe(2)
    await new Promise((r) => setTimeout(r, 20))
    expect(server.open).toBe(1) // só a navegação
  })

  it('cancelar uma transferência não derruba a conexão de navegação', async () => {
    const id = await connected()
    server.delayMs = 2000
    const f = join(dir, 'grande.bin')
    await writeFile(f, 'x'.repeat(1000))
    const [taskId] = await manager.enqueueUpload(await manager.planUpload(id, [f], '/'))
    await new Promise((r) => setTimeout(r, 30))
    manager.cancelTask(taskId!)
    const [task] = await finished([taskId!])
    expect(task!.status).toBe('cancelled')
    expect(server.nodes.has('/grande.bin')).toBe(false)
    server.delayMs = 0
    expect(manager.isConnected(id)).toBe(true)
    expect((await manager.listDirectory(id, '/')).path).toBe('/')
  })

  it('baixa uma pasta por arquivos parciais renomeados no fim', async () => {
    const id = await connected()
    server.put('/dados/a.txt', 'A')
    server.put('/dados/b.txt', 'B')
    const out = join(dir, 'out')
    await mkdir(out)
    const tasks = await finished(await manager.enqueueDownload(await manager.planDownload(id, [{ path: '/dados', type: 'directory' }], out)))
    expect(tasks.map((t) => t.status)).toEqual(['completed', 'completed'])
    expect(await readFile(join(out, 'dados', 'a.txt'), 'utf8')).toBe('A')
    expect((await readdir(join(out, 'dados'))).sort()).toEqual(['a.txt', 'b.txt'])
  })

  it('aponta conflitos locais no download e recusa nomes inválidos no Windows', async () => {
    const id = await connected()
    server.put('/a.txt', 'novo')
    const out = join(dir, 'out')
    await mkdir(out)
    await writeFile(join(out, 'a.txt'), 'antigo')
    const plan = await manager.planDownload(id, [{ path: '/a.txt', type: 'file' }], out)
    expect(plan.conflicts).toEqual([join(out, 'a.txt')])
    if (process.platform === 'win32') {
      server.put('/con', 'x')
      await expect(manager.planDownload(id, [{ path: '/con', type: 'file' }], out)).rejects.toMatchObject({ code: 'localNameInvalid' })
    }
  })
})

describe('TransferManager: edição remota', () => {
  it('abre a cópia de trabalho, publica e detecta alteração no servidor', async () => {
    const id = await connected()
    server.put('/www/index.html', 'v1')
    const copy = await manager.openRemote(id, '/www/index.html')
    expect(await readFile(copy.localPath, 'utf8')).toBe('v1')
    expect((await manager.checkPublish(copy.localPath)).comparison).toBe('unchanged')

    await writeFile(copy.localPath, 'v2 local')
    await manager.publishNow(copy.localPath)
    expect(server.text('/www/index.html')).toBe('v2 local')
    expect((await manager.checkPublish(copy.localPath)).comparison).toBe('unchanged')

    // Outra pessoa altera o arquivo no servidor.
    server.now += 5000
    server.put('/www/index.html', 'v3 de outra pessoa')
    expect((await manager.checkPublish(copy.localPath)).comparison).toBe('changed')

    const remote = await manager.readRemoteText(id, '/www/index.html')
    expect(remote.content).toBe('v3 de outra pessoa')
    const refreshed = await manager.refreshWorkCopy(copy.localPath)
    expect(refreshed.localPath).toBe(copy.localPath)
    expect(await readFile(copy.localPath, 'utf8')).toBe('v3 de outra pessoa')
  })

  it('no SFTP publica por um nome temporário e renomeia por cima', async () => {
    await manager.shutdown()
    manager = build({ replaceByRename: true })
    const id = await connected()
    server.put('/a.txt', 'v1')
    const copy = await manager.openRemote(id, '/a.txt')
    await writeFile(copy.localPath, 'v2')
    await manager.publishNow(copy.localPath)
    expect(server.text('/a.txt')).toBe('v2')
    expect([...server.nodes.keys()].filter((p) => p.includes('mea-upload'))).toEqual([])
  })

  it('arquivo que não é cópia de trabalho não pode ser publicado', async () => {
    const f = join(dir, 'solto.txt')
    await writeFile(f, 'x')
    await expect(manager.publishNow(f)).rejects.toMatchObject({ code: 'notWorkCopy' })
  })
})
