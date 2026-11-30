// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Comandos do console SSH/Telnet para o registro de atalhos, os menus e a barra superior. Leves: as ações só são
 * carregadas no primeiro uso (o teste do mapeador de atalhos importa este arquivo sem o resto do app).
 */
import type { MessageKey } from '@shared/i18n'

type Actions = typeof import('./actions')
const lazy = (fn: (a: Actions) => unknown) => (): Promise<unknown> => import('./actions').then(fn)

export interface RemoteCommand {
  id: string
  label: MessageKey
  keys: string[]
  run: () => unknown
}

/** "Abrir o console SSH/Telnet" fica logo depois de "Abrir o terminal"; os demais só no mapeador e na barra. */
export const REMOTE_CONSOLE_COMMAND: RemoteCommand = { id: 'tools.sshConsole', label: 'menu.tools.sshConsole', keys: ['Ctrl+Shift+`'], run: lazy((a) => a.openConsole()) }

export const REMOTE_COMMANDS: RemoteCommand[] = [
  REMOTE_CONSOLE_COMMAND,
  { id: 'remote.connections', label: 'menu.remote.connections', keys: [], run: lazy((a) => a.showConnections()) },
  { id: 'remote.reconnect', label: 'menu.remote.reconnect', keys: [], run: lazy((a) => a.reconnect()) },
  { id: 'remote.toggleLog', label: 'menu.remote.toggleLog', keys: [], run: lazy((a) => a.toggleLog()) },
  { id: 'remote.sftp', label: 'menu.remote.sftp', keys: [], run: lazy((a) => a.openSftp()) },
  { id: 'remote.settings', label: 'menu.remote.settings', keys: [], run: lazy((a) => a.showSettings()) }
]
