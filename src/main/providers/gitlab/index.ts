// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Instância única da integração com o GitLab no Main (instâncias, conexão e provedor de credenciais). */
import { join } from 'node:path'
import { app, shell } from 'electron'
import { createFileVault } from '../../api/vault'
import { callbackPage } from '../../api/auth/oauth2'
import { tm } from '../../i18n'
import { registerProvider } from '../provider-registry'
import { GitLabAuth } from './gitlab-auth'
import { GitLabInstances } from './gitlab-config'
import { GitLabProvider } from './gitlab-provider'

let store: GitLabInstances | null = null
export const gitlabInstances = (): GitLabInstances => (store ??= new GitLabInstances(join(app.getPath('userData'), 'gitlab-settings.json')))

const auth = new GitLabAuth({
  instance: (id) => gitlabInstances().get(id),
  vault: createFileVault('gitlab-secrets.json', 'GitLab'),
  openExternal: (url) => shell.openExternal(url),
  pages: () => ({
    success: callbackPage(tm('apiClient.oauth.pageOkTitle'), tm('apiClient.oauth.pageOk')),
    failure: callbackPage(tm('apiClient.oauth.pageFailTitle'), tm('apiClient.oauth.pageFail'))
  })
})
export const gitlab = new GitLabProvider(auth, () => gitlabInstances().all())

export async function initGitLab(): Promise<void> {
  await gitlabInstances().load()
  registerProvider(gitlab)
}
