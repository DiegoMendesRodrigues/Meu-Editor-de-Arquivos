// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Contexto da barra superior: o documento ativo, o tipo dele e o estado do app que decide o que fica habilitado
 * ou marcado. As duas barras (simples e faixa de opções) leem só daqui.
 */
import { useShallow } from 'zustand/react/shallow'
import { canPreview, useActiveDocument, type EditorDocument } from '@/store/documents'
import { useDocTools } from '@/docTools/store'
import { useProblems } from '@/store/problems'
import { useWorkspace } from '@/store/workspace'
import { pathKey, useTransfer } from '@/store/transfer'
import { useView } from '@/store/view'
import { usePrefs } from '@/store/prefs'
import { useSpelling } from '@/store/spelling'
import { useLibrary } from '@/store/library'
import { useAccount } from '@/store/account'
import { useRequestStatus, type RequestStatus } from '@/api/requestActions'
import { useBookmarks } from '@/store/bookmarks'
import { docKind, type DocKind } from './docKind'
import { DEFAULT_DOC_PREVIEW, useHtmlPreview, type DocPreview } from '@/htmlPreview/store'
import { useRemote } from '@/remote/store'

export interface SshConsoleState {
  active: boolean
  connected: boolean
  ssh: boolean
  logging: boolean
}

export interface BarContext {
  doc: EditorDocument | null
  kind: DocKind
  /** O documento tem visualização (Markdown formatado, árvore do JSON, construtor da API). */
  hasPreview: boolean
  /** Está na visualização (não no texto do Monaco). */
  previewing: boolean
  folderOpen: boolean
  problemCount: number
  hexOn: boolean
  /** Cópia de trabalho de um arquivo remoto (Transferências). */
  remote: boolean
  wordWrap: boolean
  showInvisibles: boolean
  minimap: boolean
  sidebarVisible: boolean
  bottomPanelVisible: boolean
  fullScreen: boolean
  statusBarHidden: boolean
  spellOn: boolean
  recording: boolean
  hasMacro: boolean
  account: boolean
  /** O que a tela do documento de API ativo (.apireq, .apiws, .apigrpc) permite agora; null fora dela. */
  request: RequestStatus | null
  /** Documento de texto cujo conteúdo parece JSON ou XML (libera as ferramentas de Dados). */
  looksJson: boolean
  looksXml: boolean
  /** Marcadores no documento do editor ativo. */
  bookmarkCount: number
  /** Exibir HTML: o documento ativo é HTML visualizável e o estado do preview dele. */
  htmlPreviewable: boolean
  htmlPreview: DocPreview
  /** Console SSH/Telnet: aba ativa (sessão aberta, conectada, SSH, com registro local). */
  sshConsole: SshConsoleState
}

/** Primeiro e último caracteres visíveis do texto (sem percorrer o documento inteiro). */
function edges(text: string): [string, string] {
  let i = 0
  while (i < text.length && /\s/.test(text[i]!)) i++
  let j = text.length - 1
  while (j > i && /\s/.test(text[j]!)) j--
  return i < text.length ? [text[i]!, text[j]!] : ['', '']
}

/** Texto que parece JSON (`{...}` ou `[...]`) ou XML (`<...>`). */
export function looksLike(text: string): { json: boolean; xml: boolean } {
  const [a, b] = edges(text)
  return { json: (a === '{' && b === '}') || (a === '[' && b === ']'), xml: a === '<' && b === '>' }
}

export function useBarContext(): BarContext {
  const doc = useActiveDocument() ?? null
  const hexOn = useDocTools((s) => !!doc && s.hexDocs.includes(doc.id))
  const problemCount = useProblems((s) => s.problems.length)
  const folderOpen = useWorkspace((s) => s.folder !== null)
  const remote = useTransfer((s) => (doc?.path ? !!s.workCopies[pathKey(doc.path)] : false))
  const view = useView(
    useShallow((s) => ({
      wordWrap: s.wordWrap,
      showInvisibles: s.showInvisibles,
      minimap: s.minimap,
      sidebarVisible: s.sidebarVisible,
      bottomPanelVisible: s.bottomPanelVisible,
      fullScreen: s.fullScreen
    }))
  )
  const statusBarHidden = usePrefs((s) => s.prefs.statusBarHidden)
  const spellOn = useSpelling((s) => s.enabled)
  const recording = useLibrary((s) => s.recording)
  const hasMacro = useLibrary((s) => s.steps.length > 0)
  const account = useAccount((s) => !!s.status.user)
  const bookmarkCount = useBookmarks((s) => s.count)
  const htmlPreviewable = useHtmlPreview((s) => !!doc && s.activeHtmlDoc === doc.id)
  const htmlPreview = useHtmlPreview((s) => (doc && s.docs[doc.id]) || DEFAULT_DOC_PREVIEW)
  const consoleSession = useRemote((s) => s.sessions.find((x) => x.sessionId === s.activeId) ?? null)
  const sshConsole: SshConsoleState = {
    active: !!consoleSession,
    connected: consoleSession?.state === 'connected',
    ssh: consoleSession?.protocol === 'ssh',
    logging: !!consoleSession?.logging
  }
  const request = useRequestStatus((s) => (doc ? s.byDoc[doc.id] ?? null : null))
  const hasPreview = canPreview(doc ?? undefined)
  const kind = docKind(doc, hexOn)
  const looks = kind === 'text' && doc ? looksLike(doc.content) : { json: false, xml: false }
  return {
    doc,
    kind,
    hasPreview,
    previewing: hasPreview && doc?.mode === 'preview',
    folderOpen,
    problemCount,
    hexOn,
    remote,
    ...view,
    statusBarHidden,
    spellOn,
    recording,
    hasMacro,
    account,
    request,
    looksJson: looks.json,
    looksXml: looks.xml,
    bookmarkCount,
    htmlPreviewable,
    htmlPreview,
    sshConsole
  }
}
