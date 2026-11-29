// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Itens do submenu Ferramentas → Transferência de Arquivos, na ordem do menu (também entram no Mapeador de
 * atalhos, sem atalho padrão). As ações só são carregadas no primeiro uso.
 */
import type { MessageKey } from '@shared/i18n'

type Actions = typeof import('./actions')
const lazy = (fn: (a: Actions) => unknown) => (): Promise<unknown> => import('./actions').then(fn)

export interface TransferMenuCommand {
  id: string
  label: MessageKey
  run: () => unknown
  /** Divisor antes do item no submenu. */
  separatorBefore?: boolean
}

export const TRANSFER_COMMANDS: TransferMenuCommand[] = [
  { id: 'transfer.connect', label: 'menu.transfer.connect', run: lazy((a) => a.connectServer()) },
  { id: 'transfer.disconnect', label: 'menu.transfer.disconnect', run: lazy((a) => a.disconnectServer()) },
  { id: 'transfer.connections', label: 'menu.transfer.connections', run: lazy((a) => a.manageConnections()) },
  { id: 'transfer.uploadCurrent', label: 'menu.transfer.uploadCurrent', separatorBefore: true, run: lazy((a) => a.uploadCurrent()) },
  { id: 'transfer.uploadFiles', label: 'menu.transfer.uploadFiles', run: lazy((a) => a.uploadFiles()) },
  { id: 'transfer.downloadFiles', label: 'menu.transfer.downloadFiles', run: lazy((a) => a.downloadFiles()) },
  { id: 'transfer.manager', label: 'menu.transfer.manager', separatorBefore: true, run: lazy((a) => a.openManager()) },
  { id: 'transfer.settings', label: 'menu.transfer.settings', run: lazy((a) => a.openSettings()) }
]

/** Itens do menu das abas e do editor (o documento é passado pelo id). */
export const TRANSFER_DOC_COMMANDS = {
  uploadTo: lazy((a) => a.uploadCurrent()),
  uploadToLast: lazy((a) => a.uploadToLast()),
  publish: lazy((a) => a.publishCurrent()),
  refresh: lazy((a) => a.refreshFromServer()),
  compare: lazy((a) => a.compareWithRemote())
}
