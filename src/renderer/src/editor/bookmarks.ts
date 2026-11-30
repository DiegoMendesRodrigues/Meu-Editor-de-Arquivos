// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Marcadores: um clique na margem à direita do número da linha põe ou tira um marcador (bola azul).
 * Os marcadores são decorações do próprio modelo do documento: acompanham a linha quando o texto acima
 * muda e continuam ao alternar entre a visualização e o texto (o modelo é mantido).
 */
import type { editor, IDisposable } from 'monaco-editor'
import { monaco } from '@/editor/monacoSetup'
import { getActiveEditor } from '@/editor/editorRef'
import { useBookmarks } from '@/store/bookmarks'

export const BOOKMARK_CLASS = 'mea-bookmark'

const OPTIONS: editor.IModelDecorationOptions = {
  linesDecorationsClassName: BOOKMARK_CLASS,
  stickiness: monaco.editor.TrackedRangeStickiness.NeverGrowsWhenTypingAtEdges,
  overviewRuler: { color: '#2563eb', position: monaco.editor.OverviewRulerLane.Left }
}

const isBookmark = (d: editor.IModelDecoration): boolean => d.options.linesDecorationsClassName === BOOKMARK_CLASS

/** Põe ou tira o marcador da linha. */
export function toggleBookmark(model: editor.ITextModel, line: number): void {
  const existing = model.getLineDecorations(line).filter(isBookmark)
  if (existing.length > 0) model.deltaDecorations(existing.map((d) => d.id), [])
  else model.deltaDecorations([], [{ range: new monaco.Range(line, 1, line, 1), options: OPTIONS }])
}

/** Linhas com marcador, em ordem. */
export function bookmarkedLines(model: editor.ITextModel): number[] {
  const lines = model.getAllDecorations().filter(isBookmark).map((d) => d.range.startLineNumber)
  return [...new Set(lines)].sort((a, b) => a - b)
}

/** Liga o clique na margem dos marcadores (à direita dos números de linha) ao editor. */
export function attachBookmarks(ed: editor.IStandaloneCodeEditor): IDisposable {
  // Contagem do editor ativo: muda ao pôr/tirar marcadores, ao trocar de documento e ao focar outro painel.
  const count = (): void => {
    const model = ed.getModel()
    useBookmarks.getState().setCount(model ? bookmarkedLines(model).length : 0)
  }
  // As decorações mudam muito ao digitar (ortografia, análise): conta no máximo uma vez por quadro.
  let frame = 0
  const report = (): void => {
    if (!frame) frame = requestAnimationFrame(() => {
      frame = 0
      count()
    })
  }
  count()
  const listeners = [ed.onDidChangeModel(count), ed.onDidChangeModelDecorations(report), ed.onDidFocusEditorText(count)]
  const click = ed.onMouseDown((e) => {
    if (e.target.type !== monaco.editor.MouseTargetType.GUTTER_LINE_DECORATIONS || !e.event.leftButton) return
    const line = e.target.position?.lineNumber
    const model = ed.getModel()
    // O clique na seta de recolher bloco (folding) fica com o Monaco.
    if (!line || !model || e.target.element?.closest('.codicon')) return
    e.event.preventDefault()
    toggleBookmark(model, line)
  })
  return {
    dispose: () => {
      cancelAnimationFrame(frame)
      ;[click, ...listeners].forEach((d) => d.dispose())
    }
  }
}

/** Agrupa linhas (em ordem) em blocos contínuos [início, fim]. */
export function lineRuns(lines: number[]): [number, number][] {
  const runs: [number, number][] = []
  for (const l of lines) {
    const last = runs[runs.length - 1]
    if (last && l === last[1] + 1) last[1] = l
    else runs.push([l, l])
  }
  return runs
}

/** Linhas de 1 a `count` que não estão em `lines`. */
export function otherLines(lines: number[], count: number): number[] {
  const set = new Set(lines)
  return Array.from({ length: count }, (_, i) => i + 1).filter((l) => !set.has(l))
}

/** Editor ativo e o seu modelo, ou nada (sem editor de código aberto). */
function target(): { ed: editor.IStandaloneCodeEditor; model: editor.ITextModel } | null {
  const ed = getActiveEditor()
  const model = ed?.getModel()
  return ed && model ? { ed, model } : null
}

function setBookmarks(model: editor.ITextModel, lines: number[]): void {
  const old = model.getAllDecorations().filter(isBookmark).map((d) => d.id)
  model.deltaDecorations(old, lines.map((l) => ({ range: new monaco.Range(l, 1, l, 1), options: OPTIONS })))
}

/** Apaga as linhas inteiras (com a quebra de linha), numa só edição (Ctrl+Z desfaz). */
function deleteLines(ed: editor.IStandaloneCodeEditor, model: editor.ITextModel, lines: number[]): void {
  const count = model.getLineCount()
  const edits = lineRuns(lines).map(([a, b]) => {
    const range =
      b < count
        ? new monaco.Range(a, 1, b + 1, 1)
        : a > 1
          ? new monaco.Range(a - 1, model.getLineMaxColumn(a - 1), b, model.getLineMaxColumn(b))
          : new monaco.Range(1, 1, b, model.getLineMaxColumn(b))
    return { range, text: '' }
  })
  ed.pushUndoStop()
  ed.executeEdits('bookmarks', edits)
  ed.pushUndoStop()
}

function linesText(model: editor.ITextModel, lines: number[]): string {
  return lines.map((l) => model.getLineContent(l)).join(model.getEOL())
}

export function toggleBookmarkAtCursor(): void {
  const t = target()
  const line = t?.ed.getPosition()?.lineNumber
  if (t && line) toggleBookmark(t.model, line)
}

/** Vai ao próximo marcador (ou ao anterior), voltando ao começo (ou ao fim) do documento. */
export function goToBookmark(forward: boolean): void {
  const t = target()
  if (!t) return
  const lines = bookmarkedLines(t.model)
  if (lines.length === 0) return
  const current = t.ed.getPosition()?.lineNumber ?? 1
  const line = forward
    ? (lines.find((l) => l > current) ?? lines[0])
    : ([...lines].reverse().find((l) => l < current) ?? lines[lines.length - 1])
  t.ed.setPosition({ lineNumber: line, column: 1 })
  t.ed.revealLineInCenterIfOutsideViewport(line)
  t.ed.focus()
}

export function clearBookmarks(): void {
  const t = target()
  if (t) setBookmarks(t.model, [])
}

export function invertBookmarks(): void {
  const t = target()
  if (t) setBookmarks(t.model, otherLines(bookmarkedLines(t.model), t.model.getLineCount()))
}

export async function copyBookmarkedLines(): Promise<void> {
  const t = target()
  const lines = t ? bookmarkedLines(t.model) : []
  if (t && lines.length > 0) await window.api.copyText(linesText(t.model, lines))
}

export async function cutBookmarkedLines(): Promise<void> {
  const t = target()
  const lines = t ? bookmarkedLines(t.model) : []
  if (!t || lines.length === 0) return
  await window.api.copyText(linesText(t.model, lines))
  setBookmarks(t.model, [])
  deleteLines(t.ed, t.model, lines)
}

/** Apaga as linhas com marcador (os marcadores saem junto). */
export function deleteBookmarkedLines(): void {
  const t = target()
  const lines = t ? bookmarkedLines(t.model) : []
  if (!t || lines.length === 0) return
  setBookmarks(t.model, [])
  deleteLines(t.ed, t.model, lines)
}

/** Apaga as linhas sem marcador; ficam só as marcadas (com os marcadores). */
export function deleteUnbookmarkedLines(): void {
  const t = target()
  const lines = t ? bookmarkedLines(t.model) : []
  if (!t || lines.length === 0) return
  deleteLines(t.ed, t.model, otherLines(lines, t.model.getLineCount()))
}

/** Colar (substituir): cada linha com marcador é trocada pelo texto da área de transferência. */
export async function pasteToBookmarkedLines(): Promise<void> {
  const t = target()
  const lines = t ? bookmarkedLines(t.model) : []
  if (!t || lines.length === 0) return
  const text = (await window.api.readClipboardText()).replace(/\r\n?|\n/g, t.model.getEOL())
  const { ed, model } = t
  ed.pushUndoStop()
  ed.executeEdits('bookmarks', lines.map((l) => ({ range: new monaco.Range(l, 1, l, model.getLineMaxColumn(l)), text })))
  ed.pushUndoStop()
}
