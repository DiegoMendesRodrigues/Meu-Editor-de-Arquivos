// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Exibir HTML: estado de apresentação por documento (nenhum dado sensível). O conteúdo continua no store de
 * documentos; aqui ficam só o modo de exibição (desligado, dividido ou só visualização), o modo de segurança
 * (seguro ou interativo), a permissão de recursos remotos da sessão e o estado da última atualização.
 */
import { create } from 'zustand'
import type { HtmlPreviewErrorCode, HtmlPreviewIssues, HtmlPreviewMode } from '@shared/htmlPreview'

export type HtmlPreviewView = 'off' | 'split' | 'preview'
export type HtmlPreviewState = 'loading' | 'ready' | 'stale' | 'error'

export interface DocPreview {
  view: HtmlPreviewView
  mode: HtmlPreviewMode
  allowRemote: boolean
}

export interface DocPreviewStatus {
  state: HtmlPreviewState
  error?: HtmlPreviewErrorCode
  issues?: HtmlPreviewIssues
  rootLabel?: string | null
}

export const DEFAULT_DOC_PREVIEW: DocPreview = { view: 'off', mode: 'safe', allowRemote: false }

interface State {
  /** Documento ativo quando ele é HTML que pode ser visualizado (null nos demais casos). */
  activeHtmlDoc: string | null
  docs: Record<string, DocPreview>
  status: Record<string, DocPreviewStatus>
  /** Pedidos de atualização manual (o painel observa o contador). */
  refreshTick: Record<string, number>
  setActiveHtmlDoc(id: string | null): void
  setView(id: string, view: HtmlPreviewView): void
  setMode(id: string, mode: HtmlPreviewMode): void
  setAllowRemote(id: string, allow: boolean): void
  requestRefresh(id: string): void
  setStatus(id: string, status: DocPreviewStatus): void
  /** Documentos fechados: o estado deles some. */
  retain(openIds: ReadonlySet<string>): void
}

/** Próximo modo de exibição do comando "Exibir HTML": liga em dividido; ligado, desliga. */
export const toggledView = (view: HtmlPreviewView): HtmlPreviewView => (view === 'off' ? 'split' : 'off')
/** "Modo dividido": alterna entre dividido e só visualização (com o preview aberto). */
export const splitToggled = (view: HtmlPreviewView): HtmlPreviewView => (view === 'split' ? 'preview' : view === 'preview' ? 'split' : view)

const patchDoc = (s: State, id: string, patch: Partial<DocPreview>): Pick<State, 'docs'> => ({
  docs: { ...s.docs, [id]: { ...DEFAULT_DOC_PREVIEW, ...s.docs[id], ...patch } }
})

export const useHtmlPreview = create<State>((set) => ({
  activeHtmlDoc: null,
  docs: {},
  status: {},
  refreshTick: {},
  setActiveHtmlDoc: (id) => set((s) => (s.activeHtmlDoc === id ? s : { activeHtmlDoc: id })),
  setView: (id, view) =>
    set((s) => {
      // Ao desligar, o modo volta ao seguro e a permissão de recursos remotos da sessão é esquecida.
      if (view === 'off') return patchDoc(s, id, { view, mode: 'safe', allowRemote: false })
      return patchDoc(s, id, { view })
    }),
  setMode: (id, mode) => set((s) => patchDoc(s, id, { mode })),
  setAllowRemote: (id, allowRemote) => set((s) => patchDoc(s, id, { allowRemote })),
  requestRefresh: (id) => set((s) => ({ refreshTick: { ...s.refreshTick, [id]: (s.refreshTick[id] ?? 0) + 1 } })),
  setStatus: (id, status) => set((s) => ({ status: { ...s.status, [id]: status } })),
  retain: (openIds) =>
    set((s) => {
      const keep = <T,>(r: Record<string, T>): Record<string, T> => Object.fromEntries(Object.entries(r).filter(([k]) => openIds.has(k)))
      if (Object.keys(s.docs).every((k) => openIds.has(k)) && Object.keys(s.status).every((k) => openIds.has(k))) return s
      return { docs: keep(s.docs), status: keep(s.status), refreshTick: keep(s.refreshTick) }
    })
}))

/** Estado de exibição do documento ativo HTML (ou o padrão, desligado). */
export const activePreview = (): { id: string | null; preview: DocPreview } => {
  const s = useHtmlPreview.getState()
  const id = s.activeHtmlDoc
  return { id, preview: (id && s.docs[id]) || DEFAULT_DOC_PREVIEW }
}
