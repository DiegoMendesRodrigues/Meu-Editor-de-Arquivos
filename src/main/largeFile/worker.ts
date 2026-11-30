// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Thread das operações no arquivo grande inteiro (indexar, localizar, listar, substituir tudo, quebra de linha,
 * hash e gravar). Recebe os caminhos já autorizados pelo Main e só lê esses arquivos; grava apenas no caminho de
 * saída que o Main escolheu (arquivo de trabalho ou temporário ao lado do destino). O Main encerra a thread no
 * tempo limite ou ao cancelar.
 */
import { parentPort } from 'node:worker_threads'
import { open, type FileHandle } from 'node:fs/promises'
import type { Eol } from '@shared/ipc'
import type { LargeFindQuery, LargeHashAlgorithm } from '@shared/largeFile'
import { IndexBuilder, UTF8_BOM, type BreakByte, type LineIndex } from './lineIndex'
import { VirtualDoc, type DocState, type Source } from './pieceTable'
import { IndexedWriter, convertEolTo, copyTo, findAll, findOne, hashOf, replaceAllTo, LineTooLongError } from './ops'

export type WorkerJob =
  | { kind: 'index'; path: string; start: number; size: number; breakByte: BreakByte }
  | { kind: 'find'; sources: Source[]; state: DocState; query: LargeFindQuery; line: number; column: number; backwards: boolean }
  | { kind: 'findAll'; sources: Source[]; state: DocState; query: LargeFindQuery; max: number }
  | { kind: 'replaceAll'; sources: Source[]; state: DocState; query: LargeFindQuery; replacement: string; outPath: string }
  | { kind: 'convertEol'; sources: Source[]; state: DocState; eol: Eol; outPath: string }
  | { kind: 'hash'; sources: Source[]; state: DocState; algorithm: LargeHashAlgorithm; bom: boolean }
  | { kind: 'save'; sources: Source[]; state: DocState; bom: boolean; outPath: string }

/** Novos pontos de controle desde a última mensagem (a indexação manda aos poucos). */
export interface IndexDelta {
  lines: number[]
  offsets: number[]
  breaks: number
  scanned: number
  lastLineStart: number
}

export type WorkerMessage =
  | { type: 'progress'; progress: number; delta?: IndexDelta }
  | { type: 'done'; value: unknown; index?: LineIndex; size?: number }
  | { type: 'error'; code: 'lineTooLong' | 'badRegex' | 'io'; message: string }

const BLOCK = 4 * 1024 * 1024
export type Post = (msg: WorkerMessage) => void

function throttled(post: Post): (p: number) => void {
  let last = 0
  return (p) => {
    const now = Date.now()
    if (now - last < 150) return
    last = now
    post({ type: 'progress', progress: p })
  }
}

async function withSources<T>(sources: Source[], state: DocState, run: (doc: VirtualDoc) => Promise<T>): Promise<T> {
  const handles = new Map<number, FileHandle>()
  const doc = new VirtualDoc(sources, state, async (src, pos, length) => {
    let fh = handles.get(src)
    if (!fh) {
      fh = await open(sources[src]!.path, 'r')
      handles.set(src, fh)
    }
    const buf = Buffer.allocUnsafe(length)
    const { bytesRead } = await fh.read(buf, 0, length, pos)
    return bytesRead === length ? buf : buf.subarray(0, bytesRead)
  })
  try {
    return await run(doc)
  } finally {
    for (const fh of handles.values()) await fh.close().catch(() => undefined)
  }
}

/** Abre o arquivo de saída e devolve o writer (começando depois do BOM, quando há). */
async function withOutput<T>(path: string, bom: boolean, breakByte: BreakByte, run: (out: IndexedWriter) => Promise<T>): Promise<{ value: T; index: LineIndex; size: number }> {
  const fh = await open(path, 'w')
  try {
    if (bom) await fh.write(UTF8_BOM, 0, UTF8_BOM.length, 0)
    const out = new IndexedWriter(
      async (buf, pos) => {
        await fh.write(buf, 0, buf.length, pos)
      },
      bom ? UTF8_BOM.length : 0,
      breakByte
    )
    const value = await run(out)
    await out.flush()
    await fh.sync()
    return { value, index: out.index(), size: out.size }
  } finally {
    await fh.close()
  }
}

async function indexFile(job: Extract<WorkerJob, { kind: 'index' }>, post: Post): Promise<void> {
  const builder = new IndexBuilder(job.start, job.breakByte)
  const ix = builder.index
  let sentCheckpoints = 0
  let last = 0
  const delta = (): IndexDelta => {
    const d = { lines: ix.lines.slice(sentCheckpoints), offsets: ix.offsets.slice(sentCheckpoints), breaks: ix.breaks, scanned: ix.scanned, lastLineStart: ix.lastLineStart }
    sentCheckpoints = ix.lines.length
    return d
  }
  const fh = await open(job.path, 'r')
  try {
    const buf = Buffer.allocUnsafe(BLOCK)
    for (let pos = job.start; pos < job.size; ) {
      const { bytesRead } = await fh.read(buf, 0, Math.min(BLOCK, job.size - pos), pos)
      if (bytesRead === 0) break
      builder.push(buf.subarray(0, bytesRead), pos)
      pos += bytesRead
      const now = Date.now()
      if (now - last >= 150) {
        last = now
        post({ type: 'progress', progress: (pos - job.start) / Math.max(1, job.size - job.start), delta: delta() })
      }
    }
  } finally {
    await fh.close()
  }
  post({ type: 'progress', progress: 1, delta: delta() })
  post({ type: 'done', value: null })
}

async function run(job: WorkerJob, post: Post): Promise<void> {
  const progress = throttled(post)
  switch (job.kind) {
    case 'index':
      return indexFile(job, post)
    case 'find':
      return post({ type: 'done', value: await withSources(job.sources, job.state, (doc) => findOne(doc, job.query, job.line, job.column, job.backwards, progress)) })
    case 'findAll':
      return post({ type: 'done', value: await withSources(job.sources, job.state, (doc) => findAll(doc, job.query, job.max, progress)) })
    case 'hash':
      return post({ type: 'done', value: await withSources(job.sources, job.state, (doc) => hashOf(doc, job.algorithm, job.bom, progress)) })
    case 'replaceAll': {
      const r = await withSources(job.sources, job.state, (doc) =>
        withOutput(job.outPath, false, job.state.breakByte, (out) => replaceAllTo(doc, job.query, job.replacement, out, progress))
      )
      return post({ type: 'done', value: r.value, index: r.index, size: r.size })
    }
    case 'convertEol': {
      const breakByte: BreakByte = job.eol === 'CR' ? 0x0d : 0x0a
      const r = await withSources(job.sources, job.state, (doc) => withOutput(job.outPath, false, breakByte, (out) => convertEolTo(doc, job.eol, out, progress)))
      return post({ type: 'done', value: null, index: r.index, size: r.size })
    }
    case 'save': {
      const r = await withSources(job.sources, job.state, (doc) => withOutput(job.outPath, job.bom, job.state.breakByte, (out) => copyTo(doc, out, progress)))
      return post({ type: 'done', value: null, index: r.index, size: r.size })
    }
  }
}

/** Executa o trabalho e manda as mensagens por `post` (na thread, para o Main; nos testes, direto). */
export async function runJob(job: WorkerJob, post: Post): Promise<void> {
  try {
    await run(job, post)
  } catch (err) {
    if (err instanceof LineTooLongError) return post({ type: 'error', code: 'lineTooLong', message: err.message })
    if (err instanceof SyntaxError) return post({ type: 'error', code: 'badRegex', message: err.message })
    post({ type: 'error', code: 'io', message: err instanceof Error ? err.message : String(err) })
  }
}

parentPort?.on('message', (job: WorkerJob) => void runJob(job, (msg) => parentPort?.postMessage(msg)))
