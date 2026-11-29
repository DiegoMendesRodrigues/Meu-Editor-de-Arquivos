// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/**
 * Área CONTROLE DE VERSÃO da barra lateral: repositório, branch, arquivos staged / alterados / não rastreados,
 * mensagem de commit e as ações de stage, unstage, descartar e commit. Sem repositório, oferece inicializar,
 * clonar ou abrir; sem Git, oferece instalar.
 */
import { useState } from 'react'
import { ArrowDown, ArrowUp, Check, GitBranch, Minus, Plus, Undo2 } from 'lucide-react'
import type { GitFileChange } from '@shared/git'
import type { MessageKey } from '@shared/i18n'
import { useT } from '@/i18n'
import { useVersionControl } from '@/store/versionControl'
import { openPath } from '@/commands'
import { cloneRepository, commitNow, initRepository, openRepository } from './actions'
import { GitErrorBox } from './GitErrorBox'
import { GitInstallNotice } from './GitInstallNotice'
import { GitConflictResolver } from './GitConflictResolver'

const STATUS_LETTER: Record<string, string> = { modified: 'M', added: 'A', deleted: 'D', renamed: 'R', copied: 'C', untracked: 'U', conflicted: '!', typechange: 'T' }
const STATUS_COLOR: Record<string, string> = { modified: 'text-amber-600', added: 'text-green-600', untracked: 'text-green-600', deleted: 'text-red-600', renamed: 'text-blue-600', conflicted: 'text-red-700' }

const fileName = (p: string): string => p.split('/').pop() ?? p
const dirName = (p: string): string => p.split('/').slice(0, -1).join('/')

function FileRow({
  change,
  side,
  actions
}: {
  change: GitFileChange
  side: 'staged' | 'unstaged'
  actions: React.ReactNode
}) {
  const t = useT()
  const show = useVersionControl((s) => s.show)
  const status = (side === 'staged' ? change.index : change.worktree) ?? 'modified'
  return (
    <li className="group flex items-center gap-1 pl-5 pr-2 hover:bg-zinc-200" data-git-file={change.path} data-git-side={side}>
      <button
        type="button"
        title={`${change.path}${change.oldPath ? ` ← ${change.oldPath}` : ''}`}
        onClick={() => show('diff', { file: change.path, staged: side === 'staged' })}
        className="flex min-w-0 flex-1 items-baseline gap-1.5 py-0.5 text-left"
      >
        <span className="truncate">{fileName(change.path)}</span>
        <span className="truncate text-[11px] text-zinc-400">{dirName(change.path)}</span>
      </button>
      <span className="flex shrink-0 items-center opacity-0 group-focus-within:opacity-100 group-hover:opacity-100">{actions}</span>
      <span className={`w-3 shrink-0 text-center font-mono text-[11px] font-semibold ${STATUS_COLOR[status] ?? 'text-zinc-500'}`} title={t(`git.status.${status}` as MessageKey)}>
        {STATUS_LETTER[status] ?? '?'}
      </span>
    </li>
  )
}

function RowButton({ icon: Icon, label, onClick, disabled }: { icon: typeof Plus; label: string; onClick: () => void; disabled?: boolean }) {
  return (
    <button type="button" title={label} aria-label={label} disabled={disabled} onClick={onClick} className="rounded p-0.5 text-zinc-600 hover:bg-zinc-300 disabled:opacity-40">
      <Icon size={13} />
    </button>
  )
}

function Group({ title, count, actions, children, testId }: { title: string; count: number; actions?: React.ReactNode; children: React.ReactNode; testId: string }) {
  if (count === 0) return null
  return (
    <div className="mb-1" data-testid={testId}>
      <div className="group flex items-center gap-1 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-zinc-500">
        <span className="flex-1">
          {title} <span className="font-normal">({count})</span>
        </span>
        <span className="flex items-center opacity-0 group-focus-within:opacity-100 group-hover:opacity-100">{actions}</span>
      </div>
      <ul>{children}</ul>
    </div>
  )
}

export function GitPanel() {
  const t = useT()
  const installation = useVersionControl((s) => s.installation)
  const repo = useVersionControl((s) => s.repo)
  const error = useVersionControl((s) => s.error)
  const busy = useVersionControl((s) => s.busy)
  const message = useVersionControl((s) => s.commitMessage)
  const setMessage = useVersionControl((s) => s.setCommitMessage)
  const run = useVersionControl((s) => s.run)
  const show = useVersionControl((s) => s.show)
  const setError = useVersionControl((s) => s.setError)
  const cancel = useVersionControl((s) => s.cancel)
  const [amend, setAmend] = useState(false)

  if (!installation) return <p className="px-3 text-zinc-400">{t('git.checking')}</p>
  if (!installation.installed) return <GitInstallNotice compact />

  const errorBox = error && <GitErrorBox error={error} onClose={() => setError(null)} />

  if (!repo) {
    return (
      <div className="flex flex-col gap-1.5 px-3" data-testid="git-no-repo">
        {errorBox}
        <p className="text-zinc-500">{t('git.noRepository')}</p>
        <div className="flex flex-wrap gap-1.5">
          <button type="button" onClick={() => void initRepository()} className="rounded border border-border bg-surface px-2 py-0.5 hover:bg-zinc-100">
            {t('git.action.init')}
          </button>
          <button type="button" onClick={() => void cloneRepository()} className="rounded border border-border bg-surface px-2 py-0.5 hover:bg-zinc-100">
            {t('git.action.clone')}
          </button>
          <button type="button" onClick={() => void openRepository()} className="rounded border border-border bg-surface px-2 py-0.5 hover:bg-zinc-100">
            {t('git.action.open')}
          </button>
        </div>
      </div>
    )
  }

  const staged = repo.changes.filter((c) => c.staged && !c.conflicted)
  const unstaged = repo.changes.filter((c) => c.unstaged && !c.untracked && !c.conflicted)
  const untracked = repo.changes.filter((c) => c.untracked)
  const conflicted = repo.changes.filter((c) => c.conflicted)
  const stage = (files: string[]) => void run('stage', (path) => window.api.git.stage(path, files))
  const unstage = (files: string[]) => void run('unstage', (path) => window.api.git.unstage(path, files))
  const discard = (files: string[]) => void run('discard', (path) => window.api.git.discard(path, files))
  const open = (file: string) => void openPath(`${repo.repositoryPath}/${file}`)
  const canCommit = !busy && message.trim().length > 0 && (staged.length > 0 || amend) && conflicted.length === 0

  return (
    <div className="flex flex-col gap-1" data-testid="git-panel">
      <div className="flex items-center gap-1.5 px-3 text-zinc-700">
        <button type="button" title={t('git.view.branches')} onClick={() => show('branches')} className="flex min-w-0 items-center gap-1 rounded px-1 hover:bg-zinc-200" data-testid="git-branch">
          <GitBranch size={13} className="shrink-0" />
          <span className="truncate font-medium">{repo.branch ?? t('git.detached', { hash: repo.detachedAt ?? '' })}</span>
        </button>
        {repo.ahead > 0 && (
          <span title={t('git.ahead', { n: repo.ahead })} className="flex items-center text-[11px]">
            <ArrowUp size={11} />
            {repo.ahead}
          </span>
        )}
        {repo.behind > 0 && (
          <span title={t('git.behind', { n: repo.behind })} className="flex items-center text-[11px]">
            <ArrowDown size={11} />
            {repo.behind}
          </span>
        )}
        {(repo.isMerging || repo.isRebasing) && <span className="rounded bg-amber-100 px-1 text-[11px] text-amber-900">{repo.isRebasing ? t('git.rebasing') : t('git.merging')}</span>}
      </div>

      {busy && (
        <div role="status" className="flex items-center gap-2 px-3 text-[12px] text-zinc-500">
          <span className="flex-1">{t('git.busy', { op: t(`git.op.${busy}` as MessageKey) })}</span>
          {['fetch', 'pull', 'push', 'clone'].includes(busy) && (
            <button type="button" onClick={() => void cancel()} className="rounded border border-border px-1.5 hover:bg-zinc-100">
              {t('common.cancel')}
            </button>
          )}
        </div>
      )}
      {errorBox}

      {conflicted.length > 0 && <GitConflictResolver files={conflicted.map((c) => c.path)} onOpen={open} />}

      <div className="px-3">
        <textarea
          data-testid="git-commit-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && e.ctrlKey && canCommit) {
              e.preventDefault()
              void commitNow(amend)
            }
          }}
          rows={2}
          placeholder={t('git.commitPlaceholder', { branch: repo.branch ?? 'HEAD' })}
          aria-label={t('git.commitMessage')}
          className="w-full resize-y rounded border border-border bg-surface px-2 py-1 text-[13px] outline-none focus:border-accent"
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!canCommit}
            onClick={() => void commitNow(amend)}
            className="flex flex-1 items-center justify-center gap-1 rounded bg-accent px-2 py-1 text-white disabled:opacity-50"
          >
            <Check size={13} /> {amend ? t('git.action.amend') : t('git.action.commit')}
          </button>
          <label className="flex items-center gap-1 text-[12px] text-zinc-600" title={t('git.amendHint')}>
            <input type="checkbox" checked={amend} disabled={repo.isEmpty} onChange={(e) => setAmend(e.target.checked)} />
            {t('git.amend')}
          </label>
        </div>
      </div>

      {repo.isClean && <p className="px-3 text-zinc-400">{t('git.clean')}</p>}
      {repo.truncated && <p className="px-3 text-[11px] text-amber-700">{t('git.truncated')}</p>}

      <Group
        testId="git-staged"
        title={t('git.group.staged')}
        count={staged.length}
        actions={<RowButton icon={Minus} label={t('git.action.unstageAll')} onClick={() => unstage(staged.map((c) => c.path))} disabled={!!busy} />}
      >
        {staged.map((c) => (
          <FileRow key={`s:${c.path}`} change={c} side="staged" actions={<RowButton icon={Minus} label={t('git.action.unstage')} onClick={() => unstage([c.path])} disabled={!!busy} />} />
        ))}
      </Group>
      <Group
        testId="git-unstaged"
        title={t('git.group.changes')}
        count={unstaged.length}
        actions={
          <>
            <RowButton icon={Undo2} label={t('git.action.discardAll')} onClick={() => discard(unstaged.map((c) => c.path))} disabled={!!busy} />
            <RowButton icon={Plus} label={t('git.action.stageAll')} onClick={() => stage(unstaged.map((c) => c.path))} disabled={!!busy} />
          </>
        }
      >
        {unstaged.map((c) => (
          <FileRow
            key={`u:${c.path}`}
            change={c}
            side="unstaged"
            actions={
              <>
                <RowButton icon={Undo2} label={t('git.action.discard')} onClick={() => discard([c.path])} disabled={!!busy} />
                <RowButton icon={Plus} label={t('git.action.stage')} onClick={() => stage([c.path])} disabled={!!busy} />
              </>
            }
          />
        ))}
      </Group>
      <Group
        testId="git-untracked"
        title={t('git.group.untracked')}
        count={untracked.length}
        actions={
          <>
            <RowButton icon={Undo2} label={t('git.action.deleteUntrackedAll')} onClick={() => discard(untracked.map((c) => c.path))} disabled={!!busy} />
            <RowButton icon={Plus} label={t('git.action.stageAll')} onClick={() => stage(untracked.map((c) => c.path))} disabled={!!busy} />
          </>
        }
      >
        {untracked.map((c) => (
          <FileRow
            key={`n:${c.path}`}
            change={c}
            side="unstaged"
            actions={
              <>
                <RowButton icon={Undo2} label={t('git.action.deleteUntracked')} onClick={() => discard([c.path])} disabled={!!busy} />
                <RowButton icon={Plus} label={t('git.action.stage')} onClick={() => stage([c.path])} disabled={!!busy} />
              </>
            }
          />
        ))}
      </Group>
    </div>
  )
}
