// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Ferramentas → Análise de código: os provedores locais de análise. Cada provedor diz as linguagens que atende e
 * devolve problemas com severidade, linha, coluna e código da regra. Nada é executado nem enviado para fora:
 * - sintaxe: JSON (analisador próprio), XML (@xmldom/xmldom, sem DTD) e CSV (leitor RFC 4180);
 * - estilo (qualquer texto): espaços no fim da linha, recuo misturado, linhas longas, TODO/FIXME e quebra final.
 * Os diagnósticos do Monaco (JavaScript, TypeScript, CSS, HTML e JSON) entram pelo Renderer.
 */
import { validateCsv } from './csv'
import { validateJson } from './json'
import { checkXmlStructure } from './xml'
import { DEFAULT_CSV_OPTIONS, type LintSettings, type ToolProblem } from './types'

export interface LintInput {
  text: string
  language: string
  /** Nome do arquivo (para reconhecer CSV, que no editor é texto simples). */
  name: string
}

export interface LintProvider {
  id: string
  /** Linguagens atendidas; '*' = qualquer texto. */
  languages: string[] | '*'
  enabled(settings: LintSettings): boolean
  lint(input: LintInput, settings: LintSettings): ToolProblem[]
}

/** Limite de problemas por arquivo. */
export const LINT_MAX_PROBLEMS = 2000

export const isCsvName = (name: string): boolean => /\.(csv|tsv|tab|psv)$/i.test(name)

const syntaxProviders: LintProvider[] = [
  { id: 'json', languages: ['json'], enabled: (s) => s.syntax, lint: ({ text }) => validateJson(text).problems },
  { id: 'xml', languages: ['xml'], enabled: (s) => s.syntax, lint: ({ text }) => checkXmlStructure(text).problems },
  {
    id: 'csv',
    languages: '*',
    enabled: (s) => s.syntax,
    lint: ({ text, name }) => (isCsvName(name) ? validateCsv(text, { ...DEFAULT_CSV_OPTIONS, delimiter: /\.tsv$|\.tab$/i.test(name) ? '\t' : /\.psv$/i.test(name) ? '|' : null }).problems : [])
  }
]

const textProvider: LintProvider = {
  id: 'text',
  languages: '*',
  enabled: () => true,
  lint: ({ text, language, name }, s) => {
    const problems: ToolProblem[] = []
    const lines = text.split(/\r\n|\n|\r/)
    // Makefile e Go usam tabulação de propósito; Markdown usa dois espaços no fim como quebra de linha.
    const tabsExpected = language === 'go' || /(^|[\\/])makefile$/i.test(name)
    let spaces = 0
    let tabs = 0
    for (const line of lines) {
      const lead = /^[ \t]*/.exec(line)![0]
      if (lead.startsWith('\t')) tabs++
      else if (lead.startsWith(' ') && lead.length >= 2) spaces++
    }
    const majority = tabs > spaces ? '\t' : ' '
    for (let n = 0; n < lines.length && problems.length < LINT_MAX_PROBLEMS; n++) {
      const line = lines[n]!
      if (s.trailingWhitespace && /[ \t]+$/.test(line) && line.trim() !== '' && !(language === 'markdown' && /\S {2}$/.test(line))) {
        problems.push({ source: 'text', severity: 'info', code: 'lint.trailingWhitespace', line: n + 1, column: line.trimEnd().length + 1 })
      }
      if (s.mixedIndentation && !tabsExpected && !isCsvName(name)) {
        const lead = /^[ \t]*/.exec(line)![0]
        if (/ \t|\t /.test(lead)) problems.push({ source: 'text', severity: 'warning', code: 'lint.mixedIndentation', line: n + 1, column: 1 })
        else if (lead && line.trim() && lead[0] !== majority && tabs > 0 && spaces > 0) problems.push({ source: 'text', severity: 'info', code: majority === '\t' ? 'lint.spacesIndent' : 'lint.tabsIndent', line: n + 1, column: 1 })
      }
      if (s.longLines && [...line].length > s.maxLineLength) {
        problems.push({ source: 'text', severity: 'info', code: 'lint.longLine', params: { length: [...line].length, max: s.maxLineLength }, line: n + 1, column: s.maxLineLength + 1 })
      }
      if (s.todoComments) {
        const m = /\b(TODO|FIXME|XXX|HACK)\b/.exec(line)
        if (m) problems.push({ source: 'text', severity: 'info', code: 'lint.todo', params: { tag: m[1]! }, line: n + 1, column: m.index + 1 })
      }
    }
    if (s.finalNewline && text.length > 0 && !/[\r\n]$/.test(text)) {
      problems.push({ source: 'text', severity: 'info', code: 'lint.finalNewline', line: lines.length, column: lines[lines.length - 1]!.length + 1 })
    }
    return problems
  }
}

export const LINT_PROVIDERS: LintProvider[] = [...syntaxProviders, textProvider]

/** Analisa um texto com os provedores ligados; problemas em ordem de linha e coluna. */
export function lintText(input: LintInput, settings: LintSettings): ToolProblem[] {
  const problems: ToolProblem[] = []
  for (const p of LINT_PROVIDERS) {
    if (!p.enabled(settings)) continue
    if (p.languages !== '*' && !p.languages.includes(input.language)) continue
    try {
      problems.push(...p.lint(input, settings))
    } catch {
      problems.push({ source: p.id, severity: 'error', code: 'lint.providerFailed', params: { provider: p.id }, line: 1, column: 1 })
    }
    if (problems.length >= LINT_MAX_PROBLEMS) break
  }
  return problems.slice(0, LINT_MAX_PROBLEMS).sort((a, b) => a.line - b.line || a.column - b.column)
}
