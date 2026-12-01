// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Comandos da aplicação. Menus, toolbar e atalhos chamam estas funções,
 * para que cada ação tenha uma única implementação.
 */
import { getActiveWysiwyg } from '@/markdown/wysiwygRef'
import { refreshAfterSave } from '@/git/actions'
import { transferAfterSave } from '@/transfer/hooks'
import type { MessageKey } from '@shared/i18n'
import { t } from '@/i18n'
import { useDocuments, isDirty, canPreview, isForeignPath, type EditorDocument } from '@/store/documents'
import { useWorkspace } from '@/store/workspace'
import { useSidebarLayout } from '@/store/sidebarLayout'
import { revealArea, selectArea } from '@/sidebarVisibility'
import { getActiveEditor, revealInDocument, runEditorAction } from '@/editor/editorRef'
import { useSearch } from '@/store/search'
import { useProblems } from '@/store/problems'
import { useView } from '@/store/view'
import { usePrefs } from '@/store/prefs'
import type { TopBarStyle } from '@shared/prefs'
import { pushToCloud, requestCloudSave } from '@/cloud'
import { storageMode } from '@/store/cloud'
import { useDialogs } from '@/store/dialogs'
import { useLibrary } from '@/store/library'
import { playMacro, startRecording, stopRecording } from '@/editor/macros'
import { flushWorkspace } from '@/workspaceSync'
import { flushSession, hasUnsavedText, unsavedFitsInSession } from '@/session'
import { toStoredText } from '@shared/eol'
import type { EditCommand, Encoding, Eol, HashAlgorithm } from '@shared/ipc'
import { useNotice } from '@/store/notice'
import { selectedText } from '@/textCommands'
import { createTerminal } from '@/terminal/terminalBus'
import { useApiStore } from '@/store/api'
import { useAi } from '@/ai/store'
import { isLargeActive, largeConvertEol, largeHash, largeSetEncoding, openLargeFind, openLargeGoto, saveLarge } from '@/largeFile/client'
import { bringBack, everything, isDetachedWindow } from '@/detach/detach'
export { autoFormat, collapseSpaces, convertCase, removeEmpty, splitLines, trimSpaces, urlEncodeDecode } from '@/textCommands'

const docs = () => useDocuments.getState()
const active = (): EditorDocument | undefined => {
  const s = docs()
  return s.documents.find((d) => d.id === s.activeId)
}

function reportError(titleKey: MessageKey, err: unknown): void {
  const message = err instanceof Error ? err.message.replace(/^Error invoking remote method '[^']+': (Error: )?/, '') : String(err)
  window.alert(t(titleKey) + '\n\n' + message)
}

const refreshRecent = (): void => void useWorkspace.getState().refreshRecent()

export function newFile(extension?: string): void {
  docs().newDocument(extension)
}

/** Ferramentas → Cliente de API (Ctrl+Shift+A): uma nova requisição, aberta no construtor. */
export function openApiClient(): void {
  selectArea('api')
  docs().newDocument('apireq')
}

/** Ferramentas → Assistente de IA (Ctrl+Shift+I): abre ou fecha o painel à direita. */
export function toggleAssistant(): void {
  useAi.getState().toggle()
}

/** Ferramentas → Ambientes: um ambiente novo, aberto no construtor. */
export function newEnvironmentDocument(): void {
  selectArea('api')
  docs().newDocument('apienv')
}

/** Ferramentas → WebSocket: uma nova conexão, aberta no construtor. */
export function newWebSocketDocument(): void {
  selectArea('api')
  docs().newDocument('apiws')
}

/** Ferramentas → gRPC: uma nova chamada, aberta no construtor. */
export function newGrpcDocument(): void {
  selectArea('api')
  docs().newDocument('apigrpc')
}

/** Ferramentas → Importar…: curl, Postman, OpenAPI, Insomnia, HAR e .http. */
export function openApiImport(): void {
  selectArea('api')
  useApiStore.getState().openDialog({ kind: 'import' })
}

/** Ferramentas → Servidor mock: sem coleção de origem (escolhe um arquivo OpenAPI). */
export function openApiMock(): void {
  useApiStore.getState().openDialog({ kind: 'mock' })
}

/** Ferramentas → Monitores de API: lista os monitores e cria novos (a pasta é escolhida no formulário). */
export function openApiMonitor(): void {
  useApiStore.getState().openDialog({ kind: 'monitor' })
}

/** Ferramentas → Cookies: os cookies guardados pelo Cliente de API. */
export function openApiCookies(): void {
  useApiStore.getState().openDialog({ kind: 'cookies' })
}

/** Ferramentas → Histórico: mostra as seções de API (com o histórico) na barra lateral. */
export function showApiHistory(): void {
  useSidebarLayout.getState().setHidden('apiHistory', false)
  revealArea('api')
}

/** Ctrl+Tab / Ctrl+Shift+Tab: vai para a próxima (ou anterior) aba aberta, voltando ao início no fim. */
export function switchTab(step: 1 | -1): void {
  const { documents, activeId, setActive } = docs()
  if (documents.length < 2) return
  const i = documents.findIndex((d) => d.id === activeId)
  setActive(documents[(i + step + documents.length) % documents.length]!.id)
}

export async function openFile(): Promise<void> {
  // Com a conta conectada (e a nuvem escolhida no rodapé), abrir usa a nuvem.
  if (storageMode() === 'cloud') return useDialogs.getState().show('cloudOpen')
  try {
    docs().addOpenedFiles(await window.api.openFiles(active()?.path ?? undefined))
    refreshRecent()
  } catch (err) {
    reportError('err.openFile', err)
  }
}

/** Abre os arquivos arrastados do explorador do sistema para a janela. */
export async function openDroppedFiles(files: File[]): Promise<void> {
  if (files.length === 0) return
  try {
    const { opened, failed } = await window.api.openDroppedFiles(files)
    docs().addOpenedFiles(opened)
    if (opened.length > 0) refreshRecent()
    if (failed.length > 0) window.alert(t('err.openFile') + '\n\n' + failed.join('\n'))
  } catch (err) {
    reportError('err.openFile', err)
  }
}

/** Abre um arquivo pelo caminho (explorador ou recentes); se já estiver aberto, só ativa a aba. */
export async function openPath(path: string): Promise<void> {
  const existing = docs().documents.find((d) => d.path === path)
  if (existing) return docs().setActive(existing.id)
  // Aberto numa janela destacada (ou na principal, vindo de uma destacada): aquela janela vem para a frente.
  if (isForeignPath(path) && (await window.api.detach.focusPath(path))) return
  try {
    docs().addOpenedFiles([await window.api.readFile(path)])
    refreshRecent()
  } catch (err) {
    reportError('err.openFile', err)
  }
}

export async function openFolder(): Promise<void> {
  try {
    const folder = await window.api.openFolder()
    if (folder) useWorkspace.getState().setFolder(folder)
  } catch (err) {
    reportError('err.openFolder', err)
  }
}

export const closeFolder = (): void => useWorkspace.getState().setFolder(null)

export async function saveAs(doc = active()): Promise<boolean> {
  if (!doc) return false
  // Arquivo grande: gravado pelo Main, por streaming (nunca vai inteiro para o Renderer nem para a nuvem).
  if (doc.large) return saveLarge(doc, true)
  if (storageMode() === 'cloud') return requestCloudSave(doc)
  try {
    const content = doc.content
    const saved = await window.api.saveFileAs({
      suggestedName: doc.path ?? doc.name,
      content: toStoredText(content, doc.eol),
      encoding: doc.encoding,
      ...(doc.path ? { documentPath: doc.path } : {})
    })
    if (!saved) return false
    if (doc.path && doc.path !== saved.path) void window.api.unwatchFile(doc.path)
    docs().markSaved(doc.id, saved, content)
    refreshRecent()
    refreshAfterSave(saved.path)
    transferAfterSave(saved.path)
    return true
  } catch (err) {
    reportError('err.saveFile', err)
    return false
  }
}

export async function save(doc = active()): Promise<boolean> {
  if (!doc) return false
  if (doc.large) return saveLarge(doc, false)
  // Documento aberto da nuvem (sem arquivo no disco): Ctrl+S grava de volta na nuvem.
  if (!doc.path && doc.cloud) return pushToCloud(doc, doc.cloud.path)
  if (!doc.path) return saveAs(doc)
  try {
    const content = doc.content
    const saved = await window.api.saveFile({ path: doc.path, content: toStoredText(content, doc.eol), encoding: doc.encoding })
    docs().markSaved(doc.id, saved, content)
    refreshAfterSave(saved.path)
    transferAfterSave(saved.path)
    return true
  } catch (err) {
    reportError('err.saveFile', err)
    return false
  }
}

export async function saveAll(): Promise<boolean> {
  for (const doc of docs().documents.filter(isDirty)) {
    if (!(await save(doc))) return false
  }
  return true
}

/**
 * Pergunta o que fazer com os documentos não salvos (Salvar / Não salvar / Cancelar).
 * Devolve true quando é seguro prosseguir com o fechamento.
 */
async function resolveUnsaved(targets: EditorDocument[]): Promise<boolean> {
  const dirty = targets.filter(isDirty)
  if (dirty.length === 0) return true
  const choice = await window.api.confirmUnsaved(dirty.map((d) => d.name))
  if (choice === 'cancel') return false
  if (choice === 'discard') return true
  for (const doc of dirty) {
    docs().setActive(doc.id)
    if (!(await save(doc))) return false
  }
  return true
}

/** Arquivos do disco fechados nesta execução (o mais recente no fim), para Ctrl+Shift+T. */
const closedPaths: string[] = []

function discard(doc: EditorDocument): void {
  if (doc.path) {
    void window.api.unwatchFile(doc.path)
    const previous = closedPaths.indexOf(doc.path)
    if (previous >= 0) closedPaths.splice(previous, 1)
    closedPaths.push(doc.path)
    if (closedPaths.length > 50) closedPaths.shift()
  }
  docs().closeDocument(doc.id)
}

/** Ctrl+Shift+T: reabre o último arquivo fechado (pula os que já estão abertos de novo). */
export async function reopenClosed(): Promise<void> {
  while (closedPaths.length > 0) {
    const path = closedPaths.pop()!
    if (docs().documents.some((d) => d.path === path)) continue
    return openPath(path)
  }
}

export async function closeFile(id = docs().activeId): Promise<void> {
  const doc = docs().documents.find((d) => d.id === id)
  if (!doc) return
  if (!(await resolveUnsaved([doc]))) return
  // Relê o documento: ele pode ter sido salvo com outro caminho.
  const current = docs().documents.find((d) => d.id === doc.id)
  if (current) discard(current)
}

export async function closeAll(): Promise<void> {
  const all = docs().documents
  if (!(await resolveUnsaved(all))) return
  docs().documents.forEach(discard)
}

/** Chamado quando o usuário fecha a janela (botão X, Alt+F4 ou menu Sair). */
/**
 * Fecha o app sem perguntar: os documentos, inclusive o texto não salvo, ficam guardados na
 * sessão e voltam na próxima abertura. Só se isso não for possível (texto grande demais ou
 * falha ao gravar) é que o app pergunta o que fazer com os não salvos.
 */
export async function requestQuit(): Promise<void> {
  // Janela destacada: fechar (ou Sair) devolve todas as abas à janela principal.
  if (isDetachedWindow()) return bringBack(everything(), true)
  // Janela principal: as destacadas devolvem as abas antes, para os documentos delas entrarem na verificação abaixo.
  await window.api.detach.recallAll().catch(() => {})
  // Alterações de arquivos grandes não cabem na sessão: pergunta antes (salvar, descartar ou cancelar).
  if (!(await resolveUnsaved(docs().documents.filter((d) => d.large)))) return
  await flushWorkspace()
  if (!hasUnsavedText() || unsavedFitsInSession()) {
    if (await flushSession(true)) return window.api.closeWindow()
  }
  if (!(await resolveUnsaved(docs().documents))) return
  await flushSession(false)
  await window.api.closeWindow()
}

// Na visualização editável do Markdown, desfazer e refazer valem para o editor formatado.
export const undo = (): void => void (getActiveWysiwyg()?.chain().focus().undo().run() ?? runEditorAction('undo'))
export const redo = (): void => void (getActiveWysiwyg()?.chain().focus().redo().run() ?? runEditorAction('redo'))
export const find = (): void => (isLargeActive() ? openLargeFind(false) : runEditorAction('actions.find'))
export const replace = (): void => (isLargeActive() ? openLargeFind(true) : runEditorAction('editor.action.startFindReplaceAction'))
export const goToLine = (): void => (isLargeActive() ? openLargeGoto() : runEditorAction('editor.action.gotoLine'))
export const selectAll = (): void => runEditorAction('editor.action.selectAll')
export const commandPalette = (): void => runEditorAction('editor.action.quickCommand')
export const sortLinesAsc = (): void => runEditorAction('editor.action.sortLinesAscending')
export const sortLinesDesc = (): void => runEditorAction('editor.action.sortLinesDescending')
export const removeDuplicateLines = (): void => runEditorAction('editor.action.removeDuplicateLines')
export const trimWhitespace = (): void => runEditorAction('editor.action.trimTrailingWhitespace')
export const joinLines = (): void => runEditorAction('editor.action.joinLines')
export const moveLineUp = (): void => runEditorAction('editor.action.moveLinesUpAction')
export const moveLineDown = (): void => runEditorAction('editor.action.moveLinesDownAction')
export const insertLineAbove = (): void => runEditorAction('editor.action.insertLineBefore')
export const insertLineBelow = (): void => runEditorAction('editor.action.insertLineAfter')
export const toggleColumnSelection = (): void => runEditorAction('editor.action.toggleColumnSelection')
export const foldAll = (): void => runEditorAction('editor.foldAll')
export const unfoldAll = (): void => runEditorAction('editor.unfoldAll')

/** Alterna o documento ativo entre a visualização (Markdown formatado ou JSON em árvore) e o texto. */
export function togglePreview(): void {
  const doc = active()
  if (!doc || !canPreview(doc)) return
  docs().setMode(doc.id, doc.mode === 'preview' ? 'edit' : 'preview')
}

/** Formata (indenta) o documento inteiro com o formatador da linguagem, quando houver. */
export const formatDocument = (): void => runEditorAction('editor.action.formatDocument')

/** Abre o painel de busca em arquivos; usa o texto selecionado no editor como consulta. */
export function openSearch(): void {
  const ed = getActiveEditor()
  const sel = ed?.getModel() && ed.getSelection() && !ed.getSelection()!.isEmpty() ? ed.getModel()!.getValueInRange(ed.getSelection()!) : ''
  if (sel && !sel.includes('\n') && sel.length <= 200) useSearch.getState().setField('query', sel)
  useProblems.getState().setBottomTab('search')
  if (!useView.getState().bottomPanelVisible) useView.getState().toggle('bottomPanelVisible')
  useSearch.getState().focusQuery()
}

/** Abre o arquivo de um resultado de busca e seleciona a ocorrência. */
export async function openMatch(path: string, line: number, column: number, length: number): Promise<void> {
  await openPath(path)
  const doc = docs().documents.find((d) => d.path === path)
  if (!doc) return
  if (doc.mode === 'preview') docs().setMode(doc.id, 'edit')
  revealInDocument(doc.id, line, column, length)
}

export function setLanguage(language: string): void {
  const doc = active()
  if (doc) docs().setLanguage(doc.id, language)
}

export function convertEncoding(encoding: 'UTF-8' | 'UTF-8 BOM'): void {
  const doc = active()
  if (doc?.large) return void largeSetEncoding(doc, encoding)
  if (doc) docs().setEncoding(doc.id, encoding)
}

/** Codificação → "Codificar em": relê o documento na codificação pedida (o texto muda). */
export function encodeIn(encoding: Encoding): void {
  void import('@/encoding/actions').then((m) => m.encodeIn(encoding))
}

/** Codificação → "Converter para": mantém o texto e grava na codificação pedida. */
export function convertEncodingTo(encoding: Encoding): void {
  void import('@/encoding/actions').then((m) => m.convertTo(encoding))
}

/** Converte as quebras de linha do documento ativo: Windows (CRLF), Unix (LF) ou Mac (CR). */
export function convertEol(eol: Eol): void {
  const doc = active()
  if (doc?.large) return void largeConvertEol(doc, eol)
  if (doc) docs().setEol(doc.id, eol)
}

/** Entra ou sai da tela inteira: a janela ocupa a tela e só o documento fica visível. */
export function toggleFullScreen(): void {
  const on = !useView.getState().fullScreen
  useView.getState().setFullScreen(on)
  void window.api.setFullScreen(on)
}

/** Exibir → Barra de status: a mesma opção de Preferências (gravada em preferences.json). */
export function toggleStatusBar(): void {
  const prefs = usePrefs.getState()
  void prefs.update({ statusBarHidden: !prefs.prefs.statusBarHidden })
}

/** Estilo da barra superior (Exibir → Barra superior). */
export function setTopBarStyle(style: TopBarStyle): void {
  void usePrefs.getState().update({ topBarStyle: style })
}

/** Recolhe ou expande a faixa de opções (Ctrl+F1). Na barra simples, passa para a faixa expandida. */
export function toggleRibbonCollapsed(): void {
  const { prefs, update } = usePrefs.getState()
  if (prefs.topBarStyle !== 'ribbon') void update({ topBarStyle: 'ribbon', ribbonCollapsed: false })
  else void update({ ribbonCollapsed: !prefs.ribbonCollapsed })
}

export const openCustomizeBar = (): void => useDialogs.getState().show('customizeBar')

export const openHash = (algorithm: HashAlgorithm): void => useDialogs.getState().showHash(algorithm)

/** Gera o hash do texto selecionado no documento e o deixa na área de transferência. */
/** Hash do arquivo grande inteiro (calculado no Main, como ficará gravado). */
export async function hashLargeFile(algorithm: HashAlgorithm): Promise<void> {
  const doc = active()
  if (doc?.large) await largeHash(doc, algorithm)
}

export async function hashSelection(algorithm: HashAlgorithm): Promise<void> {
  const text = selectedText()
  if (!text) return window.alert(t('hash.noSelection', { algorithm }))
  try {
    await window.api.copyText(await window.api.hashText(algorithm, text))
    useNotice.getState().show(t('hash.copied', { algorithm }))
  } catch (err) {
    reportError('err.hash', err)
  }
}

export { toggleTheme } from '@/theme'

/** Abre um terminal novo (o shell do usuário, na pasta pessoal) no painel abaixo do documento. */
export const openTerminal = (): void => void createTerminal().catch((err) => reportError('err.terminal', err))

export const zoomIn = (): void => useView.getState().zoomFont(1)
export const zoomOut = (): void => useView.getState().zoomFont(-1)
export const zoomReset = (): void => useView.getState().resetFont()

export const openSnippets = (): void => useDialogs.getState().show('snippets')
export const openMacros = (): void => useDialogs.getState().show('macros')
export const openCompare = (): void => useDialogs.getState().show('compare')

/** Inicia ou encerra a gravação de macro. */
export function toggleMacroRecording(): void {
  if (useLibrary.getState().recording) stopRecording()
  else startRecording()
}

/** Executa de novo a última gravação. */
export function playLastMacro(): void {
  const { steps, recording } = useLibrary.getState()
  if (!recording && steps.length > 0) playMacro({ id: 'last', name: '', steps })
}

export const openAccount = (): void => useDialogs.getState().show('account')
export const openCloudFiles = (): void => useDialogs.getState().show('cloudOpen')
export const saveToCloudDialog = (): void => {
  const doc = active()
  if (doc) void requestCloudSave(doc)
}

export const manageSubscription = (): void => void window.api.accountManageSubscription().catch((err) => reportError('err.manageSubscription', err))
export const openSupport = (): void => void window.api.openSupport().catch((err) => reportError('err.openSupport', err))
export const openManual = (): void => void window.api.openManual().catch((err) => reportError('err.openManual', err))
/** Arquivo → Imprimir (Ctrl+P): abre a janela de impressão do sistema para o documento ativo. */
export async function printDocument(): Promise<void> {
  const doc = active()
  if (!doc) return
  try {
    const { documentPrintHtml } = await import('@/print')
    if ((await window.api.printHtml(await documentPrintHtml(doc))) === 'failed') window.alert(t('err.print'))
  } catch (err) {
    reportError('err.print', err)
  }
}

export const openShortcuts = (): void => useDialogs.getState().show('shortcuts')
export const openPreferences = (): void => useDialogs.getState().show('preferences')
export const openStyles = (): void => useDialogs.getState().show('styles')
export const openFileAssoc = (): void => useDialogs.getState().show('fileAssoc')
export const openKeymap = (): void => useDialogs.getState().show('keymap')
/** Preferências → Idioma → "Instalar um novo idioma..." (pacotes do site). */
export const openLanguages = (): void => useDialogs.getState().show('languages')

/** Recortar, copiar e colar (barra de ferramentas): age no elemento com foco, com a área de transferência do sistema. */
export const editCommand = (command: EditCommand): void => void window.api.editCommand(command)
export const openAbout = (): void => useDialogs.getState().show('about')
export const checkUpdate = (): void => useDialogs.getState().show('update')

// Marcadores (menu Pesquisar → Marcadores).
export {
  toggleBookmarkAtCursor,
  goToBookmark,
  clearBookmarks,
  cutBookmarkedLines,
  copyBookmarkedLines,
  pasteToBookmarkedLines,
  deleteBookmarkedLines,
  deleteUnbookmarkedLines,
  invertBookmarks
} from '@/editor/bookmarks'
