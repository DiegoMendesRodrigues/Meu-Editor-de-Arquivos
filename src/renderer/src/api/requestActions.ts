// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Enviar, cancelar e gerar código da requisição aberta, chamados de fora do construtor (barra superior,
 * paleta de comandos, atalhos). O construtor (`ApiRequestView`) registra as próprias ações enquanto está na tela.
 */
import { useDocuments } from '@/store/documents'
import { useResponses } from './responses'

export type RequestAction = 'send' | 'cancel' | 'code'
type Handlers = Record<RequestAction, () => void>

const registered = new Map<string, { current: Handlers | null }>()

/** O construtor do documento registra as ações (a referência sempre aponta para as funções atuais). */
export function registerRequestActions(docId: string, ref: { current: Handlers | null }): () => void {
  registered.set(docId, ref)
  return () => {
    if (registered.get(docId) === ref) registered.delete(docId)
  }
}

const activeId = (): string | null => useDocuments.getState().activeId

/** Há um construtor de requisição na tela para o documento ativo. */
export const hasRequestView = (docId: string | null | undefined): boolean => !!docId && !!registered.get(docId)?.current

/** A requisição do documento está em andamento. */
export const isRequestRunning = (docId: string | null | undefined): boolean => !!docId && !!useResponses.getState().byDoc[docId]?.runId

export function runRequestAction(action: RequestAction): void {
  const id = activeId()
  if (!id) return
  registered.get(id)?.current?.[action]()
}
