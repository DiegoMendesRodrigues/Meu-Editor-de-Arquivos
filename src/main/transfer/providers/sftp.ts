// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * SFTP com o ssh2-sftp-client (sobre o ssh2). Autenticação por senha ou chave privada (com frase secreta).
 *
 * A chave do servidor é sempre conferida: sem impressão digital confiada, a conexão é recusada com
 * `sshHostKeyUnknown` (o detalhe leva a impressão digital apresentada, para o usuário decidir); com uma
 * impressão digital diferente da confiada, `sshHostKeyChanged`. Nada é aceito automaticamente.
 */
import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { stat as localStat } from 'node:fs/promises'
import { Transform } from 'node:stream'
import SftpClient from 'ssh2-sftp-client'
import type { TransferRemoteEntry } from '@shared/transfer'
import { classifyError, TransferError } from '../errors'
import { isSafeEntryName, joinRemote, normalizeRemotePath } from '../paths'
import type { TransferConnectOptions, TransferOperationOptions, TransferProvider } from '../provider'

/** Impressão digital no formato do OpenSSH ("SHA256:" + base64 sem "="). */
export const sshFingerprint = (key: Buffer): string => `SHA256:${createHash('sha256').update(key).digest('base64').replace(/=+$/, '')}`

const S_IFMT = 0o170000
const S_IFDIR = 0o040000
const S_IFLNK = 0o120000
const S_IFREG = 0o100000

const modeType = (mode: number): TransferRemoteEntry['type'] => {
  const t = mode & S_IFMT
  return t === S_IFDIR ? 'directory' : t === S_IFLNK ? 'symlink' : t === S_IFREG ? 'file' : 'unknown'
}

const rwx = (mode: number): string => {
  let out = ''
  for (const shift of [6, 3, 0]) {
    const n = (mode >> shift) & 7
    out += `${n & 4 ? 'r' : '-'}${n & 2 ? 'w' : '-'}${n & 1 ? 'x' : '-'}`
  }
  return out
}

/** Conta os bytes que passam (progresso) e para quando o sinal é cancelado. */
function counter(signal: AbortSignal, onBytes: (n: number) => void): Transform {
  let total = 0
  return new Transform({
    transform(chunk: Buffer, _enc, done) {
      if (signal.aborted) return done(new TransferError('cancelled'))
      total += chunk.length
      onBytes(total)
      done(null, chunk)
    }
  })
}

export class SftpProvider implements TransferProvider {
  readonly protocol = 'sftp' as const
  private client: SftpClient | null = null
  private open = false

  get connected(): boolean {
    return !!this.client && this.open
  }

  private get c(): SftpClient {
    if (!this.client || !this.open) throw new TransferError('notConnected')
    return this.client
  }

  private fail(err: unknown, signal?: AbortSignal): TransferError {
    if (signal?.aborted) return new TransferError('cancelled')
    return classifyError(err, 'sftp')
  }

  async connect(options: TransferConnectOptions): Promise<void> {
    await this.close()
    const client = new SftpClient('meu-editor')
    this.client = client
    let presented: string | undefined
    const trusted = options.trust.sshHostKeyFingerprint
    const { password, privateKey, passphrase } = options.credentials
    try {
      await client.connect({
        host: options.host,
        port: options.port,
        username: options.username,
        readyTimeout: options.timeoutMs,
        ...(privateKey ? { privateKey, ...(passphrase ? { passphrase } : {}) } : { password: password ?? '' }),
        // Só os métodos do perfil (sem teclado interativo nem agente do sistema).
        tryKeyboard: false,
        hostVerifier: (key: Buffer) => {
          presented = sshFingerprint(key)
          return trusted !== undefined && presented === trusted
        }
      })
    } catch (err) {
      await client.end().catch(() => {})
      this.client = null
      if (presented && presented !== trusted) throw new TransferError(trusted ? 'sshHostKeyChanged' : 'sshHostKeyUnknown', presented)
      throw this.fail(err)
    }
    this.open = true
    const closed = (): void => {
      this.open = false
    }
    client.on('end', closed)
    client.on('close', closed)
    client.on('error', closed)
  }

  async home(): Promise<string> {
    try {
      return normalizeRemotePath(await this.c.realPath('.'))
    } catch (err) {
      throw this.fail(err)
    }
  }

  async listDirectory(remotePath: string): Promise<TransferRemoteEntry[]> {
    const dir = normalizeRemotePath(remotePath)
    try {
      const list = await this.c.list(dir)
      const out: TransferRemoteEntry[] = []
      for (const info of list) {
        if (!isSafeEntryName(info.name)) continue
        const type: TransferRemoteEntry['type'] = info.type === 'd' ? 'directory' : info.type === '-' ? 'file' : info.type === 'l' ? 'symlink' : 'unknown'
        out.push({
          name: info.name,
          path: joinRemote(dir, info.name),
          type,
          ...(type !== 'directory' && Number.isFinite(info.size) ? { size: info.size } : {}),
          ...(Number.isFinite(info.modifyTime) && info.modifyTime > 0 ? { modifiedAt: info.modifyTime } : {}),
          ...(info.rights ? { permissions: `${info.rights.user}${info.rights.group}${info.rights.other}`.slice(0, 9) } : {})
        })
      }
      return out
    } catch (err) {
      throw this.fail(err)
    }
  }

  async createDirectory(remotePath: string): Promise<void> {
    try {
      await this.c.mkdir(normalizeRemotePath(remotePath), false)
    } catch (err) {
      throw this.fail(err)
    }
  }

  async rename(sourcePath: string, destinationPath: string): Promise<void> {
    try {
      await this.c.rename(normalizeRemotePath(sourcePath), normalizeRemotePath(destinationPath))
    } catch (err) {
      throw this.fail(err)
    }
  }

  async replaceByRename(sourcePath: string, destinationPath: string): Promise<boolean> {
    try {
      await this.c.posixRename(normalizeRemotePath(sourcePath), normalizeRemotePath(destinationPath))
      return true
    } catch {
      // Servidor sem a extensão posix-rename@openssh.com.
      return false
    }
  }

  async deleteFile(remotePath: string): Promise<void> {
    try {
      await this.c.delete(normalizeRemotePath(remotePath))
    } catch (err) {
      throw this.fail(err)
    }
  }

  async deleteDirectory(remotePath: string): Promise<void> {
    const dir = normalizeRemotePath(remotePath)
    if (dir === '/') throw new TransferError('remotePathInvalid')
    // Recursão própria pela listagem: links simbólicos são removidos como entradas, nunca seguidos.
    const entries = await this.listDirectory(dir)
    for (const entry of entries) {
      if (entry.type === 'directory') await this.deleteDirectory(entry.path)
      else await this.deleteFile(entry.path)
    }
    try {
      await this.c.rmdir(dir, false)
    } catch (err) {
      throw this.fail(err)
    }
  }

  async stat(remotePath: string): Promise<TransferRemoteEntry | null> {
    const path = normalizeRemotePath(remotePath)
    try {
      const s = await this.c.stat(path)
      const type = s.isDirectory ? 'directory' : s.isSymbolicLink ? 'symlink' : s.isFile ? 'file' : modeType(s.mode)
      return {
        name: path === '/' ? '/' : (path.split('/').pop() ?? path),
        path,
        type,
        ...(type !== 'directory' ? { size: s.size } : {}),
        ...(s.modifyTime > 0 ? { modifiedAt: s.modifyTime } : {}),
        permissions: rwx(s.mode)
      }
    } catch (err) {
      const e = this.fail(err)
      if (e.code === 'notFound') return null
      throw e
    }
  }

  async upload(localPath: string, remotePath: string, { signal, onProgress }: TransferOperationOptions): Promise<void> {
    const client = this.c
    const total = (await localStat(localPath)).size
    const abort = (): void => void client.end().catch(() => {})
    signal.addEventListener('abort', abort, { once: true })
    try {
      if (signal.aborted) throw new TransferError('cancelled')
      const source = createReadStream(localPath).pipe(counter(signal, (n) => onProgress({ transferredBytes: n, totalBytes: total })))
      await client.put(source, normalizeRemotePath(remotePath))
      onProgress({ transferredBytes: total, totalBytes: total })
    } catch (err) {
      throw this.fail(err, signal)
    } finally {
      signal.removeEventListener('abort', abort)
    }
  }

  async download(remotePath: string, localPath: string, { signal, onProgress }: TransferOperationOptions): Promise<void> {
    const client = this.c
    const path = normalizeRemotePath(remotePath)
    const info = await this.stat(path)
    if (!info) throw new TransferError('notFound')
    const total = info.size
    const abort = (): void => void client.end().catch(() => {})
    signal.addEventListener('abort', abort, { once: true })
    const out = createWriteStream(localPath, { flags: 'wx' })
    const count = counter(signal, (n) => onProgress({ transferredBytes: n, ...(total !== undefined ? { totalBytes: total } : {}) }))
    const finished = new Promise<void>((resolve, reject) => {
      out.once('close', () => resolve())
      out.once('error', reject)
    })
    count.pipe(out)
    try {
      if (signal.aborted) throw new TransferError('cancelled')
      await client.get(path, count)
      await finished
    } catch (err) {
      count.destroy()
      out.destroy()
      throw this.fail(err, signal)
    } finally {
      signal.removeEventListener('abort', abort)
    }
  }

  async close(): Promise<void> {
    const client = this.client
    this.client = null
    this.open = false
    if (client) await client.end().catch(() => {})
  }
}
