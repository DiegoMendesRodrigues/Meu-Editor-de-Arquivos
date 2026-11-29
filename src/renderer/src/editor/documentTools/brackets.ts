// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Editar → Delimitadores. A inserção automática de pares (ao digitar) já é do Monaco (autoClosingBrackets,
 * autoClosingQuotes) e não é refeita aqui. Estas funções acham os pares de parênteses, colchetes, chaves e
 * aspas do texto, ignorando os que estão dentro de textos e de comentários da linguagem.
 */

export interface BracketPair {
  open: number
  /** Posição do caractere de fechamento. */
  close: number
  openChar: string
  closeChar: string
}

const OPEN: Record<string, string> = { '(': ')', '[': ']', '{': '}' }
const CLOSE: Record<string, string> = { ')': '(', ']': '[', '}': '{' }

interface CommentStyle {
  line: string[]
  block: [string, string][]
  quotes: string[]
}

const HASH = ['python', 'ruby', 'shell', 'powershell', 'perl', 'r', 'julia', 'elixir', 'yaml', 'toml', 'ini', 'hcl', 'graphql']

export function commentStyle(language: string): CommentStyle {
  if (language === 'html' || language === 'xml' || language === 'markdown') return { line: [], block: [['<!--', '-->']], quotes: ['"', "'"] }
  if (language === 'plaintext' || language === 'latex') return { line: [], block: [], quotes: ['"'] }
  if (language === 'sql') return { line: ['--'], block: [['/*', '*/']], quotes: ["'", '"'] }
  if (language === 'lua') return { line: ['--'], block: [['--[[', ']]']], quotes: ["'", '"'] }
  if (HASH.includes(language)) return { line: ['#'], block: language === 'powershell' ? [['<#', '#>']] : [], quotes: ["'", '"', ...(language === 'shell' ? ['`'] : [])] }
  if (language === 'css' || language === 'scss' || language === 'less') return { line: language === 'css' ? [] : ['//'], block: [['/*', '*/']], quotes: ["'", '"'] }
  if (language === 'bat') return { line: [], block: [], quotes: ['"'] }
  const quotes = ['"', "'"]
  if (['javascript', 'typescript', 'go', 'kotlin', 'dart'].includes(language)) quotes.push('`')
  return { line: ['//'], block: [['/*', '*/']], quotes }
}

/** Pares do texto: delimitadores fora de textos e comentários, e os próprios textos entre aspas. */
export function findPairs(text: string, language = 'plaintext'): BracketPair[] {
  const style = commentStyle(language)
  const pairs: BracketPair[] = []
  const stack: { char: string; at: number }[] = []
  let i = 0
  const n = text.length
  outer: while (i < n) {
    for (const lc of style.line) {
      if (text.startsWith(lc, i)) {
        const end = text.indexOf('\n', i)
        i = end < 0 ? n : end
        continue outer
      }
    }
    for (const [bo, bc] of style.block) {
      if (text.startsWith(bo, i)) {
        const end = text.indexOf(bc, i + bo.length)
        i = end < 0 ? n : end + bc.length
        continue outer
      }
    }
    const c = text[i]!
    if (style.quotes.includes(c)) {
      // Apóstrofo no meio de palavra (it's, d'água) não abre texto em texto simples.
      if (c === "'" && language === 'plaintext' && /\w/.test(text[i - 1] ?? '')) {
        i++
        continue
      }
      let j = i + 1
      while (j < n) {
        const d = text[j]!
        if (d === '\\') {
          j += 2
          continue
        }
        if (d === c) break
        // Aspas simples e duplas não atravessam linhas (exceto a crase dos templates).
        if (d === '\n' && c !== '`') break
        j++
      }
      if (j < n && text[j] === c) {
        pairs.push({ open: i, close: j, openChar: c, closeChar: c })
        i = j + 1
      } else i = j
      continue
    }
    if (OPEN[c]) stack.push({ char: c, at: i })
    else if (CLOSE[c]) {
      // Fecha com o último aberto do mesmo tipo (um fechamento sem par é ignorado).
      for (let k = stack.length - 1; k >= 0; k--) {
        if (stack[k]!.char === CLOSE[c]) {
          pairs.push({ open: stack[k]!.at, close: i, openChar: stack[k]!.char, closeChar: c })
          stack.length = k
          break
        }
      }
    }
    i++
  }
  return pairs.sort((a, b) => a.open - b.open)
}

/** Par mais interno que envolve a posição (cursor entre a abertura e o fechamento, inclusive junto deles). */
export function enclosingPair(pairs: BracketPair[], offset: number): BracketPair | null {
  let best: BracketPair | null = null
  for (const p of pairs) {
    if (p.open < offset && offset <= p.close && (!best || p.open > best.open)) best = p
  }
  return best
}

/** Par do delimitador junto do cursor (antes ou depois dele), para "Localizar delimitador correspondente". */
export function matchingBracket(pairs: BracketPair[], offset: number): { from: number; to: number } | null {
  for (const at of [offset, offset - 1]) {
    for (const p of pairs) {
      if (p.openChar === p.closeChar) continue
      if (p.open === at) return { from: at, to: p.close }
      if (p.close === at) return { from: at, to: p.open }
    }
  }
  const inside = enclosingPair(pairs.filter((p) => p.openChar !== p.closeChar), offset)
  return inside ? { from: inside.open, to: inside.close } : null
}

export const WRAP_PAIRS = {
  parentheses: ['(', ')'],
  square: ['[', ']'],
  curly: ['{', '}'],
  doubleQuote: ['"', '"'],
  singleQuote: ["'", "'"],
  backtick: ['`', '`']
} as const

export type WrapKind = keyof typeof WRAP_PAIRS
