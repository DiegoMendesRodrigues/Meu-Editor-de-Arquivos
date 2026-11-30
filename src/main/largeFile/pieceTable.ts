// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Conteúdo de um documento grande como uma lista de trechos (piece table) de arquivos: o original e os arquivos de
 * trabalho criados pelas edições. Cada trecho começa no início de uma linha do arquivo de origem e todos, menos o
 * último, terminam logo depois de uma quebra. Nada aqui guarda o texto: só deslocamentos e contagens de linhas.
 *
 * Convenção de linhas igual à do Monaco: total de linhas = quebras + 1 (um arquivo que termina em quebra tem uma
 * última linha vazia). A linha L começa logo depois da quebra número L.
 */
import { lineStartIn, type BreakByte, type LineIndex } from './lineIndex'

export interface Source {
  path: string
  index: LineIndex
}

export interface Piece {
  src: number
  start: number
  end: number
  /** Linha da origem em que o trecho começa. */
  firstLine: number
  /** Quebras dentro do trecho. */
  breaks: number
}

/** Estado imutável do conteúdo: a cada edição nasce um novo (desfazer só troca a referência). */
export interface DocState {
  pieces: readonly Piece[]
  breakByte: BreakByte
}

export type SourceReader = (src: number, pos: number, length: number) => Promise<Buffer>

export const pieceLength = (p: Piece): number => p.end - p.start

export class VirtualDoc {
  private cumBytes: number[] = []
  private cumBreaks: number[] = []

  constructor(
    readonly sources: readonly Source[],
    readonly state: DocState,
    private readonly read: SourceReader
  ) {
    let bytes = 0
    let breaks = 0
    for (const p of state.pieces) {
      this.cumBytes.push(bytes)
      this.cumBreaks.push(breaks)
      bytes += pieceLength(p)
      breaks += p.breaks
    }
    this.size = bytes
    this.breaks = breaks
  }

  readonly size: number
  readonly breaks: number
  get lineCount(): number {
    return this.breaks + 1
  }

  /** Trecho que contém a quebra número `n` (1 = primeira). */
  private pieceOfBreak(n: number): number {
    let lo = 0
    let hi = this.state.pieces.length - 1
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (this.cumBreaks[mid]! + this.state.pieces[mid]!.breaks >= n) hi = mid
      else lo = mid + 1
    }
    return lo
  }

  /** Trecho que contém o byte virtual `offset`. */
  private pieceAt(offset: number): number {
    let lo = 0
    let hi = this.state.pieces.length - 1
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1
      if (this.cumBytes[mid]! <= offset) lo = mid
      else hi = mid - 1
    }
    return lo
  }

  private srcLineStart(p: Piece, k: number): Promise<number> {
    const source = this.sources[p.src]!
    return lineStartIn(source.index, (pos, len) => this.read(p.src, pos, len), p.firstLine + k)
  }

  /** Deslocamento virtual do início da linha (0 = primeira; `lineCount` = fim do documento). */
  async lineStart(line: number): Promise<number> {
    if (line <= 0) return 0
    if (line >= this.lineCount) return this.size
    const i = this.pieceOfBreak(line)
    const p = this.state.pieces[i]!
    const k = line - this.cumBreaks[i]!
    return this.cumBytes[i]! + (await this.srcLineStart(p, k)) - p.start
  }

  /** Lê `length` bytes a partir do deslocamento virtual. */
  async readRange(offset: number, length: number): Promise<Buffer> {
    const end = Math.min(this.size, offset + length)
    if (end <= offset) return Buffer.alloc(0)
    const parts: Buffer[] = []
    let pos = offset
    let i = this.pieceAt(pos)
    while (pos < end && i < this.state.pieces.length) {
      const p = this.state.pieces[i]!
      const from = p.start + (pos - this.cumBytes[i]!)
      const take = Math.min(p.end - from, end - pos)
      if (take > 0) {
        parts.push(await this.read(p.src, from, take))
        pos += take
      }
      i++
    }
    return parts.length === 1 ? parts[0]! : Buffer.concat(parts)
  }

  /**
   * Divide os trechos no início da linha `line` e devolve o índice do primeiro trecho que começa nela
   * (`pieces.length` quando a linha é o fim do documento).
   */
  async splitAtLine(pieces: Piece[], line: number): Promise<number> {
    if (line <= 0) return 0
    if (line >= this.lineCount) return pieces.length
    const i = this.pieceOfBreak(line)
    const p = pieces[i]!
    const k = line - this.cumBreaks[i]!
    const at = await this.srcLineStart(p, k)
    if (at >= p.end) return i + 1
    pieces.splice(
      i,
      1,
      { src: p.src, start: p.start, end: at, firstLine: p.firstLine, breaks: k },
      { src: p.src, start: at, end: p.end, firstLine: p.firstLine + k, breaks: p.breaks - k }
    )
    return i + 1
  }

  /** Novo estado com as linhas [fromLine, toLine) trocadas pelos trechos dados. */
  async replaceLines(fromLine: number, toLine: number, inserted: Piece[], breakByte = this.state.breakByte): Promise<DocState> {
    if (fromLine > toLine) throw new RangeError('intervalo de linhas invertido')
    const pieces = [...this.state.pieces]
    // Divide primeiro o fim: o trecho da quebra do começo continua no mesmo índice (ou é a parte esquerda dele).
    await this.splitAtLine(pieces, toLine)
    await this.splitAtLine(pieces, fromLine)
    const a = this.indexOfLine(pieces, fromLine)
    const b = this.indexOfLine(pieces, toLine)
    pieces.splice(a, b - a, ...inserted.filter((p) => p.end > p.start))
    return { pieces, breakByte }
  }

  /** Índice do primeiro trecho que começa na linha (os trechos já divididos nela). */
  private indexOfLine(pieces: Piece[], line: number): number {
    if (line <= 0) return 0
    if (line >= this.lineCount) return pieces.length
    let breaks = 0
    for (let i = 0; i < pieces.length; i++) {
      if (breaks === line) return i
      breaks += pieces[i]!.breaks
    }
    return pieces.length
  }
}
