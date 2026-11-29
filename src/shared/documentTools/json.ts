// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Ferramentas → Dados estruturados → JSON. Um analisador próprio (JSON estrito, RFC 8259) guarda o texto original
 * de cada número e de cada texto: formatar, minificar e ordenar não mudam valores (nem números grandes como
 * 12345678901234567890, que o JSON.parse arredondaria). Os erros vêm com linha e coluna.
 */
import { positionAt, type ToolProblem, type ValidationResult } from './types'

/** `at`: deslocamento do nó no texto (para apontar linha e coluna); ausente nos nós criados pela ordenação. */
export type JsonNode =
  | { type: 'object'; members: { key: string; value: JsonNode; at?: number }[]; at?: number }
  | { type: 'array'; items: JsonNode[]; at?: number }
  /** `raw`: o texto exatamente como estava no documento (com as aspas, no caso de textos). */
  | { type: 'string' | 'number' | 'literal'; raw: string; at?: number }

export class JsonSyntaxError extends Error {
  constructor(
    readonly code: string,
    readonly offset: number,
    readonly params: Record<string, string | number> = {}
  ) {
    super(code)
  }
}

/** Profundidade máxima (um JSON com milhares de "[" aninhados não estoura a pilha). */
const MAX_DEPTH = 2000

export function parseJson(text: string): JsonNode {
  let i = 0
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text
  const offsetBase = src === text ? 0 : 1
  const fail = (code: string, at = i, params: Record<string, string | number> = {}): never => {
    throw new JsonSyntaxError(code, at + offsetBase, params)
  }
  const ws = (): void => {
    while (i < src.length) {
      const c = src.charCodeAt(i)
      if (c === 32 || c === 9 || c === 10 || c === 13) i++
      else break
    }
  }
  const str = (): string => {
    const start = i
    i++ // "
    while (i < src.length) {
      const c = src.charCodeAt(i)
      if (c === 34) {
        i++
        return src.slice(start, i)
      }
      if (c === 92) {
        const n = src[i + 1]
        if (n === 'u') {
          if (!/^[0-9a-fA-F]{4}$/.test(src.slice(i + 2, i + 6))) fail('json.badEscape', i)
          i += 6
        } else if (n !== undefined && '"\\/bfnrt'.includes(n)) i += 2
        else fail('json.badEscape', i)
        continue
      }
      if (c < 0x20) fail('json.controlChar', i)
      i++
    }
    return fail('json.unterminatedString', start)
  }
  const num = (): string => {
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(src.slice(i, i + 400))
    if (!m || m[0] === '-' || m[0] === '') fail('json.badNumber')
    // Número seguido de dígito ou letra (01, 1a) é inválido.
    const next = src[i + m![0].length]
    if (next !== undefined && /[0-9A-Za-z.]/.test(next)) fail('json.badNumber')
    i += m![0].length
    return m![0]
  }
  const value = (depth: number): JsonNode => {
    if (depth > MAX_DEPTH) fail('json.tooDeep')
    ws()
    const c = src[i]
    const at = i + offsetBase
    if (c === '{') {
      i++
      const members: { key: string; value: JsonNode; at: number }[] = []
      ws()
      if (src[i] === '}') {
        i++
        return { type: 'object', members, at }
      }
      for (;;) {
        ws()
        if (src[i] !== '"') fail(src[i] === '}' ? 'json.trailingComma' : 'json.expectedKey')
        const keyAt = i + offsetBase
        const key = str()
        ws()
        if (src[i] !== ':') fail('json.expectedColon')
        i++
        members.push({ key, value: value(depth + 1), at: keyAt })
        ws()
        if (src[i] === ',') {
          i++
          continue
        }
        if (src[i] === '}') {
          i++
          return { type: 'object', members, at }
        }
        fail(i >= src.length ? 'json.unexpectedEnd' : 'json.expectedCommaOrBrace')
      }
    }
    if (c === '[') {
      i++
      const items: JsonNode[] = []
      ws()
      if (src[i] === ']') {
        i++
        return { type: 'array', items, at }
      }
      for (;;) {
        ws()
        if (src[i] === ']') fail('json.trailingComma')
        items.push(value(depth + 1))
        ws()
        if (src[i] === ',') {
          i++
          continue
        }
        if (src[i] === ']') {
          i++
          return { type: 'array', items, at }
        }
        fail(i >= src.length ? 'json.unexpectedEnd' : 'json.expectedCommaOrBracket')
      }
    }
    if (c === '"') return { type: 'string', raw: str(), at }
    if (c === '-' || (c !== undefined && c >= '0' && c <= '9')) return { type: 'number', raw: num(), at }
    for (const word of ['true', 'false', 'null']) {
      if (src.startsWith(word, i)) {
        i += word.length
        return { type: 'literal', raw: word, at }
      }
    }
    if (i >= src.length) return fail('json.unexpectedEnd')
    return fail('json.unexpectedToken', i, { token: src[i]! })
  }
  ws()
  if (i >= src.length) fail('json.empty', 0)
  const root = value(0)
  ws()
  if (i < src.length) fail('json.extraContent')
  return root
}

export interface JsonFormatOptions {
  /** Espaços por nível, ou 'tab'. */
  indent: number | 'tab'
  sortKeys?: boolean
}

const keyText = (raw: string): string => {
  try {
    return JSON.parse(raw) as string
  } catch {
    return raw
  }
}

function sortedMembers(members: { key: string; value: JsonNode }[]): { key: string; value: JsonNode }[] {
  return [...members].sort((a, b) => {
    const ka = keyText(a.key)
    const kb = keyText(b.key)
    return ka < kb ? -1 : ka > kb ? 1 : 0
  })
}

/** Texto do nó com a indentação pedida (indent 0 = minificado). */
export function stringifyJson(node: JsonNode, options: JsonFormatOptions | 'minify'): string {
  const minify = options === 'minify'
  const unit = minify ? '' : options.indent === 'tab' ? '\t' : ' '.repeat(Math.max(0, Math.min(16, options.indent)))
  const sort = !minify && !!options.sortKeys
  const parts: string[] = []
  const write = (n: JsonNode, level: number): void => {
    if (n.type === 'object') {
      if (n.members.length === 0) return void parts.push('{}')
      const members = sort ? sortedMembers(n.members) : n.members
      parts.push('{')
      members.forEach((m, idx) => {
        if (idx > 0) parts.push(',')
        if (!minify) parts.push('\n', unit.repeat(level + 1))
        parts.push(m.key, minify ? ':' : ': ')
        write(m.value, level + 1)
      })
      if (!minify) parts.push('\n', unit.repeat(level))
      parts.push('}')
      return
    }
    if (n.type === 'array') {
      if (n.items.length === 0) return void parts.push('[]')
      parts.push('[')
      n.items.forEach((item, idx) => {
        if (idx > 0) parts.push(',')
        if (!minify) parts.push('\n', unit.repeat(level + 1))
        write(item, level + 1)
      })
      if (!minify) parts.push('\n', unit.repeat(level))
      parts.push(']')
      return
    }
    parts.push(n.raw)
  }
  write(node, 0)
  return parts.join('')
}

/** Ordena as chaves de todos os objetos (só quando o usuário pede), mantendo os valores como estão. */
export function sortJsonKeys(node: JsonNode): JsonNode {
  if (node.type === 'object') return { type: 'object', members: sortedMembers(node.members).map((m) => ({ key: m.key, value: sortJsonKeys(m.value) })) }
  if (node.type === 'array') return { type: 'array', items: node.items.map(sortJsonKeys) }
  return node
}

export function jsonProblem(err: unknown, text: string): ToolProblem {
  if (err instanceof JsonSyntaxError) {
    const pos = positionAt(text, err.offset)
    return { source: 'json', severity: 'error', code: err.code, params: err.params, line: pos.line, column: pos.column }
  }
  return { source: 'json', severity: 'error', code: 'json.invalid', line: 1, column: 1 }
}

/** Validação sintática; também avisa sobre chaves repetidas no mesmo objeto. */
export function validateJson(text: string): ValidationResult {
  let root: JsonNode
  try {
    root = parseJson(text)
  } catch (err) {
    return { valid: false, problems: [jsonProblem(err, text)] }
  }
  const problems: ToolProblem[] = []
  const duplicates = new Set<string>()
  const visit = (n: JsonNode): void => {
    if (n.type === 'object') {
      const seen = new Set<string>()
      for (const m of n.members) {
        const k = keyText(m.key)
        if (seen.has(k)) duplicates.add(k)
        seen.add(k)
        visit(m.value)
      }
    } else if (n.type === 'array') n.items.forEach(visit)
  }
  visit(root)
  for (const key of duplicates) {
    // Posição da segunda ocorrência da chave (aproximada pela busca textual).
    const quoted = JSON.stringify(key)
    const first = text.indexOf(quoted + ':') >= 0 ? text.indexOf(quoted) : -1
    const second = first >= 0 ? text.indexOf(quoted, first + quoted.length) : -1
    const pos = positionAt(text, Math.max(0, second))
    problems.push({ source: 'json', severity: 'warning', code: 'json.duplicateKey', params: { key }, line: pos.line, column: pos.column })
  }
  return { valid: true, problems }
}

/** Transformações de Ferramentas → JSON (formatar, minificar e ordenar). Lança JsonSyntaxError se o JSON for inválido. */
export function formatJson(text: string, options: JsonFormatOptions): string {
  return stringifyJson(parseJson(text), options)
}

export function minifyJson(text: string): string {
  return stringifyJson(parseJson(text), 'minify')
}

export function sortJson(text: string, indent: number | 'tab'): string {
  return stringifyJson(sortJsonKeys(parseJson(text)), { indent })
}

/** Escapar: o texto vira o conteúdo de um texto JSON (sem as aspas das pontas). */
export function escapeJsonString(text: string): string {
  return JSON.stringify(text).slice(1, -1)
}

/** Desescapar: o inverso (aceita o texto com ou sem as aspas das pontas). Lança JsonSyntaxError se for inválido. */
export function unescapeJsonString(text: string): string {
  const quoted = text.length >= 2 && text.startsWith('"') && text.endsWith('"') ? text : `"${text}"`
  const node = parseJson(quoted)
  if (node.type !== 'string') throw new JsonSyntaxError('json.badEscape', 0)
  return JSON.parse(node.raw) as string
}

/**
 * Deslocamento do valor apontado por um JSON Pointer ("/itens/0/nome") — para levar um erro do JSON Schema à
 * linha certa. Devolve o deslocamento do nó mais fundo encontrado.
 */
export function locatePointer(root: JsonNode, pointer: string): number {
  const parts = pointer === '' ? [] : pointer.replace(/^\//, '').split('/').map((p) => p.replace(/~1/g, '/').replace(/~0/g, '~'))
  let node: JsonNode = root
  let at = root.at ?? 0
  for (const part of parts) {
    if (node.type === 'object') {
      const member = [...node.members].reverse().find((m) => keyText(m.key) === part)
      if (!member) break
      node = member.value
      at = member.at ?? node.at ?? at
    } else if (node.type === 'array') {
      const item = node.items[Number(part)]
      if (!item) break
      node = item
      at = node.at ?? at
    } else break
  }
  return at
}
