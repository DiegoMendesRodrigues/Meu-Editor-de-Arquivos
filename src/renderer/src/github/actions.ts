// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Comandos do menu Ferramentas → Utilizar GitHub. */
import { translate } from '@shared/i18n'
import { useLocale } from '@/i18n'
import { useNotice } from '@/store/notice'
import { useGitHub, type GitHubView } from '@/store/github'

const gh = () => useGitHub.getState()
const t = (key: Parameters<typeof translate>[1], params?: Parameters<typeof translate>[2]): string => translate(useLocale.getState().locale, key, params)

/** Abre a janela pedida; sem Client ID vai para as configurações, sem conexão vai para "Conectar". */
export async function openGitHub(view: GitHubView): Promise<void> {
  const status = gh().status ?? (await gh().loadStatus())
  if (view === 'settings') return gh().show('settings')
  if (!status.configured) return gh().show('settings')
  if (!status.account) return gh().show('connect')
  gh().show(view)
}

export async function connectGitHub(): Promise<void> {
  const status = gh().status ?? (await gh().loadStatus())
  gh().show(status.configured ? 'connect' : 'settings')
}

export async function disconnectGitHub(): Promise<void> {
  const res = await window.api.github.disconnect()
  if (!res.ok) return
  gh().setStatus(res.data)
  useNotice.getState().show(t('github.disconnected'))
}
