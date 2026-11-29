// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Instância única da integração com o GitHub no Main. */
import { app } from 'electron'
import { createFileVault } from '../../api/vault'
import { registerProvider } from '../provider-registry'
import { GitHubAuth } from './github-auth'
import { getGitHubSettings, loadGitHubSettings, resolveEndpoints, type GitHubEndpoints } from './github-config'
import { GitHubProvider } from './github-provider'
import { GitHubTokenVault } from './github-token-vault'

let endpoints: GitHubEndpoints | null = null
export const githubEndpoints = (): GitHubEndpoints => (endpoints ??= resolveEndpoints(app.isPackaged, process.env))

const tokenVault = new GitHubTokenVault(createFileVault('github-secrets.json', 'GitHub'))
const auth = new GitHubAuth(tokenVault, githubEndpoints, () => getGitHubSettings().clientId)
export const github = new GitHubProvider(auth, githubEndpoints)

export async function initGitHub(): Promise<void> {
  await loadGitHubSettings(app.getPath('userData'))
  registerProvider(github)
}
