// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Console SSH/Telnet no Main: validação dos perfis, servidores conhecidos, segredos, proxies (HTTP CONNECT,
 * SOCKS4a e SOCKS5 locais, sem desvio para conexão direta), Telnet (negociação), registros locais e sessões SSH
 * reais contra o servidor de teste em 127.0.0.1 (chave desconhecida/trocada, senha, chave com frase secreta,
 * eco, tamanho da janela, contrapressão e registro sem a senha).
 */
import { mkdtemp, readdir, readFile, rm, utimes, writeFile } from 'node:fs/promises'
import { createServer, connect as netConnect, type AddressInfo, type Server, type Socket } from 'node:net'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { EventEmitter } from 'node:events'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import ssh2 from 'ssh2'
import { remoteProfileInputSchema, type RemoteEvent, type RemoteProfileInput, type RemoteSettings } from '@shared/remote'
import { SecretVault, type Cipher } from '../api/secrets'
import { generateSshKey, startSftpServer, type RunningSftpServer } from '../transfer/testing/sftpServer'
import { logFileName, pruneLogs, safeNamePart } from './logs'
import { expandIpv6, openTunnel, RemoteError } from './proxy'
import { RemoteSecretStore } from './secrets'
import { RemoteSessions, type SessionOwner, type SessionPrompts } from './sessions'
import { hostPortOf, KnownHosts, RemoteProfiles, RemoteSettingsStore } from './store'
import { DO, DONT, IAC, OPT_ECHO, OPT_NAWS, OPT_SGA, OPT_TTYPE, SB, SE, TelnetProtocol, WILL, WONT } from './telnet'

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

const sshInput = (extra: Partial<RemoteProfileInput> = {}): RemoteProfileInput => ({
  name: 'Servidor',
  protocol: 'ssh',
  host: '127.0.0.1',
  port: 22,
  username: 'tester',
  authentication: 'password',
  proxy: { type: 'none', host: '', port: 0, username: '' },
  term: 'xterm-256color',
  timeoutMs: 8000,
  keepaliveSec: 0,
  log: 'off',
  notes: '',
  ...extra
})

describe('perfis e servidores conhecidos', () => {
  it('valida o servidor (sem esquema, credenciais, caminho ou espaços) e exige usuário no SSH', () => {
    expect(remoteProfileInputSchema.safeParse(sshInput()).success).toBe(true)
    expect(remoteProfileInputSchema.parse(sshInput({ host: '[::1]' })).host).toBe('::1')
    for (const host of ['ssh://x', 'root@x', 'x/y', 'a b', '', 'x:22']) expect(remoteProfileInputSchema.safeParse(sshInput({ host })).success, host).toBe(false)
    expect(remoteProfileInputSchema.safeParse(sshInput({ username: '' })).success).toBe(false)
    expect(remoteProfileInputSchema.safeParse(sshInput({ protocol: 'telnet', username: '' })).success).toBe(true)
    expect(remoteProfileInputSchema.safeParse(sshInput({ proxy: { type: 'socks5', host: '', port: 1080, username: '' } })).success).toBe(false)
  })

  it('salva sem segredos; Telnet não guarda usuário nem chave', async () => {
    const disk = memory()
    const profiles = new RemoteProfiles(disk)
    const saved = await profiles.save(sshInput({ protocol: 'telnet', username: 'root', authentication: 'private-key' }))
    expect(saved).toMatchObject({ username: '', authentication: 'password' })
    expect(JSON.parse(disk.text!)).toMatchObject({ version: 1, connections: [{ id: saved.id }] })
    expect(disk.text).not.toMatch(/"password":|senha/)
    // Arquivo relido do disco.
    expect((await new RemoteProfiles(disk).list())[0]!.id).toBe(saved.id)
  })

  it('servidor conhecido: desconhecido, igual, trocado (não sobrescreve) e esquecido', async () => {
    const hosts = new KnownHosts(memory())
    const hp = hostPortOf('Servidor.Local', 22)
    expect(hp).toBe('servidor.local:22')
    expect(hostPortOf('::1', 2222)).toBe('[::1]:2222')
    expect(await hosts.check(hp, 'SHA256:a')).toEqual({ status: 'unknown' })
    await hosts.trust(hp, 'ssh-ed25519', 'SHA256:a')
    expect(await hosts.check(hp, 'SHA256:a')).toEqual({ status: 'match' })
    expect((await hosts.check(hp, 'SHA256:b')).status).toBe('changed')
    await expect(hosts.trust(hp, 'ssh-ed25519', 'SHA256:b')).rejects.toThrow()
    expect(await hosts.forget(hp)).toBe(true)
    expect(await hosts.check(hp, 'SHA256:b')).toEqual({ status: 'unknown' })
  })

  it('segredos: o Renderer só sabe se existem; não lembrar fica só na memória', async () => {
    const vaultDisk = memory()
    const store = new RemoteSecretStore(new SecretVault(cipher, vaultDisk))
    const info = await store.set('p1', { password: 's3nha', proxyPassword: 'px' }, true)
    expect(info).toEqual({ password: true, privateKey: false, passphrase: false, proxyPassword: true, sessionOnly: false })
    expect(JSON.stringify(info)).not.toContain('s3nha')
    expect(vaultDisk.text).not.toContain('s3nha')
    await store.set('p1', { password: 'outra' }, false)
    expect((await store.get('p1')).password).toBe('outra')
    expect((await store.info('p1')).sessionOnly).toBe(true)
    expect(store.isSessionOnly('p1', 'password')).toBe(true)
    await store.clear('p1')
    expect(await store.get('p1')).toEqual({})
  })

  it('configurações: Telnet desligado por padrão; aviso do registro lembrado', async () => {
    const disk = memory()
    const settings = new RemoteSettingsStore(disk)
    expect((await settings.get()).telnetEnabled).toBe(false)
    expect(await settings.logWarningAccepted()).toBe(false)
    await settings.acceptLogWarning()
    await settings.set({ telnetEnabled: true, logRetentionDays: 7, logMaxMb: 5 })
    const again = new RemoteSettingsStore(disk)
    expect(await again.get()).toEqual({ telnetEnabled: true, logRetentionDays: 7, logMaxMb: 5 })
    expect(await again.logWarningAccepted()).toBe(true)
  })
})

// ---------- Proxies ----------

/** Servidor de eco (o destino). */
async function echoServer(): Promise<{ server: Server; port: number }> {
  const server = createServer((s) => s.pipe(s))
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  return { server, port: (server.address() as AddressInfo).port }
}

/** Liga o cliente ao destino depois do aperto de mão do proxy. */
function pipeTo(client: Socket, host: string, port: number, rest: Buffer): void {
  const target = netConnect({ host, port }, () => {
    if (rest.length) target.write(rest)
    client.pipe(target).pipe(client)
  })
  target.on('error', () => client.destroy())
}

/** Proxy falso: HTTP CONNECT (com Basic), SOCKS4/4a e SOCKS5 (usuário/senha). Guarda o destino pedido. */
async function fakeProxy(kind: 'http' | 'socks4' | 'socks5', auth?: { user: string; pass: string }): Promise<{ server: Server; port: number; asked: string[] }> {
  const asked: string[] = []
  const server = createServer((client) => {
    let buf = Buffer.alloc(0)
    let stage = 0
    client.on('data', function onData(chunk: Buffer) {
      buf = Buffer.concat([buf, chunk])
      if (kind === 'http') {
        const end = buf.indexOf('\r\n\r\n')
        if (end < 0) return
        client.off('data', onData)
        const head = buf.subarray(0, end).toString()
        const [, host, port] = /^CONNECT \[?([^\]\s]+?)\]?:(\d+) /.exec(head)!
        asked.push(`${host}:${port}`)
        if (auth && !head.includes(`Proxy-Authorization: Basic ${Buffer.from(`${auth.user}:${auth.pass}`).toString('base64')}`)) {
          client.end('HTTP/1.1 407 Proxy Authentication Required\r\n\r\n')
          return
        }
        client.write('HTTP/1.1 200 Connection established\r\n\r\n')
        pipeTo(client, host!, Number(port), buf.subarray(end + 4))
      } else if (kind === 'socks4') {
        const userEnd = buf.indexOf(0, 8)
        if (buf.length < 9 || userEnd < 0) return
        let host = `${buf[4]}.${buf[5]}.${buf[6]}.${buf[7]}`
        let used = userEnd + 1
        if (buf[4] === 0 && buf[5] === 0 && buf[6] === 0) {
          const nameEnd = buf.indexOf(0, used)
          if (nameEnd < 0) return
          host = buf.subarray(used, nameEnd).toString()
          used = nameEnd + 1
        }
        client.off('data', onData)
        const port = buf.readUInt16BE(2)
        asked.push(`${host}:${port}`)
        client.write(Buffer.from([0, 0x5a, 0, 0, 0, 0, 0, 0]))
        pipeTo(client, host === 'localhost' ? '127.0.0.1' : host, port, buf.subarray(used))
      } else {
        if (stage === 0) {
          if (buf.length < 2 || buf.length < 2 + buf[1]!) return
          const methods = [...buf.subarray(2, 2 + buf[1]!)]
          buf = buf.subarray(2 + buf[1]!)
          if (auth && !methods.includes(2)) return void client.end(Buffer.from([5, 0xff]))
          client.write(Buffer.from([5, auth ? 2 : 0]))
          stage = auth ? 1 : 2
        }
        if (stage === 1) {
          if (buf.length < 2) return
          const ulen = buf[1]!
          if (buf.length < 3 + ulen) return
          const plen = buf[2 + ulen]!
          if (buf.length < 3 + ulen + plen) return
          const user = buf.subarray(2, 2 + ulen).toString()
          const pass = buf.subarray(3 + ulen, 3 + ulen + plen).toString()
          buf = buf.subarray(3 + ulen + plen)
          const ok = user === auth!.user && pass === auth!.pass
          client.write(Buffer.from([1, ok ? 0 : 1]))
          if (!ok) return void client.end()
          stage = 2
        }
        if (stage === 2) {
          if (buf.length < 5) return
          const len = buf[3] === 1 ? 4 : buf[3] === 3 ? 1 + buf[4]! : 16
          if (buf.length < 4 + len + 2) return
          const host = buf[3] === 1 ? [...buf.subarray(4, 8)].join('.') : buf.subarray(5, 5 + buf[4]!).toString()
          const port = buf.readUInt16BE(4 + len)
          client.off('data', onData)
          asked.push(`${host}:${port}`)
          client.write(Buffer.from([5, 0, 0, 1, 0, 0, 0, 0, 0, 0]))
          pipeTo(client, host === 'localhost' ? '127.0.0.1' : host, port, buf.subarray(4 + len + 2))
        }
      }
    })
    client.on('error', () => {})
  })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  return { server, port: (server.address() as AddressInfo).port, asked }
}

const roundTrip = async (socket: Socket, text: string): Promise<string> => {
  const reply = new Promise<string>((r) => socket.once('data', (d) => r(d.toString())))
  socket.write(text)
  const out = await reply
  socket.destroy()
  return out
}

describe('proxies do console', () => {
  let echo: { server: Server; port: number }
  beforeAll(async () => {
    echo = await echoServer()
  })
  afterAll(() => echo.server.close())

  it('HTTP CONNECT com Basic; senha errada vira proxyAuth', async () => {
    const proxy = await fakeProxy('http', { user: 'u', pass: 'p' })
    const proxyConf = { type: 'http' as const, host: '127.0.0.1', port: proxy.port, username: 'u' }
    const s = await openTunnel({ host: '127.0.0.1', port: echo.port }, proxyConf, 'p', 3000)
    expect(await roundTrip(s, 'ola')).toBe('ola')
    await expect(openTunnel({ host: '127.0.0.1', port: echo.port }, proxyConf, 'errada', 3000)).rejects.toMatchObject({ code: 'proxyAuth' })
    expect(proxy.asked[0]).toBe(`127.0.0.1:${echo.port}`)
    proxy.server.close()
  })

  it('SOCKS4a resolve o nome no proxy; SOCKS5 com usuário e senha', async () => {
    const s4 = await fakeProxy('socks4')
    const a = await openTunnel({ host: 'localhost', port: echo.port }, { type: 'socks4', host: '127.0.0.1', port: s4.port, username: 'x' }, '', 3000)
    expect(await roundTrip(a, 'quatro')).toBe('quatro')
    expect(s4.asked[0]).toBe(`localhost:${echo.port}`)
    s4.server.close()

    const s5 = await fakeProxy('socks5', { user: 'u', pass: 'p' })
    const conf = { type: 'socks5' as const, host: '127.0.0.1', port: s5.port, username: 'u' }
    const b = await openTunnel({ host: 'localhost', port: echo.port }, conf, 'p', 3000)
    expect(await roundTrip(b, 'cinco')).toBe('cinco')
    await expect(openTunnel({ host: 'localhost', port: echo.port }, conf, 'x', 3000)).rejects.toMatchObject({ code: 'proxyAuth' })
    s5.server.close()
  })

  it('proxy fora do ar: falha com "proxy" e nunca conecta direto', async () => {
    const closed = createServer()
    await new Promise<void>((r) => closed.listen(0, '127.0.0.1', r))
    const port = (closed.address() as AddressInfo).port
    await new Promise<void>((r) => closed.close(() => r()))
    let reached = false
    echo.server.once('connection', () => (reached = true))
    await expect(openTunnel({ host: '127.0.0.1', port: echo.port }, { type: 'socks5', host: '127.0.0.1', port, username: '' }, '', 2000)).rejects.toMatchObject({ code: 'proxy' })
    expect(reached).toBe(false)
  })

  it('IPv6 expandido', () => {
    expect(expandIpv6('::1')).toEqual([0, 0, 0, 0, 0, 0, 0, 1])
    expect(expandIpv6('fe80::a:b')).toEqual([0xfe80, 0, 0, 0, 0, 0, 0xa, 0xb])
    expect(() => expandIpv6('1::2::3')).toThrow(RemoteError)
  })
})

describe('Telnet', () => {
  it('aceita só ECHO, SGA, NAWS e TTYPE; responde o tipo de terminal e o tamanho', () => {
    const p = new TelnetProtocol('xterm-256color')
    p.resize(120, 40)
    const { data, reply } = p.receive(
      Buffer.from([...Buffer.from('login: '), IAC, WILL, OPT_ECHO, IAC, WILL, OPT_SGA, IAC, DO, OPT_NAWS, IAC, DO, OPT_TTYPE, IAC, DO, 99, IAC, WILL, 77, IAC, SB, OPT_TTYPE, 1, IAC, SE, IAC, IAC])
    )
    expect(data.toString('latin1')).toBe('login: \xff')
    const r = [...reply]
    const has = (seq: number[]): boolean => r.join(',').includes(seq.join(','))
    expect(has([IAC, DO, OPT_ECHO])).toBe(true)
    expect(has([IAC, DO, OPT_SGA])).toBe(true)
    expect(has([IAC, WILL, OPT_NAWS, IAC, SB, OPT_NAWS, 0, 120, 0, 40, IAC, SE])).toBe(true)
    expect(has([IAC, WILL, OPT_TTYPE])).toBe(true)
    expect(has([IAC, WONT, 99])).toBe(true)
    expect(has([IAC, DONT, 77])).toBe(true)
    expect(has([IAC, SB, OPT_TTYPE, 0, ...Buffer.from('XTERM-256COLOR'), IAC, SE])).toBe(true)
    // Repetir o pedido não gera nova resposta (sem laço de negociação).
    expect(p.receive(Buffer.from([IAC, WILL, OPT_ECHO])).reply.length).toBe(0)
    expect([...p.resize(80, 24)!]).toEqual([IAC, SB, OPT_NAWS, 0, 80, 0, 24, IAC, SE])
  })

  it('digitado: IAC duplicado e Enter como CR LF', () => {
    const p = new TelnetProtocol('vt100')
    expect([...p.encodeInput('a\r')]).toEqual([97, 13, 10])
    expect([...p.encodeInput('ÿ')]).toEqual([0xc3, 0xbf])
  })
})

describe('registros locais', () => {
  it('nome saneado (sem caminho) e retenção só de .log antigos', async () => {
    expect(safeNamePart('../../etc/passwd')).toBe('etc_passwd')
    expect(safeNamePart('')).toBe('sessao')
    expect(logFileName('Meu servidor', 'host.exemplo', new Date(2026, 10, 30, 8, 5, 9), 'sabc')).toBe('Meu_servidor-host.exemplo-20261130-080509-sabc.log')
    const dir = await mkdtemp(join(tmpdir(), 'mea-remote-logs-'))
    await writeFile(join(dir, 'velho.log'), 'x')
    await writeFile(join(dir, 'novo.log'), 'x')
    await writeFile(join(dir, 'outro.txt'), 'x')
    const old = new Date(Date.now() - 40 * 86_400_000)
    await utimes(join(dir, 'velho.log'), old, old)
    await utimes(join(dir, 'outro.txt'), old, old)
    expect(await pruneLogs(dir, 30)).toBe(1)
    expect((await readdir(dir)).sort()).toEqual(['novo.log', 'outro.txt'])
    await rm(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })
})

// ---------- Sessões reais (ssh2) ----------

class FakeOwner extends EventEmitter implements SessionOwner {
  destroyed = false
  isDestroyed(): boolean {
    return this.destroyed
  }
}

describe('sessões SSH contra o servidor de teste', () => {
  let root: string
  let logs: string
  let server: RunningSftpServer
  let profiles: RemoteProfiles
  let secrets: RemoteSecretStore
  let known: KnownHosts
  let settings: RemoteSettingsStore
  let events: RemoteEvent[]
  let prompts: SessionPrompts & { unknown: number; changed: number; trust: boolean }
  let sessions: RemoteSessions
  const owner = new FakeOwner()
  const key = generateSshKey()

  beforeAll(async () => {
    root = await mkdtemp(join(tmpdir(), 'mea-remote-ssh-'))
    logs = join(root, 'logs')
    server = await startSftpServer({ root: join(root, 'srv'), shell: true, authorizedKey: key.publicKey })
  })
  afterAll(async () => {
    await sessions?.closeAll()
    await server.close()
    await rm(root, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 })
  })
  beforeEach(() => {
    profiles = new RemoteProfiles(memory())
    secrets = new RemoteSecretStore(new SecretVault(cipher, memory()))
    known = new KnownHosts(memory())
    settings = new RemoteSettingsStore(memory())
    events = []
    prompts = {
      unknown: 0,
      changed: 0,
      trust: true,
      hostKeyUnknown: async () => {
        prompts.unknown++
        return prompts.trust
      },
      hostKeyChanged: async () => {
        prompts.changed++
      },
      logWarning: async () => true
    }
    sessions = new RemoteSessions({ profiles, secrets, knownHosts: known, settings, prompts, emit: (_o, e) => events.push(e), logsDir: () => logs, flushMs: 5, agentPath: () => null })
  })

  const output = (sessionId: string): string =>
    events
      .filter((e): e is Extract<RemoteEvent, { type: 'data' }> => e.type === 'data' && e.sessionId === sessionId)
      .map((e) => e.data)
      .join('')
  const waitFor = async (check: () => boolean, ms = 5000): Promise<void> => {
    const end = Date.now() + ms
    while (!check()) {
      if (Date.now() > end) throw new Error('tempo esgotado')
      await new Promise((r) => setTimeout(r, 20))
    }
  }

  it('sem senha pede a senha; chave desconhecida pergunta e, recusada, não conecta', async () => {
    const p = await profiles.save(sshInput({ port: server.port }))
    await expect(sessions.open(owner, { profileId: p.id, cols: 80, rows: 24 })).rejects.toMatchObject({ code: 'passwordMissing' })
    prompts.trust = false
    await expect(sessions.open(owner, { profileId: p.id, cols: 80, rows: 24, password: 'senha-de-teste' })).rejects.toMatchObject({ code: 'cancelled' })
    expect(prompts.unknown).toBe(1)
    expect(await known.list()).toEqual([])
    // Senha digitada sem conexão não fica guardada.
    expect((await secrets.info(p.id)).password).toBe(false)
  })

  it('confia, conecta, ecoa, redimensiona, registra sem a senha e reconecta sem perguntar de novo', async () => {
    const p = await profiles.save(sshInput({ port: server.port, log: 'output' }))
    const info = await sessions.open(owner, { profileId: p.id, cols: 80, rows: 24, password: 'senha-de-teste', remember: true })
    expect(info).toMatchObject({ state: 'connected', logging: true })
    expect((await known.list())[0]).toMatchObject({ hostPort: `127.0.0.1:${server.port}`, fingerprint: server.fingerprint })
    expect((await secrets.info(p.id)).password).toBe(true)
    await waitFor(() => output(info.sessionId).includes('bem-vindo'))
    sessions.write(owner, info.sessionId, 'ls\r')
    await waitFor(() => output(info.sessionId).includes('eco: ls'))
    sessions.resize(owner, info.sessionId, 132, 40)
    await waitFor(() => output(info.sessionId).includes('[janela 132x40]'))
    await sessions.close(owner, info.sessionId)
    const [logFile] = await readdir(logs)
    const text = await readFile(join(logs, logFile!), 'utf8')
    expect(text).toContain('eco: ls')
    expect(text).not.toContain('senha-de-teste')

    const again = await sessions.open(owner, { profileId: p.id, cols: 80, rows: 24 })
    expect(again.state).toBe('connected')
    expect(prompts.unknown).toBe(1)
    // "exit" encerra: a aba fica, como sessão encerrada.
    sessions.write(owner, again.sessionId, 'exit\r')
    await waitFor(() => events.some((e) => e.type === 'state' && e.session.sessionId === again.sessionId && e.session.state === 'closed'))
    expect(() => sessions.write(owner, again.sessionId, 'x')).toThrow(RemoteError)
    const back = await sessions.reconnect(owner, again.sessionId, { cols: 80, rows: 24 })
    expect(back).toMatchObject({ sessionId: again.sessionId, state: 'connected' })
    await sessions.close(owner, again.sessionId)
  })

  it('contrapressão: acima de 1 MB sem confirmação pausa; o ack retoma', async () => {
    const p = await profiles.save(sshInput({ port: server.port }))
    await secrets.set(p.id, { password: 'senha-de-teste' }, true)
    await known.trust(hostPortOf('127.0.0.1', server.port), 'ssh-rsa', server.fingerprint)
    const s = await sessions.open(owner, { profileId: p.id, cols: 80, rows: 24 })
    sessions.write(owner, s.sessionId, 'flood\r')
    await waitFor(() => sessions.pendingOf(s.sessionId).paused)
    expect(output(s.sessionId)).not.toContain('fim-do-flood')
    // O Renderer desenhou tudo o que chegou: o servidor volta a enviar.
    const step = async (): Promise<void> => sessions.ack(owner, s.sessionId, sessions.pendingOf(s.sessionId).pending)
    await waitFor(() => {
      void step()
      return output(s.sessionId).includes('fim-do-flood')
    }, 10_000)
    await sessions.close(owner, s.sessionId)
  })

  it('chave do servidor trocada bloqueia; senha errada; outra janela não usa a sessão', async () => {
    const p = await profiles.save(sshInput({ port: server.port }))
    await known.trust(hostPortOf('127.0.0.1', server.port), 'ssh-rsa', 'SHA256:outra-chave')
    await expect(sessions.open(owner, { profileId: p.id, cols: 80, rows: 24, password: 'senha-de-teste' })).rejects.toMatchObject({ code: 'hostKeyChanged' })
    expect(prompts.changed).toBe(1)
    await known.forget(hostPortOf('127.0.0.1', server.port))
    await expect(sessions.open(owner, { profileId: p.id, cols: 80, rows: 24, password: 'errada' })).rejects.toMatchObject({ code: 'auth' })
    const s = await sessions.open(owner, { profileId: p.id, cols: 80, rows: 24, password: 'senha-de-teste' })
    expect(() => sessions.write(new FakeOwner(), s.sessionId, 'x')).toThrow(RemoteError)
    // A janela recarregou: as sessões dela fecham.
    owner.emit('did-start-navigation', { isMainFrame: true, isSameDocument: false })
    await waitFor(() => sessions.list(owner).length === 0)
  })

  it('aba destacada: a sessão passa para outra janela e só a dona atual a usa', async () => {
    const p = await profiles.save(sshInput({ port: server.port }))
    await secrets.set(p.id, { password: 'senha-de-teste' }, true)
    await known.trust(hostPortOf('127.0.0.1', server.port), 'ssh-rsa', server.fingerprint)
    const s = await sessions.open(owner, { profileId: p.id, cols: 80, rows: 24 })
    const other = new FakeOwner()
    // Só a dona entrega a sessão.
    expect(sessions.transfer(other, owner, s.sessionId)).toBe(false)
    expect(sessions.transfer(owner, other, s.sessionId)).toBe(true)
    expect(sessions.list(owner)).toEqual([])
    expect(sessions.list(other).map((x) => x.sessionId)).toEqual([s.sessionId])
    expect(() => sessions.write(owner, s.sessionId, 'x')).toThrow(RemoteError)
    sessions.write(other, s.sessionId, 'ls\r')
    await waitFor(() => output(s.sessionId).includes('eco: ls'))
    // Volta para a principal; a janela destacada fechando não derruba a sessão.
    expect(sessions.transfer(other, owner, s.sessionId)).toBe(true)
    other.emit('destroyed')
    expect(sessions.list(owner)).toHaveLength(1)
    await sessions.close(owner, s.sessionId)
  })

  it('chave privada com frase secreta: pede a frase e conecta', async () => {
    const encrypted = ssh2.utils.generateKeyPairSync('ed25519', { passphrase: 'frase', cipher: 'aes256-cbc', rounds: 16 }).private
    const p = await profiles.save(sshInput({ port: server.port, authentication: 'private-key' }))
    await expect(sessions.open(owner, { profileId: p.id, cols: 80, rows: 24 })).rejects.toMatchObject({ code: 'keyMissing' })
    await secrets.set(p.id, { privateKey: encrypted }, true)
    await expect(sessions.open(owner, { profileId: p.id, cols: 80, rows: 24 })).rejects.toMatchObject({ code: 'passphraseMissing' })
    await expect(sessions.open(owner, { profileId: p.id, cols: 80, rows: 24, passphrase: 'errada' })).rejects.toMatchObject({ code: 'keyInvalid' })
    // A chave certa (do servidor de teste) conecta.
    await secrets.set(p.id, { privateKey: key.privateKey }, true)
    const s = await sessions.open(owner, { profileId: p.id, cols: 80, rows: 24 })
    expect(s.state).toBe('connected')
    await sessions.close(owner, s.sessionId)
  })

  it('Telnet desligado por padrão; ligado, conversa com um servidor Telnet local', async () => {
    const telnetServer = createServer((c) => {
      c.write(Buffer.from([IAC, DO, OPT_NAWS, IAC, WILL, OPT_ECHO, ...Buffer.from('login: ')]))
      c.on('data', (d: Buffer) => {
        if (d.includes(Buffer.from('root'))) c.write('Bem-vindo, root\r\n')
      })
      c.on('error', () => {})
    })
    await new Promise<void>((r) => telnetServer.listen(0, '127.0.0.1', r))
    const port = (telnetServer.address() as AddressInfo).port
    const p = await profiles.save(sshInput({ protocol: 'telnet', port, username: '' }))
    await expect(sessions.open(owner, { profileId: p.id, cols: 80, rows: 24 })).rejects.toMatchObject({ code: 'telnetDisabled' })
    await settings.set({ ...(await settings.get()), telnetEnabled: true } as RemoteSettings)
    const s = await sessions.open(owner, { profileId: p.id, cols: 80, rows: 24 })
    await waitFor(() => output(s.sessionId).includes('login: '))
    sessions.write(owner, s.sessionId, 'root\r')
    await waitFor(() => output(s.sessionId).includes('Bem-vindo, root'))
    expect(output(s.sessionId)).not.toMatch(/\xff/)
    await sessions.close(owner, s.sessionId)
    telnetServer.close()
  })
})
