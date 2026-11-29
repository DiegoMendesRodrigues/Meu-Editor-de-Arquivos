// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Ferramentas → Dados estruturados → XML: minificar, reindentar, validar e verificar a estrutura.
 *
 * Minificar e reindentar trabalham sobre os pedaços do texto (marcas, textos, comentários, CDATA, instruções e
 * DOCTYPE), sem montar a árvore: o que não for espaço entre marcas fica exatamente como estava.
 * Validar usa o @xmldom/xmldom, que não lê arquivos nem rede. O DOCTYPE é trocado por espaços antes da leitura
 * (mesmas linhas e colunas): nenhuma DTD é processada e nenhuma entidade externa é resolvida (sem XXE nem
 * expansão exponencial de entidades); a verificação avisa que ele foi ignorado.
 */
import { DOMParser } from '@xmldom/xmldom'
import { positionAt, type ToolProblem, type ValidationResult } from './types'

export const XML_TOOL_MAX_CHARS = 20 * 1024 * 1024

export type XmlToken =
  | { kind: 'open'; name: string; text: string; selfClosing: boolean }
  | { kind: 'close'; name: string; text: string }
  | { kind: 'text' | 'comment' | 'cdata' | 'pi' | 'doctype'; text: string }

/** Divide o XML em pedaços; um "<" sem fechamento vira texto (a validação aponta o erro). */
export function tokenizeXml(src: string): XmlToken[] {
  const tokens: XmlToken[] = []
  let i = 0
  const pushText = (end: number): void => {
    if (end > i) tokens.push({ kind: 'text', text: src.slice(i, end) })
    i = end
  }
  while (i < src.length) {
    const lt = src.indexOf('<', i)
    if (lt < 0) {
      pushText(src.length)
      break
    }
    pushText(lt)
    const rest = (prefix: string): boolean => src.startsWith(prefix, i)
    let end = -1
    let kind: XmlToken['kind'] = 'open'
    if (rest('<!--')) {
      kind = 'comment'
      const e = src.indexOf('-->', i + 4)
      end = e < 0 ? -1 : e + 3
    } else if (rest('<![CDATA[')) {
      kind = 'cdata'
      const e = src.indexOf(']]>', i + 9)
      end = e < 0 ? -1 : e + 3
    } else if (rest('<?')) {
      kind = 'pi'
      const e = src.indexOf('?>', i + 2)
      end = e < 0 ? -1 : e + 2
    } else if (/^<!DOCTYPE/i.test(src.slice(i, i + 9))) {
      kind = 'doctype'
      // O DOCTYPE pode ter um subconjunto interno entre colchetes, com ">" dentro.
      let depth = 0
      let quote: string | null = null
      for (let j = i + 9; j < src.length; j++) {
        const c = src[j]
        if (quote) {
          if (c === quote) quote = null
        } else if (c === '"' || c === "'") quote = c
        else if (c === '[') depth++
        else if (c === ']') depth--
        else if (c === '>' && depth <= 0) {
          end = j + 1
          break
        }
      }
    } else {
      let quote: string | null = null
      for (let j = i + 1; j < src.length; j++) {
        const c = src[j]
        if (quote) {
          if (c === quote) quote = null
        } else if (c === '"' || c === "'") quote = c
        else if (c === '<') break
        else if (c === '>') {
          end = j + 1
          break
        }
      }
      kind = src[i + 1] === '/' ? 'close' : 'open'
    }
    if (end < 0) {
      // Sem fechamento: o resto é texto.
      pushText(src.length)
      break
    }
    const text = src.slice(i, end)
    if (kind === 'open' || kind === 'close') {
      const name = /^<\/?\s*([^\s/>]+)/.exec(text)?.[1] ?? ''
      if (kind === 'open') tokens.push({ kind, name, text, selfClosing: /\/\s*>$/.test(text) })
      else tokens.push({ kind, name, text })
    } else tokens.push({ kind, text })
    i = end
  }
  return tokens
}

const isBlank = (t: string): boolean => /^[ \t\r\n]*$/.test(t)
const preserves = (openText: string): boolean | null => {
  const m = /\sxml:space\s*=\s*(["'])(preserve|default)\1/.exec(openText)
  return m ? m[2] === 'preserve' : null
}

/** Minificar: tira só o espaço entre marcas (fora de xml:space="preserve"); textos, CDATA e comentários ficam. */
export function minifyXml(src: string): string {
  const tokens = tokenizeXml(src)
  const preserveStack: boolean[] = [false]
  const out: string[] = []
  for (const tok of tokens) {
    const preserving = preserveStack[preserveStack.length - 1]!
    if (tok.kind === 'text') {
      if (isBlank(tok.text) && !preserving) continue
      out.push(tok.text)
      continue
    }
    out.push(tok.text)
    if (tok.kind === 'open' && !tok.selfClosing) preserveStack.push(preserves(tok.text) ?? preserving)
    else if (tok.kind === 'close' && preserveStack.length > 1) preserveStack.pop()
  }
  return out.join('')
}

/**
 * Aplicar indentação: cada marca numa linha, recuada pelo nível. Texto curto entre abertura e fechamento fica na
 * mesma linha (<a>texto</a>); textos com conteúdo, CDATA e xml:space="preserve" não são alterados por dentro.
 */
export function indentXml(src: string, indent: number | 'tab', eol = '\n'): string {
  const unit = indent === 'tab' ? '\t' : ' '.repeat(Math.max(1, Math.min(16, indent)))
  const tokens = tokenizeXml(src)
  const out: string[] = []
  let level = 0
  const preserveStack: boolean[] = [false]
  const pad = (): string => unit.repeat(Math.max(0, level))
  for (let k = 0; k < tokens.length; k++) {
    const tok = tokens[k]!
    const preserving = preserveStack[preserveStack.length - 1]!
    if (preserving) {
      out.push(tok.text)
      if (tok.kind === 'open' && !tok.selfClosing) {
        preserveStack.push(preserves(tok.text) ?? true)
        level++
      } else if (tok.kind === 'close') {
        preserveStack.pop()
        level--
      }
      continue
    }
    if (tok.kind === 'text') {
      if (isBlank(tok.text)) continue
      // Texto entre abertura e fechamento do mesmo elemento: fica junto da abertura.
      const prev = out.length > 0 ? tokens[k - 1] : undefined
      const next = tokens[k + 1]
      if (prev?.kind === 'open' && next?.kind === 'close' && !tok.text.includes('\n')) {
        out.push(tok.text.trim())
        continue
      }
      out.push(eol, pad(), tok.text.trim())
      continue
    }
    if (tok.kind === 'close') {
      level--
      const prev = tokens[k - 1]
      const prevPrev = tokens[k - 2]
      const inlineText = prev?.kind === 'text' && !isBlank(prev.text) && !prev.text.includes('\n') && prevPrev?.kind === 'open'
      const emptyElement = prev?.kind === 'open' && !prev.selfClosing
      if (inlineText || emptyElement) out.push(tok.text)
      else out.push(out.length ? eol : '', pad(), tok.text)
      preserveStack.pop()
      continue
    }
    out.push(out.length ? eol : '', pad(), tok.text)
    if (tok.kind === 'open' && !tok.selfClosing) {
      level++
      preserveStack.push(preserves(tok.text) ?? false)
    }
  }
  return out.join('') + eol
}

/** Troca o DOCTYPE por espaços (as quebras de linha ficam, para as posições não mudarem). */
export function blankDoctype(src: string): { text: string; doctype: { offset: number; hasExternal: boolean; hasEntities: boolean } | null } {
  let offset = 0
  let doctype: { offset: number; hasExternal: boolean; hasEntities: boolean } | null = null
  const parts: string[] = []
  for (const tok of tokenizeXml(src)) {
    if (tok.kind === 'doctype' && !doctype) {
      doctype = { offset, hasExternal: /\b(SYSTEM|PUBLIC)\b/.test(tok.text), hasEntities: /<!ENTITY/i.test(tok.text) }
      parts.push(tok.text.replace(/[^\r\n]/g, ' '))
    } else parts.push(tok.text)
    offset += tok.text.length
  }
  return { text: parts.join(''), doctype }
}

const POSITION = /line:(\d+),col:(\d+)/

/** Valida se o XML é bem formado. Nada externo é lido. */
export function validateXml(src: string): ValidationResult {
  if (src.length > XML_TOOL_MAX_CHARS) return { valid: false, problems: [{ source: 'xml', severity: 'error', code: 'xml.tooLarge', line: 1, column: 1 }] }
  const text = src.replace(/^﻿/, '')
  const problems: ToolProblem[] = []
  const blank = blankDoctype(text)
  if (blank.doctype) {
    const pos = positionAt(text, blank.doctype.offset)
    problems.push({ source: 'xml', severity: blank.doctype.hasExternal || blank.doctype.hasEntities ? 'warning' : 'info', code: blank.doctype.hasExternal || blank.doctype.hasEntities ? 'xml.doctypeEntities' : 'xml.doctypeIgnored', line: pos.line, column: pos.column })
  }
  if (!text.trim()) return { valid: false, problems: [{ source: 'xml', severity: 'error', code: 'xml.empty', line: 1, column: 1 }] }
  let fatal = false
  const report = (severity: 'error' | 'warning', msg: string): void => {
    const m = POSITION.exec(msg)
    const message = msg.replace(/\n?@#\[line:\d+,col:\d+\]/g, '').replace(/^\[xmldom [^\]]*\]\s*/, '').trim()
    problems.push({ source: 'xml', severity, code: 'xml.parser', params: { detail: message.slice(0, 300) }, line: m ? Number(m[1]) : 1, column: m ? Number(m[2]) : 1 })
  }
  try {
    const doc = new DOMParser({
      onError: (level: string, msg: string) => {
        if (level === 'warning') report('warning', msg)
        else {
          fatal = true
          report('error', msg)
        }
      }
    }).parseFromString(blank.text, 'text/xml')
    if (!doc || !doc.documentElement) {
      if (!fatal) problems.push({ source: 'xml', severity: 'error', code: 'xml.noRoot', line: 1, column: 1 })
      fatal = true
    }
  } catch (err) {
    if (!problems.some((p) => p.severity === 'error')) report('error', err instanceof Error ? err.message : String(err))
    fatal = true
  }
  return { valid: !fatal && !problems.some((p) => p.severity === 'error'), problems }
}

export interface XmlStructure extends ValidationResult {
  root: string | null
  elements: number
  attributes: number
  maxDepth: number
  namespaces: string[]
}

/**
 * Verificar estrutura: além de bem formado, confere marcas sem par (com a linha), prefixos de namespace
 * não declarados e atributos repetidos, e resume a árvore (raiz, elementos, profundidade).
 */
export function checkXmlStructure(src: string): XmlStructure {
  const base = validateXml(src)
  const text = src.replace(/^﻿/, '')
  const problems = [...base.problems]
  const stack: { name: string; offset: number; prefixes: Set<string> }[] = []
  const namespaces = new Set<string>()
  let elements = 0
  let attributes = 0
  let maxDepth = 0
  let root: string | null = null
  let offset = 0
  let roots = 0
  for (const tok of tokenizeXml(text)) {
    const here = offset
    offset += tok.text.length
    if (tok.kind === 'open') {
      elements++
      if (stack.length === 0) {
        roots++
        if (!root) root = tok.name
        else if (roots === 2) {
          const pos = positionAt(text, here)
          problems.push({ source: 'xml', severity: 'error', code: 'xml.multipleRoots', line: pos.line, column: pos.column })
        }
      }
      const attrs = [...tok.text.matchAll(/\s([^\s=/>]+)\s*=\s*(["'])([\s\S]*?)\2/g)]
      attributes += attrs.length
      const seen = new Set<string>()
      const prefixes = new Set<string>(stack.length ? stack[stack.length - 1]!.prefixes : ['xml'])
      for (const [, name, , value] of attrs) {
        if (seen.has(name!)) {
          const pos = positionAt(text, here)
          problems.push({ source: 'xml', severity: 'error', code: 'xml.duplicateAttribute', params: { name: name! }, line: pos.line, column: pos.column })
        }
        seen.add(name!)
        if (name === 'xmlns') namespaces.add(value!)
        else if (name!.startsWith('xmlns:')) {
          prefixes.add(name!.slice(6))
          namespaces.add(value!)
        }
      }
      const used = [tok.name, ...attrs.map((a) => a[1]!).filter((n) => !n.startsWith('xmlns'))]
      for (const qname of used) {
        const colon = qname.indexOf(':')
        if (colon > 0 && !prefixes.has(qname.slice(0, colon))) {
          const pos = positionAt(text, here)
          problems.push({ source: 'xml', severity: 'warning', code: 'xml.undeclaredPrefix', params: { prefix: qname.slice(0, colon) }, line: pos.line, column: pos.column })
        }
      }
      if (!tok.selfClosing) {
        stack.push({ name: tok.name, offset: here, prefixes })
        maxDepth = Math.max(maxDepth, stack.length)
      } else maxDepth = Math.max(maxDepth, stack.length + 1)
    } else if (tok.kind === 'close') {
      const top = stack[stack.length - 1]
      if (!top) {
        const pos = positionAt(text, here)
        problems.push({ source: 'xml', severity: 'error', code: 'xml.unexpectedClose', params: { name: tok.name }, line: pos.line, column: pos.column })
      } else if (top.name !== tok.name) {
        const pos = positionAt(text, here)
        problems.push({ source: 'xml', severity: 'error', code: 'xml.mismatchedClose', params: { name: tok.name, expected: top.name }, line: pos.line, column: pos.column })
        // Tenta resincronizar com um elemento aberto de mesmo nome.
        const idx = stack.map((s) => s.name).lastIndexOf(tok.name)
        if (idx >= 0) stack.length = idx
      } else stack.pop()
    }
  }
  for (const open of stack) {
    const pos = positionAt(text, open.offset)
    problems.push({ source: 'xml', severity: 'error', code: 'xml.unclosed', params: { name: open.name }, line: pos.line, column: pos.column })
  }
  // Os erros do analisador e os da verificação podem apontar o mesmo lugar: tira os repetidos.
  const unique = problems.filter((p, idx) => problems.findIndex((q) => q.code === p.code && q.line === p.line && q.column === p.column) === idx)
  return { valid: base.valid && !unique.some((p) => p.severity === 'error'), problems: unique, root, elements, attributes, maxDepth, namespaces: [...namespaces] }
}
