// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Abas destacadas em janelas próprias (vários monitores) e trazidas de volta para a janela principal.
 *
 * A aba sai desta janela (o documento deixa de existir aqui, então nunca fica editável em duas janelas) e vai num
 * pacote pelo Main para a outra janela, que a acrescenta. Shells do terminal e sessões SSH/Telnet continuam
 * vivos: o Main só troca a janela dona. Arquivos grandes sem alterações são reabertos pelo caminho na outra
 * janela (a sessão deles é da janela); com alterações não salvas, não saem. O Exibir HTML segue com o documento
 * (a outra janela abre a própria sessão do preview, sempre no modo seguro).
 */
import { emptyPayload, payloadHasTabs, type DetachedDocument, type DetachPayload } from '@shared/detach'
import { isDirty, setForeignPaths, useDocuments, type EditorDocument } from '@/store/documents'
import { useTerminals } from '@/store/terminals'
import { useHtmlPreview } from '@/htmlPreview/store'
import { useRemote } from '@/remote/store'
import { forgetView, startRemoteBus } from '@/remote/bus'
import { adoptTerminal, releaseTerminal } from '@/terminal/terminalBus'
import { useView } from '@/store/view'
import { t } from '@/i18n'

/** Ficha da janela destacada (null na principal); lida uma vez, na abertura. */
const token: string | null = typeof window !== 'undefined' && window.api?.detach ? window.api.detach.token() : null

/** Esta é uma janela destacada? */
export const isDetachedWindow = (): boolean => token !== null

/** O documento pode sair da janela? (arquivo grande só sem alterações pendentes) */
export const canDetachDocument = (doc: EditorDocument): boolean => !(doc.large && doc.largeDirty)

/** Documento → item do pacote (sem o id desta janela). */
export function toDetached(doc: EditorDocument): DetachedDocument {
  const view = useHtmlPreview.getState().docs[doc.id]?.view
  return {
    path: doc.path,
    name: doc.name,
    content: doc.content,
    savedContent: doc.savedContent,
    language: doc.language,
    encoding: doc.encoding,
    ...(doc.savedEncoding ? { savedEncoding: doc.savedEncoding } : {}),
    eol: doc.eol,
    ...(doc.savedEol ? { savedEol: doc.savedEol } : {}),
    mode: doc.mode,
    ...(doc.missingOnDisk ? { missingOnDisk: true } : {}),
    ...(doc.cloud ? { cloud: doc.cloud } : {}),
    ...(doc.syncId ? { syncId: doc.syncId } : {}),
    ...(doc.fileSize !== undefined ? { fileSize: doc.fileSize } : {}),
    ...(doc.pinned ? { pinned: true } : {}),
    ...(view && view !== 'off' ? { htmlPreview: view } : {})
  }
}

export const fromDetached = ({ htmlPreview: _preview, ...d }: DetachedDocument): Omit<EditorDocument, 'id'> => d

/** Tira as abas desta janela e monta o pacote (sem encerrar shells nem sessões). */
export function takeOut(sel: { documents?: string[]; terminals?: number[]; remoteSessions?: string[] }): DetachPayload {
  const payload = emptyPayload()
  const store = useDocuments.getState()
  const activeId = store.activeId
  for (const id of sel.documents ?? []) {
    const doc = store.documents.find((d) => d.id === id)
    if (!doc || !canDetachDocument(doc)) continue
    if (doc.large) {
      if (doc.path) payload.reopenPaths.push(doc.path)
    } else {
      if (id === activeId) payload.activeIndex = payload.documents.length
      payload.documents.push(toDetached(doc))
    }
  }
  if (payload.activeIndex < 0 && payload.documents.length > 0) payload.activeIndex = 0
  // Só depois de montar o pacote: fechar muda o ativo.
  for (const id of sel.documents ?? []) {
    const doc = useDocuments.getState().documents.find((d) => d.id === id)
    if (doc && canDetachDocument(doc)) useDocuments.getState().closeDocument(id)
  }
  for (const id of sel.terminals ?? []) {
    if (!useTerminals.getState().tabs.some((tab) => tab.id === id)) continue
    releaseTerminal(id)
    payload.terminals.push(id)
  }
  for (const id of sel.remoteSessions ?? []) {
    if (!useRemote.getState().sessions.some((s) => s.sessionId === id)) continue
    forgetView(id)
    useRemote.getState().removeSession(id)
    payload.remoteSessions.push(id)
  }
  if (useRemote.getState().sessions.length === 0 && (sel.remoteSessions?.length ?? 0) > 0) useRemote.getState().setPanelOpen(false)
  return payload
}

/** Acrescenta nesta janela as abas que chegaram de outra. */
export async function adopt(payload: DetachPayload, openPath: (path: string) => Promise<void>): Promise<void> {
  if (payload.documents.length > 0) {
    const before = new Set(useDocuments.getState().documents.map((d) => d.id))
    useDocuments.getState().adoptDocuments(payload.documents.map(fromDetached), Math.max(0, payload.activeIndex))
    // O Exibir HTML volta ligado para os documentos que o tinham (modo seguro).
    const added = useDocuments.getState().documents.filter((d) => !before.has(d.id))
    for (const doc of added) {
      const src = payload.documents.find((p) => p.syncId ? p.syncId === doc.syncId : p.path === doc.path && p.name === doc.name)
      if (src?.htmlPreview) useHtmlPreview.getState().setView(doc.id, src.htmlPreview)
    }
  }
  for (const path of payload.reopenPaths) await openPath(path)
  for (const id of payload.terminals) adoptTerminal(id)
  if (payload.remoteSessions.length > 0) {
    // O Main já mandou o estado das sessões para esta janela; o painel abre para mostrá-las.
    startRemoteBus()
    useRemote.getState().setPanelOpen(true)
    void useRemote.getState().load()
  }
}

/** Leva as abas para uma janela nova. */
export async function detachTabs(sel: Parameters<typeof takeOut>[0]): Promise<void> {
  const payload = takeOut(sel)
  if (!payloadHasTabs(payload)) return
  try {
    await window.api.detach.open(payload)
  } catch {
    // A janela não abriu (limite de janelas): as abas voltam para esta.
    await adopt(payload, async () => {})
    window.alert(t('detach.err.open'))
  }
}

/** Todas as abas desta janela (para devolver tudo à principal). */
export function everything(): Parameters<typeof takeOut>[0] {
  return {
    documents: useDocuments.getState().documents.map((d) => d.id),
    terminals: useTerminals.getState().tabs.map((tab) => tab.id),
    remoteSessions: useRemote.getState().sessions.map((s) => s.sessionId)
  }
}

/** Ainda há alguma aba nesta janela? */
export const hasTabsLeft = (): boolean =>
  useDocuments.getState().documents.length + useTerminals.getState().tabs.length + useRemote.getState().sessions.length > 0

/**
 * Janela destacada: devolve as abas à janela principal. Sem abas restantes (ou com `all`), a janela fecha.
 * Arquivos grandes com alterações não salvas não viajam: a janela pede para salvar antes.
 */
export async function bringBack(sel: Parameters<typeof takeOut>[0], all = false): Promise<void> {
  const blocked = useDocuments.getState().documents.filter((d) => (sel.documents ?? []).includes(d.id) && !canDetachDocument(d))
  if (blocked.length > 0) {
    window.alert(t('detach.err.largeDirty', { name: blocked.map((d) => d.name).join(', ') }))
    if (all) return
  }
  const payload = takeOut(sel)
  const close = all || !hasTabsLeft()
  await window.api.detach.giveBack(payload, close)
}

/** Caminhos abertos nesta janela, avisados ao Main a cada mudança. */
function reportPaths(): () => void {
  let last = ''
  const send = (): void => {
    const paths = useDocuments.getState().documents.flatMap((d) => (d.path ? [d.path] : []))
    const key = paths.join('\n')
    if (key === last) return
    last = key
    void window.api.detach.reportPaths(paths).catch(() => {})
  }
  send()
  return useDocuments.subscribe(send)
}

/**
 * Liga as janelas: caminhos abertos nas outras, abas que chegam (principal) e o pedido para devolver tudo
 * antes de o app sair (destacadas). Na destacada, recebe também o pacote inicial.
 */
export function startDetachBridge(openPath: (path: string) => Promise<void>): () => void {
  const stops = [reportPaths(), window.api.detach.onForeignPaths((keys) => setForeignPaths(keys))]
  if (token) {
    stops.push(window.api.detach.onRecall(() => void bringBack(everything(), true).catch(() => {})))
    // Janela destacada: só a área do documento (barra lateral e painel inferior podem ser abertos depois).
    useView.getState().setAll({ sidebarVisible: false, bottomPanelVisible: false })
    void window.api.detach.take(token).then((payload) => {
      if (payload) void adopt(payload, openPath)
    })
  } else {
    stops.push(window.api.detach.onIncoming((payload) => void adopt(payload, openPath)))
  }
  return () => stops.forEach((stop) => stop())
}
