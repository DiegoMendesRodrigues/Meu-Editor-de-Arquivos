// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Provedores reais (basic-ftp e ssh2-sftp-client) contra os servidores locais de teste (`testing/`):
 * FTP, FTPS explícito e implícito (certificado válido pela CA de teste, inválido e fixado) e SFTP com senha e
 * com chave, chave do servidor desconhecida e trocada. Tudo em 127.0.0.1.
 */
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises'
import { readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import type { TransferTlsMode } from '@shared/transfer'
import { startFtpServer, TEST_CA, type RunningFtpServer } from './testing/ftpServer'
import { generateSshKey, startSftpServer, type RunningSftpServer } from './testing/sftpServer'
import type { TransferConnectOptions, TransferProvider, TransferTrust } from './provider'
import { FtpProvider } from './providers/ftp'
import { probeCertificate } from './providers/ftps'
import { SftpProvider } from './providers/sftp'

const USER = 'tester'
const PASSWORD = 'senha-de-teste'
const HOST = '127.0.0.1'
const noop = { signal: new AbortController().signal, onProgress: () => {} }

let dir: string
beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'mea-transfer-int-'))
})
afterAll(async () => {
  await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
})

const options = (protocol: TransferConnectOptions['protocol'], port: number, extra: Partial<TransferConnectOptions> = {}): TransferConnectOptions => ({
  protocol,
  host: HOST,
  port,
  username: USER,
  timeoutMs: 8000,
  credentials: { password: PASSWORD },
  trust: {},
  ...extra
})

/** Roteiro comum: pasta inicial, criar pasta, enviar, listar, metadados, baixar, renomear e excluir. */
async function roundTrip(provider: TransferProvider, local: string): Promise<void> {
  expect(await provider.home()).toBe('/')
  await provider.createDirectory('/www')
  const source = join(local, 'index.html')
  await writeFile(source, '<h1>olá</h1>')
  let progressed = 0
  await provider.upload(source, '/www/index.html', { signal: new AbortController().signal, onProgress: (p) => void (progressed = p.transferredBytes) })
  expect(progressed).toBeGreaterThan(0)
  const list = await provider.listDirectory('/www')
  expect(list.map((e) => [e.name, e.type])).toEqual([['index.html', 'file']])
  const info = await provider.stat('/www/index.html')
  expect(info).toMatchObject({ type: 'file', size: Buffer.byteLength('<h1>olá</h1>') })
  expect(info!.modifiedAt).toBeGreaterThan(0)
  expect(await provider.stat('/www/nada.txt')).toBeNull()
  const target = join(local, 'baixado.html')
  await provider.download('/www/index.html', target, noop)
  expect(await readFile(target, 'utf8')).toBe('<h1>olá</h1>')
  await provider.rename('/www', '/site')
  expect((await provider.listDirectory('/')).map((e) => e.name)).toContain('site')
  await provider.deleteDirectory('/site')
  expect(await provider.stat('/site')).toBeNull()
}

describe.each<[string, TransferConnectOptions['protocol'], TransferTlsMode | undefined]>([
  ['FTP', 'ftp', undefined],
  ['FTPS explícito', 'ftps', 'explicit'],
  ['FTPS implícito', 'ftps', 'implicit']
])('%s', (_label, protocol, tlsMode) => {
  let server: RunningFtpServer
  let root: string
  const trust: TransferTrust = protocol === 'ftps' ? { extraCa: [readFileSync(TEST_CA, 'utf8')] } : {}

  beforeAll(async () => {
    root = join(dir, `${protocol}-${tlsMode ?? 'plain'}`)
    server = await startFtpServer({ root, tls: tlsMode ?? 'none' })
  })
  afterAll(() => server.close())

  it('envia, lista, baixa, renomeia e exclui', async () => {
    const provider = new FtpProvider(protocol as 'ftp' | 'ftps')
    const local = join(dir, `local-${protocol}-${tlsMode ?? 'plain'}`)
    await mkdir(local)
    try {
      await provider.connect(options(protocol, server.port, { ...(tlsMode ? { tlsMode } : {}), trust }))
      await roundTrip(provider, local)
    } finally {
      await provider.close()
    }
  })

  it('senha errada vira authFailed', async () => {
    const provider = new FtpProvider(protocol as 'ftp' | 'ftps')
    await expect(provider.connect(options(protocol, server.port, { ...(tlsMode ? { tlsMode } : {}), trust, credentials: { password: 'errada' } }))).rejects.toMatchObject({ code: 'authFailed' })
    await provider.close()
  })
})

describe('FTPS: certificado', () => {
  let server: RunningFtpServer
  beforeAll(async () => {
    server = await startFtpServer({ root: join(dir, 'ftps-self'), tls: 'explicit', selfSigned: true })
  })
  afterAll(() => server.close())

  it('certificado autoassinado é recusado; o fixado pela impressão digital conecta; outro fixado é recusado', async () => {
    const provider = new FtpProvider('ftps')
    await expect(provider.connect(options('ftps', server.port, { tlsMode: 'explicit' }))).rejects.toMatchObject({ code: 'tlsCertificateInvalid' })
    await provider.close()

    const cert = await probeCertificate(HOST, server.port, 'explicit', 5000, {})
    expect(cert.reason).toMatch(/SELF_SIGNED/)
    expect(cert.subject).toBe('localhost')

    const pinned = new FtpProvider('ftps')
    await pinned.connect(options('ftps', server.port, { tlsMode: 'explicit', trust: { tlsPinnedFingerprint: cert.fingerprint256, tlsPinnedChain: cert.chain } }))
    expect(await pinned.home()).toBe('/')
    await pinned.close()

    const other = new FtpProvider('ftps')
    const wrong = await probeCertificate(HOST, server.port, 'explicit', 5000, { extraCa: [readFileSync(TEST_CA, 'utf8')] })
    await expect(
      other.connect(options('ftps', server.port, { tlsMode: 'explicit', trust: { tlsPinnedFingerprint: 'AA:BB', tlsPinnedChain: [readFileSync(TEST_CA, 'utf8')] } }))
    ).rejects.toMatchObject({ code: 'tlsCertificateInvalid' })
    expect(wrong.fingerprint256).toBe(cert.fingerprint256)
    await other.close()
  })
})

describe('SFTP', () => {
  let server: RunningSftpServer
  const userKey = generateSshKey()
  beforeAll(async () => {
    server = await startSftpServer({ root: join(dir, 'sftp'), authorizedKey: userKey.publicKey })
  })
  afterAll(() => server.close())

  it('chave do servidor desconhecida: recusa e informa a impressão digital', async () => {
    const provider = new SftpProvider()
    await expect(provider.connect(options('sftp', server.port))).rejects.toMatchObject({ code: 'sshHostKeyUnknown', detail: server.fingerprint })
    await provider.close()
  })

  it('chave do servidor trocada: recusa com sshHostKeyChanged', async () => {
    const provider = new SftpProvider()
    await expect(provider.connect(options('sftp', server.port, { trust: { sshHostKeyFingerprint: 'SHA256:outra' } }))).rejects.toMatchObject({ code: 'sshHostKeyChanged' })
    await provider.close()
  })

  it('com senha: envia, lista, baixa, renomeia e exclui', async () => {
    const provider = new SftpProvider()
    const local = join(dir, 'local-sftp')
    await mkdir(local)
    try {
      await provider.connect(options('sftp', server.port, { trust: { sshHostKeyFingerprint: server.fingerprint } }))
      await roundTrip(provider, local)
    } finally {
      await provider.close()
    }
  })

  it('com chave privada', async () => {
    const provider = new SftpProvider()
    try {
      await provider.connect(options('sftp', server.port, { credentials: { privateKey: userKey.privateKey }, trust: { sshHostKeyFingerprint: server.fingerprint } }))
      expect(await provider.home()).toBe('/')
    } finally {
      await provider.close()
    }
  })

  it('senha errada vira authFailed', async () => {
    const provider = new SftpProvider()
    await expect(provider.connect(options('sftp', server.port, { credentials: { password: 'errada' }, trust: { sshHostKeyFingerprint: server.fingerprint } }))).rejects.toMatchObject({ code: 'authFailed' })
    await provider.close()
  })
})
