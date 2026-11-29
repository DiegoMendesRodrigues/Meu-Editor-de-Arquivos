// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Tipos das ferramentas de documento (JSON, XML, CSV, análise de código e navegação de símbolos), usados no
 * Renderer, na thread de ferramentas do Renderer e na thread do Main que analisa a pasta aberta.
 * As mensagens são códigos (`code` + `params`), traduzidos só na interface.
 */

export type ProblemSeverity = 'error' | 'warning' | 'info'

export interface DocumentPosition {
  line: number
  column: number
}

export interface ToolProblem {
  /** Origem do problema (json, xml, csv, text, monaco...). */
  source: string
  severity: ProblemSeverity
  /** Código da regra ou do erro; também é a chave do texto traduzido (`problem.<code>`). */
  code: string
  /** Parâmetros do texto traduzido. */
  params?: Record<string, string | number>
  /** Texto já pronto (diagnósticos do Monaco, que já vêm no idioma do editor). */
  message?: string
  line: number
  column: number
}

export interface ValidationResult {
  valid: boolean
  problems: ToolProblem[]
}

export type CsvDelimiter = ',' | ';' | '\t' | '|'
export const CSV_DELIMITERS: CsvDelimiter[] = [',', ';', '\t', '|']

export interface CsvOptions {
  /** null = detectar. */
  delimiter: CsvDelimiter | null
  quote: '"' | "'"
  hasHeader: boolean
  /** Linhas vazias contam como problema (aviso). */
  reportEmptyLines: boolean
}

export const DEFAULT_CSV_OPTIONS: CsvOptions = { delimiter: null, quote: '"', hasHeader: true, reportEmptyLines: true }

export interface CsvColumnInfo {
  index: number
  name: string
  inferredType: 'text' | 'number' | 'boolean' | 'date' | 'empty'
}

export interface CsvReport extends ValidationResult {
  delimiter: CsvDelimiter
  /** O delimitador foi detectado (true) ou escolhido pelo usuário (false). */
  detected: boolean
  /** Quantas linhas usam cada delimitador candidato (fora de aspas), para "Verificar delimitadores". */
  delimiterScores: { delimiter: CsvDelimiter; lines: number; consistent: boolean }[]
  rowCount: number
  columnCount: number
  columns: CsvColumnInfo[]
  /** Quantidade de registros por número de colunas ("3 colunas: 120 registros"). */
  columnHistogram: { columns: number; rows: number }[]
}

export type CsvCell = string | number | null

export interface CsvQueryResult {
  columns: string[]
  rows: CsvCell[][]
  rowCount: number
  truncated: boolean
  elapsedMs: number
}

export interface SymbolInfo {
  name: string
  /** function, class, method, variable, constant, interface, type, struct, enum, module, heading, key, element... */
  kind: string
  line: number
  column: number
  /** Caminho do arquivo (índice da pasta) ou vazio para o documento atual. */
  path?: string
}

/** Regras do analisador de texto (Ferramentas → Análise de código → Configurar analisadores). */
export interface LintSettings {
  syntax: boolean
  monaco: boolean
  trailingWhitespace: boolean
  mixedIndentation: boolean
  longLines: boolean
  maxLineLength: number
  todoComments: boolean
  finalNewline: boolean
}

export const DEFAULT_LINT_SETTINGS: LintSettings = {
  syntax: true,
  monaco: true,
  trailingWhitespace: true,
  mixedIndentation: true,
  longLines: false,
  maxLineLength: 120,
  todoComments: true,
  finalNewline: false
}

/** Posição (linha e coluna, a partir de 1) de um deslocamento no texto. */
export function positionAt(text: string, offset: number): DocumentPosition {
  let line = 1
  let lineStart = 0
  const end = Math.min(offset, text.length)
  for (let i = 0; i < end; i++) {
    if (text.charCodeAt(i) === 10) {
      line++
      lineStart = i + 1
    }
  }
  return { line, column: end - lineStart + 1 }
}
