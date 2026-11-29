// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Implementação dos comandos das ferramentas de documento (menus Editar, Pesquisar, Exibir e Ferramentas,
 * atalhos e menu do botão direito). Carregado sob demanda pelo registro de comandos (`commands.ts`).
 * O texto é lido do editor de código quando ele mostra o documento; senão, do próprio documento (JSON na
 * visualização em árvore, por exemplo). Cada alteração vira um único passo de Desfazer no editor.
 */
import type { editor } from 'monaco-editor'
import { monaco } from '@/editor/monacoSetup'
import { getActiveEditor, revealInDocument, runEditorAction } from '@/editor/editorRef'
import { t } from '@/i18n'
import type { MessageKey } from '@shared/i18n'
import { useDocuments, type EditorDocument } from '@/store/documents'
import { useNotice } from '@/store/notice'
import { useView } from '@/store/view'
import { useWorkspace } from '@/store/workspace'
import { useDialogs } from '@/store/dialogs'
import { useProblems, type PanelProblem } from '@/store/problems'
import { applyEol } from '@shared/eol'
import { extractSymbols, findWordOccurrences, hasSymbolSupport, wordAt } from '@shared/documentTools/symbols'
import type { ToolProblem } from '@shared/documentTools/types'
import { alignLines, type AlignmentMode } from '@/editor/documentTools/alignment'
import { enclosingPair, findPairs, matchingBracket, WRAP_PAIRS, type WrapKind } from '@/editor/documentTools/brackets'
import { isHtmlLanguage } from '@/editor/documentTools/webEdit'
import { runTool } from './toolsClient'
import type { ToolError, ToolRequest, ToolResponse } from './toolsProtocol'
import { useDocTools, type CsvReportSection, type SymbolLocation } from './store'

// ---------------------------------------------------------------- Documento e editor

export function activeDoc(): EditorDocument | null {
  const { documents, activeId } = useDocuments.getState()
  return documents.find((d) => d.id === activeId) ?? null
}

/** O editor de código, quando ele mostra este documento. */
export function editorFor(doc: EditorDocument): { ed: editor.IStandaloneCodeEditor; model: editor.ITextModel } | null {
  const ed = getActiveEditor()
  const model = ed?.getModel()
  return ed && model && !model.isDisposed() && model.uri.path.startsWith(`/${doc.id}/`) ? { ed, model } : null
}

export const docText = (doc: EditorDocument): string => editorFor(doc)?.model.getValue() ?? doc.content

const indentUnit = (): number | 'tab' => {
  const v = useView.getState()
  return v.insertSpaces ? v.tabSize : 'tab'
}

const notice = (message: string): void => useNotice.getState().show(message)

/** Troca o texto inteiro do documento (um passo de Desfazer no editor de código). */
export function setDocText(doc: EditorDocument, text: string, source = 'docTools'): void {
  const m = editorFor(doc)
  if (m) {
    if (m.model.getValue() === text) return
    m.ed.pushUndoStop()
    m.ed.executeEdits(source, [{ range: m.model.getFullModelRange(), text }])
    m.ed.pushUndoStop()
    m.ed.focus()
    return
  }
  const current = useDocuments.getState().documents.find((d) => d.id === doc.id)
  if (current && current.content !== text) useDocuments.getState().updateContent(doc.id, applyEol(text, doc.eol))
}

/** A seleção do editor (a primeira, se houver várias) ou, sem seleção, o documento inteiro. */
function selectionTarget(doc: EditorDocument): { text: string; whole: boolean; apply(next: string): void } {
  const m = editorFor(doc)
  const sel = m?.ed.getSelection()
  if (m && sel && !sel.isEmpty()) {
    return {
      text: m.model.getValueInRange(sel),
      whole: false,
      apply: (next) => {
        m.ed.pushUndoStop()
        m.ed.executeEdits('docTools', [{ range: sel, text: next }])
        m.ed.pushUndoStop()
        m.ed.focus()
      }
    }
  }
  return { text: docText(doc), whole: true, apply: (next) => setDocText(doc, next) }
}

function requireDoc(): EditorDocument | null {
  const doc = activeDoc()
  if (!doc) notice(t('tools.noDocument'))
  return doc
}

function requireEditor(): { doc: EditorDocument; ed: editor.IStandaloneCodeEditor; model: editor.ITextModel } | null {
  const doc = activeDoc()
  const m = doc ? editorFor(doc) : null
  if (!doc || !m) {
    notice(t('tools.needsEditor'))
    return null
  }
  return { doc, ...m }
}

// ---------------------------------------------------------------- Problemas

/** Texto traduzido de um problema (os do Monaco já vêm prontos). */
export function problemText(p: ToolProblem): string {
  return p.message ?? t(`problem.${p.code}` as MessageKey, p.params)
}

const MARKER_OWNER = 'mea-tools'

function setMarkers(doc: EditorDocument, problems: ToolProblem[]): void {
  const model = monaco.editor.getModels().find((m) => m.uri.authority === 'doc' && m.uri.path.startsWith(`/${doc.id}/`))
  if (!model) return
  const severity = { error: monaco.MarkerSeverity.Error, warning: monaco.MarkerSeverity.Warning, info: monaco.MarkerSeverity.Info }
  monaco.editor.setModelMarkers(
    model,
    MARKER_OWNER,
    problems
      .filter((p) => p.source !== 'monaco')
      .slice(0, 5000)
      .map((p) => ({
        severity: severity[p.severity],
        message: problemText(p),
        source: p.source,
        code: p.code,
        startLineNumber: p.line,
        startColumn: p.column,
        endLineNumber: p.line,
        endColumn: Math.max(p.column + 1, model.getLineMaxColumn(Math.min(p.line, model.getLineCount())))
      }))
  )
}

/** Mostra o painel inferior na aba Problemas. */
export function showProblemsPanel(): void {
  useProblems.getState().setBottomTab('problems')
  if (!useView.getState().bottomPanelVisible) useView.getState().toggle('bottomPanelVisible')
}

/** Problemas de um documento: no painel (trocando os anteriores do mesmo documento) e como marcas no editor. */
export function reportDocProblems(doc: EditorDocument, problems: ToolProblem[], open = problems.length > 0): void {
  const panel: PanelProblem[] = problems.map((p) => ({ ...p, docId: doc.id, path: doc.path ?? undefined, file: doc.name }))
  useProblems.getState().replaceFor(doc.id, panel)
  setMarkers(doc, problems)
  if (open) showProblemsPanel()
}

/** Leva ao local do problema (abre o arquivo da pasta, se for preciso). */
export async function openProblem(p: PanelProblem): Promise<void> {
  const doc = p.docId ? useDocuments.getState().documents.find((d) => d.id === p.docId) : undefined
  if (doc) {
    useDocuments.getState().setActive(doc.id)
    if (doc.mode === 'preview' && (doc.language === 'json' || doc.language === 'markdown')) useDocuments.getState().setMode(doc.id, 'edit')
    revealInDocument(doc.id, p.line, p.column, 0)
    return
  }
  if (p.path) {
    const { openMatch } = await import('@/commands')
    await openMatch(p.path, p.line, p.column, 0)
  }
}

/** Próximo (ou anterior) problema do documento ativo, a partir do cursor. */
export function goToProblem(step: 1 | -1): void {
  const doc = activeDoc()
  if (!doc) return
  const list = useProblems
    .getState()
    .problems.filter((p) => p.docId === doc.id || (doc.path && p.path === doc.path))
    .sort((a, b) => a.line - b.line || a.column - b.column)
  if (!list.length) return notice(t('problems.none'))
  const pos = editorFor(doc)?.ed.getPosition()
  const line = pos?.lineNumber ?? 0
  const column = pos?.column ?? 0
  const after = (p: PanelProblem): boolean => p.line > line || (p.line === line && p.column > column)
  const before = (p: PanelProblem): boolean => p.line < line || (p.line === line && p.column < column)
  const target = step === 1 ? (list.find(after) ?? list[0]!) : ([...list].reverse().find(before) ?? list[list.length - 1]!)
  void openProblem(target)
}

export function clearProblems(): void {
  useProblems.getState().clear()
  for (const model of monaco.editor.getModels()) monaco.editor.setModelMarkers(model, MARKER_OWNER, [])
}

/** Falha da thread de ferramentas: aviso no rodapé (e numa janela, quando é algo que o usuário precisa ver). */
export function toolFailure(error: ToolError, doc?: EditorDocument): void {
  if (error.kind === 'timeout') {
    notice(t('tools.err.timeout'))
    window.alert(t('tools.err.timeout'))
  } else if (error.kind === 'problem') {
    if (doc) {
      reportDocProblems(doc, [error.problem])
      revealInDocument(doc.id, error.problem.line, error.problem.column, 0)
    }
    notice(t('tools.invalidAt', { message: problemText(error.problem), line: error.problem.line, column: error.problem.column }))
  } else if (error.kind === 'sql') {
    notice(t(`problem.${error.code}` as MessageKey, error.params))
  } else if (error.kind === 'rule') {
    notice(t('multiReplace.ruleError', { n: error.index + 1, detail: error.detail }))
  } else {
    notice(t('tools.err.failed', { detail: error.detail }))
  }
}

async function call(req: ToolRequest, doc?: EditorDocument): Promise<Extract<ToolResponse, { ok: true }> | null> {
  const res = await runTool(req)
  if (!res.ok) {
    toolFailure(res.error, doc)
    return null
  }
  return res
}

/** O documento mudou enquanto a thread trabalhava? (a alteração é descartada) */
const changedSince = (doc: EditorDocument, original: string): boolean => {
  const current = useDocuments.getState().documents.find((d) => d.id === doc.id)
  return !current || docText(current) !== original
}

// ---------------------------------------------------------------- JSON

async function jsonTransform(op: 'jsonFormat' | 'jsonMinify' | 'jsonSort', done: MessageKey): Promise<void> {
  const doc = requireDoc()
  if (!doc) return
  const original = docText(doc)
  const req: ToolRequest = op === 'jsonMinify' ? { op, text: original } : { op, text: original, indent: indentUnit() }
  const res = await call(req, doc)
  if (!res || res.text === undefined || changedSince(doc, original)) return
  setDocText(doc, res.text)
  reportDocProblems(doc, [], false)
  notice(t(done))
}

export const jsonFormat = (): Promise<void> => jsonTransform('jsonFormat', 'json.done.format')
export const jsonMinify = (): Promise<void> => jsonTransform('jsonMinify', 'json.done.minify')
export const jsonSort = (): Promise<void> => jsonTransform('jsonSort', 'json.done.sort')

async function jsonString(op: 'jsonEscape' | 'jsonUnescape'): Promise<void> {
  const doc = requireDoc()
  if (!doc) return
  const target = selectionTarget(doc)
  const res = await call({ op, text: target.text }, doc)
  if (!res || res.text === undefined) return
  target.apply(res.text)
  notice(t(op === 'jsonEscape' ? 'json.done.escape' : 'json.done.unescape'))
}

export const jsonEscape = (): Promise<void> => jsonString('jsonEscape')
export const jsonUnescape = (): Promise<void> => jsonString('jsonUnescape')

/** Resultado de uma validação: painel Problemas e aviso. */
function reportValidation(doc: EditorDocument, problems: ToolProblem[], validKey: MessageKey): void {
  reportDocProblems(doc, problems)
  const errors = problems.filter((p) => p.severity === 'error').length
  if (!problems.length) notice(t(validKey))
  else notice(t('tools.problemsFound', { n: problems.length, errors }))
}

export async function jsonValidate(): Promise<void> {
  const doc = requireDoc()
  if (!doc) return
  const res = await call({ op: 'jsonValidate', text: docText(doc) }, doc)
  if (res?.validation) reportValidation(doc, res.validation.problems, 'json.valid')
}

export const jsonSchemaDialog = (): void => useDocTools.getState().open({ kind: 'jsonSchema' })

/** Exibir em árvore (o visualizador JSON existente) ou voltar ao texto. */
export async function jsonTree(): Promise<void> {
  const doc = requireDoc()
  if (!doc) return
  if (doc.language !== 'json') {
    useDocuments.getState().setLanguage(doc.id, 'json')
  }
  useDocuments.getState().setMode(doc.id, doc.mode === 'preview' && doc.language === 'json' ? 'edit' : 'preview')
}

// ---------------------------------------------------------------- XML

export async function xmlFormat(): Promise<void> {
  const doc = requireDoc()
  if (!doc) return
  const original = docText(doc)
  const res = await call({ op: 'xmlIndent', text: original, indent: indentUnit(), eol: '\n' }, doc)
  if (!res || changedSince(doc, original)) return
  if (res.validation && !res.validation.valid) return reportValidation(doc, res.validation.problems, 'xml.valid')
  if (res.text !== undefined) setDocText(doc, res.text)
  reportDocProblems(doc, [], false)
  notice(t('xml.done.format'))
}

export async function xmlMinify(): Promise<void> {
  const doc = requireDoc()
  if (!doc) return
  const original = docText(doc)
  const res = await call({ op: 'xmlMinify', text: original }, doc)
  if (!res || changedSince(doc, original)) return
  if (res.validation && !res.validation.valid) return reportValidation(doc, res.validation.problems, 'xml.valid')
  if (res.text !== undefined) setDocText(doc, res.text)
  reportDocProblems(doc, [], false)
  notice(t('xml.done.minify'))
}

export async function xmlValidate(): Promise<void> {
  const doc = requireDoc()
  if (!doc) return
  const res = await call({ op: 'xmlValidate', text: docText(doc) }, doc)
  if (res?.validation) reportValidation(doc, res.validation.problems, 'xml.valid')
}

export async function xmlStructure(): Promise<void> {
  const doc = requireDoc()
  if (!doc) return
  const res = await call({ op: 'xmlStructure', text: docText(doc) }, doc)
  if (!res?.structure) return
  reportDocProblems(doc, res.structure.problems)
  useDocTools.getState().open({ kind: 'xmlStructure', structure: res.structure, docName: doc.name })
}

// ---------------------------------------------------------------- CSV

export async function csvValidate(section: CsvReportSection = 'all'): Promise<void> {
  const doc = requireDoc()
  if (!doc) return
  const res = await call({ op: 'csvValidate', text: docText(doc), options: useDocTools.getState().csvOptions }, doc)
  if (!res?.csv) return
  reportDocProblems(doc, res.csv.problems, false)
  if (res.csv.problems.length) useProblems.getState().setBottomTab('problems')
  useDocTools.getState().open({ kind: 'csvReport', section, report: res.csv, docName: doc.name })
}

export function csvQuery(): void {
  if (!requireDoc()) return
  useDocTools.getState().open({ kind: 'csvQuery', tab: 'sql' })
}

// ---------------------------------------------------------------- Análise de código

export async function lintDocument(): Promise<void> {
  const doc = requireDoc()
  if (!doc) return
  const settings = useDocTools.getState().lintSettings
  const res = await call({ op: 'lint', text: docText(doc), language: doc.language, name: doc.name, settings }, doc)
  if (!res) return
  const problems = [...(res.problems ?? [])]
  // Diagnósticos do próprio editor (TypeScript, JavaScript, CSS, HTML, JSON do Monaco).
  const model = editorFor(doc)?.model ?? monaco.editor.getModels().find((m) => m.uri.authority === 'doc' && m.uri.path.startsWith(`/${doc.id}/`))
  if (settings.monaco && model) {
    const level = { [monaco.MarkerSeverity.Error]: 'error', [monaco.MarkerSeverity.Warning]: 'warning' } as Record<number, 'error' | 'warning'>
    for (const m of monaco.editor.getModelMarkers({ resource: model.uri })) {
      if (m.owner === MARKER_OWNER || m.owner === 'spellcheck') continue
      problems.push({ source: 'monaco', severity: level[m.severity] ?? 'info', code: String(typeof m.code === 'object' ? m.code.value : (m.code ?? m.owner)), message: m.message, line: m.startLineNumber, column: m.startColumn })
    }
  }
  problems.sort((a, b) => a.line - b.line || a.column - b.column)
  reportDocProblems(doc, problems, true)
  notice(problems.length ? t('tools.problemsFound', { n: problems.length, errors: problems.filter((p) => p.severity === 'error').length }) : t('lint.clean'))
}

export async function lintProject(): Promise<void> {
  const folder = useWorkspace.getState().folder?.path
  if (!folder) return notice(t('tools.needsFolder'))
  const problems = useProblems.getState()
  const run = problems.start()
  showProblemsPanel()
  notice(t('lint.projectRunning'))
  try {
    const result = await window.api.documentTools.projectLint(folder, useDocTools.getState().lintSettings)
    const list: PanelProblem[] = result.files.flatMap((f) => f.problems.map((p) => ({ ...p, path: f.path, file: f.path.split(/[\\/]/).pop() ?? f.path })))
    if (useProblems.getState().finish(run, list)) {
      notice(t('lint.projectDone', { files: result.scanned, n: list.length }) + (result.truncated ? ` ${t('tools.truncated')}` : ''))
    }
  } catch (err) {
    useProblems.getState().finish(run, [], 'failed')
    notice(t('tools.err.failed', { detail: (err as Error).message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '') }))
  }
}

export const lintConfig = (): void => useDocTools.getState().open({ kind: 'lintConfig' })

// ---------------------------------------------------------------- Alinhamento e colunas

/** Linhas inteiras alcançadas pela seleção (ou o documento, sem seleção) e a troca delas. */
function lineBlock(): { lines: string[]; apply(next: string[]): void } | null {
  const m = requireEditor()
  if (!m) return null
  const { ed, model } = m
  const sel = ed.getSelection()
  const whole = !sel || sel.isEmpty()
  const startLine = whole ? 1 : sel.startLineNumber
  let endLine = whole ? model.getLineCount() : sel.endLineNumber
  // Seleção que termina no começo de uma linha não inclui essa linha.
  if (!whole && sel.endColumn === 1 && endLine > startLine) endLine--
  const lines: string[] = []
  for (let i = startLine; i <= endLine; i++) lines.push(model.getLineContent(i))
  return {
    lines,
    apply: (next) => {
      const range = { startLineNumber: startLine, startColumn: 1, endLineNumber: endLine, endColumn: model.getLineMaxColumn(endLine) }
      const text = next.join(model.getEOL())
      if (model.getValueInRange(range) === text) return
      ed.pushUndoStop()
      ed.executeEdits('align', [{ range, text }])
      ed.pushUndoStop()
      ed.focus()
    }
  }
}

export function align(mode: AlignmentMode, separator?: string): void {
  const block = lineBlock()
  if (!block) return
  block.apply(alignLines(block.lines, mode, separator))
}

export const alignDialog = (mode: 'separator' | 'delimiters'): void => {
  if (requireEditor()) useDocTools.getState().open({ kind: 'align', mode })
}

export const columnsDialog = (): void => {
  if (requireEditor()) useDocTools.getState().open({ kind: 'columns' })
}

/** Um cursor no fim de cada linha da seleção (o comando do Monaco). */
export const splitSelectionIntoLines = (): void => runEditorAction('editor.action.insertCursorAtEndOfEachLineSelected')
export const addCursorAbove = (): void => runEditorAction('editor.action.insertCursorAbove')
export const addCursorBelow = (): void => runEditorAction('editor.action.insertCursorBelow')
export const selectAllOccurrences = (): void => runEditorAction('editor.action.selectHighlights')
export const addNextOccurrence = (): void => runEditorAction('editor.action.addSelectionToNextFindMatch')

// ---------------------------------------------------------------- Delimitadores

export function goToMatchingBracket(): void {
  const m = requireEditor()
  if (!m) return
  const { ed, model, doc } = m
  const pos = ed.getPosition()
  if (!pos) return
  const target = matchingBracket(findPairs(model.getValue(), doc.language), model.getOffsetAt(pos))
  if (!target) return notice(t('brackets.none'))
  const p = model.getPositionAt(target.to)
  ed.setPosition(p)
  ed.revealPositionInCenterIfOutsideViewport(p)
  ed.focus()
}

/** Seleciona o conteúdo entre os delimitadores que envolvem o cursor (com os delimitadores, na segunda vez). */
export function selectInsideBrackets(): void {
  const m = requireEditor()
  if (!m) return
  const { ed, model, doc } = m
  const sel = ed.getSelection()
  if (!sel) return
  const pairs = findPairs(model.getValue(), doc.language)
  const start = model.getOffsetAt(sel.getStartPosition())
  const end = model.getOffsetAt(sel.getEndPosition())
  // Já selecionado por dentro: amplia para incluir os delimitadores; depois, sobe para o par de fora.
  let pair = enclosingPair(pairs, start)
  while (pair && !(pair.open < start && pair.close >= end)) pair = enclosingPair(pairs, pair.open)
  if (!pair) return notice(t('brackets.none'))
  const inner = start === pair.open + 1 && end === pair.close
  const from = model.getPositionAt(inner ? pair.open : pair.open + 1)
  const to = model.getPositionAt(inner ? pair.close + 1 : pair.close)
  ed.setSelection({ startLineNumber: from.lineNumber, startColumn: from.column, endLineNumber: to.lineNumber, endColumn: to.column })
  ed.focus()
}

/** Envolve cada seleção com o par escolhido (sem seleção, a palavra do cursor). */
export function wrapSelection(kind: WrapKind): void {
  const m = requireEditor()
  if (!m) return
  const { ed, model } = m
  const [open, close] = WRAP_PAIRS[kind]
  const selections = (ed.getSelections() ?? []).map((s) => {
    if (!s.isEmpty()) return s
    const w = model.getWordAtPosition(s.getStartPosition())
    return w ? new monaco.Selection(s.startLineNumber, w.startColumn, s.startLineNumber, w.endColumn) : s
  })
  ed.pushUndoStop()
  ed.executeEdits(
    'wrap',
    selections.map((s) => ({ range: s, text: `${open}${model.getValueInRange(s)}${close}` }))
  )
  ed.pushUndoStop()
  ed.focus()
}

/** Remove o par de delimitadores que envolve o cursor (o conteúdo fica). */
export function removeEnclosing(): void {
  const m = requireEditor()
  if (!m) return
  const { ed, model, doc } = m
  const pos = ed.getPosition()
  if (!pos) return
  const pair = enclosingPair(findPairs(model.getValue(), doc.language), model.getOffsetAt(pos))
  if (!pair) return notice(t('brackets.none'))
  const at = (offset: number) => {
    const a = model.getPositionAt(offset)
    const b = model.getPositionAt(offset + 1)
    return { startLineNumber: a.lineNumber, startColumn: a.column, endLineNumber: b.lineNumber, endColumn: b.column }
  }
  ed.pushUndoStop()
  ed.executeEdits('brackets', [
    { range: at(pair.close), text: '' },
    { range: at(pair.open), text: '' }
  ])
  ed.pushUndoStop()
  ed.focus()
}

// ---------------------------------------------------------------- HTML

export function webEditDialog(html: import('@/editor/documentTools/webEdit').HtmlInsertKind): void {
  const doc = activeDoc()
  if (!requireEditor()) return
  if (!isHtmlLanguage(doc?.language)) return notice(t('webEdit.onlyHtml'))
  useDocTools.getState().open({ kind: 'webEdit', html })
}

/** Insere o texto no cursor (trocando a seleção) e devolve o foco ao editor. */
export function insertAtCursor(text: string): void {
  const m = requireEditor()
  if (!m) return
  const sel = m.ed.getSelection()
  if (!sel) return
  m.ed.pushUndoStop()
  m.ed.executeEdits('insert', [{ range: sel, text, forceMoveMarkers: true }])
  m.ed.pushUndoStop()
  m.ed.focus()
}

// ---------------------------------------------------------------- Pesquisa

export const findNext = (): void => runEditorAction('editor.action.nextMatchFindAction')
export const findPrevious = (): void => runEditorAction('editor.action.previousMatchFindAction')
export const replaceNext = (): void => runEditorAction('editor.action.replaceOne')
export const replaceAll = (): void => runEditorAction('editor.action.replaceAll')

export const multiReplaceDialog = (): void => {
  if (requireDoc()) useDocTools.getState().open({ kind: 'multiReplace' })
}

export const goToDialog = (): void => {
  if (requireEditor()) useDocTools.getState().open({ kind: 'goTo' })
}

// ---------------------------------------------------------------- Símbolos

const MONACO_SYMBOLS = new Set(['typescript', 'javascript'])

function docSymbols(doc: EditorDocument): SymbolLocation[] {
  if (!hasSymbolSupport(doc.language)) return []
  return extractSymbols(docText(doc), doc.language).map((s) => ({ ...s, docId: doc.id, file: doc.name }))
}

function projectSymbols(name?: string): SymbolLocation[] {
  const index = useDocTools.getState().projectIndex
  if (!index) return []
  const open = new Set(useDocuments.getState().documents.map((d) => d.path).filter(Boolean))
  return index.symbols
    .filter((s) => !open.has(s.path) && (name === undefined || s.name === name))
    .map((s) => ({ ...s, file: s.path.split(/[\\/]/).pop() ?? s.path }))
}

/** Palavra sob o cursor no editor de código. */
function cursorWord(): { doc: EditorDocument; word: string } | null {
  const m = requireEditor()
  if (!m) return null
  const pos = m.ed.getPosition()
  const word = pos ? wordAt(m.model.getLineContent(pos.lineNumber), pos.column) : null
  if (!word) {
    notice(t('symbols.noWord'))
    return null
  }
  return { doc: m.doc, word }
}

export async function goToSymbol(s: SymbolLocation): Promise<void> {
  useDocTools.getState().close()
  if (s.docId) {
    useDocuments.getState().setActive(s.docId)
    revealInDocument(s.docId, s.line, s.column, s.kind === 'reference' ? 0 : s.name.length)
  } else if (s.path) {
    const { openMatch } = await import('@/commands')
    await openMatch(s.path, s.line, s.column, s.name.length)
  }
}

export function findSymbolDialog(): void {
  const doc = activeDoc()
  const results = [...(doc ? docSymbols(doc) : []), ...projectSymbols()]
  useDocTools.getState().open({ kind: 'symbols', mode: 'find', query: '', results })
}

export function documentSymbols(): void {
  const doc = requireDoc()
  if (!doc) return
  useDocTools.getState().open({ kind: 'symbols', mode: 'declarations', query: '', results: docSymbols(doc), note: hasSymbolSupport(doc.language) ? undefined : t('symbols.unsupported') })
}

export async function goToDefinition(): Promise<void> {
  const doc = activeDoc()
  // TypeScript e JavaScript: o serviço de linguagem do próprio editor é mais preciso.
  if (doc && MONACO_SYMBOLS.has(doc.language) && editorFor(doc)) return runEditorAction('editor.action.revealDefinition')
  const found = cursorWord()
  if (!found) return
  const own = docSymbols(found.doc).filter((s) => s.name === found.word)
  const others = useDocuments
    .getState()
    .documents.filter((d) => d.id !== found.doc.id)
    .flatMap((d) => docSymbols(d).filter((s) => s.name === found.word))
  const results = [...own, ...others, ...projectSymbols(found.word)]
  if (results.length === 1) return void goToSymbol(results[0]!)
  if (!results.length) return notice(t('symbols.notFound', { name: found.word }))
  useDocTools.getState().open({ kind: 'symbols', mode: 'find', query: found.word, results })
}

export function findReferences(): void {
  const doc = activeDoc()
  if (doc && MONACO_SYMBOLS.has(doc.language) && editorFor(doc)) return runEditorAction('editor.action.goToReferences')
  const found = cursorWord()
  if (!found) return
  const results: SymbolLocation[] = useDocuments.getState().documents.flatMap((d) =>
    findWordOccurrences(docText(d), found.word).map((o) => ({ name: found.word, kind: 'reference', line: o.line, column: o.column, docId: d.id, file: d.name, preview: o.preview }))
  )
  useDocTools.getState().open({ kind: 'symbols', mode: 'references', query: found.word, results, note: t('symbols.referencesNote') })
}

export async function buildProjectIndex(): Promise<void> {
  const folder = useWorkspace.getState().folder?.path
  if (!folder) return notice(t('tools.needsFolder'))
  notice(t('symbols.indexing'))
  try {
    const result = await window.api.documentTools.projectSymbols(folder)
    useDocTools.getState().setProjectIndex({ folder, symbols: result.symbols, files: result.files, truncated: result.truncated, stale: false })
    notice(t('symbols.indexed', { n: result.symbols.length, files: result.files }) + (result.truncated ? ` ${t('tools.truncated')}` : ''))
  } catch (err) {
    notice(t('tools.err.failed', { detail: (err as Error).message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '') }))
  }
}

// ---------------------------------------------------------------- Hexadecimal

export function toggleHex(): void {
  const doc = requireDoc()
  if (!doc) return
  const store = useDocTools.getState()
  const on = store.hexDocs.includes(doc.id)
  if (!on && !doc.path) return notice(t('hex.needsFile'))
  store.setHex(doc.id, !on)
}

// ---------------------------------------------------------------- Exportar

export const exportDialog = (format: import('./store').ExportChoice = 'html'): void => {
  if (requireDoc()) useDocTools.getState().open({ kind: 'export', format })
}

// ---------------------------------------------------------------- Comparação

/** Controle da janela de comparação aberta (próxima/anterior diferença pelos atalhos). */
export const compareControl: { next?: () => void; previous?: () => void } = {}

export const compareNext = (): void => compareControl.next?.()
export const comparePrevious = (): void => compareControl.previous?.()

/** Compara o documento ativo com um arquivo escolhido no diálogo do sistema. */
export async function compareWithFile(): Promise<void> {
  const doc = requireDoc()
  if (!doc) return
  const opened = await window.api.openFiles(undefined).catch(() => [])
  const file = opened[0]
  if (!file) return
  useDialogs.getState().showCompare({ left: { kind: 'doc', id: doc.id }, right: { kind: 'file', key: `file:${file.path}`, name: file.name, path: file.path, content: file.content } })
}

/** Compara o texto atual com o da última gravação (as alterações ainda não salvas). */
export function compareWithSaved(): void {
  const doc = requireDoc()
  if (!doc) return
  useDialogs.getState().showCompare({
    left: { kind: 'file', key: `saved:${doc.id}`, name: t('compare.savedVersion', { name: doc.name }), path: doc.path ?? doc.name, content: doc.savedContent },
    right: { kind: 'doc', id: doc.id }
  })
}
