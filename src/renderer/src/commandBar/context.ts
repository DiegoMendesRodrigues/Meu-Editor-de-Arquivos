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
import { useResponses } from '@/api/responses'
import { useBookmarks } from '@/store/bookmarks'
import { docKind, type DocKind } from './docKind'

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
  /** A requisição de API do documento ativo está em andamento. */
  apiRunning: boolean
  /** Marcadores no documento do editor ativo. */
  bookmarkCount: number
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
  const apiRunning = useResponses((s) => (doc ? !!s.byDoc[doc.id]?.runId : false))
  const hasPreview = canPreview(doc ?? undefined)
  return {
    doc,
    kind: docKind(doc, hexOn),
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
    apiRunning,
    bookmarkCount
  }
}
