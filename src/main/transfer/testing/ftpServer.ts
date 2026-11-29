// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Servidor FTP/FTPS mínimo, só para os testes (Vitest e Playwright). Escuta apenas em 127.0.0.1, guarda os
 * arquivos numa pasta real e entende os comandos usados pelo basic-ftp: USER/PASS, PWD/CWD, TYPE, OPTS,
 * FEAT, EPSV/PASV, MLSD, SIZE, MDTM, STOR, RETR, DELE, MKD, RMD, RNFR/RNTO, AUTH TLS, PBSZ, PROT e QUIT.
 *
 * Os certificados em `certs/` são só de teste (a chave da CA foi descartada depois de assinar):
 * `server.*` é assinado pela CA de teste (`ca.crt`); `selfsigned.*` é autoassinado (certificado inválido).
 */
import { createReadStream, createWriteStream, readFileSync } from 'node:fs'
import { mkdir, readdir, rename, rm, rmdir, stat } from 'node:fs/promises'
import { createServer as createNetServer, type AddressInfo, type Server, type Socket } from 'node:net'
import { createSecureContext, createServer as createTlsServer, TLSSocket, type SecureContext } from 'node:tls'
import { dirname, join, posix, resolve, sep } from 'node:path'

// __dirname existe tanto no Vitest quanto no Playwright (que carrega este arquivo como CommonJS).
const here = __dirname
export const TEST_CA = join(here, 'certs', 'ca.crt')

export interface FtpServerOptions {
  root: string
  user?: string
  password?: string
  /** 'none' = FTP; 'explicit' = AUTH TLS; 'implicit' = TLS desde o início. */
  tls?: 'none' | 'explicit' | 'implicit'
  /** Usa o certificado autoassinado (para testar o certificado inválido). */
  selfSigned?: boolean
}

export interface RunningFtpServer {
  port: number
  close(): Promise<void>
}

const two = (n: number): string => String(n).padStart(2, '0')
const ftpTime = (d: Date): string => `${d.getUTCFullYear()}${two(d.getUTCMonth() + 1)}${two(d.getUTCDate())}${two(d.getUTCHours())}${two(d.getUTCMinutes())}${two(d.getUTCSeconds())}`

export async function startFtpServer(options: FtpServerOptions): Promise<RunningFtpServer> {
  const root = resolve(options.root)
  await mkdir(root, { recursive: true })
  const user = options.user ?? 'tester'
  const password = options.password ?? 'senha-de-teste'
  const mode = options.tls ?? 'none'
  const certName = options.selfSigned ? 'selfsigned' : 'server'
  const keyPair = mode === 'none' ? null : { key: readFileSync(join(here, 'certs', `${certName}.key`)), cert: readFileSync(join(here, 'certs', `${certName}.crt`)) }
  const context: SecureContext | null = keyPair ? createSecureContext(keyPair) : null
  const sockets = new Set<Socket>()

  const handle = (initial: Socket): void => {
    let socket: Socket = initial
    let cwd = '/'
    let loggedIn = false
    let pendingUser: string | null = null
    let protect = mode === 'implicit'
    let renameFrom: string | null = null
    let passive: { server: Server; connection: Promise<Socket> } | null = null
    let buffer = ''
    let queue = Promise.resolve()

    const reply = (text: string): void => {
      if (!socket.destroyed) socket.write(`${text}\r\n`)
    }
    const virtual = (arg: string): string => posix.normalize(arg.startsWith('/') ? arg : posix.join(cwd, arg || '.'))
    const real = (v: string): string => {
      const out = resolve(root, `.${v}`)
      if (out !== root && !out.startsWith(root + sep)) throw new Error('fora da raiz')
      return out
    }

    const openPassive = async (): Promise<number> => {
      passive?.server.close()
      let resolveConn!: (s: Socket) => void
      const connection = new Promise<Socket>((r) => (resolveConn = r))
      const server = protect && context ? createTlsServer(keyPair!, (s) => resolveConn(s)) : createNetServer((s) => resolveConn(s))
      await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
      passive = { server, connection }
      return (server.address() as AddressInfo).port
    }
    const dataSocket = async (): Promise<Socket> => {
      if (!passive) throw new Error('sem EPSV')
      const p = passive
      passive = null
      const s = await p.connection
      p.server.close()
      sockets.add(s)
      return s
    }

    const commands: Record<string, (arg: string) => Promise<void> | void> = {
      AUTH: (arg) => {
        if (mode !== 'explicit' || !/^TLS|^SSL/i.test(arg)) return reply('504 Sem suporte')
        reply('234 AUTH TLS ok')
        socket.removeAllListeners('data')
        const secure = new TLSSocket(socket, { isServer: true, secureContext: context! })
        sockets.add(secure)
        socket = secure
        secure.on('data', onData)
        secure.on('error', () => secure.destroy())
      },
      PBSZ: () => reply('200 PBSZ=0'),
      PROT: (arg) => {
        protect = arg.toUpperCase() === 'P'
        reply('200 PROT ok')
      },
      USER: (arg) => {
        if (mode === 'explicit' && !(socket instanceof TLSSocket)) return reply('530 Use AUTH TLS')
        pendingUser = arg
        reply('331 Senha?')
      },
      PASS: (arg) => {
        if (pendingUser === user && arg === password) {
          loggedIn = true
          reply('230 Bem-vindo')
        } else reply('530 Login incorrect.')
      },
      FEAT: () => {
        const lines = ['211-Features:', ' MLST type*;size*;modify*;', ' SIZE', ' MDTM', ' EPSV', ' UTF8']
        if (mode === 'explicit') lines.push(' AUTH TLS', ' PBSZ', ' PROT')
        lines.push('211 End')
        reply(lines.join('\r\n'))
      },
      OPTS: () => reply('200 OK'),
      TYPE: () => reply('200 Tipo binário'),
      STRU: () => reply('200 OK'),
      NOOP: () => reply('200 OK'),
      PWD: () => reply(`257 "${cwd}"`),
      CWD: async (arg) => {
        const v = virtual(arg)
        if ((await stat(real(v)).catch(() => null))?.isDirectory()) {
          cwd = v
          reply('250 OK')
        } else reply('550 No such directory')
      },
      EPSV: async () => reply(`229 Entering Extended Passive Mode (|||${await openPassive()}|)`),
      PASV: async () => {
        const port = await openPassive()
        reply(`227 Entering Passive Mode (127,0,0,1,${port >> 8},${port & 255})`)
      },
      MLSD: async (arg) => {
        const dir = real(virtual(arg))
        const entries = await readdir(dir, { withFileTypes: true }).catch(() => null)
        if (!entries) return reply('550 No such file or directory')
        const lines: string[] = []
        for (const e of entries) {
          if (e.name.endsWith('.part')) continue
          const info = await stat(join(dir, e.name)).catch(() => null)
          if (!info) continue
          lines.push(`type=${info.isDirectory() ? 'dir' : 'file'};${info.isFile() ? `size=${info.size};` : ''}modify=${ftpTime(info.mtime)}; ${e.name}`)
        }
        const data = await dataSocket()
        reply('150 Listagem')
        data.end(lines.map((l) => `${l}\r\n`).join(''), () => reply('226 Fim da listagem'))
      },
      SIZE: async (arg) => {
        const info = await stat(real(virtual(arg))).catch(() => null)
        if (info?.isFile()) reply(`213 ${info.size}`)
        else reply('550 No such file or directory')
      },
      MDTM: async (arg) => {
        const info = await stat(real(virtual(arg))).catch(() => null)
        if (info?.isFile()) reply(`213 ${ftpTime(info.mtime)}`)
        else reply('550 No such file or directory')
      },
      STOR: async (arg) => {
        const target = real(virtual(arg))
        if (!(await stat(dirname(target)).catch(() => null))?.isDirectory()) return reply('553 No such directory')
        const data = await dataSocket()
        reply('150 Enviando')
        const out = createWriteStream(target)
        data.pipe(out)
        await new Promise<void>((r) => out.on('close', () => r()))
        reply('226 Recebido')
      },
      RETR: async (arg) => {
        const source = real(virtual(arg))
        if (!(await stat(source).catch(() => null))?.isFile()) return reply('550 No such file or directory')
        const data = await dataSocket()
        reply('150 Baixando')
        createReadStream(source).pipe(data)
        await new Promise<void>((r) => data.on('finish', () => r()))
        reply('226 Enviado')
      },
      DELE: async (arg) => {
        const target = real(virtual(arg))
        if (!(await stat(target).catch(() => null))?.isFile()) return reply('550 No such file or directory')
        await rm(target)
        reply('250 Excluído')
      },
      MKD: async (arg) => {
        const v = virtual(arg)
        if (await stat(real(v)).catch(() => null)) return reply('550 File exists')
        await mkdir(real(v))
        reply(`257 "${v}" criada`)
      },
      RMD: async (arg) => {
        await rmdir(real(virtual(arg)))
          .then(() => reply('250 Pasta removida'))
          .catch(() => reply('550 No such file or directory'))
      },
      RNFR: async (arg) => {
        const v = virtual(arg)
        if (!(await stat(real(v)).catch(() => null))) return reply('550 No such file or directory')
        renameFrom = v
        reply('350 Pronto')
      },
      RNTO: async (arg) => {
        if (!renameFrom) return reply('503 RNFR antes')
        await rename(real(renameFrom), real(virtual(arg)))
        renameFrom = null
        reply('250 Renomeado')
      },
      QUIT: () => {
        reply('221 Tchau')
        socket.end()
      }
    }

    const run = async (line: string): Promise<void> => {
      const space = line.indexOf(' ')
      const name = (space < 0 ? line : line.slice(0, space)).toUpperCase()
      const arg = space < 0 ? '' : line.slice(space + 1)
      const fn = commands[name]
      if (!fn) return reply('502 Comando não implementado')
      if (!loggedIn && !['AUTH', 'PBSZ', 'PROT', 'USER', 'PASS', 'FEAT', 'OPTS', 'QUIT', 'NOOP'].includes(name)) return reply('530 Faça login')
      try {
        await fn(arg)
      } catch {
        reply('550 Falha')
      }
    }

    function onData(chunk: Buffer): void {
      buffer += chunk.toString('utf8')
      let at: number
      while ((at = buffer.indexOf('\r\n')) >= 0) {
        const line = buffer.slice(0, at)
        buffer = buffer.slice(at + 2)
        // AUTH troca o socket: precisa ser tratado antes da próxima linha.
        queue = queue.then(() => run(line))
      }
    }

    socket.on('data', onData)
    socket.on('error', () => socket.destroy())
    socket.on('close', () => passive?.server.close())
    reply('220 Servidor de teste do Meu Editor de Arquivos')
  }

  const server: Server =
    mode === 'implicit'
      ? createTlsServer(keyPair!, (s) => {
          sockets.add(s)
          handle(s)
        })
      : createNetServer((s) => {
          sockets.add(s)
          handle(s)
        })
  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  return {
    port: (server.address() as AddressInfo).port,
    close: () =>
      new Promise<void>((r) => {
        for (const s of sockets) s.destroy()
        server.close(() => r())
      })
  }
}
