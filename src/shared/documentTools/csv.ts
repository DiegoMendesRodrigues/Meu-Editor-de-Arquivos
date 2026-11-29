// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Ferramentas → Dados tabulares (CSV) → Validação CSV. Um leitor próprio no formato da RFC 4180 (campos entre
 * aspas com delimitadores, aspas duplicadas e quebras de linha dentro), com delimitador e aspas configuráveis:
 * nunca uma simples divisão por vírgula. A validação só lê o texto; o documento não é alterado.
 */
import { CSV_DELIMITERS, type CsvColumnInfo, type CsvDelimiter, type CsvOptions, type CsvReport, type ToolProblem } from './types'

export interface CsvRecord {
  fields: string[]
  /** Linha (a partir de 1) em que o registro começa. */
  line: number
  /** Campo entre aspas em cada posição (para inferir tipos: "123" entre aspas continua texto). */
  quoted: boolean[]
}

export interface CsvParseResult {
  records: CsvRecord[]
  problems: ToolProblem[]
  /** Linhas totalmente vazias (fora de aspas). */
  emptyLines: number[]
}

/** Limite de problemas listados (um arquivo todo errado não enche a memória). */
export const CSV_MAX_PROBLEMS = 1000

export function parseCsv(text: string, delimiter: CsvDelimiter, quote: '"' | "'" = '"'): CsvParseResult {
  const records: CsvRecord[] = []
  const problems: ToolProblem[] = []
  const emptyLines: number[] = []
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text
  let i = 0
  let line = 1
  let column = 1
  const problem = (severity: ToolProblem['severity'], code: string, l: number, c: number, params?: Record<string, string | number>): void => {
    if (problems.length < CSV_MAX_PROBLEMS) problems.push({ source: 'csv', severity, code, line: l, column: c, ...(params ? { params } : {}) })
  }
  const n = src.length
  while (i < n) {
    const recordLine = line
    const fields: string[] = []
    const quoted: boolean[] = []
    // Linha vazia (só a quebra).
    if (src[i] === '\n' || src[i] === '\r') {
      emptyLines.push(line)
      i += src[i] === '\r' && src[i + 1] === '\n' ? 2 : 1
      line++
      column = 1
      continue
    }
    let endOfRecord = false
    while (!endOfRecord) {
      let field = ''
      let isQuoted = false
      const fieldColumn = column
      if (src[i] === quote) {
        isQuoted = true
        i++
        column++
        let closed = false
        while (i < n) {
          const c = src[i]!
          if (c === quote) {
            if (src[i + 1] === quote) {
              field += quote
              i += 2
              column += 2
              continue
            }
            i++
            column++
            closed = true
            break
          }
          if (c === '\n') {
            line++
            column = 1
          } else column++
          field += c
          i++
        }
        if (!closed) {
          problem('error', 'csv.unclosedQuote', recordLine, fieldColumn)
          break
        }
        // Depois da aspa de fechamento só pode vir delimitador ou fim de linha.
        if (i < n && src[i] !== delimiter && src[i] !== '\n' && src[i] !== '\r') {
          problem('error', 'csv.textAfterQuote', line, column)
          while (i < n && src[i] !== delimiter && src[i] !== '\n' && src[i] !== '\r') {
            field += src[i]
            i++
            column++
          }
        }
      } else {
        while (i < n && src[i] !== delimiter && src[i] !== '\n' && src[i] !== '\r') {
          if (src[i] === quote) problem('warning', 'csv.quoteInField', line, column)
          field += src[i]
          i++
          column++
        }
      }
      fields.push(field)
      quoted.push(isQuoted)
      if (i >= n) endOfRecord = true
      else if (src[i] === delimiter) {
        i++
        column++
        // Delimitador no fim do arquivo: último campo vazio.
        if (i >= n) {
          fields.push('')
          quoted.push(false)
          endOfRecord = true
        }
      } else {
        i += src[i] === '\r' && src[i + 1] === '\n' ? 2 : 1
        line++
        column = 1
        endOfRecord = true
      }
    }
    records.push({ fields, line: recordLine, quoted })
  }
  return { records, problems, emptyLines }
}

/** Contagem de um delimitador por linha, fora de aspas (para detectar o provável delimitador). */
function delimiterCounts(text: string, delimiter: string, quote: string, maxLines: number): number[] {
  const counts: number[] = []
  let count = 0
  let inQuotes = false
  for (let i = 0; i < text.length && counts.length < maxLines; i++) {
    const c = text[i]
    if (c === quote) inQuotes = !inQuotes
    else if (!inQuotes && c === delimiter) count++
    else if (!inQuotes && c === '\n') {
      counts.push(count)
      count = 0
    }
  }
  if (counts.length < maxLines && count > 0) counts.push(count)
  return counts.filter((_, idx, all) => idx < all.length)
}

export function delimiterScores(text: string, quote: '"' | "'" = '"'): CsvReport['delimiterScores'] {
  return CSV_DELIMITERS.map((delimiter) => {
    const counts = delimiterCounts(text, delimiter, quote, 200).filter((c, idx, all) => !(c === 0 && idx === all.length - 1))
    const used = counts.filter((c) => c > 0)
    return { delimiter, lines: used.length, consistent: used.length > 0 && used.length === counts.length && used.every((c) => c === used[0]) }
  })
}

/** Delimitador provável: o mais consistente entre as primeiras linhas (vírgula, se nada aparecer). */
export function detectDelimiter(text: string, quote: '"' | "'" = '"'): CsvDelimiter {
  const scores = delimiterScores(text, quote)
  const best = [...scores].sort((a, b) => Number(b.consistent) - Number(a.consistent) || b.lines - a.lines)[0]
  return best && best.lines > 0 ? best.delimiter : ','
}

const NUMBER = /^[+-]?(\d+([.,]\d+)?|\.\d+)([eE][+-]?\d+)?$/
const DATE = /^\d{4}-\d{2}-\d{2}([ T]\d{2}:\d{2}(:\d{2})?)?$|^\d{2}\/\d{2}\/\d{4}$/

function inferType(values: { value: string; quoted: boolean }[]): CsvColumnInfo['inferredType'] {
  const filled = values.filter((v) => v.value.trim() !== '')
  if (filled.length === 0) return 'empty'
  if (filled.every((v) => !v.quoted && NUMBER.test(v.value.trim()))) return 'number'
  if (filled.every((v) => /^(true|false)$/i.test(v.value.trim()))) return 'boolean'
  if (filled.every((v) => DATE.test(v.value.trim()))) return 'date'
  return 'text'
}

export function validateCsv(text: string, options: CsvOptions): CsvReport {
  const detected = options.delimiter === null
  const delimiter = options.delimiter ?? detectDelimiter(text, options.quote)
  const parsed = parseCsv(text, delimiter, options.quote)
  const problems = [...parsed.problems]
  const add = (p: ToolProblem): void => {
    if (problems.length < CSV_MAX_PROBLEMS) problems.push(p)
  }
  const records = parsed.records
  // Número de colunas esperado: o do cabeçalho, ou o mais comum entre os registros.
  const histogram = new Map<number, number>()
  for (const r of records) histogram.set(r.fields.length, (histogram.get(r.fields.length) ?? 0) + 1)
  const mostCommon = [...histogram.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? 0
  const header = options.hasHeader ? records[0] : undefined
  const expected = header ? header.fields.length : mostCommon

  if (header) {
    const seen = new Map<string, number>()
    header.fields.forEach((name, idx) => {
      const clean = name.trim()
      if (!clean) add({ source: 'csv', severity: 'warning', code: 'csv.emptyHeader', params: { column: idx + 1 }, line: header.line, column: 1 })
      else if (seen.has(clean.toLowerCase())) add({ source: 'csv', severity: 'warning', code: 'csv.duplicateHeader', params: { name: clean, column: idx + 1 }, line: header.line, column: 1 })
      if (name !== clean && clean) add({ source: 'csv', severity: 'info', code: 'csv.headerSpaces', params: { name: clean }, line: header.line, column: 1 })
      seen.set(clean.toLowerCase(), idx)
    })
  }
  for (const r of records) {
    if (r === header) continue
    if (r.fields.length !== expected) {
      add({ source: 'csv', severity: 'error', code: r.fields.length > expected ? 'csv.tooManyFields' : 'csv.tooFewFields', params: { found: r.fields.length, expected }, line: r.line, column: 1 })
    }
  }
  if (options.reportEmptyLines) {
    // Linhas vazias no fim do arquivo (a quebra final) não contam.
    const lastRecordLine = records.length ? records[records.length - 1]!.line : 0
    for (const l of parsed.emptyLines) if (l < lastRecordLine) add({ source: 'csv', severity: 'warning', code: 'csv.emptyLine', line: l, column: 1 })
  }
  const body = header ? records.slice(1) : records
  const columns: CsvColumnInfo[] = Array.from({ length: expected }, (_, idx) => ({
    index: idx,
    name: header?.fields[idx]?.trim() || `${idx + 1}`,
    inferredType: inferType(body.slice(0, 5000).map((r) => ({ value: r.fields[idx] ?? '', quoted: r.quoted[idx] ?? false })))
  }))
  problems.sort((a, b) => a.line - b.line || a.column - b.column)
  return {
    valid: !problems.some((p) => p.severity === 'error'),
    problems,
    delimiter,
    detected,
    delimiterScores: delimiterScores(text, options.quote),
    rowCount: body.length,
    columnCount: expected,
    columns,
    columnHistogram: [...histogram.entries()].sort((a, b) => a[0] - b[0]).map(([c, rows]) => ({ columns: c, rows }))
  }
}

/** Monta um CSV (para exportar o resultado de uma consulta): aspas só quando o campo precisa. */
export function toCsv(rows: (string | number | null)[][], delimiter: CsvDelimiter = ',', eol = '\n'): string {
  const cell = (v: string | number | null): string => {
    const s = v === null ? '' : String(v)
    return s.includes(delimiter) || s.includes('"') || s.includes('\n') || s.includes('\r') ? `"${s.replace(/"/g, '""')}"` : s
  }
  return rows.map((r) => r.map(cell).join(delimiter)).join(eol) + eol
}

/** Nomes legíveis dos delimitadores (para a interface). */
export const delimiterLabel = (d: CsvDelimiter): string => (d === '\t' ? 'TAB' : d)
