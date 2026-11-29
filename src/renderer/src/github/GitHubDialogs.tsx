// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Janela do GitHub aberta no momento (uma por vez). */
import { useEffect } from 'react'
import type { MessageKey } from '@shared/i18n'
import { useT } from '@/i18n'
import { useGitHub, type GitHubView } from '@/store/github'
import { Modal } from '@/components/Modal'
import { GitHubActionsBody } from './GitHubActions'
import { GitHubConnectBody, GitHubSettingsBody } from './GitHubConnection'
import { GitHubInstallerBuildBody } from './GitHubInstallerBuild'
import { GitHubIssuesBody } from './GitHubIssues'
import { GitHubPullRequestsBody } from './GitHubPullRequests'
import { GitHubReleasesBody } from './GitHubReleases'
import { GitHubCreateRepositoryBody, GitHubRepositoriesBody } from './GitHubRepositories'

const TITLES: Record<GitHubView, MessageKey> = {
  connect: 'github.view.connect',
  settings: 'github.view.settings',
  repositories: 'github.view.repositories',
  createRepository: 'github.view.createRepository',
  pulls: 'github.view.pulls',
  issues: 'github.view.issues',
  releases: 'github.view.releases',
  actions: 'github.view.actions',
  installers: 'github.installers.title'
}

export function GitHubDialogs() {
  const t = useT()
  const view = useGitHub((s) => s.view)
  const close = useGitHub((s) => s.close)
  // Estado da conexão só ao abrir uma janela (sem rede: lê o cofre no Main).
  useEffect(() => {
    if (view) void useGitHub.getState().loadStatus()
  }, [view])
  if (!view) return null
  return (
    <Modal title={t(TITLES[view])} onClose={close} size={view === 'connect' || view === 'settings' || view === 'createRepository' ? 'sm' : 'md'}>
      {view === 'connect' && <GitHubConnectBody />}
      {view === 'settings' && <GitHubSettingsBody />}
      {view === 'repositories' && <GitHubRepositoriesBody />}
      {view === 'createRepository' && <GitHubCreateRepositoryBody />}
      {view === 'pulls' && <GitHubPullRequestsBody />}
      {view === 'issues' && <GitHubIssuesBody />}
      {view === 'releases' && <GitHubReleasesBody />}
      {view === 'actions' && <GitHubActionsBody />}
      {view === 'installers' && <GitHubInstallerBuildBody />}
    </Modal>
  )
}
