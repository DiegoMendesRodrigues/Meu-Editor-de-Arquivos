// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Itens do submenu Ferramentas → Utilizar Git, na ordem do menu (também entram no Mapeador de atalhos, sem atalho padrão). */
import type { MessageKey } from '@shared/i18n'

type Actions = typeof import('./actions')
/** As ações só são carregadas no primeiro uso (o registro de atalhos fica leve e sem dependências de tela). */
const lazy = (fn: (git: Actions) => unknown) => (): Promise<unknown> => import('./actions').then(fn)

export interface GitMenuCommand {
  id: string
  label: MessageKey
  run: () => unknown
}

export const GIT_COMMANDS: GitMenuCommand[] = [
  { id: 'git.init', label: 'menu.git.init', run: lazy((g) => g.initRepository()) },
  { id: 'git.clone', label: 'menu.git.clone', run: lazy((g) => g.cloneRepository()) },
  { id: 'git.open', label: 'menu.git.open', run: lazy((g) => g.openRepository()) },
  { id: 'git.changes', label: 'menu.git.changes', run: lazy((g) => g.showChanges()) },
  { id: 'git.commit', label: 'menu.git.commit', run: lazy((g) => g.focusCommit()) },
  { id: 'git.branches', label: 'menu.git.branches', run: lazy((g) => g.showView('branches')) },
  { id: 'git.history', label: 'menu.git.history', run: lazy((g) => g.showView('history')) },
  { id: 'git.compare', label: 'menu.git.compare', run: lazy((g) => g.showView('compare')) },
  { id: 'git.fetch', label: 'menu.git.fetch', run: lazy((g) => g.fetchRepo()) },
  { id: 'git.pull', label: 'menu.git.pull', run: lazy((g) => g.pullRepo()) },
  { id: 'git.push', label: 'menu.git.push', run: lazy((g) => g.pushRepo()) },
  { id: 'git.stash', label: 'menu.git.stash', run: lazy((g) => g.showView('stash')) },
  { id: 'git.tags', label: 'menu.git.tags', run: lazy((g) => g.showView('tags')) },
  { id: 'git.settings', label: 'menu.git.settings', run: lazy((g) => g.showView('settings')) }
]
