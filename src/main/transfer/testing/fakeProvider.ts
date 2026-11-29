// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Servidor e provedor falsos (em memória) para os testes do gerenciador. Não entram no aplicativo. */
import { readFile, writeFile } from 'node:fs/promises'
import { posix } from 'node:path'
import type { TransferProtocol, TransferRemoteEntry } from '@shared/transfer'
import type { TransferConnectOptions, TransferOperationOptions, TransferProvider } from '../provider'
import { TransferError } from '../errors'

export interface FakeNode {
  type: 'file' | 'directory'
  content?: Buffer
  modifiedAt: number
}

export class FakeServer {
  nodes = new Map<string, FakeNode>([['/', { type: 'directory', modifiedAt: 0 }]])
  password = 'segredo'
  hostKey = 'SHA256:fake-key'
  connections = 0
  open = 0
  /** Atraso de cada transferência (para testar cancelamento e concorrência). */
  delayMs = 0
  running = 0
  maxRunning = 0
  failNext: TransferError | null = null
  now = 1_700_000_000_000

  put(path: string, content: string | null): void {
    const parts = path.split('/').filter(Boolean)
    for (let i = 1; i < parts.length; i++) {
      const dir = `/${parts.slice(0, i).join('/')}`
      if (!this.nodes.has(dir)) this.nodes.set(dir, { type: 'directory', modifiedAt: this.now })
    }
    this.nodes.set(path, content === null ? { type: 'directory', modifiedAt: this.now } : { type: 'file', content: Buffer.from(content), modifiedAt: this.now })
  }

  text(path: string): string | undefined {
    return this.nodes.get(path)?.content?.toString('utf8')
  }
}

const entryOf = (path: string, node: FakeNode): TransferRemoteEntry => ({
  name: posix.basename(path),
  path,
  type: node.type,
  ...(node.type === 'file' ? { size: node.content!.length } : {}),
  modifiedAt: node.modifiedAt
})

export class FakeProvider implements TransferProvider {
  connected = false
  constructor(
    readonly protocol: TransferProtocol,
    private readonly server: FakeServer,
    private readonly options: { replaceByRename?: boolean } = {}
  ) {
    if (options.replaceByRename) this.replaceByRename = async (source, destination) => {
      const node = this.server.nodes.get(source)
      if (!node) throw new TransferError('notFound')
      this.server.nodes.delete(source)
      this.server.nodes.set(destination, node)
      return true
    }
  }

  replaceByRename?: (source: string, destination: string) => Promise<boolean>

  async connect(options: TransferConnectOptions): Promise<void> {
    if (this.server.failNext) {
      const e = this.server.failNext
      this.server.failNext = null
      throw e
    }
    if (options.protocol === 'sftp' && options.trust.sshHostKeyFingerprint !== this.server.hostKey) {
      throw new TransferError(options.trust.sshHostKeyFingerprint ? 'sshHostKeyChanged' : 'sshHostKeyUnknown', this.server.hostKey)
    }
    if (options.credentials.password !== this.server.password) throw new TransferError('authFailed')
    this.connected = true
    this.server.connections++
    this.server.open++
  }

  private need(path: string): FakeNode {
    if (!this.connected) throw new TransferError('notConnected')
    const node = this.server.nodes.get(path)
    if (!node) throw new TransferError('notFound')
    return node
  }

  async home(): Promise<string> {
    return '/'
  }

  async listDirectory(remotePath: string): Promise<TransferRemoteEntry[]> {
    if (this.need(remotePath).type !== 'directory') throw new TransferError('notFound')
    return [...this.server.nodes.entries()].filter(([p]) => p !== '/' && posix.dirname(p) === remotePath).map(([p, n]) => entryOf(p, n))
  }

  async createDirectory(remotePath: string): Promise<void> {
    if (this.server.nodes.has(remotePath)) throw new TransferError('alreadyExists')
    this.need(posix.dirname(remotePath))
    this.server.nodes.set(remotePath, { type: 'directory', modifiedAt: this.server.now })
  }

  async rename(source: string, destination: string): Promise<void> {
    const node = this.need(source)
    if (this.server.nodes.has(destination)) throw new TransferError('alreadyExists')
    for (const [p, n] of [...this.server.nodes]) {
      if (p === source || p.startsWith(`${source}/`)) {
        this.server.nodes.delete(p)
        this.server.nodes.set(destination + p.slice(source.length), n)
      }
    }
    void node
  }

  async deleteFile(remotePath: string): Promise<void> {
    this.need(remotePath)
    this.server.nodes.delete(remotePath)
  }

  async deleteDirectory(remotePath: string): Promise<void> {
    this.need(remotePath)
    for (const p of [...this.server.nodes.keys()]) if (p === remotePath || p.startsWith(`${remotePath}/`)) this.server.nodes.delete(p)
  }

  async stat(remotePath: string): Promise<TransferRemoteEntry | null> {
    if (!this.connected) throw new TransferError('notConnected')
    const node = this.server.nodes.get(remotePath)
    return node ? entryOf(remotePath, node) : null
  }

  private async busy(options: TransferOperationOptions): Promise<void> {
    this.server.running++
    this.server.maxRunning = Math.max(this.server.maxRunning, this.server.running)
    try {
      if (this.server.delayMs) {
        await new Promise<void>((resolve, reject) => {
          const timer = setTimeout(resolve, this.server.delayMs)
          options.signal.addEventListener('abort', () => {
            clearTimeout(timer)
            reject(new TransferError('cancelled'))
          })
        })
      }
      if (options.signal.aborted) throw new TransferError('cancelled')
    } finally {
      this.server.running--
    }
  }

  async upload(localPath: string, remotePath: string, options: TransferOperationOptions): Promise<void> {
    if (!this.connected) throw new TransferError('notConnected')
    this.need(posix.dirname(remotePath))
    const content = await readFile(localPath)
    await this.busy(options)
    options.onProgress({ transferredBytes: content.length, totalBytes: content.length })
    this.server.now += 1000
    this.server.nodes.set(remotePath, { type: 'file', content, modifiedAt: this.server.now })
  }

  async download(remotePath: string, localPath: string, options: TransferOperationOptions): Promise<void> {
    const node = this.need(remotePath)
    await this.busy(options)
    await writeFile(localPath, node.content!, { flag: 'wx' })
    options.onProgress({ transferredBytes: node.content!.length, totalBytes: node.content!.length })
  }

  async close(): Promise<void> {
    if (this.connected) this.server.open--
    this.connected = false
  }
}
