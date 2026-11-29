// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Itens da Transferência de Arquivos no menu do botão direito do editor: "Enviar para servidor..." nos
 * arquivos comuns; "Publicar no servidor" e "Comparar com versão remota" nas cópias de trabalho.
 */
import type { editor, IDisposable } from 'monaco-editor'
import { t } from '@/i18n'
import { useDocuments } from '@/store/documents'
import { pathKey, useTransfer } from '@/store/transfer'
import { TRANSFER_DOC_COMMANDS } from './commands'

export function attachTransferActions(ed: editor.IStandaloneCodeEditor): IDisposable {
  const remote = ed.createContextKey<boolean>('meuTransferRemote', false)
  const update = (): void => {
    const { documents, activeId } = useDocuments.getState()
    const path = documents.find((d) => d.id === activeId)?.path
    remote.set(!!path && !!useTransfer.getState().workCopies[pathKey(path)])
  }
  update()
  const unsubscribe = useTransfer.subscribe((s, prev) => s.workCopies !== prev.workCopies && update())
  const subs: IDisposable[] = [
    ed.onDidChangeModel(update),
    ed.addAction({ id: 'meu.transfer.uploadTo', label: t('transfer.doc.uploadTo'), contextMenuGroupId: '9_transfer', contextMenuOrder: 1, precondition: '!meuTransferRemote', run: () => void TRANSFER_DOC_COMMANDS.uploadTo() }),
    ed.addAction({ id: 'meu.transfer.publish', label: t('transfer.doc.publish'), contextMenuGroupId: '9_transfer', contextMenuOrder: 2, precondition: 'meuTransferRemote', run: () => void TRANSFER_DOC_COMMANDS.publish() }),
    ed.addAction({ id: 'meu.transfer.compare', label: t('transfer.doc.compare'), contextMenuGroupId: '9_transfer', contextMenuOrder: 3, precondition: 'meuTransferRemote', run: () => void TRANSFER_DOC_COMMANDS.compare() })
  ]
  return {
    dispose: () => {
      unsubscribe()
      subs.forEach((s) => s.dispose())
    }
  }
}
