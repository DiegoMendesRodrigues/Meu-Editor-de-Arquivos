// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
import { useEffect, useRef } from 'react'
import Editor, { type OnMount } from '@monaco-editor/react'
import type { editor, IDisposable } from 'monaco-editor'
import { monaco } from '@/editor/monacoSetup'
import { consumeReveal, requestReveal, setActiveEditor } from '@/editor/editorRef'
import { JsonViewer } from '@/json/JsonViewer'
import { ApiRequestView } from '@/api/ApiRequestView'
import { EnvironmentView } from '@/api/EnvironmentView'
import { SavedResponseView } from '@/api/SavedResponseView'
import { RunReportView } from '@/api/RunReportView'
import { CollectionSettingsView } from '@/api/CollectionSettingsView'
import { WebSocketView } from '@/api/WebSocketView'
import { GrpcView } from '@/api/GrpcView'
import { monacoLanguage } from '@/editor/languages'
import { attachRecorder } from '@/editor/macros'
import { attachBookmarks } from '@/editor/bookmarks'
import { registerMarkdownKeybindings } from '@/markdown/editorFormatting'
import { MarkdownWysiwyg } from '@/markdown/MarkdownWysiwyg'
import { canPreview, isLight, modelPath, useActiveDocument, useDocuments, type EditorDocument } from '@/store/documents'
import { LargeFileEditor } from '@/largeFile/LargeFileEditor'
import { closeLargeSessions, formatSize } from '@/largeFile/client'
import { useNotice } from '@/store/notice'
import { t as translate } from '@/i18n'
import { useView } from '@/store/view'
import { useShallow } from 'zustand/react/shallow'
import { newFile, openFile } from '@/commands'
import { useLocale, useT } from '@/i18n'
import { monacoSpeaks } from '@/editor/monacoNls'
import { attachSpellcheck, registerSpellcheck } from '@/spell/spellcheck'
import { attachTransferActions } from '@/transfer/editorActions'
import { attachDocToolsActions } from '@/docTools/editorActions'
import { HexEditor } from '@/docTools/HexEditor'
import { useDocTools } from '@/docTools/store'
import { useTheme } from '@/theme'
import { usePrefs } from '@/store/prefs'
import { editorFontFamily } from '@/applyStyles'
import { Group, Panel, Separator } from 'react-resizable-panels'
import { HtmlPreviewPanel } from '@/htmlPreview/HtmlPreviewPanel'
import { isHtmlPreviewable } from '@/htmlPreview/availability'
import { useHtmlPreview } from '@/htmlPreview/store'

registerSpellcheck()

/** Documentos em edição leve já avisados (o aviso aparece uma vez por documento). */
const lightNoticeShown = new Set<string>()

function CodeEditor({ doc }: { doc: EditorDocument }) {
  const updateContent = useDocuments((s) => s.updateContent)
  const setCursor = useDocuments((s) => s.setCursor)
  // Só os campos usados aqui: o editor não é redesenhado quando outras preferências mudam.
  const view = useView(
    useShallow((s) => ({ fontSize: s.fontSize, wordWrap: s.wordWrap, showInvisibles: s.showInvisibles, minimap: s.minimap, tabSize: s.tabSize, insertSpaces: s.insertSpaces }))
  )
  const locale = useLocale((s) => s.locale)
  const fontFamily = usePrefs((s) => s.prefs.editorFontFamily)
  const autocomplete = usePrefs((s) => s.prefs.autocomplete)
  const theme = useTheme()
  const editorRef = useRef<editor.IStandaloneCodeEditor | null>(null)
  // Documento atual: o Monaco pode montar depois de a aba trocar (arquivo aberto durante a carga), e o
  // onMount guardado seria o da renderização antiga.
  const docRef = useRef(doc)
  docRef.current = doc
  const spellRef = useRef<IDisposable | null>(null)
  const transferRef = useRef<IDisposable | null>(null)
  const toolsRef = useRef<IDisposable | null>(null)

  // Edição leve (arquivo entre 10 e 50 MB): sem corretor, minimapa, dobra nem realce de ocorrências.
  const light = isLight(doc)

  const handleMount: OnMount = (ed) => {
    editorRef.current = ed
    if (light && !lightNoticeShown.has(doc.id)) {
      lightNoticeShown.add(doc.id)
      useNotice.getState().show(translate('large.notice.light', { size: formatSize(doc.fileSize ?? 0) }))
    }
    // O modelo é mantido entre as trocas de modo; se o texto mudou na visualização editável,
    // traz a mudança para cá (como uma edição: Ctrl+Z volta ao texto anterior).
    const model = ed.getModel()
    const current = docRef.current
    if (model && model.uri.path.startsWith(`/${current.id}/`) && model.getValue() !== current.content) {
      model.pushEditOperations([], [{ range: model.getFullModelRange(), text: current.content }], () => null)
    }
    setActiveEditor(ed)
    registerMarkdownKeybindings(ed)
    attachRecorder(ed)
    spellRef.current = light ? null : attachSpellcheck(ed)
    transferRef.current = attachTransferActions(ed)
    toolsRef.current = attachDocToolsActions(ed)
    attachBookmarks(ed)

    const reportCursor = () => {
      const pos = ed.getPosition()
      const model = ed.getModel()
      const selectedChars = (ed.getSelections() ?? []).reduce(
        (sum, sel) => sum + (model ? model.getValueLengthInRange(sel) : 0),
        0
      )
      setCursor({ line: pos?.lineNumber ?? 1, column: pos?.column ?? 1, selectedChars })
    }
    ed.onDidChangeCursorSelection(reportCursor)
    ed.onDidChangeModel(reportCursor)
    consumeReveal(ed)
    reportCursor()
    ed.focus()
  }

  // Ao sair do modo de edição, os comandos de editor deixam de ter alvo (e o corretor se desliga).
  useEffect(
    () => () => {
      spellRef.current?.dispose()
      transferRef.current?.dispose()
      toolsRef.current?.dispose()
      setActiveEditor(null)
    },
    []
  )

  // Marca o fim de cada linha com ¶ quando os caracteres invisíveis estão ligados
  // (o Monaco só desenha espaços e tabulações). Em arquivos enormes, fica de fora.
  useEffect(() => {
    const ed = editorRef.current
    if (!ed || !view.showInvisibles) return
    const collection = ed.createDecorationsCollection()
    const MAX_LINES = 50000
    const apply = (): void => {
      const model = ed.getModel()
      if (!model || model.getLineCount() > MAX_LINES) return collection.clear()
      collection.set(
        Array.from({ length: model.getLineCount() }, (_, i) => {
          const line = i + 1
          const col = model.getLineMaxColumn(line)
          return { range: { startLineNumber: line, startColumn: col, endLineNumber: line, endColumn: col }, options: { afterContentClassName: 'eol-mark' } }
        })
      )
    }
    apply()
    // Ao digitar, refaz as marcas só depois de uma pausa curta (evita recriar milhares de marcas a cada tecla).
    let timer: ReturnType<typeof setTimeout> | undefined
    const sub = ed.onDidChangeModelContent(() => {
      clearTimeout(timer)
      timer = setTimeout(apply, 120)
    })
    const modelSub = ed.onDidChangeModel(apply)
    return () => {
      clearTimeout(timer)
      sub.dispose()
      modelSub.dispose()
      collection.clear()
    }
  }, [view.showInvisibles, doc.id])

  // Aplica a quebra de linha do documento ao modelo do Monaco (que não tem CR: documentos CR usam LF).
  useEffect(() => {
    const model = editorRef.current?.getModel()
    if (model) {
      model.setEOL(doc.eol === 'CRLF' ? monaco.editor.EndOfLineSequence.CRLF : monaco.editor.EndOfLineSequence.LF)
    }
  }, [doc.id, doc.eol])

  return (
    <Editor
      path={modelPath(doc)}
      defaultValue={doc.content}
      language={monacoLanguage(doc.language)}
      theme={theme === 'dark' ? 'meu-escuro' : 'meu-claro'}
      // Mantém o modelo (e o histórico de desfazer) ao alternar para a visualização.
      keepCurrentModel
      onMount={handleMount}
      onChange={(value) => updateContent(doc.id, value ?? '')}
      options={{
        automaticLayout: true,
        fontSize: view.fontSize,
        fontFamily: editorFontFamily(fontFamily),
        minimap: { enabled: view.minimap && !light },
        wordWrap: view.wordWrap ? 'on' : 'off',
        renderWhitespace: view.showInvisibles ? 'all' : 'selection',
        renderControlCharacters: view.showInvisibles,
        lineDecorationsWidth: 16,
        folding: !light,
        showFoldingControls: 'always',
        ...(light ? { occurrencesHighlight: 'off' as const, codeLens: false, links: false, colorDecorators: false } : {}),
        multiCursorModifier: 'ctrlCmd',
        smoothScrolling: true,
        scrollBeyondLastLine: false,
        tabSize: view.tabSize,
        insertSpaces: view.insertSpaces,
        detectIndentation: false,
        unicodeHighlight: { ambiguousCharacters: false },
        // Preferências → Autocompletar: desligado, o editor não sugere nem completa código.
        ...(autocomplete
          ? // Os padrões do Monaco (explícitos, para voltarem ao religar).
            { quickSuggestions: { other: 'on' as const, comments: 'off' as const, strings: 'off' as const }, suggestOnTriggerCharacters: true, wordBasedSuggestions: 'matchingDocuments' as const, parameterHints: { enabled: true }, inlineSuggest: { enabled: true }, snippetSuggestions: 'inline' as const, tabCompletion: 'off' as const }
          : { quickSuggestions: false, suggestOnTriggerCharacters: false, wordBasedSuggestions: 'off' as const, parameterHints: { enabled: false }, inlineSuggest: { enabled: false }, snippetSuggestions: 'none' as const, tabCompletion: 'off' as const }),
        // Títulos da janela de correções ("Correção Rápida"): só quando já estão no idioma do app.
        ...({ 'codeActionWidget.showHeaders': monacoSpeaks(locale) } as object)
      }}
    />
  )
}

export function EditorPane() {
  const t = useT()
  const doc = useActiveDocument()
  const documents = useDocuments((s) => s.documents)
  const setMode = useDocuments((s) => s.setMode)
  const updateContent = useDocuments((s) => s.updateContent)
  const hex = useDocTools((s) => !!doc && s.hexDocs.includes(doc.id))
  const htmlOk = isHtmlPreviewable(doc) && !hex
  const htmlView = useHtmlPreview((s) => (doc && htmlOk ? s.docs[doc.id]?.view ?? 'off' : 'off'))

  // Exibir HTML: o comando e as barras sabem qual documento HTML está ativo; documentos fechados são esquecidos.
  useEffect(() => {
    useHtmlPreview.getState().setActiveHtmlDoc(doc && htmlOk ? doc.id : null)
  }, [doc, htmlOk])

  // Descarta os modelos dos documentos fechados para liberar memória (e fecha as sessões de arquivos grandes).
  useEffect(() => {
    closeLargeSessions(new Set(documents.map((d) => d.id)))
    useHtmlPreview.getState().retain(new Set(documents.map((d) => d.id)))
    const open = new Set(documents.map((d) => modelPath(d)))
    for (const model of monaco.editor.getModels()) {
      if (model.uri.scheme === 'inmemory' && model.uri.authority === 'doc' && !open.has(model.uri.toString(true))) {
        model.dispose()
      }
    }
  }, [documents])

  if (!doc) {
    return (
      <div className="grid h-full place-items-center bg-surface text-zinc-500">
        <div className="text-center">
          <p className="mb-3 text-base">{t('editor.noDocument')}</p>
          <div className="flex justify-center gap-2">
            <button type="button" onClick={() => newFile()} className="rounded border border-border px-3 py-1.5 hover:bg-zinc-100">
              {t('editor.newDocument')}
            </button>
            <button type="button" onClick={() => void openFile()} className="rounded border border-border px-3 py-1.5 hover:bg-zinc-100">
              {t('editor.openFile')}
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Exibir → Visualização hexadecimal: os bytes do arquivo no disco.
  if (hex && doc.path) return <HexEditor key={doc.id} doc={doc} />

  // Arquivo grande: editado por janelas lidas do Main.
  if (doc.large && doc.path) return <LargeFileEditor key={doc.id} doc={doc} />

  if (canPreview(doc) && doc.mode === 'preview') {
    // key: cada requisição tem o seu construtor (aba e painel abertos).
    if (doc.language === 'apireq') return <ApiRequestView key={doc.id} doc={doc} />
    if (doc.language === 'apienv') return <EnvironmentView key={doc.id} doc={doc} />
    if (doc.language === 'apiresp') return <SavedResponseView key={doc.id} doc={doc} />
    if (doc.language === 'apirun') return <RunReportView key={doc.id} doc={doc} />
    if (doc.language === 'apicol') return <CollectionSettingsView key={doc.id} doc={doc} />
    if (doc.language === 'apiws') return <WebSocketView key={doc.id} doc={doc} />
    if (doc.language === 'apigrpc') return <GrpcView key={doc.id} doc={doc} />
    if (doc.language === 'json') {
      const edit = (line?: number, column?: number) => {
        if (line !== undefined) requestReveal(line, column ?? 1)
        setMode(doc.id, 'edit')
      }
      // key: cada documento tem seu próprio estado de nós abertos/fechados.
      return <JsonViewer key={doc.id} content={doc.content} onEdit={edit} />
    }
    // key: cada documento tem o seu editor formatado (e o seu histórico de desfazer).
    return <MarkdownWysiwyg key={doc.id} content={doc.content} onChange={(markdown) => updateContent(doc.id, markdown)} />
  }
  // Exibir HTML: código e página lado a lado (redimensionável) ou só a página. O painel do preview fica na mesma
  // posição nos dois modos, para não reabrir a sessão ao alternar.
  if (htmlView !== 'off') {
    return (
      <Group key={doc.id} orientation="horizontal" className="h-full">
        {htmlView === 'split' && (
          <>
            <Panel id="html-code-pane" minSize={160}>
              <CodeEditor doc={doc} />
            </Panel>
            <Separator className="w-px bg-border transition-colors data-[separator]:hover:bg-accent" />
          </>
        )}
        <Panel id="html-preview-pane" minSize={160}>
          <HtmlPreviewPanel doc={doc} />
        </Panel>
      </Group>
    )
  }
  return <CodeEditor doc={doc} />
}
