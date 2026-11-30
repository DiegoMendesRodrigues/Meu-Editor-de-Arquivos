// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Servidor SFTP mínimo (ssh2), só para os testes. Escuta apenas em 127.0.0.1, guarda os arquivos numa pasta
 * real, aceita senha ou chave pública e gera a chave do servidor na hora (ou usa a informada, para simular
 * a troca de chave). Com `shell`, também oferece um shell de eco (console SSH): devolve o que recebe, avisa o
 * tamanho da janela, `flood` envia muitos dados (contrapressão) e `exit` encerra. Sem exec.
 */
import { createHash, generateKeyPairSync } from 'node:crypto'
import { mkdir, open, readdir, rename, rm, rmdir, stat, type FileHandle } from 'node:fs/promises'
import type { Stats } from 'node:fs'
import type { AddressInfo } from 'node:net'
import { posix, resolve, sep } from 'node:path'
import ssh2 from 'ssh2'

const { Server, utils } = ssh2
const { OPEN_MODE, STATUS_CODE } = utils.sftp

export interface SftpServerOptions {
  root: string
  user?: string
  password?: string
  /** Chave pública OpenSSH ("ssh-rsa AAAA...") aceita para o usuário. */
  authorizedKey?: string
  /** Chave do servidor (PEM); sem ela, uma nova é gerada. */
  hostKey?: string
  /** Oferece um shell de eco (testes do console SSH). */
  shell?: boolean
  /** Primeira linha do shell (padrão: "bem-vindo ao servidor de teste"). */
  shellBanner?: string
  /** Não escreve "[janela CxR]" ao redimensionar (capturas do manual). */
  quietResize?: boolean
}

export interface RunningSftpServer {
  port: number
  hostKey: string
  /** Impressão digital no formato do OpenSSH ("SHA256:..."). */
  fingerprint: string
  close(): Promise<void>
}

/** Par de chaves RSA no formato aceito pelo ssh2 (PKCS#1 PEM) e a pública em OpenSSH. */
export function generateSshKey(): { privateKey: string; publicKey: string } {
  const { privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048, privateKeyEncoding: { type: 'pkcs1', format: 'pem' }, publicKeyEncoding: { type: 'spki', format: 'pem' } })
  const parsed = utils.parseKey(privateKey)
  if (parsed instanceof Error) throw parsed
  return { privateKey, publicKey: `ssh-rsa ${parsed.getPublicSSH().toString('base64')} teste` }
}

const fingerprintOf = (key: string): string => {
  const parsed = utils.parseKey(key)
  if (parsed instanceof Error) throw parsed
  return `SHA256:${createHash('sha256').update(parsed.getPublicSSH()).digest('base64').replace(/=+$/, '')}`
}

const attrsOf = (s: Stats) => ({ mode: s.mode, uid: 0, gid: 0, size: s.size, atime: Math.floor(s.atimeMs / 1000), mtime: Math.floor(s.mtimeMs / 1000) })

export async function startSftpServer(options: SftpServerOptions): Promise<RunningSftpServer> {
  const root = resolve(options.root)
  await mkdir(root, { recursive: true })
  const user = options.user ?? 'tester'
  const password = options.password ?? 'senha-de-teste'
  const hostKey = options.hostKey ?? generateSshKey().privateKey
  const allowedKey = options.authorizedKey ? utils.parseKey(options.authorizedKey) : null
  const clients = new Set<{ end(): void }>()

  const real = (v: string): string => {
    const out = resolve(root, `.${posix.normalize(`/${v}`)}`)
    if (out !== root && !out.startsWith(root + sep)) throw new Error('fora da raiz')
    return out
  }

  const server = new Server({ hostKeys: [hostKey] }, (client) => {
    clients.add(client)
    client.on('close', () => clients.delete(client))
    client.on('error', () => {})
    client.on('authentication', (ctx) => {
      if (ctx.username !== user) return ctx.reject()
      if (ctx.method === 'password' && ctx.password === password) return ctx.accept()
      if (ctx.method === 'publickey' && allowedKey && !(allowedKey instanceof Error)) {
        const same = ctx.key.algo === allowedKey.type && ctx.key.data.equals(allowedKey.getPublicSSH())
        if (!same) return ctx.reject()
        if (!ctx.signature) return ctx.accept()
        return allowedKey.verify(ctx.blob!, ctx.signature, ctx.hashAlgo) === true ? ctx.accept() : ctx.reject()
      }
      ctx.reject(['password', 'publickey'])
    })
    client.on('ready', () => {
      client.on('session', (acceptSession) => {
        const session = acceptSession()
        if (options.shell) {
          session.on('pty', (accept) => accept?.())
          let shellStream: { write(d: string | Buffer): boolean } | null = null
          session.on('window-change', (accept, _reject, info) => {
            accept?.()
            if (!options.quietResize) shellStream?.write(`\r\n[janela ${info.cols}x${info.rows}]\r\n`)
          })
          session.on('shell', (accept) => {
            const stream = accept()
            shellStream = stream
            stream.write(`${options.shellBanner ?? 'bem-vindo ao servidor de teste'}\r\n$ `)
            let line = ''
            stream.on('data', (data: Buffer) => {
              const text = data.toString('utf8')
              stream.write(text.replace(/\r/g, '\r\n'))
              line += text
              if (!/[\r\n]/.test(line)) return
              const cmd = line.trim()
              line = ''
              if (cmd === 'exit') {
                stream.exit(0)
                stream.end()
                return
              }
              if (cmd === 'flood') {
                const block = `${'x'.repeat(1023)}\n`
                for (let i = 0; i < 3 * 1024; i++) stream.write(block)
                stream.write('fim-do-flood\r\n')
              } else if (cmd) stream.write(`eco: ${cmd}\r\n`)
              stream.write('$ ')
            })
          })
        }
        session.on('sftp', (acceptSftp) => {
          const sftp = acceptSftp()
          const handles = new Map<number, { file?: FileHandle; dir?: { path: string; done: boolean } }>()
          let next = 0
          const newHandle = (value: { file?: FileHandle; dir?: { path: string; done: boolean } }): Buffer => {
            const id = next++
            handles.set(id, value)
            const buf = Buffer.alloc(4)
            buf.writeUInt32BE(id)
            return buf
          }
          const get = (h: Buffer) => handles.get(h.readUInt32BE(0))
          const fail = (reqid: number, err: unknown): void => {
            const code = (err as NodeJS.ErrnoException)?.code
            sftp.status(reqid, code === 'ENOENT' ? STATUS_CODE.NO_SUCH_FILE : code === 'EACCES' || code === 'EPERM' ? STATUS_CODE.PERMISSION_DENIED : STATUS_CODE.FAILURE)
          }
          const safe = (reqid: number, fn: () => Promise<void>): void => void fn().catch((err) => fail(reqid, err))

          sftp.on('REALPATH', (reqid, path) => {
            const v = posix.normalize(path.startsWith('/') ? path : `/${path}`)
            sftp.name(reqid, [{ filename: v === '/.' ? '/' : v.replace(/\/\.$/, '') || '/', longname: v, attrs: {} as never }])
          })
          const doStat = (reqid: number, path: string): void => safe(reqid, async () => sftp.attrs(reqid, attrsOf(await stat(real(path)))))
          sftp.on('STAT', doStat)
          sftp.on('LSTAT', doStat)
          sftp.on('FSTAT', (reqid, handle) => safe(reqid, async () => sftp.attrs(reqid, attrsOf(await get(handle)!.file!.stat()))))
          sftp.on('SETSTAT', (reqid) => sftp.status(reqid, STATUS_CODE.OK))
          sftp.on('FSETSTAT', (reqid) => sftp.status(reqid, STATUS_CODE.OK))
          sftp.on('OPEN', (reqid, filename, flags) =>
            safe(reqid, async () => {
              let mode = 'r'
              if (flags & OPEN_MODE.WRITE) mode = flags & OPEN_MODE.APPEND ? 'a' : flags & OPEN_MODE.EXCL ? 'wx' : flags & OPEN_MODE.TRUNC || flags & OPEN_MODE.CREAT ? 'w' : 'r+'
              const file = await open(real(filename), mode)
              sftp.handle(reqid, newHandle({ file }))
            })
          )
          sftp.on('READ', (reqid, handle, offset, length) =>
            safe(reqid, async () => {
              const buf = Buffer.alloc(length)
              const { bytesRead } = await get(handle)!.file!.read(buf, 0, length, offset)
              if (bytesRead === 0) sftp.status(reqid, STATUS_CODE.EOF)
              else sftp.data(reqid, buf.subarray(0, bytesRead))
            })
          )
          sftp.on('WRITE', (reqid, handle, offset, data) =>
            safe(reqid, async () => {
              await get(handle)!.file!.write(data, 0, data.length, offset)
              sftp.status(reqid, STATUS_CODE.OK)
            })
          )
          sftp.on('OPENDIR', (reqid, path) =>
            safe(reqid, async () => {
              if (!(await stat(real(path))).isDirectory()) throw Object.assign(new Error('x'), { code: 'ENOENT' })
              sftp.handle(reqid, newHandle({ dir: { path, done: false } }))
            })
          )
          sftp.on('READDIR', (reqid, handle) =>
            safe(reqid, async () => {
              const dir = get(handle)?.dir
              if (!dir || dir.done) return void sftp.status(reqid, STATUS_CODE.EOF)
              dir.done = true
              const names = await readdir(real(dir.path))
              const list = []
              for (const filename of names) {
                const s = await stat(real(posix.join(dir.path, filename))).catch(() => null)
                if (s) list.push({ filename, longname: `${s.isDirectory() ? 'd' : '-'}rw-r--r-- 1 u g ${s.size} Jan 1 00:00 ${filename}`, attrs: attrsOf(s) })
              }
              if (!list.length) return void sftp.status(reqid, STATUS_CODE.EOF)
              sftp.name(reqid, list)
            })
          )
          sftp.on('CLOSE', (reqid, handle) =>
            safe(reqid, async () => {
              const entry = get(handle)
              handles.delete(handle.readUInt32BE(0))
              await entry?.file?.close()
              sftp.status(reqid, STATUS_CODE.OK)
            })
          )
          sftp.on('REMOVE', (reqid, path) => safe(reqid, async () => (await rm(real(path)), sftp.status(reqid, STATUS_CODE.OK))))
          sftp.on('RMDIR', (reqid, path) => safe(reqid, async () => (await rmdir(real(path)), sftp.status(reqid, STATUS_CODE.OK))))
          sftp.on('MKDIR', (reqid, path) => safe(reqid, async () => (await mkdir(real(path)), sftp.status(reqid, STATUS_CODE.OK))))
          sftp.on('RENAME', (reqid, from, to) =>
            safe(reqid, async () => {
              if (await stat(real(to)).catch(() => null)) throw new Error('existe')
              await rename(real(from), real(to))
              sftp.status(reqid, STATUS_CODE.OK)
            })
          )
        })
      })
    })
  })

  await new Promise<void>((r) => server.listen(0, '127.0.0.1', r))
  return {
    port: (server.address() as AddressInfo).port,
    hostKey,
    fingerprint: fingerprintOf(hostKey),
    close: () =>
      new Promise<void>((r) => {
        for (const c of clients) c.end()
        server.close(() => r())
      })
  }
}
