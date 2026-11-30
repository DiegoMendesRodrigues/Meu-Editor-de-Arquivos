// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Registros locais das sessões do console (`userData/remote-logs/`). Guardam só a saída do servidor (o que
 * aparece na tela), nunca a senha do formulário nem o que é digitado; mesmo assim podem conter dados sensíveis,
 * por isso a primeira ativação mostra um aviso. Arquivos com permissão 0600 (no Linux), nome saneado, tamanho
 * máximo por arquivo e retenção em dias.
 */
import { createWriteStream, type WriteStream } from 'node:fs'
import { mkdir, readdir, stat, unlink } from 'node:fs/promises'
import { join } from 'node:path'

/** Só letras, números, ponto, hífen e sublinhado; o resto vira "_" (sem caminho nem nomes reservados). */
export function safeNamePart(value: string): string {
  const out = value
    .normalize('NFKD')
    .replace(/[^\w.-]+/g, '_')
    .replace(/\.{2,}/g, '')
    .replace(/_+/g, '_')
    .replace(/^[._]+/, '')
    .slice(0, 40)
  return out || 'sessao'
}

const pad = (n: number): string => String(n).padStart(2, '0')

export function logFileName(profile: string, host: string, when: Date, id: string): string {
  const stamp = `${when.getFullYear()}${pad(when.getMonth() + 1)}${pad(when.getDate())}-${pad(when.getHours())}${pad(when.getMinutes())}${pad(when.getSeconds())}`
  return `${safeNamePart(profile)}-${safeNamePart(host)}-${stamp}-${safeNamePart(id)}.log`
}

export class SessionLog {
  private stream: WriteStream | null
  private written = 0
  private truncated = false

  private constructor(
    stream: WriteStream,
    private readonly maxBytes: number
  ) {
    this.stream = stream
  }

  static async open(dir: string, fileName: string, header: string, maxBytes: number): Promise<SessionLog> {
    await mkdir(dir, { recursive: true })
    const stream = createWriteStream(join(dir, fileName), { flags: 'wx', mode: 0o600 })
    await new Promise<void>((resolve, reject) => {
      stream.once('open', () => resolve())
      stream.once('error', reject)
    })
    stream.on('error', () => {})
    const log = new SessionLog(stream, maxBytes)
    log.line(header)
    return log
  }

  /** Linha de controle (início, fim, erro), com data e hora. */
  line(text: string): void {
    this.write(Buffer.from(`\n[${new Date().toISOString()}] ${text}\n`, 'utf8'), true)
  }

  write(chunk: Buffer, control = false): void {
    if (!this.stream) return
    if (!control && this.written + chunk.length > this.maxBytes) {
      if (!this.truncated) {
        this.truncated = true
        this.stream.write(Buffer.from(`\n[${new Date().toISOString()}] (limite de tamanho do registro atingido)\n`, 'utf8'))
      }
      return
    }
    this.written += chunk.length
    this.stream.write(chunk)
  }

  close(text: string): Promise<void> {
    const stream = this.stream
    if (!stream) return Promise.resolve()
    this.line(text)
    this.stream = null
    return new Promise((resolve) => stream.end(() => resolve()))
  }
}

/** Apaga registros mais antigos que a retenção. Só arquivos `.log` da própria pasta. */
export async function pruneLogs(dir: string, retentionDays: number, now = Date.now()): Promise<number> {
  let removed = 0
  let names: string[]
  try {
    names = await readdir(dir)
  } catch {
    return 0
  }
  const limit = now - retentionDays * 86_400_000
  for (const name of names) {
    if (!name.endsWith('.log')) continue
    const path = join(dir, name)
    try {
      const s = await stat(path)
      if (s.isFile() && s.mtimeMs < limit) {
        await unlink(path)
        removed++
      }
    } catch {
      // arquivo em uso ou removido no meio do caminho
    }
  }
  return removed
}
