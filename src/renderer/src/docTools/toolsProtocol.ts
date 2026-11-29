// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Mensagens entre a interface e a thread de ferramentas do Renderer (toolsWorker.ts). */
import type { CsvOptions, CsvQueryResult, CsvReport, LintSettings, SymbolInfo, ToolProblem, ValidationResult } from '@shared/documentTools/types'
import type { XmlStructure } from '@shared/documentTools/xml'
import type { MultiReplaceOutcome, MultiReplaceRule } from '@/editor/documentTools/multiReplace'

type Indent = number | 'tab'

export type ToolRequest =
  | { op: 'jsonFormat'; text: string; indent: Indent }
  | { op: 'jsonMinify'; text: string }
  | { op: 'jsonSort'; text: string; indent: Indent }
  | { op: 'jsonEscape'; text: string }
  | { op: 'jsonUnescape'; text: string }
  | { op: 'jsonValidate'; text: string }
  | { op: 'xmlMinify'; text: string }
  | { op: 'xmlIndent'; text: string; indent: Indent; eol: string }
  | { op: 'xmlValidate'; text: string }
  | { op: 'xmlStructure'; text: string }
  | { op: 'csvValidate'; text: string; options: CsvOptions }
  | { op: 'csvQuery'; text: string; options: CsvOptions; sql: string; maxRows: number }
  | { op: 'multiReplace'; text: string; rules: MultiReplaceRule[] }
  | { op: 'lint'; text: string; language: string; name: string; settings: LintSettings }
  | { op: 'symbols'; text: string; language: string }

export type ToolError =
  | { kind: 'sql'; code: string; params: Record<string, string | number> }
  | { kind: 'rule'; index: number; detail: string }
  | { kind: 'problem'; problem: ToolProblem }
  | { kind: 'failed'; detail: string }
  | { kind: 'timeout' }

export type ToolResponse =
  | {
      ok: true
      text?: string
      validation?: ValidationResult
      structure?: XmlStructure
      csv?: CsvReport
      query?: CsvQueryResult
      columns?: string[]
      replace?: MultiReplaceOutcome
      problems?: ToolProblem[]
      symbols?: SymbolInfo[]
    }
  | { ok: false; error: ToolError }
