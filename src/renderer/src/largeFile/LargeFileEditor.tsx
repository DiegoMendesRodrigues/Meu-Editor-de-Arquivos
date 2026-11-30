// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Editor de arquivo grande: o Monaco de sempre (realce, múltiplos cursores, seleção por coluna, macros, atalhos),
 * mas o modelo guarda só uma janela de linhas lida do Main. Os números de linha são os do arquivo; rolar além do
 * começo/fim da janela, as setas na primeira/última linha, Ctrl+Home/End, a barra de posição à direita, ir para
 * linha e localizar trocam a janela (as edições vão antes para o Main). Localizar/substituir valem para o arquivo
 * inteiro (barra própria, Ctrl+F/Ctrl+H, F3/Shift+F3).
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import Editor, { type OnMount } from '@monaco-editor/react'
import type { editor } from 'monaco-editor'
import { monaco } from '@/editor/monacoSetup'
import { setActiveEditor } from '@/editor/editorRef'
import { attachRecorder } from '@/editor/macros'
import { attachDocToolsActions } from '@/docTools/editorActions'
import { monacoLanguage } from '@/editor/languages'
import { modelPath, useDocuments, type EditorDocument } from '@/store/documents'
import { useView } from '@/store/view'
import { usePrefs } from '@/store/prefs'
import { useTheme } from '@/theme'
import { editorFontFamily } from '@/applyStyles'
import { useT } from '@/i18n'
import { useShallow } from 'zustand/react/shallow'
import { useLarge, useLargeEntry } from './store'
import { applyStatus, ensureSession, largeFindNext, openLargeFind, openLargeGoto, registerLargeEditor } from './client'
import { LargeFindBar, LargeGotoBar } from './LargeFindBar'

const remoteMessage = (err: unknown): string => (err instanceof Error ? err.message : String(err)).replace(/^Error invoking remote method '[^']+': (Error: )?/, '')

/** Linha global (0 = primeira) da linha do modelo (1 = primeira). */
const toGlobal = (fromLine: number, local: number): number => fromLine + local - 1

export function LargeFileEditor({ doc }: { doc: EditorDocument }) {
  const t = useT()
  const entry = useLargeEntry(doc.id)
  const status = entry?.status ?? null
  const win = entry?.window ?? null
  const view = useView(useShallow((s) => ({ fontSize: s.fontSize, wordWrap: s.wordWrap, showInvisibles: s.showInvisibles, tabSize: s.tabSize, insertSpaces: s.insertSpaces })))
  const fontFamily = usePrefs((s) => s.prefs.editorFontFamily)
  const theme = useTheme()
  const setCursor = useDocuments((s) => s.setCursor)
  const syncLarge = useDocuments((s) => s.syncLarge)
  const findOpen = useLarge((s) => s.find.open)
  const gotoOpen = useLarge((s) => s.gotoOpen)
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)
  const baseline = useRef<number>(-1)
  const applying = useRef(false)
  const busy = useRef<Promise<void>>(Promise.resolve())
  const [topLine, setTopLine] = useState(0)
  const [mounted, setMounted] = useState(false)

  const current = () => useLarge.getState().entries[doc.id]
  const model = () => editorRef.current?.getModel() ?? null

  /** Uma troca de janela por vez (as chamadas seguintes esperam a anterior). */
  const serial = useCallback(<T,>(run: () => Promise<T>): Promise<T> => {
    const next = busy.current.then(run, run)
    busy.current = next.then(
      () => undefined,
      () => undefined
    )
    return next
  }, [])

  const flushNow = useCallback(async (): Promise<void> => {
    const m = model()
    const e = current()
    const w = e?.window
    if (!m || !w || !e.status || m.getAlternativeVersionId() === baseline.current) return
    const text = m.getValue(monaco.editor.EndOfLinePreference.LF)
    const status = await window.api.largeFile.commitWindow({ id: e.status.id, fromLine: w.fromLine, toLine: w.toLine, version: w.version, text })
    baseline.current = m.getAlternativeVersionId()
    useLarge.getState().setEntry(doc.id, { window: { fromLine: w.fromLine, toLine: w.fromLine + m.getLineCount(), truncated: false, version: status.version } })
    applyStatus(doc.id, status)
  }, [doc.id])

  /** Lê a janela em volta da linha e põe no modelo (o desfazer do Monaco recomeça na nova janela). */
  const loadWindow = useCallback(
    async (line: number): Promise<void> => {
      await flushNow()
      const e = current()
      const m = model()
      if (!e?.status || !m) return
      const w = await window.api.largeFile.readWindow({ id: e.status.id, line })
      applying.current = true
      try {
        m.setValue(w.text)
      } finally {
        applying.current = false
      }
      baseline.current = m.getAlternativeVersionId()
      useLarge.getState().setEntry(doc.id, { window: { fromLine: w.fromLine, toLine: w.toLine, truncated: w.truncated, version: w.version } })
    },
    [doc.id, flushNow]
  )

  const goTo = useCallback(
    (line: number, column = 1, length = 0, top = false): Promise<void> =>
      serial(async () => {
        const ed = editorRef.current
        const e = current()
        if (!ed || !e?.status) return
        const target = Math.min(Math.max(0, line), e.status.lineCount - 1)
        const w = e.window
        if (!w || target < w.fromLine || target >= w.toLine) await loadWindow(target)
        const now = current()?.window
        if (!now) return
        const local = target - now.fromLine + 1
        const m = ed.getModel()!
        const col = Math.min(column, m.getLineMaxColumn(local))
        const sel = new monaco.Selection(local, col, local, Math.min(col + length, m.getLineMaxColumn(local)))
        ed.setSelection(sel)
        if (top) ed.revealLineNearTop(local)
        else ed.revealRangeInCenterIfOutsideViewport(sel)
        ed.focus()
      }),
    [loadWindow, serial]
  )

  /** Linha global no topo da área visível. */
  const visibleTop = (): number => {
    const ed = editorRef.current
    const w = current()?.window
    if (!ed || !w) return 0
    const first = ed.getVisibleRanges()[0]?.startLineNumber ?? 1
    return toGlobal(w.fromLine, first)
  }

  const reload = useCallback(
    (): Promise<void> =>
      serial(async () => {
        const ed = editorRef.current
        if (!ed) return
        const top = visibleTop()
        const pos = ed.getPosition()
        const w = current()?.window
        const cursor = pos && w ? toGlobal(w.fromLine, pos.lineNumber) : top
        // As edições já foram para o Main (ou foram descartadas por quem chamou).
        baseline.current = model()?.getAlternativeVersionId() ?? -1
        const status = current()?.status
        if (!status) return
        await loadWindow(Math.min(cursor, status.lineCount - 1))
        const now = current()?.window
        if (!now) return
        const lineCount = model()!.getLineCount()
        const local = Math.min(Math.max(1, cursor - now.fromLine + 1), lineCount)
        ed.setPosition({ lineNumber: local, column: Math.min(pos?.column ?? 1, model()!.getLineMaxColumn(local)) })
        const topLocal = Math.min(Math.max(1, top - now.fromLine + 1), lineCount)
        ed.setScrollTop(ed.getTopForLineNumber(topLocal))
      }),
    [loadWindow, serial]
  )

  // Abre a sessão e a primeira janela (ou reaproveita o modelo ao voltar para a aba).
  useEffect(() => {
    if (!mounted) return
    let alive = true
    const latest = useDocuments.getState().documents.find((d) => d.id === doc.id)
    if (!latest) return
    ensureSession(latest)
      .then(async () => {
        if (!alive) return
        const e = current()
        const m = model()
        if (e?.window && m && m.getValueLength() > 0) {
          baseline.current = baseline.current === -1 ? m.getAlternativeVersionId() : baseline.current
          return
        }
        await serial(() => loadWindow(0))
      })
      .catch((err) => alive && useLarge.getState().setEntry(doc.id, { error: remoteMessage(err) }))
    return () => {
      alive = false
    }
  }, [doc.id, doc.path, mounted, loadWindow, serial])

  // Comandos do arquivo inteiro falam com este editor.
  useEffect(
    () =>
      registerLargeEditor(doc.id, {
        flush: () => serial(flushNow),
        goTo: (line, column, length) => goTo(line, column, length),
        reload,
        searchStart: (backwards) => {
          const ed = editorRef.current
          const w = current()?.window
          const sel = ed?.getSelection()
          if (!ed || !w || !sel) return { line: 0, column: 0 }
          const p = backwards ? sel.getStartPosition() : sel.getEndPosition()
          return { line: toGlobal(w.fromLine, p.lineNumber), column: p.column - 1 }
        },
        selectedText: () => {
          const ed = editorRef.current
          const sel = ed?.getSelection()
          return ed && sel ? ed.getModel()?.getValueInRange(sel) ?? '' : ''
        },
        replaceSelection: (text) => {
          const ed = editorRef.current
          const sel = ed?.getSelection()
          if (ed && sel) ed.executeEdits('large-replace', [{ range: sel, text, forceMoveMarkers: true }])
        }
      }),
    [doc.id, flushNow, goTo, reload, serial]
  )

  // Ao sair da aba, as edições da janela vão para o Main.
  useEffect(
    () => () => {
      void serial(flushNow).catch(() => undefined)
      setActiveEditor(null)
    },
    [flushNow, serial]
  )

  const handleMount: OnMount = (ed) => {
    editorRef.current = ed
    setActiveEditor(ed)
    attachRecorder(ed)
    const tools = attachDocToolsActions(ed)
    ed.onDidDispose(() => tools.dispose())

    ed.onDidChangeModelContent(() => {
      if (applying.current) return
      if (!useDocuments.getState().documents.find((d) => d.id === doc.id)?.largeDirty) syncLarge(doc.id, { dirty: true })
    })
    const report = (): void => {
      const pos = ed.getPosition()
      const w = current()?.window
      const m = ed.getModel()
      const selectedChars = (ed.getSelections() ?? []).reduce((n, s) => n + (m ? m.getValueLengthInRange(s) : 0), 0)
      setCursor({ line: pos && w ? toGlobal(w.fromLine, pos.lineNumber) + 1 : 1, column: pos?.column ?? 1, selectedChars })
    }
    ed.onDidChangeCursorSelection(report)
    ed.onDidScrollChange(() => setTopLine(visibleTop()))

    // Localizar, substituir e ir para linha valem para o arquivo inteiro.
    const K = monaco.KeyCode
    const M = monaco.KeyMod
    ed.addCommand(M.CtrlCmd | K.KeyF, () => openLargeFind(false))
    ed.addCommand(M.CtrlCmd | K.KeyH, () => openLargeFind(true))
    ed.addCommand(M.CtrlCmd | K.KeyG, () => openLargeGoto())
    ed.addCommand(K.F3, () => void largeFindNext(false))
    ed.addCommand(M.Shift | K.F3, () => void largeFindNext(true))
    ed.addCommand(M.CtrlCmd | K.Home, () => void goTo(0, 1))
    ed.addCommand(M.CtrlCmd | K.End, () => {
      const total = current()?.status?.lineCount ?? 1
      void goTo(total - 1, Number.MAX_SAFE_INTEGER)
    })

    // Setas e páginas na primeira/última linha da janela continuam na janela vizinha.
    ed.onKeyDown((e) => {
      const w = current()?.window
      const total = current()?.status?.lineCount ?? 0
      const pos = ed.getPosition()
      const m = ed.getModel()
      if (!w || !pos || !m || e.ctrlKey || e.altKey || e.metaKey) return
      const down = e.keyCode === K.DownArrow || e.keyCode === K.PageDown
      const up = e.keyCode === K.UpArrow || e.keyCode === K.PageUp
      const page = e.keyCode === K.PageDown || e.keyCode === K.PageUp ? Math.max(1, Math.floor(ed.getLayoutInfo().height / ed.getOption(monaco.editor.EditorOption.lineHeight)) - 1) : 1
      const global = toGlobal(w.fromLine, pos.lineNumber)
      if (down && pos.lineNumber + page > m.getLineCount() && w.toLine < total) {
        e.preventDefault()
        e.stopPropagation()
        void goTo(Math.min(total - 1, global + page), pos.column)
      } else if (up && pos.lineNumber - page < 1 && w.fromLine > 0) {
        e.preventDefault()
        e.stopPropagation()
        void goTo(Math.max(0, global - page), pos.column)
      }
    })
    setMounted(true)
    ed.focus()
  }

  // Rolar além do começo/fim da janela carrega a janela vizinha, mantendo a linha do topo.
  const shifting = useRef(false)
  const onWheel = (e: React.WheelEvent): void => {
    const ed = editorRef.current
    const w = current()?.window
    const total = current()?.status?.lineCount ?? 0
    if (!ed || !w || shifting.current) return
    const atBottom = ed.getScrollTop() + ed.getLayoutInfo().height >= ed.getScrollHeight() - 2
    const atTop = ed.getScrollTop() <= 0
    if ((e.deltaY > 0 && atBottom && w.toLine < total) || (e.deltaY < 0 && atTop && w.fromLine > 0)) {
      const top = visibleTop()
      const lines = Math.max(1, Math.round(Math.abs(e.deltaY) / 20))
      const nextTop = Math.max(0, Math.min(total - 1, top + (e.deltaY > 0 ? lines : -lines)))
      shifting.current = true
      void serial(async () => {
        await loadWindow(nextTop)
        const now = current()?.window
        if (now) ed.setScrollTop(ed.getTopForLineNumber(nextTop - now.fromLine + 1))
      }).finally(() => {
        shifting.current = false
      })
    }
  }

  const readOnly = !status || status.indexing || !!status.op || !!win?.truncated
  const readOnlyReason = win?.truncated ? t('large.readOnly.line') : status?.indexing ? t('large.readOnly.indexing') : status?.readOnly ? t('large.readOnly.file') : null

  return (
    <div className="flex h-full flex-col bg-surface" data-testid="large-editor">
      {findOpen && <LargeFindBar docId={doc.id} />}
      {gotoOpen && <LargeGotoBar total={status?.lineCount ?? 1} onGo={(line) => void goTo(line, 1, 0, true)} />}
      {entry?.error && <div className="border-b border-border bg-red-50 px-3 py-1 text-sm text-red-700 dark:bg-red-950 dark:text-red-200">{entry.error}</div>}
      {readOnlyReason && <div className="border-b border-border bg-amber-50 px-3 py-1 text-xs text-amber-800 dark:bg-amber-950 dark:text-amber-200" data-testid="large-readonly">{readOnlyReason}</div>}
      <div className="relative flex min-h-0 flex-1" onWheelCapture={onWheel}>
        <div className="min-w-0 flex-1">
          <Editor
            path={modelPath(doc)}
            defaultValue=""
            language={monacoLanguage(doc.language)}
            theme={theme === 'dark' ? 'meu-escuro' : 'meu-claro'}
            keepCurrentModel
            onMount={handleMount}
            options={{
              automaticLayout: true,
              readOnly,
              fontSize: view.fontSize,
              fontFamily: editorFontFamily(fontFamily),
              lineNumbers: (n: number) => String(toGlobal(current()?.window?.fromLine ?? 0, n) + 1),
              lineNumbersMinChars: Math.max(5, String(status?.lineCount ?? 0).length + 1),
              minimap: { enabled: false },
              wordWrap: view.wordWrap ? 'on' : 'off',
              renderWhitespace: view.showInvisibles ? 'all' : 'selection',
              renderControlCharacters: view.showInvisibles,
              folding: true,
              multiCursorModifier: 'ctrlCmd',
              scrollBeyondLastLine: false,
              tabSize: view.tabSize,
              insertSpaces: view.insertSpaces,
              detectIndentation: false,
              unicodeHighlight: { ambiguousCharacters: false },
              occurrencesHighlight: 'off',
              largeFileOptimizations: false,
              quickSuggestions: false,
              wordBasedSuggestions: 'off'
            }}
          />
        </div>
        <FileScrollbar total={status?.lineCount ?? 1} top={win ? topLine : 0} onJump={(line) => void goTo(line, 1, 0, true)} label={t('large.scrollbar')} />
      </div>
    </div>
  )
}

/** Barra de posição no arquivo inteiro (a do Monaco só cobre a janela). */
function FileScrollbar({ total, top, onJump, label }: { total: number; top: number; onJump: (line: number) => void; label: string }) {
  const track = useRef<HTMLDivElement>(null)
  const [drag, setDrag] = useState<number | null>(null)
  const fraction = drag ?? (total > 1 ? top / (total - 1) : 0)
  const lineAt = (clientY: number): number => {
    const r = track.current!.getBoundingClientRect()
    return Math.min(1, Math.max(0, (clientY - r.top) / Math.max(1, r.height)))
  }
  return (
    <div
      ref={track}
      role="scrollbar"
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={1}
      aria-valuemax={total}
      aria-valuenow={Math.round(fraction * (total - 1)) + 1}
      tabIndex={-1}
      data-testid="large-scrollbar"
      className="relative w-3.5 shrink-0 cursor-pointer border-l border-border bg-zinc-50 dark:bg-zinc-900"
      title={drag !== null ? String(Math.round(drag * (total - 1)) + 1) : label}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId)
        setDrag(lineAt(e.clientY))
      }}
      onPointerMove={(e) => drag !== null && setDrag(lineAt(e.clientY))}
      onPointerUp={(e) => {
        if (drag === null) return
        const f = lineAt(e.clientY)
        setDrag(null)
        onJump(Math.round(f * (total - 1)))
      }}
    >
      <div className="absolute left-0.5 right-0.5 h-6 rounded bg-zinc-400/70 dark:bg-zinc-500/70" style={{ top: `calc(${fraction * 100}% - ${fraction * 24}px)` }} />
    </div>
  )
}
