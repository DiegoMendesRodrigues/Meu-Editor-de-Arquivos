// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Índice esparso de linhas de um arquivo (o original ou um arquivo de trabalho).
 *
 * Guarda um ponto de controle (número da linha, deslocamento do início dela) a cada `everyLines` linhas ou assim
 * que passou `everyBytes` desde o último. Achar o início de qualquer linha lê no máximo ~`everyBytes` a partir do
 * ponto de controle anterior, mesmo com linhas enormes, e o índice de um arquivo de 4 GB cabe em poucos MB.
 *
 * A "quebra" é um único byte: LF (0x0A) em arquivos LF e CRLF (o CR fica no fim da linha e é tirado na leitura) e
 * CR (0x0D) nos arquivos do Mac antigo.
 */
import { predominantEol } from '@shared/eol'
import type { Eol } from '@shared/ipc'

export const LF = 0x0a
export const CR = 0x0d
export type BreakByte = typeof LF | typeof CR

export const UTF8_BOM = Buffer.from([0xef, 0xbb, 0xbf])

export interface LineIndex {
  breakByte: BreakByte
  /** Pontos de controle: linha (0 = primeira) e deslocamento absoluto do início dela. Ordenados. */
  lines: number[]
  offsets: number[]
  /** Quebras encontradas até `scanned`. */
  breaks: number
  /** Deslocamento absoluto até onde já foi varrido. */
  scanned: number
  /** Início da última linha conhecida (logo depois da última quebra), absoluto. */
  lastLineStart: number
}

export interface IndexOptions {
  everyLines?: number
  everyBytes?: number
}

export const DEFAULT_EVERY_LINES = 1024
export const DEFAULT_EVERY_BYTES = 1024 * 1024

/** Monta o índice aos poucos, bloco a bloco (o arquivo inteiro nunca fica na memória). */
export class IndexBuilder {
  readonly index: LineIndex
  private readonly everyLines: number
  private readonly everyBytes: number

  constructor(start: number, breakByte: BreakByte, opts: IndexOptions = {}) {
    this.everyLines = opts.everyLines ?? DEFAULT_EVERY_LINES
    this.everyBytes = opts.everyBytes ?? DEFAULT_EVERY_BYTES
    this.index = { breakByte, lines: [0], offsets: [start], breaks: 0, scanned: start, lastLineStart: start }
  }

  /** Acrescenta o bloco que começa em `pos` (precisa ser contínuo com o anterior). */
  push(chunk: Uint8Array, pos: number): void {
    const ix = this.index
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk.buffer, chunk.byteOffset, chunk.byteLength)
    let lastLine = ix.lines[ix.lines.length - 1]!
    let lastOffset = ix.offsets[ix.offsets.length - 1]!
    let i = buf.indexOf(ix.breakByte)
    while (i !== -1) {
      ix.breaks++
      const lineStart = pos + i + 1
      ix.lastLineStart = lineStart
      if (ix.breaks - lastLine >= this.everyLines || lineStart - lastOffset >= this.everyBytes) {
        ix.lines.push(ix.breaks)
        ix.offsets.push(lineStart)
        lastLine = ix.breaks
        lastOffset = lineStart
      }
      i = buf.indexOf(ix.breakByte, i + 1)
    }
    ix.scanned = pos + buf.length
  }
}

/** Índice de um texto já na memória (arquivos de trabalho pequenos). */
export function indexBuffer(buf: Uint8Array, breakByte: BreakByte, opts?: IndexOptions): LineIndex {
  const b = new IndexBuilder(0, breakByte, opts)
  b.push(buf, 0)
  return b.index
}

/** Maior ponto de controle com linha ≤ `line`. */
export function checkpointFor(ix: LineIndex, line: number): number {
  let lo = 0
  let hi = ix.lines.length - 1
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (ix.lines[mid]! <= line) lo = mid
    else hi = mid - 1
  }
  return lo
}

export type RangeReader = (pos: number, length: number) => Promise<Buffer>

const SCAN_CHUNK = 1024 * 1024

/** Deslocamento absoluto do início da linha `line` (0 = primeira); a linha precisa estar dentro do que foi indexado. */
export async function lineStartIn(ix: LineIndex, read: RangeReader, line: number): Promise<number> {
  if (line < 0 || line > ix.breaks) throw new RangeError(`linha fora do índice: ${line}`)
  const cp = checkpointFor(ix, line)
  let current = ix.lines[cp]!
  let pos = ix.offsets[cp]!
  while (current < line) {
    const chunk = await read(pos, Math.min(SCAN_CHUNK, Math.max(1, ix.scanned - pos)))
    if (chunk.length === 0) throw new RangeError('fim do arquivo antes da linha')
    let i = chunk.indexOf(ix.breakByte)
    while (i !== -1) {
      current++
      if (current === line) return pos + i + 1
      i = chunk.indexOf(ix.breakByte, i + 1)
    }
    pos += chunk.length
  }
  return pos
}

/** Conta as quebras de um trecho. */
export function countBreaks(buf: Uint8Array, breakByte: BreakByte): number {
  const b = Buffer.isBuffer(buf) ? buf : Buffer.from(buf.buffer, buf.byteOffset, buf.byteLength)
  let n = 0
  let i = b.indexOf(breakByte)
  while (i !== -1) {
    n++
    i = b.indexOf(breakByte, i + 1)
  }
  return n
}

/** Escolhe a quebra pelo começo do arquivo: LF (ou CRLF) se houver LF; só CR, CR; nenhuma, a da plataforma. */
export function detectBreaks(sample: Buffer, platform: NodeJS.Platform = process.platform): { breakByte: BreakByte; eol: Eol } {
  const text = sample.toString('latin1')
  const eol = predominantEol(text) ?? (platform === 'win32' ? 'CRLF' : 'LF')
  return { breakByte: eol === 'CR' ? CR : LF, eol }
}

export const eolBytes = (eol: Eol): Buffer => Buffer.from(eol === 'CRLF' ? '\r\n' : eol === 'CR' ? '\r' : '\n', 'latin1')
