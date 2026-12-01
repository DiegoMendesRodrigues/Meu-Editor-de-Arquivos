// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CR, IndexBuilder, LF, indexBuffer, lineStartIn, detectBreaks } from './lineIndex'
import { VirtualDoc, type Source } from './pieceTable'
import { LargeSession, type JobRunner } from './session'
import { runJob, type WorkerMessage } from './worker'

let dir: string
beforeEach(() => {
  dir = mkdtempSync(join(tmpdir(), 'mea-large-'))
})
afterEach(() => rmSync(dir, { recursive: true, force: true, maxRetries: 10, retryDelay: 50 }))

/** Roda os trabalhos na própria thread (como a thread do app faria). */
const inline: JobRunner = (job, onProgress) => {
  let cancelled = false
  const done = new Promise<Extract<WorkerMessage, { type: 'done' }>>((ok, fail) => {
    void runJob(job, (msg) => {
      if (cancelled) return
      if (msg.type === 'progress') onProgress(msg)
      else if (msg.type === 'done') ok(msg)
      else fail(new Error(msg.code))
    })
  })
  return { done, cancel: () => void (cancelled = true) }
}

async function session(content: string | Buffer): Promise<LargeSession> {
  const path = join(dir, 'f.txt')
  writeFileSync(path, content)
  const s = new LargeSession(path, join(dir, 'work'), inline)
  await s.open()
  await s.whenIndexed()
  return s
}

const q = (query: string, extra: Partial<{ regex: boolean; matchCase: boolean; wholeWord: boolean }> = {}) => ({ query, regex: false, matchCase: true, wholeWord: false, ...extra })

describe('índice de linhas', () => {
  it('acha o início de qualquer linha com pontos de controle esparsos', async () => {
    const lines = Array.from({ length: 5000 }, (_, i) => `linha ${i}`)
    const buf = Buffer.from(lines.join('\n') + '\n')
    const ix = indexBuffer(buf, LF, { everyLines: 64, everyBytes: 300 })
    expect(ix.breaks).toBe(5000)
    expect(ix.lines.length).toBeGreaterThan(50)
    const read = async (pos: number, len: number) => buf.subarray(pos, pos + len)
    for (const n of [0, 1, 63, 64, 65, 1234, 4999, 5000]) {
      const at = await lineStartIn(ix, read, n)
      expect(buf.subarray(at, at + 20).toString().split('\n')[0]).toBe(lines[n] ?? '')
    }
  })

  it('monta o mesmo índice em blocos ou de uma vez', () => {
    const buf = Buffer.from('a\nbb\nccc\n'.repeat(1000))
    const whole = indexBuffer(buf, LF, { everyLines: 10 })
    const b = new IndexBuilder(0, LF, { everyLines: 10 })
    for (let i = 0; i < buf.length; i += 7) b.push(buf.subarray(i, i + 7), i)
    expect(b.index).toEqual(whole)
  })

  it('detecta a quebra de linha', () => {
    expect(detectBreaks(Buffer.from('a\r\nb\r\n'))).toEqual({ breakByte: LF, eol: 'CRLF' })
    expect(detectBreaks(Buffer.from('a\nb\n'))).toEqual({ breakByte: LF, eol: 'LF' })
    expect(detectBreaks(Buffer.from('a\rb\r'))).toEqual({ breakByte: CR, eol: 'CR' })
  })
})

describe('tabela de trechos', () => {
  it('troca linhas em sequência e mantém as contagens', async () => {
    const base = Buffer.from('0\n1\n2\n3\n4\n5\n6\n7\n8\n9')
    const work: Buffer[] = []
    const sources: Source[] = [{ path: 'base', index: indexBuffer(base, LF, { everyLines: 2 }) }]
    const data = (src: number) => (src === 0 ? base : work[src - 1]!)
    const read = async (src: number, pos: number, len: number) => data(src).subarray(pos, pos + len)
    let doc = new VirtualDoc(sources, { pieces: [{ src: 0, start: 0, end: base.length, firstLine: 0, breaks: 9 }], breakByte: LF }, read)
    const replace = async (from: number, to: number, text: string) => {
      const buf = Buffer.from(text)
      work.push(buf)
      sources.push({ path: 'w', index: indexBuffer(buf, LF) })
      const state = await doc.replaceLines(from, to, [{ src: sources.length - 1, start: 0, end: buf.length, firstLine: 0, breaks: sources[sources.length - 1]!.index.breaks }])
      doc = new VirtualDoc(sources, state, read)
    }
    await replace(2, 4, 'dois\ntres\nextra\n')
    expect((await doc.readRange(0, doc.size)).toString()).toBe('0\n1\ndois\ntres\nextra\n4\n5\n6\n7\n8\n9')
    expect(doc.lineCount).toBe(11)
    await replace(3, 4, 'TRES\n')
    await replace(10, 11, 'fim')
    await replace(0, 1, '')
    expect((await doc.readRange(0, doc.size)).toString()).toBe('1\ndois\nTRES\nextra\n4\n5\n6\n7\n8\nfim')
    expect(doc.lineCount).toBe(10)
    for (let n = 0; n < doc.lineCount; n++) {
      const at = await doc.lineStart(n)
      expect((await doc.readRange(at, 5)).toString().split('\n')[0]).toBe(['1', 'dois', 'TRES', 'extra', '4', '5', '6', '7', '8', 'fim'][n])
    }
  })
})

describe('sessão de arquivo grande', () => {
  it('lê janelas, edita, desfaz e grava', async () => {
    const lines = Array.from({ length: 20000 }, (_, i) => `linha ${i} laranja`)
    const s = await session(lines.join('\r\n') + '\r\n')
    expect(s.status()).toMatchObject({ lineCount: 20001, eol: 'CRLF', dirty: false })
    const w = await s.readWindow(10000, 4096)
    expect(w.fromLine).toBeLessThan(10000)
    expect(w.toLine).toBeGreaterThan(10000)
    const wl = w.text.split('\n')
    expect(wl.length).toBe(w.toLine - w.fromLine)
    expect(wl[10000 - w.fromLine]).toBe('linha 10000 laranja')
    const edited = wl.map((l) => (l === 'linha 10000 laranja' ? 'editada\nnova' : l)).join('\n')
    await s.commitWindow(w.fromLine, w.toLine, w.version, edited)
    expect(s.status()).toMatchObject({ lineCount: 20002, dirty: true, canUndo: true })
    const w2 = await s.readWindow(10001, 200)
    expect(w2.text.split('\n')[10001 - w2.fromLine]).toBe('nova')
    // Versão velha: conflito.
    await expect(s.commitWindow(w.fromLine, w.toLine, w.version, 'x')).rejects.toThrow('conflict')
    s.undo()
    expect(s.status()).toMatchObject({ lineCount: 20001, dirty: false })
    s.redo()
    await s.saveTo('op1', s.path)
    const saved = readFileSync(s.path, 'utf8')
    expect(saved).toBe([...lines.slice(0, 10000), 'editada', 'nova', ...lines.slice(10001)].join('\r\n') + '\r\n')
    expect(s.status()).toMatchObject({ dirty: false, canUndo: false })
    // Depois de gravar, o arquivo gravado é o novo original.
    const w3 = await s.readWindow(19999, 100)
    expect(w3.text.split('\n')[19999 - w3.fromLine]).toBe('linha 19998 laranja')
    await s.close()
  })

  it('localiza para frente e para trás, dando a volta', async () => {
    const s = await session('alfa\nbeta laranja\ngama\ndelta laranja e laranja\nfim')
    expect(await s.find('a', q('laranja'), 0, 0, false)).toEqual({ line: 1, column: 5, length: 7 })
    expect(await s.find('a', q('laranja'), 1, 6, false)).toEqual({ line: 3, column: 6, length: 7 })
    expect(await s.find('a', q('laranja'), 3, 7, false)).toEqual({ line: 3, column: 16, length: 7 })
    expect(await s.find('a', q('laranja'), 3, 17, false)).toEqual({ line: 1, column: 5, length: 7 })
    expect(await s.find('a', q('laranja'), 3, 16, true)).toEqual({ line: 3, column: 6, length: 7 })
    expect(await s.find('a', q('laranja'), 3, 6, true)).toEqual({ line: 1, column: 5, length: 7 })
    expect(await s.find('a', q('laranja'), 1, 5, true)).toEqual({ line: 3, column: 16, length: 7 })
    expect(await s.find('a', q('LARANJA', { matchCase: false }), 4, 0, true)).toEqual({ line: 3, column: 16, length: 7 })
    expect(await s.find('a', q('^g\\w+', { regex: true }), 0, 0, false)).toEqual({ line: 2, column: 0, length: 4 })
    expect(await s.find('a', q('nada'), 0, 0, false)).toBeNull()
    const all = await s.findAll('a', q('laranja'))
    expect(all.matches.map((m) => [m.line, m.column])).toEqual([[1, 5], [3, 6], [3, 16]])
  })

  it('busca para trás atravessa blocos e linhas CRLF', async () => {
    const lines = Array.from({ length: 400000 }, (_, i) => (i === 7 ? 'agulha aqui' : `palha ${i}`))
    const s = await session(lines.join('\r\n'))
    expect(await s.find('a', q('agulha'), 399999, 0, true)).toEqual({ line: 7, column: 0, length: 6 })
    expect(await s.find('a', q('agulha'), 8, 0, false)).toEqual({ line: 7, column: 0, length: 6 })
    expect(await s.find('a', q('palha 399999'), 0, 0, true)).toEqual({ line: 399999, column: 0, length: 12 })
  })

  it('substitui tudo, converte quebra de linha e calcula o hash', async () => {
    const s = await session('﻿um laranja\ndois\nlaranja três laranja\n')
    expect(s.status().encoding).toBe('UTF-8 BOM')
    expect(await s.replaceAll('a', q('laranja'), 'limão')).toBe(3)
    expect((await s.contentForTest()).toString()).toBe('um limão\ndois\nlimão três limão\n')
    expect(await s.replaceAll('a', q('(\\S+) (\\S+)', { regex: true }), '$2 $1')).toBe(2)
    expect((await s.contentForTest()).toString()).toBe('limão um\ndois\ntrês limão limão\n')
    await s.convertEol('a', 'CRLF')
    expect((await s.contentForTest()).toString()).toBe('limão um\r\ndois\r\ntrês limão limão\r\n')
    expect(s.status().eol).toBe('CRLF')
    const expected = createHash('sha256').update(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), await s.contentForTest()])).digest('hex')
    expect(await s.hash('a', 'sha256')).toBe(expected)
    s.undo()
    expect((await s.contentForTest()).toString()).toBe('limão um\ndois\ntrês limão limão\n')
    await s.saveTo('a', s.path)
    expect(readFileSync(s.path)).toEqual(Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), Buffer.from('limão um\ndois\ntrês limão limão\n')]))
  })

  it('janela de linha longa demais vem cortada', async () => {
    const s = await session('curta\n' + 'x'.repeat(9 * 1024 * 1024) + '\nfim')
    const w = await s.readWindow(1, 1024)
    expect(w.truncated).toBe(true)
    expect(w.fromLine).toBe(1)
    const w2 = await s.readWindow(2, 1024)
    expect(w2.truncated).toBe(false)
    expect(w2.text.split('\n').pop()).toBe('fim')
  })

  it('arquivo vazio e arquivo CR', async () => {
    const e = await session('')
    expect(e.status().lineCount).toBe(1)
    expect((await e.readWindow(0)).text).toBe('')
    await e.commitWindow(0, 1, (await e.readWindow(0)).version, 'novo\ntexto')
    expect((await e.contentForTest()).toString()).toBe(`novo${e.status().eol === 'CRLF' ? '\r\n' : '\n'}texto`)
    const c = await session('a\rb\rc')
    expect(c.status()).toMatchObject({ eol: 'CR', lineCount: 3 })
    const w = await c.readWindow(1)
    expect(w.text).toBe('a\nb\nc')
    await c.commitWindow(0, 3, w.version, 'a\nB\nc')
    expect((await c.contentForTest()).toString()).toBe('a\rB\rc')
  })
})
