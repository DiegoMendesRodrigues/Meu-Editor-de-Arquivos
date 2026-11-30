// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Janela do GitLab aberta no momento (uma por vez), com abas para trocar de área sem fechar. */
import { useEffect } from 'react'
import type { MessageKey } from '@shared/i18n'
import { useT } from '@/i18n'
import { hasGitLabConnection, useGitLab, type GitLabView } from '@/store/gitlab'
import { Modal } from '@/components/Modal'
import { GitLabInstancesBody } from './GitLabInstances'
import { GitLabIssuesBody } from './GitLabIssues'
import { GitLabMergeRequestsBody } from './GitLabMergeRequests'
import { GitLabPipelinesBody } from './GitLabPipelines'
import { GitLabProjectsBody } from './GitLabProjects'
import { GitLabReleasesBody } from './GitLabReleases'

const TABS: { view: GitLabView; label: MessageKey }[] = [
  { view: 'instances', label: 'gitlab.view.instances' },
  { view: 'projects', label: 'gitlab.view.projects' },
  { view: 'mergeRequests', label: 'gitlab.view.mergeRequests' },
  { view: 'issues', label: 'gitlab.view.issues' },
  { view: 'releases', label: 'gitlab.view.releases' },
  { view: 'pipelines', label: 'gitlab.view.pipelines' }
]

export function GitLabDialogs() {
  const t = useT()
  const view = useGitLab((s) => s.view)
  const status = useGitLab((s) => s.status)
  const close = useGitLab((s) => s.close)
  useEffect(() => {
    if (view) void useGitLab.getState().loadStatus()
  }, [view])
  if (!view) return null
  const connected = hasGitLabConnection(status)
  return (
    <Modal title={t('gitlab.title.window')} onClose={close} size="md">
      <div className="flex flex-col gap-3" data-testid="gitlab-dialog" data-view={view}>
        <div role="tablist" className="flex flex-wrap gap-1 border-b border-border pb-1">
          {TABS.map((tab) => (
            <button
              key={tab.view}
              type="button"
              role="tab"
              aria-selected={view === tab.view}
              disabled={tab.view !== 'instances' && !connected}
              className={`rounded px-2 py-0.5 text-[12px] disabled:opacity-40 ${view === tab.view ? 'bg-accent text-white' : 'hover:bg-zinc-100'}`}
              onClick={() => useGitLab.getState().show(tab.view)}
            >
              {t(tab.label)}
            </button>
          ))}
        </div>
        {view === 'instances' && <GitLabInstancesBody />}
        {view === 'projects' && <GitLabProjectsBody />}
        {view === 'mergeRequests' && <GitLabMergeRequestsBody />}
        {view === 'issues' && <GitLabIssuesBody />}
        {view === 'releases' && <GitLabReleasesBody />}
        {view === 'pipelines' && <GitLabPipelinesBody />}
      </div>
    </Modal>
  )
}
