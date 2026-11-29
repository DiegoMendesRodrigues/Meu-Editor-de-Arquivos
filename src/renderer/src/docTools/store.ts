// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Estado das ferramentas de documento: a janela aberta (substituição múltipla, colunas, alinhamento, HTML,
 * exportação, CSV, símbolos, analisadores), as opções do CSV, as regras da substituição múltipla (só na memória),
 * o modo hexadecimal por documento e o índice de símbolos da pasta aberta.
 */
import { create } from 'zustand'
import { DEFAULT_CSV_OPTIONS, DEFAULT_LINT_SETTINGS, type CsvOptions, type CsvReport, type LintSettings, type SymbolInfo } from '@shared/documentTools/types'
import type { XmlStructure } from '@shared/documentTools/xml'
import type { HtmlInsertKind } from '@/editor/documentTools/webEdit'
import { newRule, type MultiReplaceRule } from '@/editor/documentTools/multiReplace'

export type ExportChoice = 'html' | 'rtf' | 'pdf' | 'txt' | 'syntax'
export type CsvReportSection = 'all' | 'delimiters' | 'headers' | 'inconsistencies'
export type CsvQueryTab = 'sql' | 'filter' | 'sort' | 'group' | 'columns'

export interface SymbolLocation extends SymbolInfo {
  /** Documento aberto (id) ou arquivo da pasta (path). */
  docId?: string
  /** Nome exibido do arquivo. */
  file: string
  preview?: string
}

export type ToolDialog =
  | { kind: 'multiReplace' }
  | { kind: 'columns' }
  | { kind: 'align'; mode: 'separator' | 'delimiters' }
  | { kind: 'webEdit'; html: HtmlInsertKind }
  | { kind: 'export'; format: ExportChoice }
  | { kind: 'csvReport'; section: CsvReportSection; report: CsvReport; docName: string }
  | { kind: 'csvQuery'; tab: CsvQueryTab }
  | { kind: 'xmlStructure'; structure: XmlStructure; docName: string }
  | { kind: 'symbols'; mode: 'find' | 'references' | 'declarations' | 'project'; query: string; results: SymbolLocation[] | null; note?: string }
  | { kind: 'lintConfig' }
  | { kind: 'goTo' }
  | { kind: 'jsonSchema' }

const LINT_KEY = 'docTools.lintSettings'

function loadLintSettings(): LintSettings {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(LINT_KEY) : null
    if (!raw) return DEFAULT_LINT_SETTINGS
    const parsed = JSON.parse(raw) as Partial<LintSettings>
    const merged = { ...DEFAULT_LINT_SETTINGS }
    for (const key of Object.keys(merged) as (keyof LintSettings)[]) {
      const v = parsed[key]
      if (typeof v === typeof merged[key]) (merged as Record<string, unknown>)[key] = v
    }
    merged.maxLineLength = Math.min(1000, Math.max(20, Math.round(merged.maxLineLength)))
    return merged
  } catch {
    return DEFAULT_LINT_SETTINGS
  }
}

interface DocToolsState {
  dialog: ToolDialog | null
  open(dialog: ToolDialog): void
  close(): void

  rules: MultiReplaceRule[]
  setRules(rules: MultiReplaceRule[]): void
  selectionOnly: boolean
  setSelectionOnly(on: boolean): void

  csvOptions: CsvOptions
  setCsvOptions(options: Partial<CsvOptions>): void
  csvSql: string
  setCsvSql(sql: string): void

  /** Documentos exibidos em hexadecimal. */
  hexDocs: string[]
  setHex(docId: string, on: boolean): void
  hexShowOffsets: boolean
  hexShowAscii: boolean
  hexShowHex: boolean
  toggleHexColumn(column: 'hexShowOffsets' | 'hexShowAscii' | 'hexShowHex'): void

  lintSettings: LintSettings
  setLintSettings(settings: LintSettings): void

  /** Índice de símbolos da pasta aberta (Pesquisar → Navegação de símbolos → Índice de símbolos do projeto). */
  projectIndex: { folder: string; symbols: (SymbolInfo & { path: string })[]; files: number; truncated: boolean; stale: boolean } | null
  setProjectIndex(index: DocToolsState['projectIndex']): void
  markIndexStale(): void
}

export const useDocTools = create<DocToolsState>((set) => ({
  dialog: null,
  open: (dialog) => set({ dialog }),
  close: () => set({ dialog: null }),

  rules: [newRule()],
  setRules: (rules) => set({ rules }),
  selectionOnly: false,
  setSelectionOnly: (selectionOnly) => set({ selectionOnly }),

  csvOptions: DEFAULT_CSV_OPTIONS,
  setCsvOptions: (options) => set((s) => ({ csvOptions: { ...s.csvOptions, ...options } })),
  csvSql: 'SELECT *\nFROM data\nLIMIT 100',
  setCsvSql: (csvSql) => set({ csvSql }),

  hexDocs: [],
  setHex: (docId, on) => set((s) => ({ hexDocs: on ? [...new Set([...s.hexDocs, docId])] : s.hexDocs.filter((id) => id !== docId) })),
  hexShowOffsets: true,
  hexShowAscii: true,
  hexShowHex: true,
  toggleHexColumn: (column) =>
    set((s) => {
      const next = { ...s, [column]: !s[column] }
      // Pelo menos uma das colunas de bytes (hexadecimal ou ASCII) continua visível.
      if (!next.hexShowHex && !next.hexShowAscii) return {}
      return { [column]: !s[column] }
    }),

  lintSettings: loadLintSettings(),
  setLintSettings: (lintSettings) => {
    try {
      localStorage.setItem(LINT_KEY, JSON.stringify(lintSettings))
    } catch {
      // sem armazenamento: vale só nesta execução
    }
    set({ lintSettings })
  },

  projectIndex: null,
  setProjectIndex: (projectIndex) => set({ projectIndex }),
  markIndexStale: () => set((s) => (s.projectIndex ? { projectIndex: { ...s.projectIndex, stale: true } } : {}))
}))
