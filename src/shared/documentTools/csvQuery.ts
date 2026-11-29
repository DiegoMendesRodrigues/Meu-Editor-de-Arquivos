// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Ferramentas → Dados tabulares (CSV) → Consultas CSV: um interpretador SQL próprio (só SELECT) sobre a tabela
 * lógica `data`, montada a partir do documento CSV ativo.
 *
 * Por que não SQLite (sql.js) ou DuckDB-WASM: os dois somam megabytes ao pacote, exigem carregar WebAssembly no
 * Renderer e trazem recursos que aqui seriam só risco (ATTACH, extensões, funções de arquivo). Este interpretador
 * só conhece a tabela `data`: não há comando que leia ou grave arquivos, carregue extensões ou use a rede.
 *
 * Suporta: SELECT [DISTINCT] colunas/expressões [AS apelido], FROM data, WHERE, GROUP BY, HAVING, ORDER BY
 * (nome, apelido ou posição; ASC/DESC), LIMIT/OFFSET; operadores = <> != < <= > >= LIKE IN BETWEEN IS NULL
 * AND OR NOT + - * / % ||; CASE WHEN; funções COUNT, SUM, AVG, MIN, MAX, UPPER, LOWER, LENGTH, TRIM, ROUND, ABS,
 * COALESCE, IFNULL, SUBSTR, REPLACE, CAST(x AS INTEGER|REAL|TEXT).
 */
import type { CsvCell, CsvQueryResult } from './types'

export class SqlError extends Error {
  constructor(
    readonly code: string,
    readonly params: Record<string, string | number> = {}
  ) {
    super(code)
  }
}

type Token = { t: 'num' | 'str' | 'id' | 'op' | 'kw'; v: string; pos: number }

const KEYWORDS = new Set([
  'SELECT', 'DISTINCT', 'FROM', 'WHERE', 'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET', 'AS',
  'AND', 'OR', 'NOT', 'LIKE', 'IN', 'BETWEEN', 'IS', 'NULL', 'TRUE', 'FALSE', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'ALL'
])

function tokenize(sql: string): Token[] {
  const tokens: Token[] = []
  let i = 0
  while (i < sql.length) {
    const c = sql[i]!
    if (/\s/.test(c)) {
      i++
      continue
    }
    if (c === '-' && sql[i + 1] === '-') {
      while (i < sql.length && sql[i] !== '\n') i++
      continue
    }
    const start = i
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(sql[i + 1] ?? ''))) {
      const m = /^(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?/.exec(sql.slice(i))!
      tokens.push({ t: 'num', v: m[0], pos: start })
      i += m[0].length
      continue
    }
    if (c === "'") {
      let s = ''
      i++
      for (;;) {
        if (i >= sql.length) throw new SqlError('sql.unterminatedString')
        if (sql[i] === "'") {
          if (sql[i + 1] === "'") {
            s += "'"
            i += 2
            continue
          }
          i++
          break
        }
        s += sql[i]
        i++
      }
      tokens.push({ t: 'str', v: s, pos: start })
      continue
    }
    if (c === '"' || c === '`' || c === '[') {
      // Aspas de fechamento repetidas ("" ou ``) valem como o próprio caractere dentro do nome.
      const close = c === '[' ? ']' : c
      let name = ''
      let j = i + 1
      for (;;) {
        const end = sql.indexOf(close, j)
        if (end < 0) throw new SqlError('sql.unterminatedIdentifier')
        name += sql.slice(j, end)
        if (close !== ']' && sql[end + 1] === close) {
          name += close
          j = end + 2
          continue
        }
        j = end + 1
        break
      }
      tokens.push({ t: 'id', v: name, pos: start })
      i = j
      continue
    }
    if (/[A-Za-z_À-￿]/.test(c)) {
      const m = /^[A-Za-z_À-￿][\wÀ-￿]*/.exec(sql.slice(i))!
      const upper = m[0].toUpperCase()
      tokens.push(KEYWORDS.has(upper) ? { t: 'kw', v: upper, pos: start } : { t: 'id', v: m[0], pos: start })
      i += m[0].length
      continue
    }
    const two = sql.slice(i, i + 2)
    if (['<=', '>=', '<>', '!=', '||', '=='].includes(two)) {
      tokens.push({ t: 'op', v: two === '==' ? '=' : two, pos: start })
      i += 2
      continue
    }
    if ('=<>+-*/%(),;.'.includes(c)) {
      tokens.push({ t: 'op', v: c, pos: start })
      i++
      continue
    }
    throw new SqlError('sql.unexpectedChar', { char: c })
  }
  return tokens
}

type Expr =
  | { k: 'lit'; v: CsvCell | boolean }
  | { k: 'col'; name: string }
  | { k: 'star' }
  | { k: 'un'; op: '-' | 'NOT'; e: Expr }
  | { k: 'bin'; op: string; a: Expr; b: Expr }
  | { k: 'fn'; name: string; args: Expr[]; distinct: boolean; star: boolean }
  | { k: 'in'; e: Expr; list: Expr[]; not: boolean }
  | { k: 'between'; e: Expr; lo: Expr; hi: Expr; not: boolean }
  | { k: 'isnull'; e: Expr; not: boolean }
  | { k: 'like'; e: Expr; pattern: Expr; not: boolean }
  | { k: 'case'; base: Expr | null; whens: { when: Expr; then: Expr }[]; otherwise: Expr | null }
  | { k: 'cast'; e: Expr; to: string }

interface Query {
  distinct: boolean
  select: { e: Expr; alias: string | null }[]
  where: Expr | null
  groupBy: Expr[]
  having: Expr | null
  orderBy: { e: Expr; desc: boolean }[]
  limit: number | null
  offset: number
}

const AGGREGATES = new Set(['COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'TOTAL', 'GROUP_CONCAT'])
const SCALARS = new Set(['UPPER', 'LOWER', 'LENGTH', 'TRIM', 'LTRIM', 'RTRIM', 'ROUND', 'ABS', 'COALESCE', 'IFNULL', 'SUBSTR', 'SUBSTRING', 'REPLACE', 'NULLIF'])

function parse(sql: string): Query {
  const tokens = tokenize(sql)
  let p = 0
  const peek = (): Token | undefined => tokens[p]
  const isKw = (v: string): boolean => peek()?.t === 'kw' && peek()!.v === v
  const isOp = (v: string): boolean => peek()?.t === 'op' && peek()!.v === v
  const near = (): string => peek()?.v ?? 'EOF'
  const expectKw = (v: string): void => {
    if (!isKw(v)) throw new SqlError('sql.expected', { expected: v, near: near() })
    p++
  }
  const expectOp = (v: string): void => {
    if (!isOp(v)) throw new SqlError('sql.expected', { expected: v, near: near() })
    p++
  }

  const primary = (): Expr => {
    const tok = peek()
    if (!tok) throw new SqlError('sql.unexpectedEnd')
    if (tok.t === 'num') {
      p++
      return { k: 'lit', v: Number(tok.v) }
    }
    if (tok.t === 'str') {
      p++
      return { k: 'lit', v: tok.v }
    }
    if (tok.t === 'kw') {
      if (tok.v === 'NULL') return p++, { k: 'lit', v: null }
      if (tok.v === 'TRUE') return p++, { k: 'lit', v: 1 }
      if (tok.v === 'FALSE') return p++, { k: 'lit', v: 0 }
      if (tok.v === 'NOT') {
        p++
        return { k: 'un', op: 'NOT', e: comparison() }
      }
      if (tok.v === 'CASE') {
        p++
        const base = isKw('WHEN') ? null : expr()
        const whens: { when: Expr; then: Expr }[] = []
        while (isKw('WHEN')) {
          p++
          const when = expr()
          expectKw('THEN')
          whens.push({ when, then: expr() })
        }
        if (whens.length === 0) throw new SqlError('sql.expected', { expected: 'WHEN', near: near() })
        let otherwise: Expr | null = null
        if (isKw('ELSE')) {
          p++
          otherwise = expr()
        }
        expectKw('END')
        return { k: 'case', base, whens, otherwise }
      }
      throw new SqlError('sql.syntax', { near: tok.v })
    }
    if (tok.t === 'op' && tok.v === '(') {
      p++
      const e = expr()
      expectOp(')')
      return e
    }
    if (tok.t === 'op' && tok.v === '*') {
      p++
      return { k: 'star' }
    }
    if (tok.t === 'id') {
      p++
      if (isOp('(')) {
        p++
        const name = tok.v.toUpperCase()
        if (name === 'CAST') {
          const e = expr()
          expectKw('AS')
          const to = peek()
          if (!to || to.t !== 'id') throw new SqlError('sql.syntax', { near: near() })
          p++
          expectOp(')')
          return { k: 'cast', e, to: to.v.toUpperCase() }
        }
        if (!AGGREGATES.has(name) && !SCALARS.has(name)) throw new SqlError('sql.unknownFunction', { name: tok.v })
        let distinct = false
        let star = false
        const args: Expr[] = []
        if (isKw('DISTINCT')) {
          p++
          distinct = true
        }
        if (isOp('*')) {
          p++
          star = true
        } else if (!isOp(')')) {
          args.push(expr())
          while (isOp(',')) {
            p++
            args.push(expr())
          }
        }
        expectOp(')')
        return { k: 'fn', name, args, distinct, star }
      }
      // data.coluna: o nome da tabela é ignorado.
      if (isOp('.') && tokens[p + 1]?.t === 'id') {
        p++
        const col = tokens[p++]!
        return { k: 'col', name: col.v }
      }
      return { k: 'col', name: tok.v }
    }
    throw new SqlError('sql.syntax', { near: tok.v })
  }
  const unary = (): Expr => {
    if (isOp('-')) {
      p++
      return { k: 'un', op: '-', e: unary() }
    }
    if (isOp('+')) {
      p++
      return unary()
    }
    return primary()
  }
  const multiplicative = (): Expr => {
    let a = unary()
    while (isOp('*') || isOp('/') || isOp('%')) {
      const op = tokens[p++]!.v
      a = { k: 'bin', op, a, b: unary() }
    }
    return a
  }
  const additive = (): Expr => {
    let a = multiplicative()
    while (isOp('+') || isOp('-') || isOp('||')) {
      const op = tokens[p++]!.v
      a = { k: 'bin', op, a, b: multiplicative() }
    }
    return a
  }
  const comparison = (): Expr => {
    const a = additive()
    const tok = peek()
    if (tok?.t === 'op' && ['=', '<>', '!=', '<', '<=', '>', '>='].includes(tok.v)) {
      p++
      return { k: 'bin', op: tok.v === '!=' ? '<>' : tok.v, a, b: additive() }
    }
    let not = false
    if (isKw('NOT') && tokens[p + 1]?.t === 'kw' && ['LIKE', 'IN', 'BETWEEN'].includes(tokens[p + 1]!.v)) {
      p++
      not = true
    }
    if (isKw('LIKE')) {
      p++
      return { k: 'like', e: a, pattern: additive(), not }
    }
    if (isKw('IN')) {
      p++
      expectOp('(')
      const list = [expr()]
      while (isOp(',')) {
        p++
        list.push(expr())
      }
      expectOp(')')
      return { k: 'in', e: a, list, not }
    }
    if (isKw('BETWEEN')) {
      p++
      const lo = additive()
      expectKw('AND')
      return { k: 'between', e: a, lo, hi: additive(), not }
    }
    if (isKw('IS')) {
      p++
      let isNot = false
      if (isKw('NOT')) {
        p++
        isNot = true
      }
      expectKw('NULL')
      return { k: 'isnull', e: a, not: isNot }
    }
    return a
  }
  const notExpr = (): Expr => {
    if (isKw('NOT')) {
      p++
      return { k: 'un', op: 'NOT', e: notExpr() }
    }
    return comparison()
  }
  const andExpr = (): Expr => {
    let a = notExpr()
    while (isKw('AND')) {
      p++
      a = { k: 'bin', op: 'AND', a, b: notExpr() }
    }
    return a
  }
  function expr(): Expr {
    let a = andExpr()
    while (isKw('OR')) {
      p++
      a = { k: 'bin', op: 'OR', a, b: andExpr() }
    }
    return a
  }
  const integer = (): number => {
    const tok = peek()
    if (tok?.t !== 'num' || !/^\d+$/.test(tok.v)) throw new SqlError('sql.expectedNumber', { near: near() })
    p++
    return Number(tok.v)
  }

  if (!isKw('SELECT')) throw new SqlError('sql.onlySelect')
  p++
  const q: Query = { distinct: false, select: [], where: null, groupBy: [], having: null, orderBy: [], limit: null, offset: 0 }
  if (isKw('DISTINCT')) {
    p++
    q.distinct = true
  } else if (isKw('ALL')) p++
  do {
    if (q.select.length) p++
    const e = expr()
    let alias: string | null = null
    if (isKw('AS')) {
      p++
      const a = peek()
      if (!a || (a.t !== 'id' && a.t !== 'str')) throw new SqlError('sql.syntax', { near: near() })
      p++
      alias = a.v
    } else if (peek()?.t === 'id') alias = tokens[p++]!.v
    q.select.push({ e, alias })
  } while (isOp(','))
  if (isKw('FROM')) {
    p++
    const table = peek()
    if (!table || table.t !== 'id') throw new SqlError('sql.syntax', { near: near() })
    if (table.v.toLowerCase() !== 'data') throw new SqlError('sql.unknownTable', { name: table.v })
    p++
    if (isKw('AS')) p++
    if (peek()?.t === 'id') p++ // apelido da tabela
  }
  if (isKw('WHERE')) {
    p++
    q.where = expr()
  }
  if (isKw('GROUP')) {
    p++
    expectKw('BY')
    q.groupBy.push(expr())
    while (isOp(',')) {
      p++
      q.groupBy.push(expr())
    }
  }
  if (isKw('HAVING')) {
    p++
    q.having = expr()
  }
  if (isKw('ORDER')) {
    p++
    expectKw('BY')
    do {
      if (q.orderBy.length) p++
      const e = expr()
      let desc = false
      if (isKw('ASC')) p++
      else if (isKw('DESC')) {
        p++
        desc = true
      }
      q.orderBy.push({ e, desc })
    } while (isOp(','))
  }
  if (isKw('LIMIT')) {
    p++
    q.limit = integer()
    if (isKw('OFFSET')) {
      p++
      q.offset = integer()
    } else if (isOp(',')) {
      // LIMIT deslocamento, quantidade (forma do SQLite/MySQL).
      p++
      q.offset = q.limit
      q.limit = integer()
    }
  }
  if (isOp(';')) p++
  if (p < tokens.length) throw new SqlError('sql.syntax', { near: near() })
  return q
}

// ---------------------------------------------------------------- Execução

type Value = CsvCell

const NUMERIC = /^[+-]?(\d+(\.\d+)?|\.\d+)([eE][+-]?\d+)?$/

/** Célula do CSV: vazia vira NULL; número sem aspas vira número. */
export function cellValue(raw: string, quoted: boolean): Value {
  if (raw === '' && !quoted) return null
  const trimmed = raw.trim()
  if (!quoted && NUMERIC.test(trimmed)) return Number(trimmed)
  return raw
}

const truthy = (v: Value): boolean => v !== null && v !== 0 && v !== '' && v !== '0'
const toNum = (v: Value): number | null => (v === null ? null : typeof v === 'number' ? v : NUMERIC.test(v.trim()) ? Number(v.trim()) : null)

function compare(a: Value, b: Value): number | null {
  if (a === null || b === null) return null
  const na = toNum(a)
  const nb = toNum(b)
  if (na !== null && nb !== null) return na < nb ? -1 : na > nb ? 1 : 0
  const sa = String(a)
  const sb = String(b)
  return sa < sb ? -1 : sa > sb ? 1 : 0
}

/** Para ORDER BY: NULL primeiro, depois números, depois textos (como no SQLite). */
function sortCompare(a: Value, b: Value): number {
  if (a === null || b === null) return a === b ? 0 : a === null ? -1 : 1
  const ta = typeof a === 'number' ? 0 : 1
  const tb = typeof b === 'number' ? 0 : 1
  if (ta !== tb) return ta - tb
  return a < b ? -1 : a > b ? 1 : 0
}

function likeRegex(pattern: string): RegExp {
  let src = ''
  for (const c of pattern) src += c === '%' ? '[\\s\\S]*' : c === '_' ? '[\\s\\S]' : c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  return new RegExp(`^${src}$`, 'i')
}

const hasAggregate = (e: Expr): boolean => {
  switch (e.k) {
    case 'fn':
      return AGGREGATES.has(e.name) || e.args.some(hasAggregate)
    case 'un':
      return hasAggregate(e.e)
    case 'bin':
      return hasAggregate(e.a) || hasAggregate(e.b)
    case 'in':
      return hasAggregate(e.e) || e.list.some(hasAggregate)
    case 'between':
      return hasAggregate(e.e) || hasAggregate(e.lo) || hasAggregate(e.hi)
    case 'isnull':
    case 'cast':
      return hasAggregate(e.e)
    case 'like':
      return hasAggregate(e.e) || hasAggregate(e.pattern)
    case 'case':
      return (!!e.base && hasAggregate(e.base)) || e.whens.some((w) => hasAggregate(w.when) || hasAggregate(w.then)) || (!!e.otherwise && hasAggregate(e.otherwise))
    default:
      return false
  }
}

interface Ctx {
  row: Value[]
  /** Linhas do grupo (consultas com agregação). */
  group: Value[][] | null
}

export interface CsvTable {
  columns: string[]
  rows: Value[][]
}

export interface CsvQueryOptions {
  maxRows: number
  /** Chamado a cada lote de linhas (a thread usa para conferir o tempo). */
  onProgress?: () => void
}

/** Executa a consulta sobre a tabela `data`. */
export function runCsvQuery(table: CsvTable, sql: string, options: CsvQueryOptions): CsvQueryResult {
  const started = Date.now()
  const q = parse(sql)
  const colIndex = new Map<string, number>()
  table.columns.forEach((c, idx) => {
    if (!colIndex.has(c.toLowerCase())) colIndex.set(c.toLowerCase(), idx)
  })
  const resolveCol = (name: string): number => {
    const idx = colIndex.get(name.toLowerCase())
    if (idx === undefined) throw new SqlError('sql.unknownColumn', { name })
    return idx
  }
  // Confere os nomes de coluna antes de executar (o erro aparece mesmo sem linhas).
  const checkCols = (e: Expr | null): void => {
    if (!e) return
    const walk = (x: Expr): void => {
      if (x.k === 'col') resolveCol(x.name)
      else if (x.k === 'un' || x.k === 'isnull' || x.k === 'cast') walk(x.e)
      else if (x.k === 'bin') (walk(x.a), walk(x.b))
      else if (x.k === 'fn') x.args.forEach(walk)
      else if (x.k === 'in') (walk(x.e), x.list.forEach(walk))
      else if (x.k === 'between') (walk(x.e), walk(x.lo), walk(x.hi))
      else if (x.k === 'like') (walk(x.e), walk(x.pattern))
      else if (x.k === 'case') (x.base && walk(x.base), x.whens.forEach((w) => (walk(w.when), walk(w.then))), x.otherwise && walk(x.otherwise))
    }
    walk(e)
  }
  const aliases = new Set(q.select.map((s) => s.alias?.toLowerCase()).filter(Boolean) as string[])
  q.select.forEach((s) => checkCols(s.e))
  checkCols(q.where)
  q.groupBy.forEach(checkCols)
  // HAVING e ORDER BY podem usar apelidos.
  const checkOrAlias = (e: Expr | null): void => {
    if (e && e.k === 'col' && aliases.has(e.name.toLowerCase())) return
    if (e && e.k !== 'lit') checkCols(e)
  }
  checkOrAlias(q.having)
  q.orderBy.forEach((o) => checkOrAlias(o.e))
  if (q.where && hasAggregate(q.where)) throw new SqlError('sql.aggregateInWhere')

  const evaluate = (e: Expr, ctx: Ctx): Value => {
    switch (e.k) {
      case 'lit':
        return typeof e.v === 'boolean' ? (e.v ? 1 : 0) : e.v
      case 'col':
        return ctx.row[resolveCol(e.name)] ?? null
      case 'star':
        throw new SqlError('sql.syntax', { near: '*' })
      case 'un': {
        const v = evaluate(e.e, ctx)
        if (e.op === 'NOT') return v === null ? null : truthy(v) ? 0 : 1
        const n = toNum(v)
        return n === null ? null : -n
      }
      case 'bin': {
        if (e.op === 'AND') {
          const a = evaluate(e.a, ctx)
          if (a !== null && !truthy(a)) return 0
          const b = evaluate(e.b, ctx)
          if (b !== null && !truthy(b)) return 0
          return a === null || b === null ? null : 1
        }
        if (e.op === 'OR') {
          const a = evaluate(e.a, ctx)
          if (a !== null && truthy(a)) return 1
          const b = evaluate(e.b, ctx)
          if (b !== null && truthy(b)) return 1
          return a === null || b === null ? null : 0
        }
        const a = evaluate(e.a, ctx)
        const b = evaluate(e.b, ctx)
        if (e.op === '||') return a === null || b === null ? null : `${a}${b}`
        if (['+', '-', '*', '/', '%'].includes(e.op)) {
          const na = toNum(a)
          const nb = toNum(b)
          if (na === null || nb === null) return null
          if (e.op === '+') return na + nb
          if (e.op === '-') return na - nb
          if (e.op === '*') return na * nb
          if (nb === 0) return null
          return e.op === '/' ? na / nb : na % nb
        }
        const c = compare(a, b)
        if (c === null) return null
        return (e.op === '=' ? c === 0 : e.op === '<>' ? c !== 0 : e.op === '<' ? c < 0 : e.op === '<=' ? c <= 0 : e.op === '>' ? c > 0 : c >= 0) ? 1 : 0
      }
      case 'in': {
        const v = evaluate(e.e, ctx)
        if (v === null) return null
        const found = e.list.some((x) => compare(v, evaluate(x, ctx)) === 0)
        return found !== e.not ? 1 : 0
      }
      case 'between': {
        const v = evaluate(e.e, ctx)
        const lo = compare(v, evaluate(e.lo, ctx))
        const hi = compare(v, evaluate(e.hi, ctx))
        if (lo === null || hi === null) return null
        return (lo >= 0 && hi <= 0) !== e.not ? 1 : 0
      }
      case 'isnull':
        return (evaluate(e.e, ctx) === null) !== e.not ? 1 : 0
      case 'like': {
        const v = evaluate(e.e, ctx)
        const pat = evaluate(e.pattern, ctx)
        if (v === null || pat === null) return null
        return likeRegex(String(pat)).test(String(v)) !== e.not ? 1 : 0
      }
      case 'case': {
        const base = e.base ? evaluate(e.base, ctx) : undefined
        for (const w of e.whens) {
          const cond = evaluate(w.when, ctx)
          if (base !== undefined ? compare(base, cond) === 0 : cond !== null && truthy(cond)) return evaluate(w.then, ctx)
        }
        return e.otherwise ? evaluate(e.otherwise, ctx) : null
      }
      case 'cast': {
        const v = evaluate(e.e, ctx)
        if (v === null) return null
        if (e.to === 'INTEGER' || e.to === 'INT') return Math.trunc(toNum(v) ?? 0)
        if (e.to === 'REAL' || e.to === 'NUMERIC' || e.to === 'FLOAT' || e.to === 'DOUBLE') return toNum(v) ?? 0
        return String(v)
      }
      case 'fn': {
        if (AGGREGATES.has(e.name)) {
          const rows = ctx.group ?? [ctx.row]
          if (e.name === 'COUNT' && e.star) return rows.length
          let values = rows.map((r) => evaluate(e.args[0] ?? { k: 'lit', v: null }, { row: r, group: null })).filter((v) => v !== null)
          if (e.distinct) values = [...new Map(values.map((v) => [`${typeof v}:${v}`, v])).values()]
          if (e.name === 'COUNT') return values.length
          if (e.name === 'GROUP_CONCAT') {
            const sep = e.args[1] ? String(evaluate(e.args[1], ctx) ?? ',') : ','
            return values.length ? values.join(sep) : null
          }
          if (e.name === 'MIN' || e.name === 'MAX') {
            if (!values.length) return null
            return values.reduce((m, v) => ((e.name === 'MIN' ? sortCompare(v, m) < 0 : sortCompare(v, m) > 0) ? v : m))
          }
          const nums = values.map(toNum).filter((n): n is number => n !== null)
          if (e.name === 'TOTAL') return nums.reduce((s, n) => s + n, 0)
          if (!nums.length) return null
          const sum = nums.reduce((s, n) => s + n, 0)
          return e.name === 'SUM' ? sum : sum / nums.length
        }
        const args = e.args.map((a) => evaluate(a, ctx))
        const s = (v: Value): string => (v === null ? '' : String(v))
        switch (e.name) {
          case 'UPPER':
            return args[0] === null ? null : s(args[0]!).toUpperCase()
          case 'LOWER':
            return args[0] === null ? null : s(args[0]!).toLowerCase()
          case 'LENGTH':
            return args[0] === null ? null : [...s(args[0]!)].length
          case 'TRIM':
            return args[0] === null ? null : s(args[0]!).trim()
          case 'LTRIM':
            return args[0] === null ? null : s(args[0]!).trimStart()
          case 'RTRIM':
            return args[0] === null ? null : s(args[0]!).trimEnd()
          case 'ABS': {
            const n = toNum(args[0] ?? null)
            return n === null ? null : Math.abs(n)
          }
          case 'ROUND': {
            const n = toNum(args[0] ?? null)
            const d = Math.max(0, Math.min(15, toNum(args[1] ?? 0) ?? 0))
            return n === null ? null : Math.round(n * 10 ** d) / 10 ** d
          }
          case 'COALESCE':
          case 'IFNULL':
            return args.find((v) => v !== null) ?? null
          case 'NULLIF':
            return compare(args[0] ?? null, args[1] ?? null) === 0 ? null : (args[0] ?? null)
          case 'SUBSTR':
          case 'SUBSTRING': {
            if (args[0] === null) return null
            const chars = [...s(args[0]!)]
            const start = Math.max(1, toNum(args[1] ?? 1) ?? 1)
            const len = args[2] === undefined ? chars.length : Math.max(0, toNum(args[2]) ?? 0)
            return chars.slice(start - 1, start - 1 + len).join('')
          }
          case 'REPLACE':
            return args[0] === null ? null : s(args[0]!).split(s(args[1] ?? '')).join(s(args[2] ?? ''))
        }
        throw new SqlError('sql.unknownFunction', { name: e.name })
      }
    }
  }

  // Projeção: "*" vira todas as colunas.
  const projection: { e: Expr; name: string }[] = []
  for (const item of q.select) {
    if (item.e.k === 'star') table.columns.forEach((c) => projection.push({ e: { k: 'col', name: c }, name: c }))
    else projection.push({ e: item.e, name: item.alias ?? exprName(item.e) })
  }
  const grouped = q.groupBy.length > 0 || projection.some((s) => hasAggregate(s.e)) || (q.having !== null && hasAggregate(q.having))

  // WHERE
  const filtered: Value[][] = []
  let counter = 0
  for (const row of table.rows) {
    if (++counter % 5000 === 0) options.onProgress?.()
    if (!q.where || truthy(evaluate(q.where, { row, group: null }) ?? 0)) filtered.push(row)
  }

  // Contextos de saída (uma linha ou um grupo).
  let contexts: Ctx[]
  if (grouped) {
    const groups = new Map<string, Value[][]>()
    for (const row of filtered) {
      const key = JSON.stringify(q.groupBy.map((g) => evaluate(g, { row, group: null })))
      const list = groups.get(key)
      if (list) list.push(row)
      else groups.set(key, [row])
    }
    // Sem GROUP BY e sem linhas, a agregação devolve uma linha (COUNT(*) = 0).
    if (groups.size === 0 && q.groupBy.length === 0) groups.set('[]', [])
    contexts = [...groups.values()].map((rows) => ({ row: rows[0] ?? table.columns.map(() => null), group: rows }))
  } else contexts = filtered.map((row) => ({ row, group: null }))

  const aliasIndex = new Map(projection.map((p, idx) => [p.name.toLowerCase(), idx]))
  const resolveOutput = (e: Expr, out: Value[], ctx: Ctx): Value => {
    if (e.k === 'col' && aliasIndex.has(e.name.toLowerCase()) && !colIndex.has(e.name.toLowerCase())) return out[aliasIndex.get(e.name.toLowerCase())!] ?? null
    if (e.k === 'col' && aliasIndex.has(e.name.toLowerCase()) && grouped) return out[aliasIndex.get(e.name.toLowerCase())!] ?? null
    if (e.k === 'lit' && typeof e.v === 'number' && Number.isInteger(e.v) && e.v >= 1 && e.v <= out.length) return out[e.v - 1] ?? null
    return evaluate(e, ctx)
  }

  let output: { out: Value[]; keys: Value[] }[] = []
  for (const ctx of contexts) {
    const out = projection.map((p) => evaluate(p.e, ctx))
    if (q.having && !truthy(resolveOutput(q.having, out, ctx) ?? 0)) continue
    output.push({ out, keys: q.orderBy.map((o) => resolveOutput(o.e, out, ctx)) })
  }
  if (q.distinct) {
    const seen = new Set<string>()
    output = output.filter((r) => {
      const key = JSON.stringify(r.out)
      if (seen.has(key)) return false
      seen.add(key)
      return true
    })
  }
  if (q.orderBy.length) {
    output.sort((a, b) => {
      for (let k = 0; k < q.orderBy.length; k++) {
        const c = sortCompare(a.keys[k] ?? null, b.keys[k] ?? null)
        if (c !== 0) return q.orderBy[k]!.desc ? -c : c
      }
      return 0
    })
  }
  const sliced = output.slice(q.offset, q.limit === null ? undefined : q.offset + q.limit)
  const rows = sliced.slice(0, options.maxRows).map((r) => r.out)
  return { columns: projection.map((p) => p.name), rows, rowCount: sliced.length, truncated: sliced.length > options.maxRows, elapsedMs: Date.now() - started }
}

function exprName(e: Expr): string {
  switch (e.k) {
    case 'col':
      return e.name
    case 'lit':
      return e.v === null ? 'NULL' : String(e.v)
    case 'fn':
      return `${e.name}(${e.star ? '*' : `${e.distinct ? 'DISTINCT ' : ''}${e.args.map(exprName).join(', ')}`})`
    case 'bin':
      return `${exprName(e.a)} ${e.op} ${exprName(e.b)}`
    case 'un':
      return `${e.op === 'NOT' ? 'NOT ' : '-'}${exprName(e.e)}`
    case 'cast':
      return `CAST(${exprName(e.e)} AS ${e.to})`
    default:
      return 'expr'
  }
}

/** Identificador SQL entre aspas duplas quando precisa (espaços, acentos, palavras reservadas). */
export function quoteIdentifier(name: string): string {
  return /^[A-Za-z_][A-Za-z0-9_]*$/.test(name) && !KEYWORDS.has(name.toUpperCase()) ? name : `"${name.replace(/"/g, '""')}"`
}

/** Texto SQL (entre aspas simples) ou número, para os filtros montados na interface visual. */
export function sqlLiteral(value: string): string {
  return NUMERIC.test(value.trim()) ? value.trim() : `'${value.replace(/'/g, "''")}'`
}

export interface VisualQuery {
  columns: string[]
  filters: { column: string; op: '=' | '<>' | '<' | '<=' | '>' | '>=' | 'LIKE' | 'NOT LIKE' | 'IS NULL' | 'IS NOT NULL' | 'CONTAINS'; value: string }[]
  groupBy: string | null
  orderBy: { column: string; desc: boolean } | null
  limit: number | null
}

/** Monta o SQL da interface visual (colunas, filtros, agrupamento, ordenação e limite). */
export function buildVisualSql(v: VisualQuery): string {
  const cols = v.groupBy
    ? [quoteIdentifier(v.groupBy), 'COUNT(*) AS total']
    : v.columns.length
      ? v.columns.map(quoteIdentifier)
      : ['*']
  const where = v.filters
    .filter((f) => f.column)
    .map((f) => {
      const c = quoteIdentifier(f.column)
      if (f.op === 'IS NULL' || f.op === 'IS NOT NULL') return `${c} ${f.op}`
      if (f.op === 'CONTAINS') return `${c} LIKE ${sqlLiteral(`%${f.value}%`)}`
      return `${c} ${f.op} ${f.op.includes('LIKE') ? `'${f.value.replace(/'/g, "''")}'` : sqlLiteral(f.value)}`
    })
  const parts = [`SELECT ${cols.join(', ')}`, 'FROM data']
  if (where.length) parts.push(`WHERE ${where.join(' AND ')}`)
  if (v.groupBy) parts.push(`GROUP BY ${quoteIdentifier(v.groupBy)}`)
  if (v.orderBy?.column) parts.push(`ORDER BY ${quoteIdentifier(v.orderBy.column)}${v.orderBy.desc ? ' DESC' : ''}`)
  if (v.limit && v.limit > 0) parts.push(`LIMIT ${Math.floor(v.limit)}`)
  return parts.join('\n')
}
