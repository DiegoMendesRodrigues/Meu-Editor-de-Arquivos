// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Itens do submenu Ferramentas → Utilizar GitLab, na ordem do menu (também no Mapeador de atalhos, sem atalho padrão). */
import type { MessageKey } from '@shared/i18n'

type Actions = typeof import('./actions')
/** As ações só são carregadas no primeiro uso (o registro de atalhos fica leve). */
const lazy = (fn: (gl: Actions) => unknown) => (): Promise<unknown> => import('./actions').then(fn)

export interface GitLabMenuCommand {
  id: string
  label: MessageKey
  run: () => unknown
  separatorBefore?: boolean
}

export const GITLAB_COMMANDS: GitLabMenuCommand[] = [
  { id: 'gitlab.connect', label: 'menu.gitlab.connect', run: lazy((g) => g.openGitLab('instances')) },
  { id: 'gitlab.projects', label: 'menu.gitlab.projects', run: lazy((g) => g.openGitLab('projects')), separatorBefore: true },
  { id: 'gitlab.mergeRequests', label: 'menu.gitlab.mergeRequests', run: lazy((g) => g.openGitLab('mergeRequests')) },
  { id: 'gitlab.issues', label: 'menu.gitlab.issues', run: lazy((g) => g.openGitLab('issues')) },
  { id: 'gitlab.releases', label: 'menu.gitlab.releases', run: lazy((g) => g.openGitLab('releases')) },
  { id: 'gitlab.pipelines', label: 'menu.gitlab.pipelines', run: lazy((g) => g.openGitLab('pipelines')) }
]
