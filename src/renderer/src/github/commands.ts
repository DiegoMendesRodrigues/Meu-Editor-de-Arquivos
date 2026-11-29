// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Itens do submenu Ferramentas → Utilizar GitHub, na ordem do menu (também no Mapeador de atalhos, sem atalho padrão). */
import type { MessageKey } from '@shared/i18n'

type Actions = typeof import('./actions')
/** As ações só são carregadas no primeiro uso (o registro de atalhos fica leve). */
const lazy = (fn: (gh: Actions) => unknown) => (): Promise<unknown> => import('./actions').then(fn)

export interface GitHubMenuCommand {
  id: string
  label: MessageKey
  run: () => unknown
  /** Separador antes do item. */
  separatorBefore?: boolean
}

export const GITHUB_COMMANDS: GitHubMenuCommand[] = [
  { id: 'github.connect', label: 'menu.github.connect', run: lazy((g) => g.connectGitHub()) },
  { id: 'github.disconnect', label: 'menu.github.disconnect', run: lazy((g) => g.disconnectGitHub()) },
  { id: 'github.repositories', label: 'menu.github.repositories', run: lazy((g) => g.openGitHub('repositories')), separatorBefore: true },
  { id: 'github.createRepository', label: 'menu.github.createRepository', run: lazy((g) => g.openGitHub('createRepository')) },
  { id: 'github.pullRequests', label: 'menu.github.pullRequests', run: lazy((g) => g.openGitHub('pulls')) },
  { id: 'github.issues', label: 'menu.github.issues', run: lazy((g) => g.openGitHub('issues')) },
  { id: 'github.releases', label: 'menu.github.releases', run: lazy((g) => g.openGitHub('releases')) },
  { id: 'github.actions', label: 'menu.github.actions', run: lazy((g) => g.openGitHub('actions')) },
  { id: 'github.settings', label: 'menu.github.settings', run: lazy((g) => g.openGitHub('settings')), separatorBefore: true }
]
