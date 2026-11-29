// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Cópias de trabalho da edição remota: o arquivo remoto é baixado para `userData/transfer-work/<id>/<nome>`
 * e o vínculo (conexão, caminho remoto e metadados remotos na hora do download) fica em
 * `userData/transfer-workcopies.json`, sem segredos. Assim a publicação continua possível depois de reabrir o app.
 */
import { randomBytes } from 'node:crypto'
import { mkdir, rm } from 'node:fs/promises'
import { dirname, join, relative, resolve, isAbsolute } from 'node:path'
import type { TransferWorkCopy } from '@shared/transfer'
import { isValidLocalName } from './paths'

export interface WorkCopyStorage {
  read(): Promise<string | null>
  write(text: string): Promise<void>
}

const MAX_WORK_COPIES = 500

const norm = (p: string): string => (process.platform === 'win32' ? resolve(p).toLowerCase() : resolve(p))

/** Nome local seguro para o arquivo remoto (caracteres proibidos no Windows viram "_"). */
export function localNameFor(remoteName: string): string {
  if (isValidLocalName(remoteName)) return remoteName
  const cleaned = remoteName.replace(/[<>:"|?*\\/\u0000-\u001f]/g, '_').replace(/[. ]+$/, '_')
  return isValidLocalName(cleaned) ? cleaned : `_${cleaned || 'arquivo'}`
}

export class WorkCopyRegistry {
  private copies: TransferWorkCopy[] | null = null
  private writing: Promise<void> = Promise.resolve()

  constructor(
    private readonly baseDir: () => string,
    private readonly storage: WorkCopyStorage
  ) {}

  private async load(): Promise<TransferWorkCopy[]> {
    if (this.copies) return this.copies
    try {
      const data = JSON.parse((await this.storage.read()) ?? '{}') as { version?: number; copies?: TransferWorkCopy[] }
      this.copies = data.version === 1 && Array.isArray(data.copies) ? data.copies.filter((c) => c && typeof c.localPath === 'string' && this.isInsideBase(c.localPath)) : []
    } catch {
      this.copies = []
    }
    return this.copies
  }

  private persist(): Promise<void> {
    this.writing = this.writing.then(() => this.storage.write(JSON.stringify({ version: 1, copies: this.copies ?? [] }))).catch(() => {})
    return this.writing
  }

  /** A pasta de trabalho só guarda arquivos criados aqui. */
  isInsideBase(path: string): boolean {
    const rel = relative(norm(this.baseDir()), norm(path))
    return rel !== '' && !rel.startsWith('..') && !isAbsolute(rel)
  }

  /** Reserva um caminho novo (pasta própria) para o arquivo remoto. */
  async allocate(remoteName: string): Promise<string> {
    const dir = join(this.baseDir(), randomBytes(8).toString('hex'))
    await mkdir(dir, { recursive: true })
    return join(dir, localNameFor(remoteName))
  }

  async get(localPath: string): Promise<TransferWorkCopy | null> {
    const key = norm(localPath)
    return (await this.load()).find((c) => norm(c.localPath) === key) ?? null
  }

  async find(connectionId: string, remotePath: string): Promise<TransferWorkCopy | null> {
    return (await this.load()).find((c) => c.connectionId === connectionId && c.remotePath === remotePath) ?? null
  }

  async put(copy: TransferWorkCopy): Promise<void> {
    const list = await this.load()
    const key = norm(copy.localPath)
    this.copies = [...list.filter((c) => norm(c.localPath) !== key), copy]
    if (this.copies.length > MAX_WORK_COPIES) {
      const dropped = this.copies.slice(0, this.copies.length - MAX_WORK_COPIES)
      this.copies = this.copies.slice(-MAX_WORK_COPIES)
      for (const c of dropped) await this.removeFiles(c.localPath)
    }
    await this.persist()
  }

  async list(): Promise<TransferWorkCopy[]> {
    return [...(await this.load())]
  }

  /** Esquece as cópias de uma conexão excluída e apaga os arquivos. */
  async removeConnection(connectionId: string): Promise<void> {
    const list = await this.load()
    const gone = list.filter((c) => c.connectionId === connectionId)
    if (!gone.length) return
    this.copies = list.filter((c) => c.connectionId !== connectionId)
    for (const c of gone) await this.removeFiles(c.localPath)
    await this.persist()
  }

  private async removeFiles(localPath: string): Promise<void> {
    if (!this.isInsideBase(localPath)) return
    await rm(dirname(localPath), { recursive: true, force: true }).catch(() => {})
  }
}
