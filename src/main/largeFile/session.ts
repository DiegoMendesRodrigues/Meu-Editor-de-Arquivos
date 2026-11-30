// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Um documento grande aberto: o arquivo original, os arquivos de trabalho das edições e o estado atual (lista de
 * trechos, quebra de linha e codificação), com desfazer/refazer das operações. O texto nunca fica inteiro na
 * memória: a janela pedida pelo Renderer é lida do disco a cada vez.
 *
 * Sem Electron aqui (testável): quem cria recebe a pasta de trabalho e a função que roda os trabalhos pesados
 * (numa thread no app, direto nos testes).
 */
import { randomBytes } from 'node:crypto'
import { open, rm, stat, mkdir, writeFile } from 'node:fs/promises'
import { basename, dirname, join } from 'node:path'
import type { Encoding, Eol } from '@shared/ipc'
import {
  FIND_ALL_MAX,
  LARGE_FILE_MAX,
  LINE_MAX_BYTES,
  WINDOW_BYTES,
  type LargeFindQuery,
  type LargeHashAlgorithm,
  type LargeMatch,
  type LargeOpKind,
  type LargeStatus,
  type LargeWindow
} from '@shared/largeFile'
import { renameWithRetry } from '../fsRetry'
import { CR, LF, UTF8_BOM, countBreaks, detectBreaks, eolBytes, indexBuffer, type LineIndex } from './lineIndex'
import { VirtualDoc, type DocState, type Piece, type Source } from './pieceTable'
import type { IndexDelta, WorkerJob, WorkerMessage } from './worker'

export class LargeError extends Error {
  constructor(readonly code: 'tooBig' | 'busy' | 'indexing' | 'conflict' | 'lineTooLong' | 'badRegex' | 'io' | 'timeout' | 'cancelled' | 'readOnly' | 'tooMany' | 'closed') {
    super(code)
  }
}

/** Roda um trabalho; `onMessage` recebe o progresso. Devolve a mensagem final ("done"). */
export type JobRunner = (job: WorkerJob, onProgress: (msg: Extract<WorkerMessage, { type: 'progress' }>) => void) => {
  done: Promise<Extract<WorkerMessage, { type: 'done' }>>
  cancel: () => void
}

interface FullState {
  doc: DocState
  eol: Eol
  encoding: Encoding
}

const MAX_UNDO = 100

async function readFrom(path: string, pos: number, length: number): Promise<Buffer> {
  const fh = await open(path, 'r')
  try {
    const buf = Buffer.allocUnsafe(length)
    const { bytesRead } = await fh.read(buf, 0, length, pos)
    return bytesRead === length ? buf : buf.subarray(0, bytesRead)
  } finally {
    await fh.close()
  }
}

const eolText = (eol: Eol): string => (eol === 'CRLF' ? '\r\n' : eol === 'CR' ? '\r' : '\n')

export class LargeSession {
  readonly id: string
  path: string
  private sources: Source[] = []
  private state!: FullState
  private saved!: FullState
  private undoStack: FullState[] = []
  private redoStack: FullState[] = []
  private version = 0
  private workSeq = 0
  private baseSize = 0
  private baseMtime = 0
  private bomLen = 0
  private indexing: { progress: number; cancel: () => void } | null = null
  private indexDone: Promise<void> = Promise.resolve()
  private op: { kind: LargeOpKind; opId: string; progress: number; cancel: () => void } | null = null
  readOnly = false

  private readonly workDir: string

  /** `workRoot`: pasta dos arquivos de trabalho (cada sessão usa uma subpasta própria). */
  constructor(
    path: string,
    workRoot: string,
    private readonly runJob: JobRunner
  ) {
    this.id = randomBytes(12).toString('hex')
    this.path = path
    this.workDir = join(workRoot, this.id)
  }

  get opId(): string | null {
    return this.op?.opId ?? null
  }

  /** Abre o arquivo e começa a indexar (a primeira janela já pode ser lida). */
  async open(): Promise<void> {
    const info = await stat(this.path)
    if (!info.isFile()) throw new LargeError('io')
    if (info.size > LARGE_FILE_MAX) throw new LargeError('tooBig')
    this.baseSize = info.size
    this.baseMtime = info.mtimeMs
    const sample = await readFrom(this.path, 0, Math.min(info.size, 1024 * 1024))
    this.bomLen = sample.length >= 3 && sample.subarray(0, 3).equals(UTF8_BOM) ? 3 : 0
    const { breakByte, eol } = detectBreaks(sample.subarray(this.bomLen))
    const index: LineIndex = { breakByte, lines: [0], offsets: [this.bomLen], breaks: 0, scanned: this.bomLen, lastLineStart: this.bomLen }
    this.sources = [{ path: this.path, index }]
    this.state = { doc: { pieces: [], breakByte }, eol, encoding: this.bomLen ? 'UTF-8 BOM' : 'UTF-8' }
    this.saved = this.state
    this.undoStack = []
    this.redoStack = []
    this.version++
    await mkdir(this.workDir, { recursive: true })
    this.readOnly = await open(this.path, 'r+').then(
      async (fh) => {
        await fh.close()
        return false
      },
      () => true
    )
    this.startIndexing(info.size)
  }

  private startIndexing(size: number): void {
    const source = this.sources[0]!
    const ix = source.index
    const apply = (d: IndexDelta): void => {
      ix.lines.push(...d.lines)
      ix.offsets.push(...d.offsets)
      ix.breaks = d.breaks
      ix.scanned = d.scanned
      ix.lastLineStart = d.lastLineStart
      // Enquanto indexa, o conteúdo visível vai até o início da última linha conhecida.
      this.setBase({ src: 0, start: this.bomLen, end: ix.lastLineStart, firstLine: 0, breaks: ix.breaks })
    }
    if (size <= this.bomLen) {
      this.setBase(null)
      return
    }
    const job = this.runJob({ kind: 'index', path: this.path, start: this.bomLen, size, breakByte: ix.breakByte }, (msg) => {
      if (msg.delta) apply(msg.delta)
      if (this.indexing) this.indexing.progress = msg.progress
    })
    this.indexing = { progress: 0, cancel: job.cancel }
    this.indexDone = job.done.then(
      () => {
        this.setBase({ src: 0, start: this.bomLen, end: size, firstLine: 0, breaks: ix.breaks })
        this.indexing = null
      },
      (err) => {
        this.indexing = null
        throw err
      }
    )
    this.indexDone.catch(() => undefined)
  }

  /** Atualiza o trecho do original (só enquanto não há edições: durante a indexação). */
  private setBase(piece: Piece | null): void {
    const doc: DocState = { pieces: piece && piece.end > piece.start ? [piece] : [], breakByte: this.state.doc.breakByte }
    const next = { ...this.state, doc }
    if (this.saved === this.state) this.saved = next
    this.state = next
    this.version++
  }

  /** Espera a indexação (testes e operações que precisam do total). */
  whenIndexed(): Promise<void> {
    return this.indexDone
  }

  private vdoc(state: DocState = this.state.doc): VirtualDoc {
    return new VirtualDoc(this.sources, state, (src, pos, len) => readFrom(this.sources[src]!.path, pos, len))
  }

  status(): LargeStatus {
    const doc = this.vdoc()
    return {
      id: this.id,
      path: this.path,
      size: doc.size,
      lineCount: doc.lineCount,
      indexing: this.indexing !== null,
      indexed: this.indexing ? this.indexing.progress : 1,
      encoding: this.state.encoding,
      eol: this.state.eol,
      dirty: this.state !== this.saved,
      canUndo: this.undoStack.length > 0,
      canRedo: this.redoStack.length > 0,
      op: this.op ? { kind: this.op.kind, progress: this.op.progress } : null,
      readOnly: this.readOnly,
      version: this.version
    }
  }

  /** Janela de linhas inteiras em volta da linha pedida (cerca de `WINDOW_BYTES`). */
  async readWindow(line: number, windowBytes = WINDOW_BYTES): Promise<LargeWindow> {
    const doc = this.vdoc()
    const breakByte = doc.state.breakByte
    const target = Math.min(Math.max(0, Math.floor(line)), doc.lineCount - 1)
    const s = await doc.lineStart(target)
    // Para trás: metade da janela, começando numa linha inteira.
    const half = Math.floor(windowBytes / 2)
    let fromOff = s
    let fromLine = target
    if (s > 0) {
      const bStart = Math.max(0, s - half)
      const back = await doc.readRange(bStart, s - bStart)
      if (bStart === 0) {
        fromOff = 0
        fromLine = target - countBreaks(back, breakByte)
      } else {
        // Começa na primeira linha inteira do trecho (o último byte é a quebra da linha anterior a `s`).
        const first = back.indexOf(breakByte)
        if (first !== -1) {
          fromOff = bStart + first + 1
          fromLine = target - countBreaks(back.subarray(first + 1), breakByte)
        }
      }
    }
    // Para frente: até completar a janela, terminando numa quebra (ou no fim do documento).
    let toOff: number
    let toLine: number
    let truncated = false
    const wantEnd = Math.max(fromOff + windowBytes, s + 1)
    const fwd = await doc.readRange(s, Math.min(doc.size, wantEnd) - s)
    if (s + fwd.length >= doc.size) {
      toOff = doc.size
      toLine = doc.lineCount
    } else {
      const last = fwd.lastIndexOf(breakByte)
      if (last !== -1) {
        toOff = s + last + 1
        toLine = target + countBreaks(fwd.subarray(0, last + 1), breakByte)
      } else {
        // A linha pedida passa do tamanho da janela: procura o fim dela, até o limite de uma linha.
        const next = target + 1 < doc.lineCount ? await doc.lineStart(target + 1) : doc.size
        toLine = target + 1 < doc.lineCount ? target + 1 : doc.lineCount
        toOff = next
        if (next - s > LINE_MAX_BYTES) truncated = true
      }
    }
    let raw: Buffer
    if (truncated) {
      // Só o começo da linha longa (a janela fica só para leitura).
      fromOff = s
      fromLine = target
      raw = await doc.readRange(s, LINE_MAX_BYTES)
    } else {
      raw = await doc.readRange(fromOff, toOff - fromOff)
      if (toLine < doc.lineCount) {
        // Tira a quebra da última linha da janela.
        let cut = raw.length - 1
        if (breakByte === LF && cut > 0 && raw[cut - 1] === CR) cut--
        raw = raw.subarray(0, cut)
      }
    }
    let text = raw.toString('utf8')
    if (breakByte === CR) text = text.replace(/\r/g, '\n')
    else text = text.replace(/\r\n/g, '\n')
    return { fromLine, toLine, text, truncated, version: this.version }
  }

  private ensureIdle(needIndex = true): void {
    if (this.op) throw new LargeError('busy')
    if (needIndex && this.indexing) throw new LargeError('indexing')
  }

  private push(next: FullState): void {
    this.undoStack.push(this.state)
    if (this.undoStack.length > MAX_UNDO) this.undoStack.shift()
    this.redoStack = []
    this.state = next
    this.version++
  }

  private nextWorkPath(): string {
    return join(this.workDir, `w${++this.workSeq}.txt`)
  }

  /** Troca as linhas [fromLine, toLine) pelo texto editado da janela. */
  async commitWindow(fromLine: number, toLine: number, version: number, text: string): Promise<void> {
    this.ensureIdle()
    if (version !== this.version) throw new LargeError('conflict')
    const doc = this.vdoc()
    if (fromLine < 0 || toLine > doc.lineCount || fromLine > toLine) throw new LargeError('conflict')
    const eol = eolText(this.state.eol)
    let body = text.replace(/\r\n|\r|\n/g, eol)
    if (toLine < doc.lineCount) body += eol
    const bytes = Buffer.from(body, 'utf8')
    const inserted: Piece[] = []
    if (bytes.length > 0) {
      const path = this.nextWorkPath()
      await writeFile(path, bytes)
      const index = indexBuffer(bytes, doc.state.breakByte)
      this.sources.push({ path, index })
      inserted.push({ src: this.sources.length - 1, start: 0, end: bytes.length, firstLine: 0, breaks: index.breaks })
    }
    const next = await doc.replaceLines(fromLine, toLine, inserted)
    this.push({ ...this.state, doc: next })
  }

  setEncoding(encoding: Encoding): void {
    this.ensureIdle(false)
    if (encoding === this.state.encoding) return
    this.push({ ...this.state, encoding })
  }

  undo(): void {
    this.ensureIdle()
    const prev = this.undoStack.pop()
    if (!prev) return
    this.redoStack.push(this.state)
    this.state = prev
    this.version++
  }

  redo(): void {
    this.ensureIdle()
    const next = this.redoStack.pop()
    if (!next) return
    this.undoStack.push(this.state)
    this.state = next
    this.version++
  }

  /** Roda uma operação no arquivo inteiro (uma por vez). */
  private async runOp(kind: LargeOpKind, opId: string, job: WorkerJob): Promise<Extract<WorkerMessage, { type: 'done' }>> {
    this.ensureIdle()
    const handle = this.runJob(job, (msg) => {
      if (this.op?.opId === opId) this.op.progress = msg.progress
    })
    this.op = { kind, opId, progress: 0, cancel: handle.cancel }
    try {
      return await handle.done
    } finally {
      if (this.op?.opId === opId) this.op = null
    }
  }

  cancel(opId: string): boolean {
    if (this.op?.opId !== opId) return false
    this.op.cancel()
    return true
  }

  private jobBase(): { sources: Source[]; state: DocState } {
    return { sources: this.sources, state: this.state.doc }
  }

  async find(opId: string, query: LargeFindQuery, line: number, column: number, backwards: boolean): Promise<LargeMatch | null> {
    const r = await this.runOp('find', opId, { kind: 'find', ...this.jobBase(), query, line, column, backwards })
    return r.value as LargeMatch | null
  }

  async findAll(opId: string, query: LargeFindQuery): Promise<{ matches: LargeMatch[]; truncated: boolean }> {
    const r = await this.runOp('findAll', opId, { kind: 'findAll', ...this.jobBase(), query, max: FIND_ALL_MAX })
    return r.value as { matches: LargeMatch[]; truncated: boolean }
  }

  async hash(opId: string, algorithm: LargeHashAlgorithm): Promise<string> {
    const r = await this.runOp('hash', opId, { kind: 'hash', ...this.jobBase(), algorithm, bom: this.state.encoding === 'UTF-8 BOM' })
    return r.value as string
  }

  /** Troca o conteúdo inteiro por um arquivo de trabalho recém-gravado (substituir tudo, quebra de linha). */
  private adoptWhole(path: string, index: LineIndex, size: number, eol: Eol): void {
    this.sources.push({ path, index })
    const src = this.sources.length - 1
    const breakByte = index.breakByte
    this.push({ ...this.state, eol, doc: { pieces: size > 0 ? [{ src, start: 0, end: size, firstLine: 0, breaks: index.breaks }] : [], breakByte } })
  }

  async replaceAll(opId: string, query: LargeFindQuery, replacement: string): Promise<number> {
    const outPath = this.nextWorkPath()
    const r = await this.runOp('replaceAll', opId, { kind: 'replaceAll', ...this.jobBase(), query, replacement, outPath }).catch(async (err) => {
      await rm(outPath, { force: true })
      throw err
    })
    const count = r.value as number
    if (count === 0) {
      await rm(outPath, { force: true })
      return 0
    }
    this.adoptWhole(outPath, r.index!, r.size!, this.state.eol)
    return count
  }

  async convertEol(opId: string, eol: Eol): Promise<void> {
    const outPath = this.nextWorkPath()
    const r = await this.runOp('convertEol', opId, { kind: 'convertEol', ...this.jobBase(), eol, outPath }).catch(async (err) => {
      await rm(outPath, { force: true })
      throw err
    })
    this.adoptWhole(outPath, r.index!, r.size!, eol)
  }

  /** O original mudou no disco desde a abertura (ou a última gravação)? */
  async changedOnDisk(): Promise<boolean> {
    const info = await stat(this.path).catch(() => null)
    return !info || info.size !== this.baseSize || Math.abs(info.mtimeMs - this.baseMtime) > 1
  }

  /**
   * Grava o conteúdo em `target` (o próprio arquivo ou outro): escreve num temporário na mesma pasta e renomeia por
   * cima. Depois, o arquivo gravado vira o novo original e as edições e arquivos de trabalho são descartados.
   */
  async saveTo(opId: string, target: string): Promise<{ size: number; mtimeMs: number }> {
    const tmp = join(dirname(target), `.${basename(target)}.mea-${randomBytes(4).toString('hex')}.tmp`)
    const bom = this.state.encoding === 'UTF-8 BOM'
    let r: Extract<WorkerMessage, { type: 'done' }>
    try {
      r = await this.runOp('save', opId, { kind: 'save', ...this.jobBase(), bom, outPath: tmp })
      await renameWithRetry(tmp, target)
    } catch (err) {
      await rm(tmp, { force: true })
      throw err
    }
    const info = await stat(target)
    const index = r.index!
    const bomLen = bom ? 3 : 0
    this.path = target
    this.bomLen = bomLen
    this.baseSize = info.size
    this.baseMtime = info.mtimeMs
    const keep = this.sources
    this.sources = [{ path: target, index }]
    const breakByte = this.state.doc.breakByte
    this.state = { ...this.state, doc: { pieces: info.size > bomLen ? [{ src: 0, start: bomLen, end: info.size, firstLine: 0, breaks: index.breaks }] : [], breakByte } }
    this.saved = this.state
    this.undoStack = []
    this.redoStack = []
    this.version++
    this.readOnly = false
    // Arquivos de trabalho não são mais usados.
    for (const s of keep.slice(1)) await rm(s.path, { force: true })
    return { size: info.size, mtimeMs: info.mtimeMs }
  }

  /** Descarta as edições e reabre do disco. */
  async reload(): Promise<void> {
    this.stopWork()
    for (const s of this.sources.slice(1)) await rm(s.path, { force: true })
    await this.open()
  }

  private stopWork(): void {
    this.indexing?.cancel()
    this.indexing = null
    this.op?.cancel()
    this.op = null
  }

  async close(): Promise<void> {
    this.stopWork()
    await rm(this.workDir, { recursive: true, force: true })
  }

  /** Para os testes: bytes do conteúdo atual (só em arquivos pequenos). */
  async contentForTest(): Promise<Buffer> {
    const doc = this.vdoc()
    return doc.readRange(0, doc.size)
  }
}

export { eolBytes }
