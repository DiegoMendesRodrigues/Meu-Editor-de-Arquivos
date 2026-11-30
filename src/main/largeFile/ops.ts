// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Operações no arquivo grande inteiro, por streaming sobre o conteúdo virtual (`VirtualDoc`): localizar (para
 * frente e para trás, dando a volta), listar ocorrências, substituir tudo, converter a quebra de linha, hash e
 * gravar. Rodam na thread de `worker.ts` (o Main a encerra no tempo limite ou ao cancelar); aqui não há estado.
 *
 * A busca é por linha (uma ocorrência não atravessa quebras), como no localizar do editor.
 */
import { createHash } from 'node:crypto'
import type { Eol } from '@shared/ipc'
import type { LargeFindQuery, LargeHashAlgorithm, LargeMatch } from '@shared/largeFile'
import { CR, IndexBuilder, LF, UTF8_BOM, eolBytes, type BreakByte, type LineIndex } from './lineIndex'
import type { VirtualDoc } from './pieceTable'

const BLOCK = 4 * 1024 * 1024
/** Maior linha aceita pela busca e pelas transformações (o texto dela vira uma string). */
export const LINE_SEARCH_MAX = 64 * 1024 * 1024

export type Progress = (fraction: number) => void

export class LineTooLongError extends Error {
  constructor() {
    super('line-too-long')
  }
}

const escapeRegex = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Expressão da busca (lança SyntaxError se a regex do usuário for inválida). */
export function buildMatcher(q: LargeFindQuery): RegExp {
  let source = q.regex ? q.query : escapeRegex(q.query)
  if (q.wholeWord) source = `\\b(?:${source})\\b`
  return new RegExp(source, q.matchCase ? 'g' : 'gi')
}

/** Ocorrências de uma linha (sem as de tamanho zero, que o localizar ignora). */
export function matchesInLine(text: string, re: RegExp): { column: number; length: number }[] {
  const out: { column: number; length: number }[] = []
  re.lastIndex = 0
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m[0].length === 0) {
      re.lastIndex++
      continue
    }
    out.push({ column: m.index, length: m[0].length })
  }
  return out
}

/** Bytes que toda ocorrência contém (só quando dá para filtrar blocos sem decodificar: texto exato). */
const quickBytes = (q: LargeFindQuery): Buffer | null => (!q.regex && q.matchCase && !q.wholeWord && q.query ? Buffer.from(q.query, 'utf8') : null)

interface LineVisit {
  line: number
  /** Bytes da linha sem a quebra. */
  bytes: Buffer
  /** Quebra original da linha (vazia na última linha sem quebra). */
  term: Buffer
}

const EMPTY = Buffer.alloc(0)
const CRLF_BUF = Buffer.from('\r\n', 'latin1')
const LF_BUF = Buffer.from('\n', 'latin1')
const CR_BUF = Buffer.from('\r', 'latin1')

/** Separa a linha da quebra (no modo LF, um CR antes do LF faz parte da quebra). */
function splitTerm(data: Buffer, start: number, breakAt: number, breakByte: BreakByte): [Buffer, Buffer] {
  if (breakByte === LF && breakAt > start && data[breakAt - 1] === CR) return [data.subarray(start, breakAt - 1), CRLF_BUF]
  return [data.subarray(start, breakAt), breakByte === LF ? LF_BUF : CR_BUF]
}

/**
 * Percorre as linhas a partir de `offset` (início da linha `line`) até o fim. `skip(block)` pode dizer que um bloco
 * inteiro de linhas completas não interessa (só conta as linhas). `visit` devolve true para parar.
 */
export async function scanForward(
  doc: VirtualDoc,
  offset: number,
  line: number,
  visit: (v: LineVisit) => boolean | void | Promise<boolean | void>,
  opts: { skip?: (block: Buffer) => boolean; progress?: Progress; endOffset?: number } = {}
): Promise<boolean> {
  const breakByte = doc.state.breakByte
  const end = opts.endOffset ?? doc.size
  let pos = offset
  let carry: Buffer = EMPTY
  let current = line
  const total = Math.max(1, end - offset)
  while (pos < end || carry.length > 0) {
    const chunk = pos < end ? await doc.readRange(pos, Math.min(BLOCK, end - pos)) : EMPTY
    pos += chunk.length
    const data = carry.length ? Buffer.concat([carry, chunk]) : chunk
    const atEnd = pos >= end
    const last = data.lastIndexOf(breakByte)
    const completeEnd = atEnd ? data.length : last + 1
    if (completeEnd <= 0) {
      if (data.length > LINE_SEARCH_MAX) throw new LineTooLongError()
      carry = data
      continue
    }
    const complete = data.subarray(0, completeEnd)
    carry = completeEnd < data.length ? Buffer.from(data.subarray(completeEnd)) : EMPTY
    if (opts.skip && !atEnd && opts.skip(complete)) {
      let i = complete.indexOf(breakByte)
      while (i !== -1) {
        current++
        i = complete.indexOf(breakByte, i + 1)
      }
    } else {
      let start = 0
      let i = complete.indexOf(breakByte)
      while (i !== -1) {
        const [bytes, term] = splitTerm(complete, start, i, breakByte)
        if (await visit({ line: current, bytes, term })) return true
        current++
        start = i + 1
        i = complete.indexOf(breakByte, start)
      }
      if (atEnd) {
        // Última linha, sem quebra (pode ser vazia quando o arquivo termina em quebra).
        if (await visit({ line: current, bytes: complete.subarray(start), term: EMPTY })) return true
      }
    }
    opts.progress?.(Math.min(1, (pos - offset) / total))
    if (atEnd) break
  }
  return false
}

/**
 * Percorre as linhas para trás, terminando antes de `offset`. Com `fromLineStart`, `offset` é o início da linha
 * `line` e a primeira visitada é `line - 1`; sem, `offset` é o fim do documento e a primeira é a última linha
 * (`line`).
 */
export async function scanBackward(
  doc: VirtualDoc,
  offset: number,
  line: number,
  fromLineStart: boolean,
  visit: (v: LineVisit) => boolean | void | Promise<boolean | void>,
  progress?: Progress
): Promise<boolean> {
  const breakByte = doc.state.breakByte
  let pos = offset
  let carry: Buffer = EMPTY
  let current = fromLineStart ? line - 1 : line
  // O segmento no fim do que já foi lido termina numa quebra? (No começo, só quando `offset` é início de linha.)
  let tailHasBreak = fromLineStart
  // Com `fromLineStart`, o segmento logo antes de `offset` é o começo vazio da linha `line`: não é visitado.
  let skipFirst = fromLineStart
  const strip = (seg: Buffer, followedByBreak: boolean): Buffer =>
    breakByte === LF && followedByBreak && seg.length > 0 && seg[seg.length - 1] === CR ? seg.subarray(0, seg.length - 1) : seg
  const emit = async (seg: Buffer, followedByBreak: boolean): Promise<boolean> => {
    if (skipFirst) {
      skipFirst = false
      return false
    }
    const stop = (await visit({ line: current, bytes: strip(seg, followedByBreak), term: EMPTY })) === true
    current--
    return stop
  }
  const total = Math.max(1, offset)
  while (pos > 0) {
    const start = Math.max(0, pos - BLOCK)
    const chunk = await doc.readRange(start, pos - start)
    pos = start
    const data = carry.length ? Buffer.concat([chunk, carry]) : chunk
    let segEnd = data.length
    let j = data.length > 0 ? data.lastIndexOf(breakByte, data.length - 1) : -1
    while (j !== -1) {
      if (await emit(data.subarray(j + 1, segEnd), segEnd < data.length || tailHasBreak)) return true
      segEnd = j
      j = j > 0 ? data.lastIndexOf(breakByte, j - 1) : -1
    }
    if (segEnd < data.length) tailHasBreak = true
    carry = Buffer.from(data.subarray(0, segEnd))
    if (carry.length > LINE_SEARCH_MAX) throw new LineTooLongError()
    progress?.(Math.min(1, (offset - pos) / total))
  }
  // Primeira linha do documento (antes da primeira quebra).
  return emit(carry, tailHasBreak)
}

const decode = (b: Buffer): string => b.toString('utf8')

function previewOf(text: string, column: number, length: number): string {
  const from = Math.max(0, column - 60)
  return (from > 0 ? '…' : '') + text.slice(from, Math.min(text.length, column + length + 120))
}

/** Localiza a próxima (ou a anterior) ocorrência a partir de linha:coluna, dando a volta no documento. */
export async function findOne(
  doc: VirtualDoc,
  q: LargeFindQuery,
  line: number,
  column: number,
  backwards: boolean,
  progress?: Progress
): Promise<LargeMatch | null> {
  const re = buildMatcher(q)
  const quick = quickBytes(q)
  const skip = quick ? (block: Buffer) => block.indexOf(quick) === -1 : undefined
  const startLine = Math.min(Math.max(0, line), doc.lineCount - 1)
  const startOffset = await doc.lineStart(startLine)
  let found: LargeMatch | null = null
  const half = (f: number): void => progress?.(f / 2)

  if (!backwards) {
    const visit = (v: LineVisit, onlyAfter: number, onlyBefore: number): boolean => {
      if (quick && v.bytes.indexOf(quick) === -1) return false
      const text = decode(v.bytes)
      for (const m of matchesInLine(text, re)) {
        if (m.column >= onlyAfter && m.column < onlyBefore) {
          found = { line: v.line, ...m }
          return true
        }
      }
      return false
    }
    // Do cursor ao fim (na linha inicial, só depois da coluna) e depois do começo até a linha inicial.
    await scanForward(doc, startOffset, startLine, (v) => visit(v, v.line === startLine ? column : 0, Infinity), { skip, progress: half })
    if (found) return found
    await scanForward(doc, 0, 0, (v) => (v.line > startLine ? true : visit(v, 0, v.line === startLine ? column : Infinity)), {
      skip,
      progress: (f) => progress?.(0.5 + f / 2),
      endOffset: Math.min(doc.size, (await doc.lineStart(startLine + 1)) || doc.size)
    })
    return found
  }

  const visitBack = (v: LineVisit, before: number): boolean => {
    if (quick && v.bytes.indexOf(quick) === -1) return false
    const text = decode(v.bytes)
    const ms = matchesInLine(text, re).filter((m) => m.column + m.length <= before)
    const m = ms[ms.length - 1]
    if (!m) return false
    found = { line: v.line, ...m }
    return true
  }
  // Na própria linha, antes da coluna.
  const ownStart = startOffset
  const ownEnd = startLine + 1 < doc.lineCount ? await doc.lineStart(startLine + 1) : doc.size
  await scanForward(doc, ownStart, startLine, (v) => (v.line === startLine ? visitBack(v, column) || true : true), { endOffset: ownEnd })
  if (found) return found
  await scanBackward(doc, startOffset, startLine, true, (v) => visitBack(v, Infinity), half)
  if (found) return found
  // Volta pelo fim até a linha inicial (nela, só as ocorrências depois da coluna).
  await scanBackward(
    doc,
    doc.size,
    doc.lineCount - 1,
    false,
    (v) => {
      if (v.line < startLine) return true
      if (v.line > startLine) return visitBack(v, Infinity)
      const ms = matchesInLine(decode(v.bytes), re).filter((m) => m.column >= column)
      const m = ms[ms.length - 1]
      if (m) found = { line: v.line, ...m }
      return true
    },
    (f) => progress?.(0.5 + f / 2)
  )
  return found
}

/** Lista as ocorrências (até `max`). */
export async function findAll(doc: VirtualDoc, q: LargeFindQuery, max: number, progress?: Progress): Promise<{ matches: LargeMatch[]; truncated: boolean }> {
  const re = buildMatcher(q)
  const quick = quickBytes(q)
  const matches: LargeMatch[] = []
  let truncated = false
  await scanForward(
    doc,
    0,
    0,
    (v) => {
      if (quick && v.bytes.indexOf(quick) === -1) return false
      const text = decode(v.bytes)
      for (const m of matchesInLine(text, re)) {
        if (matches.length >= max) {
          truncated = true
          return true
        }
        matches.push({ line: v.line, ...m, preview: previewOf(text, m.column, m.length) })
      }
      return false
    },
    { skip: quick ? (b) => b.indexOf(quick) === -1 : undefined, progress }
  )
  return { matches, truncated }
}

/** Grava blocos num arquivo, montando o índice de linhas do que foi gravado. */
export class IndexedWriter {
  private parts: Buffer[] = []
  private pending = 0
  private pos: number
  readonly builder: IndexBuilder

  constructor(
    private readonly write: (buf: Buffer, pos: number) => Promise<void>,
    start: number,
    breakByte: BreakByte
  ) {
    this.pos = start
    this.builder = new IndexBuilder(start, breakByte)
  }

  get size(): number {
    return this.pos + this.pending
  }

  async push(buf: Buffer): Promise<void> {
    if (buf.length === 0) return
    this.parts.push(buf)
    this.pending += buf.length
    if (this.pending >= BLOCK) await this.flush()
  }

  async flush(): Promise<void> {
    if (this.pending === 0) return
    const data = this.parts.length === 1 ? this.parts[0]! : Buffer.concat(this.parts, this.pending)
    this.parts = []
    this.pending = 0
    this.builder.push(data, this.pos)
    await this.write(data, this.pos)
    this.pos += data.length
  }

  index(): LineIndex {
    return this.builder.index
  }
}

/** Substitui todas as ocorrências, gravando o resultado; devolve quantas foram trocadas. */
export async function replaceAllTo(doc: VirtualDoc, q: LargeFindQuery, replacement: string, out: IndexedWriter, progress?: Progress): Promise<number> {
  const re = buildMatcher(q)
  const quick = quickBytes(q)
  let count = 0
  await scanForward(
    doc,
    0,
    0,
    async (v) => {
      if (quick && v.bytes.indexOf(quick) === -1) {
        await out.push(v.bytes)
      } else {
        const text = decode(v.bytes)
        let n = 0
        let replaced: string
        if (q.regex) {
          // Regex: $1, $& etc. como no String.replace (e também ocorrências vazias, como ^).
          re.lastIndex = 0
          n = text.match(re)?.length ?? 0
          re.lastIndex = 0
          replaced = n > 0 ? text.replace(re, replacement) : text
        } else {
          re.lastIndex = 0
          replaced = text.replace(re, () => {
            n++
            return replacement
          })
        }
        count += n
        await out.push(n > 0 ? Buffer.from(replaced, 'utf8') : v.bytes)
      }
      await out.push(v.term)
    },
    { progress }
  )
  await out.flush()
  return count
}

/** Troca todas as quebras de linha por `eol`. */
export async function convertEolTo(doc: VirtualDoc, eol: Eol, out: IndexedWriter, progress?: Progress): Promise<void> {
  const term = eolBytes(eol)
  await scanForward(
    doc,
    0,
    0,
    async (v) => {
      await out.push(v.bytes)
      if (v.term.length > 0) await out.push(term)
    },
    { progress }
  )
  await out.flush()
}

/** Copia o conteúdo — usado para salvar (o BOM, quando há, é gravado antes pelo chamador). */
export async function copyTo(doc: VirtualDoc, out: IndexedWriter, progress?: Progress): Promise<void> {
  for (let pos = 0; pos < doc.size; pos += BLOCK) {
    await out.push(await doc.readRange(pos, Math.min(BLOCK, doc.size - pos)))
    progress?.(Math.min(1, (pos + BLOCK) / Math.max(1, doc.size)))
  }
  await out.flush()
}

export async function hashOf(doc: VirtualDoc, algorithm: LargeHashAlgorithm, bom: boolean, progress?: Progress): Promise<string> {
  const h = createHash(algorithm)
  if (bom) h.update(UTF8_BOM)
  for (let pos = 0; pos < doc.size; pos += BLOCK) {
    h.update(await doc.readRange(pos, Math.min(BLOCK, doc.size - pos)))
    progress?.(Math.min(1, (pos + BLOCK) / Math.max(1, doc.size)))
  }
  return h.digest('hex')
}
