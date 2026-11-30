// Desenvolvido por Diego Mendes Rodrigues - https://www.linkedin.com/in/diegomendesrodrigues/
/** Issues do projeto: lista por estado, criação, comentário, fechar e reabrir. Textos mostrados como texto puro. */
import { useId, useState } from 'react'
import { useT } from '@/i18n'
import { useNotice } from '@/store/notice'
import { unwrapGitLab, type GitLabFailure, type GitLabTarget } from '@/store/gitlab'
import { buttonClass, fieldClass, primaryButtonClass } from '@/components/Modal'
import { GitLabErrorBox, OpenOnGitLab, WithProject, listClass, rowClass, smallButton, useDate, usePaged } from './common'
import { CommentBox, StateSelect } from './GitLabMergeRequests'

type IssueState = 'opened' | 'closed' | 'all'

export function GitLabIssuesBody() {
  return <WithProject>{(target) => <Issues target={target} />}</WithProject>
}

function Issues({ target }: { target: GitLabTarget }) {
  const t = useT()
  const date = useDate()
  const [state, setState] = useState<IssueState>('opened')
  const [creating, setCreating] = useState(false)
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [commentOn, setCommentOn] = useState<number | null>(null)
  const [comment, setComment] = useState('')
  const [error, setError] = useState<GitLabFailure | null>(null)
  const ids = { title: useId(), desc: useId() }
  const base = { instanceId: target.instanceId, projectId: target.project.id }
  const list = usePaged((page) => window.api.gitlab.issues({ ...base, state, page }), [target.instanceId, target.project.id, state])

  const create = async (): Promise<void> => {
    const issue = unwrapGitLab(await window.api.gitlab.createIssue({ ...base, title: title.trim(), description }), setError)
    if (!issue) return
    useNotice.getState().show(t('gitlab.issues.created', { n: issue.iid }))
    setCreating(false)
    setTitle('')
    setDescription('')
    await list.reload()
  }

  if (creating) {
    return (
      <div className="flex flex-col gap-2 text-sm" data-testid="gitlab-issue-form">
        <label htmlFor={ids.title}>{t('gitlab.title')}</label>
        <input id={ids.title} value={title} onChange={(e) => setTitle(e.target.value)} className={fieldClass} maxLength={255} />
        <label htmlFor={ids.desc}>{t('gitlab.description')}</label>
        <textarea id={ids.desc} value={description} onChange={(e) => setDescription(e.target.value)} className={`${fieldClass} h-24`} maxLength={65536} />
        {error && <GitLabErrorBox error={error} />}
        <div className="flex justify-end gap-2">
          <button type="button" className={buttonClass} onClick={() => setCreating(false)}>
            {t('common.cancel')}
          </button>
          <button type="button" className={primaryButtonClass} disabled={!title.trim()} onClick={() => void create()}>
            {t('gitlab.issues.create')}
          </button>
        </div>
      </div>
    )
  }

  const err = error ?? list.error
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <StateSelect<IssueState>
          value={state}
          onChange={setState}
          options={[
            { value: 'opened', label: t('gitlab.state.opened') },
            { value: 'closed', label: t('gitlab.state.closed') },
            { value: 'all', label: t('gitlab.state.all') }
          ]}
        />
        <span className="flex-1" />
        <button type="button" className={buttonClass} onClick={() => setCreating(true)}>
          {t('gitlab.issues.new')}
        </button>
      </div>
      {err && <GitLabErrorBox error={err} onClose={() => (setError(null), list.setError(null))} />}
      <ul className={listClass} data-testid="gitlab-issues">
        {list.items.map((issue) => (
          <li key={issue.iid} className="border-b border-border last:border-b-0" data-testid="gitlab-issue">
            <div className={rowClass}>
              <span className="shrink-0 font-mono text-[12px] text-zinc-500">#{issue.iid}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{issue.title}</span>
                <span className="block truncate text-[11px] text-zinc-500">
                  {issue.author} · {date(issue.createdAt)}
                  {issue.labels.length > 0 && ` · ${issue.labels.join(', ')}`}
                  {issue.notes > 0 && ` · ${t('gitlab.issues.notes', { n: issue.notes })}`}
                </span>
              </span>
              <span className="shrink-0 text-[11px]">{t(`gitlab.state.${issue.state}`)}</span>
              <button
                type="button"
                className={smallButton}
                onClick={async () => {
                  const res = unwrapGitLab(await window.api.gitlab.setIssueState({ ...base, iid: issue.iid, state: issue.state === 'opened' ? 'closed' : 'opened' }), setError)
                  if (res) await list.reload()
                }}
              >
                {issue.state === 'opened' ? t('gitlab.issues.close') : t('gitlab.issues.reopen')}
              </button>
              <button type="button" className={smallButton} onClick={() => setCommentOn(commentOn === issue.iid ? null : issue.iid)}>
                {t('gitlab.comment')}
              </button>
              <OpenOnGitLab instanceId={target.instanceId} url={issue.webUrl} />
            </div>
            {commentOn === issue.iid && (
              <CommentBox
                value={comment}
                onChange={setComment}
                onSend={async () => {
                  const res = await window.api.gitlab.commentIssue({ ...base, iid: issue.iid, body: comment })
                  if (!res.ok) return setError({ code: res.code })
                  setComment('')
                  setCommentOn(null)
                  useNotice.getState().show(t('gitlab.commented'))
                }}
              />
            )}
          </li>
        ))}
        {list.items.length === 0 && !list.loading && !list.error && <li className="px-2 py-1 text-sm text-zinc-500">{t('gitlab.issues.empty')}</li>}
      </ul>
      {list.more && (
        <button type="button" className={`${buttonClass} self-start`} onClick={() => void list.loadMore()}>
          {t('git.history.more')}
        </button>
      )}
    </div>
  )
}
