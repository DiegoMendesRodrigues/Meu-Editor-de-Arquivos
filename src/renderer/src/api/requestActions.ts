// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Enviar, cancelar e gerar código do documento de API aberto (.apireq, .apiws, .apigrpc), chamados de fora da tela
 * dele (barra superior, paleta de comandos, atalhos). Cada tela registra as próprias ações enquanto está aberta e
 * informa o que pode ser feito agora (a barra e os menus liberam os botões por aqui).
 */
import { useEffect, useRef } from 'react'
import { create } from 'zustand'
import { useDocuments } from '@/store/documents'

export type RequestAction = 'send' | 'cancel' | 'code'

export interface RequestActions {
  send(): void
  cancel(): void
  code?: () => void
  canSend: boolean
  canCancel: boolean
}

export interface RequestStatus {
  canSend: boolean
  canCancel: boolean
  canCode: boolean
}

interface StatusState {
  byDoc: Record<string, RequestStatus>
  set(docId: string, status: RequestStatus | null): void
}

export const useRequestStatus = create<StatusState>((set) => ({
  byDoc: {},
  set: (docId, status) =>
    set((s) => {
      const current = s.byDoc[docId]
      if (!status) {
        if (!current) return s
        const { [docId]: _removed, ...rest } = s.byDoc
        return { byDoc: rest }
      }
      if (current && current.canSend === status.canSend && current.canCancel === status.canCancel && current.canCode === status.canCode) return s
      return { byDoc: { ...s.byDoc, [docId]: status } }
    })
}))

const registered = new Map<string, { current: RequestActions | null }>()

/**
 * Liga a tela do documento às ações de fora. A tela preenche `ref.current` a cada renderização com as funções
 * atuais e o que está liberado; o estado vai para `useRequestStatus` depois de pintar.
 */
export function useRequestActions(docId: string): { current: RequestActions | null } {
  const ref = useRef<RequestActions | null>(null)
  useEffect(() => {
    registered.set(docId, ref)
    return () => {
      if (registered.get(docId) === ref) registered.delete(docId)
      useRequestStatus.getState().set(docId, null)
    }
  }, [docId])
  useEffect(() => {
    const a = ref.current
    useRequestStatus.getState().set(docId, a ? { canSend: a.canSend, canCancel: a.canCancel, canCode: !!a.code } : null)
  })
  return ref
}

export function runRequestAction(action: RequestAction): void {
  const id = useDocuments.getState().activeId
  const actions = id ? registered.get(id)?.current : null
  if (!actions) return
  if (action === 'send' && actions.canSend) actions.send()
  else if (action === 'cancel' && actions.canCancel) actions.cancel()
  else if (action === 'code') actions.code?.()
}
