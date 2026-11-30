// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Comandos das ferramentas de documento (JSON, XML, CSV, colunas, alinhamento, delimitadores, HTML,
 * substituição múltipla, símbolos, análise de código, hexadecimal, exportação e comparação), com o atalho
 * padrão de cada um. Atalhos com Ctrl+Alt evitam teclas que viram caracteres com AltGr nos teclados
 * europeus (Q, E, números, =, -, colchetes, barra invertida). Entram no registro único de atalhos (`keymap/registry.ts`) e nos menus.
 * A implementação (`actions.ts`) só é carregada quando um comando é usado.
 */
import type { MessageKey } from '@shared/i18n'
import type { AlignmentMode } from '@/editor/documentTools/alignment'
import type { WrapKind } from '@/editor/documentTools/brackets'
import type { HtmlInsertKind } from '@/editor/documentTools/webEdit'
import type { CsvReportSection, ExportChoice } from './store'
import { getActiveEditor } from '@/editor/editorRef'

type Actions = typeof import('./actions')

const act =
  (fn: (a: Actions) => unknown) =>
  (): Promise<void> =>
    import('./actions').then((a) => void fn(a))

/** No arquivo grande, localizar/substituir/ir para valem para o arquivo inteiro (src/renderer/src/largeFile/). */
const orLarge =
  (large: (l: typeof import('@/largeFile/client')) => unknown, normal: () => Promise<void>) =>
  (): Promise<void> =>
    import('@/largeFile/client').then((l) => (l.isLargeActive() ? void large(l) : normal()))

export interface ToolCommand {
  id: string
  group: MessageKey
  label: MessageKey
  keys?: string[]
  run: () => unknown
  monaco?: string
  monacoWhen?: string
  when?: () => boolean
}

const editorOpen = (): boolean => getActiveEditor() !== null
/** Atalhos de comparação: só valem com a janela de comparação aberta. */
let compareOpen = false
export const setCompareOpen = (open: boolean): void => {
  compareOpen = open
}

const align = (mode: AlignmentMode): (() => Promise<void>) => act((a) => a.align(mode))
const wrap = (kind: WrapKind): (() => Promise<void>) => act((a) => a.wrapSelection(kind))
const html = (kind: HtmlInsertKind): (() => Promise<void>) => act((a) => a.webEditDialog(kind))
const csv = (section: CsvReportSection): (() => Promise<void>) => act((a) => a.csvValidate(section))
const exportAs = (format: ExportChoice): (() => Promise<void>) => act((a) => a.exportDialog(format))

export const TOOL_COMMANDS: ToolCommand[] = [
  // Arquivo → Exportar
  { id: 'export.html', group: 'menu.file', label: 'menu.export.html', run: exportAs('html') },
  { id: 'export.rtf', group: 'menu.file', label: 'menu.export.rtf', run: exportAs('rtf') },
  { id: 'export.pdf', group: 'menu.file', label: 'menu.export.pdf', run: exportAs('pdf') },
  { id: 'export.txt', group: 'menu.file', label: 'menu.export.txt', run: exportAs('txt') },
  { id: 'export.copyHtml', group: 'menu.file', label: 'menu.export.copyHtml', run: exportAs('syntax') },

  // Editar → Seleção e colunas
  { id: 'edit.columnEditor', group: 'menu.edit', label: 'menu.edit.columnEditor', keys: ['Ctrl+Alt+K'], run: act((a) => a.columnsDialog()) },
  { id: 'edit.splitSelection', group: 'menu.edit', label: 'menu.edit.splitSelection', run: act((a) => a.splitSelectionIntoLines()) },
  { id: 'edit.cursorAbove', group: 'menu.edit', label: 'menu.edit.cursorAbove', run: act((a) => a.addCursorAbove()) },
  { id: 'edit.cursorBelow', group: 'menu.edit', label: 'menu.edit.cursorBelow', run: act((a) => a.addCursorBelow()) },
  { id: 'edit.selectOccurrences', group: 'menu.edit', label: 'menu.edit.selectOccurrences', run: act((a) => a.selectAllOccurrences()) },
  { id: 'edit.nextOccurrence', group: 'menu.edit', label: 'menu.edit.nextOccurrence', run: act((a) => a.addNextOccurrence()) },
  // Editar → Alinhamento
  { id: 'align.left', group: 'menu.edit', label: 'menu.align.left', run: align('left') },
  { id: 'align.right', group: 'menu.edit', label: 'menu.align.right', run: align('right') },
  { id: 'align.equals', group: 'menu.edit', label: 'menu.align.equals', run: align('equals') },
  { id: 'align.separator', group: 'menu.edit', label: 'menu.align.separator', run: act((a) => a.alignDialog('separator')) },
  { id: 'align.delimiters', group: 'menu.edit', label: 'menu.align.delimiters', run: act((a) => a.alignDialog('delimiters')) },
  { id: 'align.remove', group: 'menu.edit', label: 'menu.align.remove', run: align('remove') },
  // Editar → Delimitadores
  { id: 'brackets.match', group: 'menu.edit', label: 'menu.brackets.match',run: act((a) => a.goToMatchingBracket()), when: editorOpen },
  { id: 'brackets.selectInside', group: 'menu.edit', label: 'menu.brackets.selectInside', keys: ['Ctrl+Alt+B'], run: act((a) => a.selectInsideBrackets()), when: editorOpen },
  { id: 'brackets.remove', group: 'menu.edit', label: 'menu.brackets.remove', run: act((a) => a.removeEnclosing()) },
  { id: 'brackets.wrapParentheses', group: 'menu.edit', label: 'menu.brackets.wrapParentheses', run: wrap('parentheses') },
  { id: 'brackets.wrapSquare', group: 'menu.edit', label: 'menu.brackets.wrapSquare', run: wrap('square') },
  { id: 'brackets.wrapCurly', group: 'menu.edit', label: 'menu.brackets.wrapCurly', run: wrap('curly') },
  { id: 'brackets.wrapDoubleQuote', group: 'menu.edit', label: 'menu.brackets.wrapDoubleQuote', run: wrap('doubleQuote') },
  { id: 'brackets.wrapSingleQuote', group: 'menu.edit', label: 'menu.brackets.wrapSingleQuote', run: wrap('singleQuote') },
  { id: 'brackets.wrapBacktick', group: 'menu.edit', label: 'menu.brackets.wrapBacktick', run: wrap('backtick') },
  // Editar → Inserção HTML
  { id: 'html.link', group: 'menu.edit', label: 'menu.html.link', run: html('link') },
  { id: 'html.image', group: 'menu.edit', label: 'menu.html.image', run: html('image') },
  { id: 'html.table', group: 'menu.edit', label: 'menu.html.table', run: html('table') },
  { id: 'html.unorderedList', group: 'menu.edit', label: 'menu.html.unorderedList', run: html('unorderedList') },
  { id: 'html.orderedList', group: 'menu.edit', label: 'menu.html.orderedList', run: html('orderedList') },
  { id: 'html.heading', group: 'menu.edit', label: 'menu.html.heading', run: html('heading') },
  { id: 'html.element', group: 'menu.edit', label: 'menu.html.element', run: html('element') },

  // Pesquisar
  { id: 'search.findNext', group: 'menu.search', label: 'menu.search.findNext', keys: ['F3'], run: orLarge((l) => l.largeFindNext(false), act((a) => a.findNext())), monaco: 'editor.action.nextMatchFindAction', monacoWhen: 'editorFocus' },
  { id: 'search.findPrevious', group: 'menu.search', label: 'menu.search.findPrevious', keys: ['Shift+F3'], run: orLarge((l) => l.largeFindNext(true), act((a) => a.findPrevious())), monaco: 'editor.action.previousMatchFindAction', monacoWhen: 'editorFocus' },
  { id: 'search.replaceNext', group: 'menu.search', label: 'menu.search.replaceNext', run: orLarge((l) => l.largeReplaceOne(), act((a) => a.replaceNext())) },
  { id: 'search.replaceAll', group: 'menu.search', label: 'menu.search.replaceAll', run: orLarge((l) => l.largeReplaceAll(), act((a) => a.replaceAll())) },
  { id: 'search.multiReplace', group: 'menu.search', label: 'menu.search.multiReplace', keys: ['Ctrl+Shift+H'], run: act((a) => a.multiReplaceDialog()) },
  { id: 'search.goTo', group: 'menu.search', label: 'menu.search.goTo', keys: ['Ctrl+Alt+G'], run: orLarge((l) => l.openLargeGoto(), act((a) => a.goToDialog())) },
  { id: 'symbols.find', group: 'menu.search', label: 'menu.symbols.find', keys: ['Ctrl+T'], run: act((a) => a.findSymbolDialog()) },
  { id: 'symbols.document', group: 'menu.search', label: 'menu.symbols.document', run: act((a) => a.documentSymbols()) },
  { id: 'symbols.definition', group: 'menu.search', label: 'menu.symbols.definition', keys: ['F12'], run: act((a) => a.goToDefinition()), when: editorOpen },
  { id: 'symbols.references', group: 'menu.search', label: 'menu.symbols.references', keys: ['Shift+F12'], run: act((a) => a.findReferences()), when: editorOpen },
  { id: 'symbols.index', group: 'menu.search', label: 'menu.symbols.index', run: act((a) => a.buildProjectIndex()) },

  // Exibir
  { id: 'compare.withFile', group: 'menu.view', label: 'menu.compare.withFile', run: act((a) => a.compareWithFile()) },
  { id: 'compare.withSaved', group: 'menu.view', label: 'menu.compare.withSaved', run: act((a) => a.compareWithSaved()) },
  { id: 'compare.next', group: 'menu.view', label: 'compare.next', keys: ['Alt+F5'], run: act((a) => a.compareNext()), when: () => compareOpen },
  { id: 'compare.previous', group: 'menu.view', label: 'compare.previous', keys: ['Alt+Shift+F5'], run: act((a) => a.comparePrevious()), when: () => compareOpen },
  { id: 'hex.toggle', group: 'menu.view', label: 'menu.view.hex', keys: ['Ctrl+Alt+H'], run: act((a) => a.toggleHex()) },

  // Ferramentas → Dados estruturados
  { id: 'json.format', group: 'menu.tools', label: 'menu.json.format', keys: ['Ctrl+Alt+J'], run: act((a) => a.jsonFormat()) },
  { id: 'json.minify', group: 'menu.tools', label: 'menu.json.minify', run: act((a) => a.jsonMinify()) },
  { id: 'json.sort', group: 'menu.tools', label: 'menu.json.sort', run: act((a) => a.jsonSort()) },
  { id: 'json.validate', group: 'menu.tools', label: 'menu.json.validate', run: act((a) => a.jsonValidate()) },
  { id: 'json.schema', group: 'menu.tools', label: 'menu.json.schema', run: act((a) => a.jsonSchemaDialog()) },
  { id: 'json.escape', group: 'menu.tools', label: 'menu.json.escape', run: act((a) => a.jsonEscape()) },
  { id: 'json.unescape', group: 'menu.tools', label: 'menu.json.unescape', run: act((a) => a.jsonUnescape()) },
  { id: 'json.tree', group: 'menu.tools', label: 'menu.json.tree', run: act((a) => a.jsonTree()) },
  { id: 'xml.format', group: 'menu.tools', label: 'menu.xml.format', keys: ['Ctrl+Alt+X'], run: act((a) => a.xmlFormat()) },
  { id: 'xml.minify', group: 'menu.tools', label: 'menu.xml.minify', run: act((a) => a.xmlMinify()) },
  { id: 'xml.validate', group: 'menu.tools', label: 'menu.xml.validate', run: act((a) => a.xmlValidate()) },
  { id: 'xml.structure', group: 'menu.tools', label: 'menu.xml.structure', run: act((a) => a.xmlStructure()) },
  // Ferramentas → Dados tabulares (CSV)
  { id: 'csv.validate', group: 'menu.tools', label: 'menu.csv.validate', keys: ['Ctrl+Alt+V'], run: csv('all') },
  { id: 'csv.delimiters', group: 'menu.tools', label: 'menu.csv.delimiters', run: csv('delimiters') },
  { id: 'csv.headers', group: 'menu.tools', label: 'menu.csv.headers', run: csv('headers') },
  { id: 'csv.inconsistencies', group: 'menu.tools', label: 'menu.csv.inconsistencies', run: csv('inconsistencies') },
  { id: 'csv.query', group: 'menu.tools', label: 'menu.csv.query', run: act((a) => a.csvQuery()) },
  // Ferramentas → Análise de código
  { id: 'lint.document', group: 'menu.tools', label: 'menu.lint.document', keys: ['Ctrl+Alt+L'], run: act((a) => a.lintDocument()) },
  { id: 'lint.project', group: 'menu.tools', label: 'menu.lint.project', run: act((a) => a.lintProject()) },
  { id: 'lint.next', group: 'menu.tools', label: 'menu.lint.next', keys: ['Alt+F8'], run: act((a) => a.goToProblem(1)) },
  { id: 'lint.previous', group: 'menu.tools', label: 'menu.lint.previous', keys: ['Alt+Shift+F8'], run: act((a) => a.goToProblem(-1)) },
  { id: 'lint.clear', group: 'menu.tools', label: 'menu.lint.clear', run: act((a) => a.clearProblems()) },
  { id: 'lint.config', group: 'menu.tools', label: 'menu.lint.config', run: act((a) => a.lintConfig()) },
  { id: 'lint.panel', group: 'menu.tools', label: 'menu.lint.panel', run: act((a) => a.showProblemsPanel()) }
]

export const TOOL_COMMAND_BY_ID = new Map(TOOL_COMMANDS.map((c) => [c.id, c]))

/** Executa um comando das ferramentas pelo id (menus, barra de ferramentas e menu do botão direito). */
export const runToolCommand = (id: string): void => void TOOL_COMMAND_BY_ID.get(id)?.run()
