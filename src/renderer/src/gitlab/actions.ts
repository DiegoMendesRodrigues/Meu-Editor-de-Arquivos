// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Ações do menu Ferramentas → Utilizar GitLab. */
import { hasGitLabConnection, useGitLab, type GitLabView } from '@/store/gitlab'

/** Abre a janela pedida; sem nenhuma instância conectada, abre "Instâncias e conexão". */
export async function openGitLab(view: GitLabView): Promise<void> {
  const st = useGitLab.getState()
  const status = await st.loadStatus()
  st.show(view !== 'instances' && !hasGitLabConnection(status) ? 'instances' : view)
}
