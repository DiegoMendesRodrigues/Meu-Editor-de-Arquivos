// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * FTP e FTPS com o basic-ftp. Um cliente executa um comando por vez (o gerenciador garante isso).
 * O modo é sempre passivo (EPSV/PASV), o único que a biblioteca oferece. As credenciais nunca entram em URLs
 * nem no log (o modo detalhado da biblioteca fica desligado).
 */
import { createReadStream, createWriteStream } from 'node:fs'
import { stat as localStat } from 'node:fs/promises'
import { Client, FileType, FTPError, type FileInfo } from 'basic-ftp'
import type { TransferProtocol, TransferRemoteEntry } from '@shared/transfer'
import { classifyError, TransferError } from '../errors'
import { isSafeEntryName, joinRemote, normalizeRemotePath, permissionsText, remoteBaseName, remoteParent } from '../paths'
import type { TransferConnectOptions, TransferOperationOptions, TransferProvider } from '../provider'
import { tlsOptionsFor } from './ftps'

const typeOf = (info: FileInfo): TransferRemoteEntry['type'] =>
  info.type === FileType.Directory ? 'directory' : info.type === FileType.File ? 'file' : info.type === FileType.SymbolicLink ? 'symlink' : 'unknown'

export function entryFromFileInfo(dir: string, info: FileInfo): TransferRemoteEntry | null {
  if (!isSafeEntryName(info.name)) return null
  const modified = info.modifiedAt?.getTime()
  return {
    name: info.name,
    path: joinRemote(dir, info.name),
    type: typeOf(info),
    ...(info.type !== FileType.Directory && Number.isFinite(info.size) && info.size >= 0 ? { size: info.size } : {}),
    ...(modified !== undefined && Number.isFinite(modified) ? { modifiedAt: modified } : {}),
    ...(info.permissions ? { permissions: permissionsText(info.permissions.user, info.permissions.group, info.permissions.world) } : {}),
    ...(info.link ? { linkTarget: info.link.slice(0, 1024) } : {})
  }
}

export class FtpProvider implements TransferProvider {
  private client: Client | null = null

  constructor(readonly protocol: Extract<TransferProtocol, 'ftp' | 'ftps'>) {}

  get connected(): boolean {
    return !!this.client && !this.client.closed
  }

  private get c(): Client {
    if (!this.client || this.client.closed) throw new TransferError('notConnected')
    return this.client
  }

  private fail(err: unknown, signal?: AbortSignal): TransferError {
    if (signal?.aborted) return new TransferError('cancelled')
    return classifyError(err, this.protocol)
  }

  async connect(options: TransferConnectOptions): Promise<void> {
    await this.close()
    const client = new Client(options.timeoutMs)
    client.ftp.verbose = false
    this.client = client
    const secure = this.protocol === 'ftps' ? (options.tlsMode === 'implicit' ? 'implicit' : true) : false
    try {
      await client.access({
        host: options.host,
        port: options.port,
        user: options.username,
        password: options.credentials.password ?? '',
        secure,
        ...(secure ? { secureOptions: tlsOptionsFor(options.host, options.trust) } : {})
      })
    } catch (err) {
      client.close()
      throw this.fail(err)
    }
  }

  async home(): Promise<string> {
    try {
      return normalizeRemotePath(await this.c.pwd())
    } catch (err) {
      throw this.fail(err)
    }
  }

  async listDirectory(remotePath: string): Promise<TransferRemoteEntry[]> {
    const dir = normalizeRemotePath(remotePath)
    try {
      const list = await this.c.list(dir)
      return list.map((info) => entryFromFileInfo(dir, info)).filter((e): e is TransferRemoteEntry => e !== null)
    } catch (err) {
      throw this.fail(err)
    }
  }

  async createDirectory(remotePath: string): Promise<void> {
    try {
      const c = this.c
      await c.send(`MKD ${await c.protectWhitespace(normalizeRemotePath(remotePath))}`)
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

  async deleteFile(remotePath: string): Promise<void> {
    try {
      await this.c.remove(normalizeRemotePath(remotePath))
    } catch (err) {
      throw this.fail(err)
    }
  }

  async deleteDirectory(remotePath: string): Promise<void> {
    const dir = normalizeRemotePath(remotePath)
    if (dir === '/') throw new TransferError('remotePathInvalid')
    // Remove o conteúdo pela listagem: links simbólicos são apagados como entradas, nunca seguidos.
    const entries = await this.listDirectory(dir)
    for (const entry of entries) {
      if (entry.type === 'directory') await this.deleteDirectory(entry.path)
      else await this.deleteFile(entry.path)
    }
    try {
      await this.c.removeEmptyDir(dir)
    } catch (err) {
      throw this.fail(err)
    }
  }

  async stat(remotePath: string): Promise<TransferRemoteEntry | null> {
    const path = normalizeRemotePath(remotePath)
    if (path === '/') return { name: '/', path, type: 'directory' }
    // A listagem da pasta-mãe traz tipo, tamanho e data numa só ida ao servidor (MLSD/LIST).
    try {
      const parent = remoteParent(path)
      const name = remoteBaseName(path)
      const entries = await this.listDirectory(parent)
      const found = entries.find((e) => e.name === name)
      if (!found) return null
      if (found.type === 'file' && found.modifiedAt === undefined) {
        // LIST sem data precisa: tenta MDTM (nem todo servidor oferece).
        try {
          const date = await this.c.lastMod(path)
          if (Number.isFinite(date.getTime())) found.modifiedAt = date.getTime()
        } catch {
          /* sem MDTM */
        }
      }
      return found
    } catch (err) {
      const e = this.fail(err)
      if (e.code === 'notFound') return null
      throw e
    }
  }

  async upload(localPath: string, remotePath: string, { signal, onProgress }: TransferOperationOptions): Promise<void> {
    const client = this.c
    const total = (await localStat(localPath)).size
    const abort = (): void => client.close()
    signal.addEventListener('abort', abort, { once: true })
    try {
      if (signal.aborted) throw new TransferError('cancelled')
      client.trackProgress((info) => onProgress({ transferredBytes: info.bytes, totalBytes: total }))
      await client.uploadFrom(createReadStream(localPath), normalizeRemotePath(remotePath))
      onProgress({ transferredBytes: total, totalBytes: total })
    } catch (err) {
      throw this.fail(err, signal)
    } finally {
      signal.removeEventListener('abort', abort)
      if (!client.closed) client.trackProgress()
    }
  }

  async download(remotePath: string, localPath: string, { signal, onProgress }: TransferOperationOptions): Promise<void> {
    const client = this.c
    const path = normalizeRemotePath(remotePath)
    let total: number | undefined
    try {
      total = await client.size(path)
    } catch (err) {
      if (err instanceof FTPError && err.code === 550) throw this.fail(err)
      /* SIZE não suportado: progresso indeterminado */
    }
    const abort = (): void => client.close()
    signal.addEventListener('abort', abort, { once: true })
    const out = createWriteStream(localPath, { flags: 'wx' })
    try {
      if (signal.aborted) throw new TransferError('cancelled')
      client.trackProgress((info) => onProgress({ transferredBytes: info.bytes, ...(total !== undefined ? { totalBytes: total } : {}) }))
      await client.downloadTo(out, path)
    } catch (err) {
      out.destroy()
      throw this.fail(err, signal)
    } finally {
      signal.removeEventListener('abort', abort)
      if (!client.closed) client.trackProgress()
    }
    // Garante que o arquivo terminou de ser gravado antes de renomear.
    if (!out.closed) await new Promise<void>((resolve) => out.once('close', () => resolve()))
  }

  async close(): Promise<void> {
    this.client?.close()
    this.client = null
  }
}
