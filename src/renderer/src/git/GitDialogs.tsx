// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Janela do Git aberta no momento (uma por vez, sem ocupar a área de edição). */
import type { MessageKey } from '@shared/i18n'
import { useT } from '@/i18n'
import { useVersionControl, type GitView } from '@/store/versionControl'
import { Modal } from '@/components/Modal'
import { GitBranchesBody } from './GitBranches'
import { GitCompareBody, GitDiffBody } from './GitDiff'
import { GitHistoryBody } from './GitHistory'
import { GitInstallNotice } from './GitInstallNotice'
import { GitCloneBody, GitStashBody, GitTagsBody } from './GitMisc'
import { GitSettingsBody } from './GitSettings'

const TITLES: Record<GitView, MessageKey> = {
  clone: 'git.view.clone',
  branches: 'git.view.branches',
  history: 'git.view.history',
  compare: 'git.view.compare',
  stash: 'git.view.stash',
  tags: 'git.view.tags',
  settings: 'git.view.settings',
  diff: 'git.view.diff',
  install: 'git.install.title',
  conflicts: 'git.view.conflicts'
}

export function GitDialogs() {
  const t = useT()
  const view = useVersionControl((s) => s.view)
  const target = useVersionControl((s) => s.diffTarget)
  const close = useVersionControl((s) => s.closeView)
  if (!view) return null
  const title = view === 'diff' && target?.file ? `${t('git.view.diff')}: ${target.file}${target.staged ? ` (${t('git.group.staged')})` : ''}` : t(TITLES[view])
  return (
    <Modal title={title} onClose={close} size={view === 'install' || view === 'clone' ? 'sm' : 'md'}>
      {view === 'clone' && <GitCloneBody />}
      {view === 'branches' && <GitBranchesBody />}
      {view === 'history' && <GitHistoryBody />}
      {view === 'compare' && <GitCompareBody />}
      {view === 'stash' && <GitStashBody />}
      {view === 'tags' && <GitTagsBody />}
      {view === 'settings' && <GitSettingsBody />}
      {view === 'diff' && <GitDiffBody />}
      {view === 'install' && <GitInstallNotice />}
    </Modal>
  )
}
