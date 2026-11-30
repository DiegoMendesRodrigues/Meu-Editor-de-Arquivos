// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Conexão TCP do console remoto: direta ou por um proxy HTTP (CONNECT, com Basic opcional), SOCKS4/4a ou SOCKS5
 * (sem autenticação ou usuário/senha; o nome do servidor é resolvido pelo proxy). Se o proxy falhar, a conexão
 * falha: nunca cai para uma conexão direta. Implementado com `node:net`, sem dependências.
 */
import { isIP, Socket, connect as netConnect } from 'node:net'
import type { RemoteErrorCode, RemoteProxy } from '@shared/remote'

export class RemoteError extends Error {
  constructor(
    readonly code: RemoteErrorCode,
    readonly detail?: string
  ) {
    super(code)
  }
}

/** Erro de rede do Node → código do console. */
export function networkError(err: unknown): RemoteError {
  if (err instanceof RemoteError) return err
  const code = (err as NodeJS.ErrnoException)?.code
  if (code === 'ENOTFOUND' || code === 'EAI_AGAIN') return new RemoteError('dns')
  if (code === 'ECONNREFUSED') return new RemoteError('refused')
  if (code === 'ETIMEDOUT') return new RemoteError('timeout')
  if (code === 'EHOSTUNREACH' || code === 'ENETUNREACH') return new RemoteError('unreachable')
  if (code === 'ECONNRESET' || code === 'EPIPE') return new RemoteError('closed')
  return new RemoteError('failed')
}

export interface TcpTarget {
  host: string
  port: number
}

/** Abre um socket TCP simples com tempo limite. */
function openSocket(target: TcpTarget, timeoutMs: number, signal?: AbortSignal): Promise<Socket> {
  return new Promise((resolve, reject) => {
    const socket = netConnect({ host: target.host, port: target.port })
    const timer = setTimeout(() => fail(new RemoteError('timeout')), timeoutMs)
    const onAbort = (): void => fail(new RemoteError('cancelled'))
    signal?.addEventListener('abort', onAbort, { once: true })
    function cleanup(): void {
      clearTimeout(timer)
      signal?.removeEventListener('abort', onAbort)
      socket.off('error', fail)
      socket.off('connect', ok)
    }
    function fail(err: unknown): void {
      cleanup()
      socket.destroy()
      reject(networkError(err))
    }
    function ok(): void {
      cleanup()
      resolve(socket)
    }
    socket.once('error', fail)
    socket.once('connect', ok)
  })
}

/** Lê do socket até `done` devolver o tamanho consumido (ou -1 para continuar). O que sobrar volta para o socket. */
function readUntil(socket: Socket, timeoutMs: number, done: (buf: Buffer) => number, limit = 16 * 1024): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    let buf = Buffer.alloc(0)
    const timer = setTimeout(() => finish(new RemoteError('timeout', 'proxy')), timeoutMs)
    function finish(err?: unknown, value?: Buffer): void {
      clearTimeout(timer)
      socket.off('data', onData)
      socket.off('error', onError)
      socket.off('close', onClose)
      if (err) reject(err instanceof RemoteError ? err : new RemoteError('proxy'))
      else resolve(value!)
    }
    function onData(chunk: Buffer): void {
      buf = Buffer.concat([buf, chunk])
      if (buf.length > limit) return finish(new RemoteError('proxy', 'resposta grande demais'))
      const used = done(buf)
      if (used < 0) return
      const rest = buf.subarray(used)
      finish(undefined, buf.subarray(0, used))
      if (rest.length) socket.unshift(rest)
    }
    const onError = (err: unknown): void => finish(err)
    const onClose = (): void => finish(new RemoteError('proxy', 'conexão fechada pelo proxy'))
    socket.on('data', onData)
    socket.once('error', onError)
    socket.once('close', onClose)
  })
}

const hostForUrl = (host: string): string => (host.includes(':') ? `[${host}]` : host)

async function httpConnect(socket: Socket, target: TcpTarget, timeoutMs: number, username: string, password: string): Promise<void> {
  const authority = `${hostForUrl(target.host)}:${target.port}`
  const lines = [`CONNECT ${authority} HTTP/1.1`, `Host: ${authority}`]
  if (username || password) lines.push(`Proxy-Authorization: Basic ${Buffer.from(`${username}:${password}`, 'utf8').toString('base64')}`)
  socket.write(`${lines.join('\r\n')}\r\n\r\n`)
  const head = await readUntil(socket, timeoutMs, (b) => {
    const i = b.indexOf('\r\n\r\n')
    return i < 0 ? -1 : i + 4
  })
  const status = /^HTTP\/1\.[01] (\d{3})/.exec(head.toString('latin1'))?.[1]
  if (status === '407') throw new RemoteError('proxyAuth')
  if (status !== '200') throw new RemoteError('proxy', status ? `HTTP ${status}` : 'resposta inválida')
}

async function socks4(socket: Socket, target: TcpTarget, timeoutMs: number, username: string): Promise<void> {
  const port = Buffer.alloc(2)
  port.writeUInt16BE(target.port)
  const user = Buffer.from(username, 'utf8')
  let ip: Buffer
  let domain = Buffer.alloc(0)
  if (isIP(target.host) === 4) ip = Buffer.from(target.host.split('.').map(Number))
  else if (isIP(target.host) === 6) throw new RemoteError('proxy', 'SOCKS4 não aceita IPv6')
  else {
    // SOCKS4a: IP 0.0.0.x e o nome depois do usuário; o proxy resolve o nome.
    ip = Buffer.from([0, 0, 0, 1])
    domain = Buffer.concat([Buffer.from(target.host, 'utf8'), Buffer.from([0])])
  }
  socket.write(Buffer.concat([Buffer.from([4, 1]), port, ip, user, Buffer.from([0]), domain]))
  const reply = await readUntil(socket, timeoutMs, (b) => (b.length >= 8 ? 8 : -1))
  if (reply[1] !== 0x5a) throw new RemoteError(reply[1] === 0x5c || reply[1] === 0x5d ? 'proxyAuth' : 'proxy', `SOCKS4 ${reply[1]}`)
}

async function socks5(socket: Socket, target: TcpTarget, timeoutMs: number, username: string, password: string): Promise<void> {
  const withAuth = !!(username || password)
  socket.write(Buffer.from(withAuth ? [5, 2, 0, 2] : [5, 1, 0]))
  const method = await readUntil(socket, timeoutMs, (b) => (b.length >= 2 ? 2 : -1))
  if (method[0] !== 5) throw new RemoteError('proxy', 'não é SOCKS5')
  if (method[1] === 2) {
    if (!withAuth) throw new RemoteError('proxyAuth')
    const u = Buffer.from(username, 'utf8')
    const p = Buffer.from(password, 'utf8')
    if (u.length > 255 || p.length > 255) throw new RemoteError('invalidInput')
    socket.write(Buffer.concat([Buffer.from([1, u.length]), u, Buffer.from([p.length]), p]))
    const auth = await readUntil(socket, timeoutMs, (b) => (b.length >= 2 ? 2 : -1))
    if (auth[1] !== 0) throw new RemoteError('proxyAuth')
  } else if (method[1] !== 0) {
    throw new RemoteError(method[1] === 0xff ? 'proxyAuth' : 'proxy', `SOCKS5 método ${method[1]}`)
  }
  let address: Buffer
  const kind = isIP(target.host)
  if (kind === 4) address = Buffer.concat([Buffer.from([1]), Buffer.from(target.host.split('.').map(Number))])
  else if (kind === 6) {
    const groups = expandIpv6(target.host)
    const b = Buffer.alloc(16)
    groups.forEach((g, i) => b.writeUInt16BE(g, i * 2))
    address = Buffer.concat([Buffer.from([4]), b])
  } else {
    const name = Buffer.from(target.host, 'utf8')
    if (name.length > 255) throw new RemoteError('invalidInput')
    address = Buffer.concat([Buffer.from([3, name.length]), name])
  }
  const port = Buffer.alloc(2)
  port.writeUInt16BE(target.port)
  socket.write(Buffer.concat([Buffer.from([5, 1, 0]), address, port]))
  const reply = await readUntil(socket, timeoutMs, (b) => {
    if (b.length < 5) return -1
    const len = b[3] === 1 ? 4 : b[3] === 4 ? 16 : b[3] === 3 ? 1 + b[4]! : 0
    const total = 4 + len + 2
    return b.length >= total ? total : -1
  })
  if (reply[0] !== 5 || reply[1] !== 0) throw new RemoteError(reply[1] === 2 ? 'proxyAuth' : 'proxy', `SOCKS5 ${reply[1]}`)
}

/** Expande um IPv6 em 8 grupos de 16 bits. */
export function expandIpv6(host: string): number[] {
  if (host.split('::').length > 2) throw new RemoteError('invalidInput')
  const [head, tail] = host.split('::') as [string, string | undefined]
  const part = (s: string | undefined): number[] => (s ? s.split(':').filter(Boolean).map((g) => parseInt(g, 16)) : [])
  const a = part(head)
  const b = part(tail)
  const zeros = tail === undefined ? [] : new Array(8 - a.length - b.length).fill(0)
  const out = [...a, ...zeros, ...b]
  if (out.length !== 8 || out.some((n) => !Number.isFinite(n) || n < 0 || n > 0xffff)) throw new RemoteError('invalidInput')
  return out
}

/**
 * Conecta ao destino (direto ou pelo proxy). Erros de conexão ao próprio proxy viram `proxy`, para não serem
 * confundidos com o servidor de destino.
 */
export async function openTunnel(target: TcpTarget, proxy: RemoteProxy, proxyPassword: string, timeoutMs: number, signal?: AbortSignal): Promise<Socket> {
  if (proxy.type === 'none') return openSocket(target, timeoutMs, signal)
  let socket: Socket
  try {
    socket = await openSocket({ host: proxy.host, port: proxy.port }, timeoutMs, signal)
  } catch (err) {
    const e = networkError(err)
    throw e.code === 'cancelled' ? e : new RemoteError('proxy', e.code)
  }
  try {
    if (proxy.type === 'http') await httpConnect(socket, target, timeoutMs, proxy.username, proxyPassword)
    else if (proxy.type === 'socks4') await socks4(socket, target, timeoutMs, proxy.username)
    else await socks5(socket, target, timeoutMs, proxy.username, proxyPassword)
  } catch (err) {
    socket.destroy()
    throw err instanceof RemoteError ? err : new RemoteError('proxy')
  }
  return socket
}
